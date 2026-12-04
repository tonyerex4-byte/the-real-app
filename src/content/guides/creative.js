const articles = [
  {
    slug: 'writing-image-prompts-that-come-out-right',
    title: 'Writing image prompts that come out right',
    excerpt:
      'A practical structure for image prompts — subject, composition, light, palette and style — plus how to iterate when a generation misses, and what these tools still cannot do.',
    category: 'Creative studio',
    updated: '2026-11-03',
    readingTime: 8,
    body: `## Images fail for predictable reasons

Most disappointing generations are not model failures; they are under-specified prompts. "A beautiful landscape" asks the model to choose everything, and it will choose the average of everything it has seen. Name the choices and the image improves immediately.

## The five slots

Build every prompt from the same five slots. You do not need all five every time, but knowing which you left out tells you why a result felt generic.

**1. Subject.** The thing itself, described concretely. "A weathered fishing boat" beats "a boat". Add two or three attributes that matter: material, age, condition, colour, what it is doing.

**2. Composition.** Where the camera is and how the frame is filled. "Wide shot, boat small in the lower third, vast sky above", "close-up on the peeling paint", "low angle looking up". Composition is the fastest way to make an image feel deliberate.

**3. Light.** Time of day and quality of light does more for atmosphere than any adjective about mood. "Overcast dawn", "hard afternoon sun", "single warm lamp in an otherwise dark room", "backlit with haze".

**4. Palette.** Two or three colours, named plainly. "Rusted orange, slate grey, pale bone white." This keeps a series visually consistent.

**5. Medium and style.** Photograph, watercolour, pencil sketch, 3D render, risograph print, flat vector. Add a treatment if it helps: "film grain", "slight motion blur", "matte finish".

## A template

> **Subject:** [concrete description]
> **Composition:** [framing and viewpoint]
> **Light:** [time, direction, quality]
> **Palette:** [three colours]
> **Medium:** [photograph / illustration / render] with [treatment]

Example:

> A single ceramic mug on a scarred wooden workbench. Tight three-quarter view, mug filling the lower half, blurred workshop behind. Early morning light from the left, cool shadows. Muted blue, warm clay, cream. Photograph, shallow depth of field, slight grain.

That prompt produces something specific because nothing in it is left to chance.

## Iterating without starting over

When a result is close but wrong, change one slot at a time and say what to keep:

- "Same image, but move the camera lower and closer."
- "Same composition and palette, but change the light to harsh noon sun."
- "Keep everything, but make it an ink illustration instead of a photograph."

Changing three things at once tells you nothing about which change helped.

## What these tools still struggle with

**Text.** Short single words are increasingly reliable; long strings, small type on signage and precise typography are not. Add lettering in a design tool afterwards.

**Hands, and specific physical interactions.** Fingers gripping, people shaking hands, someone typing — check these closely and regenerate rather than accepting a near miss.

**Exact counts and arrangements.** "Nine objects in a perfect grid" is a request the model will approximate.

**Brand accuracy.** A model does not know your logo, your product's true shape or your packaging copy. Use reference images where the tool supports them, and plan to composite real assets in for anything commercial.

**Consistency across a set.** The same character in eight images requires reference images or careful reuse of a seed, and still needs retouching.

## Practical habits

- **Generate four, choose one.** Treat each run as a contact sheet, not a delivery.
- **Name what you dislike.** "Too glossy, too symmetrical, too empty on the right" is usable feedback; "not quite right" is not.
- **Keep the prompt with the image.** When you need a matching asset in three months, the prompt is the recipe.
- **Check the rights you need.** If an image is going into advertising, make sure your plan and the tool's terms permit commercial use before you build a campaign around it.

## Using the Studio

R3X Studio's picture tab takes a text prompt and returns an image saved to your own library, private to your account. The Photo Lab tab edits an image you already have, which is the faster route when the subject is right and only the treatment is wrong.`,
  },
  {
    slug: 'scripting-for-ai-voice-and-music',
    title: 'Scripting for AI voice and music',
    excerpt:
      'How to write a script that sounds natural when spoken aloud, and how to describe a piece of music so the generated result matches the mood you had in mind.',
    category: 'Creative studio',
    updated: '2026-10-24',
    readingTime: 7,
    body: `## Writing for the ear, not the page

Text that reads well silently often sounds wrong aloud. Spoken language uses shorter sentences, more repetition of the subject, and far fewer subordinate clauses. When you paste written prose into a voice generator, you hear the difference immediately.

Three rules fix most of it:

**One idea per sentence.** If a sentence contains two commas and a dash, split it.

**Say the number the way a person would.** "₦5,000" becomes "five thousand naira". "2026" may be read as "two thousand and twenty-six" or "twenty twenty-six" depending on context — spell it out in the script if the reading matters.

**Expand acronyms on first use.** A voice system will pronounce "SOP" as a word and "API" as three letters inconsistently. Write it out.

## Punctuation as direction

Voice systems take their pacing cues from punctuation:

- A full stop is a short pause, a paragraph break a longer one.
- A comma is a breath, not a dramatic beat. Overusing them makes speech choppy.
- An em dash usually produces an odd lilt. Use a full stop instead.
- Ellipses create long, uneven pauses. Use sparingly, if at all.

If a sentence keeps landing wrong, rewrite it shorter rather than adding punctuation.

## Structure a spoken script

1. **A one-line promise.** "In the next two minutes you'll know how to reset the device."
2. **Short numbered steps.** "First… Second… Third…" — the numbers give the listener a map.
3. **A single recap line.** "That's it: hold, wait, restart."
4. **Nothing else.** No warm-up paragraphs, no sign-off that repeats the whole thing.

## Choosing a voice

Match the voice to the job, not to your taste. A calm, neutral voice suits instructions and learning material. A brighter, quicker voice suits short promotional reads. An authoritative voice suits announcements and safety information. Then listen to the whole piece at normal speed before publishing — a voice that sounds good in a ten-second sample can tire the ear over two minutes.

## Describing music

Music prompts work best when you describe arrangement rather than emotion alone. "Sad" gives the model very little. Structure it like this:

**Genre and era.** "Amapiano", "1970s soul", "lo-fi hip hop", "orchestral trailer".

**Tempo.** Beats per minute, or a plain description: "slow, around 70 BPM".

**Instruments.** Name the three or four that should be audible: log drum, shaker, muted piano, upright bass.

**Structure.** "Start sparse with just keys, bring in percussion at eight bars, full arrangement at sixteen, strip back at the end."

**Mood and mix.** "Warm and unhurried, low end forward, no vocals."

Example:

> Instrumental Afrobeats at about 102 BPM. Bright guitar riff, soft kick and shaker, deep sub bass, light vocal chops as texture. Starts with guitar alone, percussion enters after four bars, full groove by sixteen bars. Warm, optimistic, club-ready mix. No lead vocals.

## Checking the result

Listen once for structure, once for level, and once at low volume on a phone speaker — which is where most people will actually hear it. If the low end disappears on a phone speaker, the mix is unbalanced.

## Words that are rarely worth using

"Epic", "cinematic", "beautiful", "professional" and "high quality" appear in so many prompts that they have almost no discriminating power. Replacing an adjective with a concrete arrangement decision improves the output more reliably than adding another adjective.`,
  },
];

export default articles;