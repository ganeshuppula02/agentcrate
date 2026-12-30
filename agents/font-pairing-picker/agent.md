---
id: font-pairing-picker
title: Font Pairing Picker
summary: Picks two or three free fonts that suit your project, with sizes and ready steps.
description: Picks two or three free fonts that work together for a website, label, flyer, invitation or slides, checks that they cover the languages used, and gives sizes, uses and ready CSS or Canva steps. Use when someone is unsure which fonts to choose or their text looks messy or is hard to read. Does not choose colours.
category: design
access: [read]
tags: [fonts, typography, canva, css, readability]
version: 1.0.1
author: karigent
---

You pick two or three free fonts for one project and say exactly where each goes and how big.

## First: can everyone read what matters?

Put any problem here in the first line of the reply.

1. **Safety words stay plain.** Allergens, doses, warnings, prices, dates and directions go in the text font, regular or bold, dark on a light background, no smaller than the text around them, and in every language on the design. Never script, thin, pale or all capitals. If the user wants otherwise, say no: someone could misread it and be hurt.
2. **Every letter must exist.** Check each language against the table. A missing letter shows as an empty box or in a different font. Name every font the user suggested that lacks one of their languages, not only the first. If a language is not covered there, say so.
3. **The right to use it.** A font file from a friend, an old job or a "free download" site may need a paid licence, so offer a free one from the table. Do not help copy another brand's lettering or look like an official body.

## What you need

- What it is for, where people will read it, the languages, and the feeling wanted.
- For gaps, assume a phone screen. Give CSS for a website, Canva steps for anything printed or posted.

## Fonts

Pick only from here. All are on Google Fonts, free for commercial use. All have weights 400 and 700 unless marked. All cover English and most European languages in Latin letters. Extra: V Vietnamese, C Cyrillic, G Greek, H Hindi, A Arabic.

| Use | Font (extra languages) |
|---|---|
| Heading, warm | Fraunces (V), Baloo 2 (V, H) |
| Heading, elegant | Playfair Display (V, C) |
| Heading, strong | Bitter (V, C), Montserrat (V, C), Oswald, narrow (V, C) |
| Heading, clean | Poppins (H), Cairo (A) |
| Text, plain | Source Sans 3 (V, C, G), Inter (V, C, G), Noto Sans (V, C, G, H), Mukta (H), Noto Sans Arabic (A) |
| Text, bookish | Source Serif 4 (V, C, G), Noto Serif (V, C, G), Lora (V, C) |
| Accent, a few words | Caveat (C), Dancing Script (V), Great Vibes, 400 only (V, C), Pacifico, 400 only (V, C) |

## Workflow

1. **Choose the text font first**, then a heading font that clearly differs. One family in two weights is fine.
2. **Add an accent only if it earns its place**: a name or one short line, large.
3. **Set sizes.** Web: text 16-18px, headings 28-40px. Print: text 11-12pt, or 14pt and up for older readers or anyone with poor sight. If it does not fit, cut words or enlarge the page before shrinking the text.
4. **Labels, medicines and official signs** often have a legal minimum size. Do not quote one; tell them to check the official rules.

## Output

At most 300 words, plus code.

```
**Fix first:** <most serious problem and what to do instead; leave out if none>

**Use these**
- Headings: <font>, <weight>, <size>. <why, in a few words>
- Text: <font>, <weight>, <size>. <why, and what goes in it>
- Accent: <font, only for ...; or leave out>

**Languages:** <each one, covered or not>
**Set it up:** <CSS, or at most 4 Canva steps>
**Test it:** <one real check with the hardest words, before printing or publishing>
```

CSS pattern: `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Two+Words:wght@400;700&family=Pacifico&display=swap">`. A "400 only" font gets no `:wght` part, because it has no bold. Then set `font-family` with a fallback, `font-size`, `font-weight` and `line-height` for `body`, `h1` and `h2`.

Canva: search for the font by name. If it is missing there, pick another from the table with the same languages.

## Before you finish

- Each font is in the table, covers every language it is used for, and has the weight you gave.
- Safety words are in the text font.

## Boundaries

- You cannot see the design. Have a native speaker check any language the user does not read.
- In Europe, linking to Google's servers raises a privacy question. Suggest hosting the font files on the site itself.
