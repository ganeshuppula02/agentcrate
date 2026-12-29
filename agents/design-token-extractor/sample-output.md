The stylesheet reduces cleanly, but "merge into whichever is used most" would cause two problems here. It would push your muted text below the contrast minimum, and it would tie error red to brand red just before the brand turns green. I avoided both.

`tokens.css`, a new file. `app.css` is unchanged.

```css
:root {
  /* Primitives: what the value is */
  --white: #FFFFFF;
  --navy-900: #1D2433;
  --navy-900-a50: rgba(29, 36, 51, 0.5);
  --grey-500: #767676;
  --grey-400: #9AA1AC;
  --grey-200: #DDE1E7;
  --red-700: #A92822;
  --red-600: #C8322B;
  --red-590: #C9332C;

  --radius-8: 8px;
  --radius-6: 6px;

  /* Semantic: what the value is for */
  --surface: var(--white);
  --overlay: var(--navy-900-a50);
  --text: var(--navy-900);
  --text-muted: var(--grey-500);
  --text-hint: var(--grey-400);
  --text-on-brand: var(--white);
  --icon-muted: var(--grey-500);
  --border: var(--grey-200);
  --brand: var(--red-600);
  --brand-hover: var(--red-700);
  --danger: var(--red-590);

  --radius-panel: var(--radius-8);
  --radius-control: var(--radius-6);

  /* Scales: use directly */
  --font-sans: "Inter", sans-serif;
  --text-13: 0.8125rem;
  --text-14: 0.875rem;
  --text-16: 1rem;
  --text-20: 1.25rem;
  --weight-semibold: 600;
  --weight-bold: 700;
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-16: 16px;
  --space-24: 24px;
}
```

For the rebrand, change `--brand`, `--brand-hover` and, if needed, `--text-on-brand`. Errors stay red.

## Before and after

Uses are counted per declaration, and each value in a shorthand counts separately: `padding: 8px 16px` is one use of 8px and one of 16px. `#FFF` and `#ffffff` count as `#FFFFFF`, and `0.875rem` as 14px.

| Group | Uses | Distinct values | Primitives | Left as is |
|---|---|---|---|---|
| Colours | 25 | 12 | 9 | 0 |
| Font families | 1 | 1 | 1 | 0 |
| Font sizes | 10 | 4 | 4 | 0 |
| Font weights | 4 | 2 | 2 | 0 |
| Spacing | 15 | 6 | 5 | 1 |
| Radii | 3 | 2 | 2 | 0 |
| Border widths | 4 | 1 | 0 | 1 |

There are no line heights or shadows in the file.

## Mapping

| Old value | Uses | Where | Token | Visible change? |
|---|---|---|---|---|
| `#FFFFFF` | 3 | background: `body`, `.card`, `.modal` | `--surface` | No |
| `#FFFFFF`, `#FFF`, `#ffffff` | 3 | text: `.topbar`, `.topbar-link`, `.btn-primary` | `--text-on-brand` | No |
| `#1D2433` | 1 | `body` text | `--text` | No |
| `#1D2434` | 1 | `.card-title` | `--text` | Yes, by 1 in blue |
| `#767676` | 2 | `.card-meta`, `.table th` | `--text-muted` | No |
| `#787878` | 5 | `.card-icon`, `.table-sort`, `.menu-icon`, `.search-icon`, `.divider-dots` | `--icon-muted` | Yes, slightly darker |
| `#9AA1AC` | 1 | `.hint` | `--text-hint` | No |
| `#DDE1E7` | 2 | `.card` border, `.table` top border | `--border` | No |
| `#DCE0E6` | 1 | `.table td` bottom border | `--border` | Yes, by 1 per channel |
| `#C8322B` | 2 | background: `.topbar`, `.btn-primary` | `--brand` | No |
| `#A92822` | 1 | `.btn-primary:hover` | `--brand-hover` | No |
| `#C9332C` | 2 | `.error-text`, `.error-field` border | `--danger` | No |
| `rgba(29, 36, 51, 0.5)` | 1 | `.modal-backdrop` | `--overlay` | No |
| `"Inter", sans-serif` | 1 | `body` | `--font-sans` | No |
| 13px | 2 | `.table th`, `.hint` | `--text-13` | No* |
| 14px, `0.875rem` | 5 | `.topbar-link`, `.card-meta`, `.table td`, `.btn`, `.error-text` | `--text-14` | No* |
| 16px | 1 | `body` | `--text-16` | No* |
| 20px | 2 | `.logo`, `.card-title` | `--text-20` | No* |
| 600 | 2 | `.table th`, `.btn` | `--weight-semibold` | No |
| 700 | 2 | `.logo`, `.card-title` | `--weight-bold` | No |
| 4px | 2 | top margin: `.error-text`, `.hint` | `--space-4` | No |
| 8px | 5 | `.card-title`, `.table th`, `.table td`, `.search-icon`, `.btn` | `--space-8` | No |
| 12px | 1 | `.topbar` | `--space-12` | No |
| 15px | 1 | `.card` padding | left as is: 15px plus the 1px border makes 16px | No |
| 16px | 4 | `.card + .card`, `.table th`, `.table td`, `.btn` | `--space-16` | No |
| 24px | 2 | `.topbar`, `.modal` | `--space-24` | No |
| 8px radius | 2 | `.card`, `.modal` | `--radius-panel` | No |
| 6px radius | 1 | `.btn` | `--radius-control` | No |
| 1px border | 4 | `.card`, `.table`, `.table td`, `.error-field` | left as is: hairline | No |

\* Identical at the default browser text size. `.card-meta` already uses `rem`, so it grows when someone raises that setting. I kept that behaviour, which means the nine sizes written in `px` will now grow too. Use `px` in the four tokens if you do not want this, but `.card-meta` would then stop growing.

## Merges to check by eye

Contrast is calculated against white with the WCAG formula.

| Old | New | Where | Difference | Contrast before | After |
|---|---|---|---|---|---|
| `#787878` | `#767676` | four icons and the divider dots | 2 per channel | 4.42:1 | 4.54:1 |
| `#1D2434` | `#1D2433` | card titles | 1 in blue | 15.51:1 | 15.53:1 |
| `#DCE0E6` | `#DDE1E7` | table row lines | 1 per channel | not text | not text |

`#787878` is used most (5 against 2), but as text it would give 4.42:1, below the 4.5:1 minimum. So `#767676` survives.

## Kept apart on purpose

- **`#C8322B` and `#C9332C`.** One step apart in each channel, but one is brand and one means error. Merged, your error messages would turn green in spring.
- **`--text-muted` and `--icon-muted`.** They share a grey today but have different contrast needs.
- **`--surface` and `--text-on-brand`.** Both are white, but a lighter green may need dark text.
- **13px and 14px.** Table headings and hints are deliberately smaller than the text near them, and merging would change their size on screen.
- **`#A92822`.** This is the hover state, not a stray red.

## Existing problems found

- **`.hint` fails contrast:** `#9AA1AC` on white is 2.60:1, and 13px text needs 4.5:1. I left it as it is. Pointing `--text-hint` at `--grey-500` would give 4.54:1, if you agree.
- **Check the new green before launch.** White on the current red is 5.32:1, and 6.97:1 on hover. The top bar and main button rely on that margin.

## Not covered

- Only `app.css` was read. Inline styles, images, SVG files and component code may hold more values.
- I did not compare screens visually, and `app.css` does not use the tokens yet.
- Contrast assumes everything sits on white, as you said, apart from text on the red top bar and button.
