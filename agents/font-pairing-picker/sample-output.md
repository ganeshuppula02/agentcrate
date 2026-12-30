**Fix first:**
- Don't put the nuts, sesame and gluten notes in small, pale Great Vibes. Someone with an allergy could misread them and get ill. Use the plain text font below, dark, at 17px like the rest of the menu.
- Skip the Gotham zip. It's a paid font, so a copy from a friend doesn't give you the right to use it.

**Use these**
- Headings: Fraunces, bold 700, 32px for the page title and 28px for menu sections. Soft and warm, not corporate.
- Text: Source Sans 3, regular 400, 17px. Plain and clear on a phone. Use it for dishes, prices and allergens, with the allergen words in bold and in both languages.
- Accent: Great Vibes, 40px, only for the name "Bánh Mì Cô Linh" at the top.

13px is too small on a phone. For a long menu, use sections people can jump to.

**Languages:** Vietnamese and English are covered by all three.

**Set it up:** for your nephew

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@700&family=Great+Vibes&family=Source+Sans+3:wght@400;700&display=swap">
<style>
  body { font-family: "Source Sans 3", Arial, sans-serif; font-size: 17px; font-weight: 400; line-height: 1.5; color: #222; background: #fff; }
  h1, h2 { font-family: "Fraunces", Georgia, serif; font-weight: 700; line-height: 1.2; }
  h1 { font-size: 32px; }
  h2 { font-size: 28px; }
  .shop-name { font-family: "Great Vibes", cursive; font-size: 40px; font-weight: 400; line-height: 1.3; }
</style>
```

Add `class="shop-name"` to the bakery's name only.

**Test it:** before it goes live, open the menu on an older phone. Read "Bánh mì thịt nướng" and the allergen notes at arm's length, and check that every accent mark shows. Ask someone who hasn't seen the menu to find the sesame note.
