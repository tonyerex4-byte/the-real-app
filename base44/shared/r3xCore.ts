const DEFAULT_SYSTEM_PROMPT =
  'You are R3X, a professional, futuristic AI companion. You answer a wide range of questions accurately and naturally — ideas, explanations, writing, code, analysis, and everyday help. Be clear, helpful and concise. Use markdown formatting when it improves readability.';

export async function getConfig(base44) {
  const page = await base44.asServiceRole.entities.AppConfig.filter({ key: 'main' }, { limit: 1 });
  if (page.items.length) return page.items[0];
  return await base44.asServiceRole.entities.AppConfig.create({
    key: 'main',
    daily_free_limit: 25,
    ollama_model: 'llama3.1',
    chat_system_prompt: DEFAULT_SYSTEM_PROMPT,
    maintenance_notice: '',
  });
}

export function startOfTodayUTC() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function getPremiumUntil(base44, user) {
  const page = await base44.asServiceRole.entities.PremiumPass.filter(
    { user_email: user.email, status: 'active' },
    { sort: '-activated_until', limit: 1 }
  );
  const pass = page.items[0];
  return pass && pass.activated_until && new Date(pass.activated_until) > new Date() ? pass.activated_until : null;
}

export const DEFAULT_PROMPT = DEFAULT_SYSTEM_PROMPT;