import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { getConfig, DEFAULT_PROMPT } from '../../shared/r3xCore.ts';

const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY = 12;

// R3X answers without any sign-in. Chats are kept on the visitor's device, so
// the function is stateless: it receives the recent history and returns a reply.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const message = String(body.message || '').trim();
    if (!message) return Response.json({ error: 'empty_message' }, { status: 400 });
    if (message.length > MAX_MESSAGE_LENGTH) {
      return Response.json({ error: 'message_too_long', max: MAX_MESSAGE_LENGTH }, { status: 400 });
    }

    const history = Array.isArray(body.history)
      ? body.history
          .slice(-MAX_HISTORY)
          .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
          .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_MESSAGE_LENGTH) }))
      : [];

    let config = {};
    try {
      config = await getConfig(base44);
    } catch (e) {
      // Config unavailable — the defaults below keep R3X answering.
    }

    // Maintenance mode — block chat when the admin has set a maintenance notice.
    const maintenanceNotice = String(config.maintenance_notice || '').trim();
    if (maintenanceNotice) {
      return Response.json(
        { error: 'maintenance', message: maintenanceNotice },
        { status: 503 }
      );
    }

    const llmMessages = [
      { role: 'system', content: config.chat_system_prompt || DEFAULT_PROMPT },
      ...history,
      { role: 'user', content: message },
    ];

    let reply = null;
    let provider = 'fallback';

    // Primary provider: self-hosted Ollama (open source), configured via the OLLAMA_BASE_URL secret.
    const ollamaUrl = String(secrets.get('OLLAMA_BASE_URL') || '').trim();
    if (ollamaUrl) {
      try {
        const headers = { 'Content-Type': 'application/json' };
        const apiKey = String(secrets.get('OLLAMA_API_KEY') || '').trim();
        if (apiKey) headers['Authorization'] = 'Bearer ' + apiKey;
        const res = await fetch(ollamaUrl.replace(/\/+$/, '') + '/api/chat', {
          method: 'POST',
          headers,
          signal: AbortSignal.timeout(90000),
          body: JSON.stringify({
            model: config.ollama_model || 'llama3.1',
            stream: false,
            messages: llmMessages,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.message && data.message.content) {
            reply = data.message.content;
            provider = 'ollama';
          }
        }
      } catch (e) {
        // Ollama unreachable — fall back below so the app stays reliable.
      }
    }

    // Second provider: Google Gemini, configured via the GEMINI_API_KEY secret.
    const geminiKey = String(secrets.get('GEMINI_API_KEY') || '').trim();
    if (!reply && geminiKey) {
      try {
        const systemPrompt = (llmMessages.find((m) => m.role === 'system') || {}).content || '';
        const contents = llmMessages
          .filter((m) => m.role !== 'system')
          .map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          }));
        const res = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': geminiKey,
            },
            signal: AbortSignal.timeout(60000),
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: {
                temperature: 0.8,
                maxOutputTokens: 2048,
                thinkingConfig: { thinkingBudget: 0 },
              },
            }),
          }
        );
        if (res.ok) {
          const data = await res.json();
          const text = (data?.candidates?.[0]?.content?.parts || [])
            .map((p) => p.text || '')
            .join('')
            .trim();
          if (text) {
            reply = text;
            provider = 'gemini';
          }
        } else {
          const errBody = await res.json().catch(() => ({}));
          console.error('Gemini API error:', res.status, errBody.error?.message || errBody);
        }
      } catch (e) {
        // Gemini unreachable — fall back below so the app stays reliable.
      }
    }

    // Reliable fallback so R3X always answers, even when the other providers are offline.
    if (!reply) {
      const transcript = llmMessages
        .filter((m) => m.role !== 'system')
        .map((m) => (m.role === 'user' ? 'User: ' : 'R3X: ') + m.content)
        .join('\n\n');
      try {
        const llm = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt:
            'You are R3X, a professional, futuristic AI companion. Continue the conversation naturally and accurately.\n\nConversation so far:\n\n' +
            transcript,
        });
        reply = typeof llm === 'string' ? llm : JSON.stringify(llm);
        provider = 'r3x_cloud';
      } catch (e) {
        return Response.json(
          { error: 'ai_unavailable', message: 'R3X could not reach a provider. Please try again in a moment.' },
          { status: 502 }
        );
      }
    }

    return Response.json({ reply, provider });
  } catch (error) {
    return Response.json({ error: 'server_error', message: error.message }, { status: 500 });
  }
}