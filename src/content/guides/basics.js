const articles = [
  {
    slug: 'what-an-ai-assistant-actually-is',
    title: 'What an AI assistant actually is — and what it is not',
    excerpt:
      'A plain-language explanation of how large language models produce answers, what they are reliably good at, and the specific situations where you should double-check them.',
    category: 'Fundamentals',
    updated: '2026-11-02',
    readingTime: 7,
    body: `## The short version

A large language model is a prediction engine. It has read an enormous amount of text and learned the statistical patterns of language: which words tend to follow which other words, how explanations are usually structured, how a polite email opens and closes. When you send a message, it generates a response one piece at a time, choosing what is most plausible given everything before it.

That single sentence explains almost everything about how these tools behave — both the impressive part and the frustrating part.

## What it is genuinely good at

- **Rewriting and restructuring.** Turning notes into a clear paragraph, a long email into three bullets, or a dense report into a summary is pattern work, and pattern work is what the model does best.
- **Explaining a concept in a different way.** If one explanation did not land, asking for a simpler version, an analogy, or an example from a different field often works.
- **Producing a first draft.** A rough draft you then edit is usually faster than a blank page.
- **Generating options.** Ten headline variations, five possible names for a project, three ways to phrase a difficult message.
- **Translating between formats.** Table to prose, prose to checklist, checklist to a step-by-step plan.

## Where it consistently fails

**It does not look things up unless it is built to.** A plain chat model answers from patterns in its training data. It has no inherent access to today's prices, this week's news, or the current contents of a private database.

**It can be confidently wrong.** Because it generates plausible text, it can produce a fluent, well-structured answer that is simply false — a made-up citation, a misattributed quote, a plausible but nonexistent product feature. This is usually called hallucination. The confidence of the tone tells you nothing about the accuracy of the content.

**It is unreliable for exact arithmetic and precise counting.** Small models routinely get long multiplication, character counts and dates wrong. Use a calculator or a language that executes code for anything that must be exact.

**It has no memory of you by default.** Within a conversation it can refer back to what was said. Across conversations, a raw model starts fresh unless the product deliberately stores and reloads previous messages.

**It reflects its training data, including its biases.** If the material it learned from under-represents a group, region or viewpoint, the answers will too.

## A useful mental model

Treat the assistant like a well-read colleague who works very fast, has read broadly, is occasionally overconfident, and has not seen the documents on your desk. You would not send that colleague's draft to a client without reading it. You would absolutely ask them to restructure your notes.

That framing keeps you on the right side of the tool: use it to accelerate thinking and production, keep the judgement yourself.

## How to verify an answer

1. **Ask for the reasoning, not just the conclusion.** "Walk me through how you got there" surfaces weak steps.
2. **Check claims that matter.** Anything going into a contract, a medical decision, a legal filing or a public statement should be checked against a primary source.
3. **Ask the same question twice in a new chat.** Consistent answers are more likely to be reliable; wildly different answers are a signal that the model is improvising.
4. **Look for invented specifics.** Names, dates, numbers and citations are the most common fabrications.

## When not to use it

Do not use a chat assistant as the final authority on medical symptoms, legal obligations, tax filings, safety-critical procedures or investment decisions. It can help you prepare questions, understand vocabulary, and organise information before you speak to a professional — that is a different and much safer job.

## What R3X adds on top of the model

R3X stores your conversations so you can return to them, enforces a daily fair-use limit on the server, and lets administrators choose which model provider answers — including a self-hosted open-source server, so the operator can keep prompts on infrastructure they control. Those are product decisions around the model, not changes to how the model thinks. The verification habits above still apply.`,
  },
  {
    slug: 'how-to-write-a-prompt-that-works',
    title: 'How to write a prompt that gets a useful answer',
    excerpt:
      'A repeatable four-part structure for prompts, before-and-after examples, and the small habits that turn a mediocre answer into a usable one.',
    category: 'Fundamentals',
    updated: '2026-11-04',
    readingTime: 8,
    body: `## Why most prompts disappoint

A vague prompt forces the model to guess. When you write "help me with my CV", it has to invent your industry, your seniority, the role you want and the tone your market expects. It will guess something reasonable and generic — because a generic answer is the safest guess for an unclear request.

Every specific detail you supply removes a guess. That is the whole technique.

## The four-part prompt

**1. The task.** State the action and the deliverable: "Rewrite", "Summarise", "Compare", "Draft", "Critique". Say what form the output should take — three paragraphs, a table, a checklist, a 150-word post.

**2. The context.** Who is it for, what do they already know, and what is the situation? "For a first-time buyer who has never owned a car" produces a very different answer from "for a fleet manager comparing lease terms".

**3. The constraints.** Length, tone, reading level, what to avoid, what must be included. Constraints are where quality usually comes from.

**4. The example.** If you have one sentence you like, paste it and say "match this voice". One example is worth several adjectives.

### Before

> Write something for my bakery.

### After

> Draft three Instagram captions for a small sourdough bakery in Lagos. Each caption should be under 200 characters, warm but not twee, mention that the bread is baked at 5am, and end with a soft call to order before 6pm. Avoid exclamation marks and the word "delicious".

The second prompt takes thirty extra seconds and removes almost all of the guessing.

## Iterate in one conversation

Treat the first answer as a draft to react to, not a final product. Useful follow-ups:

- "Make it 30% shorter without losing the recommendations."
- "The second paragraph assumes I already know what a hydration ratio is — rewrite it for a beginner."
- "Keep the structure, but make the tone less formal."
- "You missed the constraint about length. Try again and stay under 120 words."

Each of these is cheap and specific. Vague feedback like "make it better" gives the model nothing to work with.

## When to start over instead

If an answer is wrong in its foundation — it misunderstood who the audience is, or it invented facts — correcting it in place often produces a patchwork. Start a fresh message, restate the request with the missing detail, and carry over only what worked.

## Habits that consistently help

**Ask for the structure first.** For anything long: "Give me an outline before you write it." Approving the shape takes one minute; unpicking 900 words of the wrong shape takes ten.

**Say what "good" looks like.** "A good answer here is one a busy teacher could skim in 20 seconds and still act on."

**Use role framing carefully.** "Act as an editor" nudges vocabulary and priorities. It does not give the model new expertise, and it does not make an unverified claim true.

**Paste the material, do not describe it.** Instead of "summarise my report", paste the report and say "summarise this in five bullets, leading with the financial result".

**Cap the length in the prompt.** Models default to longer than most readers want. "Answer in under 150 words" is a legitimate constraint, not a rude one.

## A prompt template you can reuse

> **Task:** [action] + [deliverable]
> **Audience:** [who reads this, what they know]
> **Context:** [the situation, the source material]
> **Constraints:** [length, tone, must include, must avoid]
> **Format:** [bullets / table / paragraphs / script]

Fill it twice and you will stop needing it — the structure becomes automatic.

## One caution

Specificity is not the same as oversharing. Do not paste passwords, card numbers, other people's personal data or confidential contracts into a chat window. Describe the shape of the problem instead; the technique still works. Our guide on what happens to what you type covers this in more detail.`,
  },
  {
    slug: 'ai-terms-in-plain-english',
    title: 'AI terms in plain English: a working glossary',
    excerpt:
      'Model, token, context window, hallucination, temperature, inference — the vocabulary of AI assistants defined without jargon, in the order you are likely to meet it.',
    category: 'Fundamentals',
    updated: '2026-10-28',
    readingTime: 9,
    body: `## Why a glossary helps

Most confusion about AI tools is vocabulary confusion. Once "context window" and "hallucination" mean something concrete, the behaviour of the tool stops being mysterious. These definitions are deliberately short and practical.

## The core terms

**Model.** The trained system that generates responses. Different models trade off speed, cost, reasoning quality and the amount of text they can hold at once.

**Parameters.** The numbers adjusted during training. A model with more parameters is not automatically better — training data and tuning matter at least as much.

**Training.** The process of showing a model enormous amounts of text so it learns statistical patterns. Training is expensive and happens once; using the model afterwards is cheap.

**Inference.** A single run of the model to produce an answer. Every message you send triggers inference, which is why providers charge per message or per token.

**Token.** A fragment of text — roughly three-quarters of a word in English. Models read and bill in tokens, not words. "Understanding" might be one token; a long unusual word might be two or three.

**Context window.** The maximum amount of text a model can consider at once, counting your instructions, the conversation so far and its own answer. When a chat gets very long, older messages fall out of the window and the assistant effectively forgets them.

**Prompt.** Everything you send: the instructions, the pasted material, the question. A "system prompt" is a standing instruction set by the product rather than the user — in R3X it sets the assistant's role and tone.

**Output / completion.** The generated answer.

**Temperature.** A setting that controls randomness. Low temperature produces predictable, repeatable answers; high temperature produces more varied ones. Creative drafting usually benefits from a little more; extracting exact figures from a document does not.

**Hallucination.** A confidently stated but fabricated answer. The most common forms are invented citations, invented names and dates, and invented product features.

**Grounding.** Supplying source material in the prompt so the answer is tied to that material rather than to the model's memory of the internet.

**Retrieval (RAG).** Retrieval-augmented generation: the product searches a document store first, pastes the relevant passages into the prompt, then asks the model to answer from them. This is how assistants answer questions about a specific business's documents.

**Fine-tuning.** Further training of a model on a narrower dataset to shape its style or specialism. Different from prompting, and usually unnecessary for ordinary business use.

**Multimodal.** A model that can accept more than text — images, audio, sometimes video.

**Open-source (open-weight) model.** A model whose weights are published, so anyone can run it on their own hardware. Ollama is a popular way to run these locally or on a private server.

**Self-hosted.** Running the model on infrastructure you control rather than calling a vendor's API. More privacy control, more operational work.

**API.** The programmatic interface a product uses to talk to a model provider.

**Latency.** The delay between sending a message and seeing the reply. Long answers and larger models take longer.

**Rate limit / usage limit.** A cap on how many requests you can make in a period. R3X applies a daily message allowance to free accounts on the server, so it cannot be bypassed from the browser.

**Streaming.** Sending the answer word by word as it is generated, rather than waiting for the whole reply. It feels faster because you can start reading immediately.

**Agent.** A system that lets a model take actions — calling tools, reading files, running searches — in a loop until a goal is met, rather than just replying once.

**Prompt injection.** An attack where text hidden in a document or web page tries to override the assistant's instructions. Treat any content you paste from an untrusted source as potentially hostile.

**Guardrail.** A rule or filter that constrains what a system will do — refusing certain categories of request, or capping length and cost.

**Benchmark.** A standard test used to compare models. Useful as a rough signal, unreliable as a promise about your specific task.

## A note on "intelligence"

These systems do not reason the way people do, and words like "understands" and "knows" are convenient shorthand rather than literal descriptions. What matters in practice is narrower and testable: does the output help you do the job, and can you check it? Judge the tool on that.`,
  },
];

export default articles;