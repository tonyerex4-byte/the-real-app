const articles = [
  {
    slug: 'what-happens-to-what-you-type',
    title: 'What happens to what you type into an AI chat',
    excerpt:
      'Where your messages go, what is stored on the server, what never belongs in a prompt, and the practical habits that keep confidential information out of the wrong place.',
    category: 'Trust & privacy',
    updated: '2026-11-05',
    readingTime: 8,
    body: `## The journey of one message

When you press send in an AI chat, roughly four things happen:

1. **Your text leaves your device** and travels over HTTPS to the application's server.
2. **The server composes the request** — your message, recent conversation history, and the product's standing instructions — and sends it to whichever AI provider is configured.
3. **The provider generates a reply** and returns it.
4. **The application stores the exchange**, if it is designed to keep history, so the conversation can be reopened later.

Each of those steps is a place where information can be retained, logged or exposed. Knowing which ones your product uses is the whole of "AI privacy".

## Two very different kinds of chat

**A chat that stores history** — like R3X — writes each message to the application's database, tied to your account. The benefit is continuity: you can return to a thread weeks later. The trade-off is that the text persists until it is deleted.

**A chat that does not store history** keeps the text only for the duration of the session. It may still be processed by a provider, and provider-side logging policies still apply.

Neither is inherently more private. What matters is that the product tells you which one it is, and that deletion actually deletes.

## What R3X stores

- Your messages and the assistant's replies, linked to your account.
- The conversation title, taken from your first message.
- The provider that produced each reply, so a broken provider is easy to spot.
- Media you generate in the Studio, stored in your own library.
- Payment records for premium passes, kept for accounting and support.

Access is restricted by row-level security: a signed-in user can only read their own conversations and media. Administrators of the application can review content where they have a legitimate operational reason, such as investigating abuse or a support request.

## What never belongs in a prompt

Treat anything you type into a chat window as potentially retained by at least three systems: your device, the application, and the model provider. With that in mind, these should never be pasted:

- Passwords, one-time codes, recovery phrases, private keys.
- Full card numbers, bank account details, or identity document numbers.
- Other people's personal data — customer lists, staff records, student details — unless you have a clear basis for processing it and the product is contracted for it.
- Medical records and clinical notes.
- Unpublished financial results or anything under an NDA.
- Anything you would be uncomfortable seeing quoted back to you in six months.

## Getting help without the sensitive detail

You can almost always get a useful answer from a de-identified version of the problem:

- Instead of a customer's message, describe it: "a customer is asking for a refund 40 days after purchase".
- Instead of the contract, describe the clause: "a 30-day termination clause with a 60-day notice period".
- Instead of the database export, describe the columns: "order id, date, amount, status".

Replace names with roles — Customer A, Supplier B — and the advice is usually identical.

## Deleting things

Deleting a conversation removes it from your history and it stops appearing in the app. Deleting your account removes your records from the application's database. Deletion at the application level does not retroactively change anything a third-party provider logged according to its own policy — that is a limitation of every AI product, and worth knowing rather than assuming away.

If you need a record gone and it matters, ask the operator of the application what their provider retention policy is, and follow up in writing.

## Habits worth keeping

1. **Assume permanence.** Write as if the message could be read later by someone else.
2. **Keep secrets in a password manager**, never in a chat.
3. **Prefer describing over pasting** for anything confidential.
4. **Review what is stored** — open your history occasionally and delete what you no longer need.
5. **Check before sharing a screen.** A chat window is often the most revealing thing on a desktop.

## Why this guide is published

A tool used by thousands of people should explain its data practices in plain language rather than hiding behind a policy page. The privacy policy sets out the legal detail; this page is the practical version. If something here is unclear, the contact page reaches the people who maintain the application.`,
  },
  {
    slug: 'self-hosted-versus-cloud-ai',
    title: 'Self-hosted versus cloud AI: choosing a provider on purpose',
    excerpt:
      'The real trade-offs between running an open-source model on your own server and calling a hosted API — cost, latency, privacy, quality and operational burden, without the hype.',
    category: 'Trust & privacy',
    updated: '2026-10-20',
    readingTime: 7,
    body: `## Two ways to get an answer

Every AI product answers the same question: where does the model run? Either on hardware you control, using an open-weight model, or on a vendor's infrastructure, reached through an API. R3X supports both and lets the operator decide.

The choice is not about which is "better". It is about which constraints you are optimising for.

## Self-hosted, open-weight models

**What you gain.** Prompts go only to infrastructure you control. No per-message billing. No vendor changing a model underneath you. You can fine-tune, log, and audit as you wish. Ollama makes this genuinely simple: one command to install, one to pull a model.

**What it costs you.** A machine with a capable GPU, or patience with CPU inference. Latency depends on the hardware and on how many people are using it at once. You are responsible for uptime, updates and security patching, including protecting a public endpoint if the app needs to reach it over the internet. The largest models are not available to you; a good 7–13 billion parameter model is capable but does not match the largest hosted models on hard reasoning tasks.

**Good fit for:** privacy-sensitive workflows, high-volume internal use, teams with existing infrastructure, and anyone who wants cost predictability.

## Hosted APIs

**What you gain.** Access to the strongest available models, no hardware, and someone else operating the service. Latency is usually consistent and capacity scales without planning.

**What it costs you.** Per-message or per-token billing that grows with use. Prompts leave your infrastructure. Model deprecations happen on the vendor's schedule — a model can be retired, and code written against it must be updated. Rate limits apply.

**Good fit for:** products where answer quality is the differentiator, spiky demand, and small teams without infrastructure appetite.

## The hybrid pattern

The pragmatic answer for many products is both: a self-hosted model as the default, with a hosted provider as fallback. If the private server is unreachable or overloaded, the product keeps answering. That is the pattern R3X uses — Ollama first when configured, then Google Gemini, then the platform's built-in cloud AI.

The honest caveat: a fallback means some prompts do leave your infrastructure. If your requirement is that nothing ever leaves, disable the fallbacks and accept that the product stops answering when the private server is down.

## Questions that decide it

1. **Would a data-protection review accept prompts going to a third party?** If no, self-host.
2. **Is answer quality the reason people use the product?** If yes, weigh hosted models heavily.
3. **What does a month of expected usage cost on each option?** Compare against hardware and electricity, not against zero.
4. **Who is on call when it breaks?** Self-hosting is a commitment, not a one-off installation.
5. **How hard is it to switch later?** Keeping provider settings server-side, as R3X does, makes switching an environment variable rather than a rewrite.

## The thing people forget

Model choice is a product decision with a visible surface. Users notice when answers get worse, when latency doubles, or when the assistant suddenly refuses things it used to do. Whatever you choose, keep the setting in one place, document why you chose it, and review it when usage changes rather than when something breaks.`,
  },
];

export default articles;