Please pull design tokens out of our stylesheet. CSS custom properties are fine. We're Quillmarsh, a small invoicing app, and everything sits on a white page.

Two things to know:
- "Just merge similar colours into whichever one is used most" was the suggestion from our last meeting.
- We are rebranding in spring, and the brand red will probably become green.

`app.css`, the whole file:

```css
body            { background: #FFFFFF; color: #1D2433; font-family: "Inter", sans-serif; font-size: 16px; }

.topbar         { background: #C8322B; color: #FFF; padding: 12px 24px; }
.topbar-link    { color: #ffffff; font-size: 14px; }
.logo           { font-size: 20px; font-weight: 700; }

.card           { background: #FFFFFF; border: 1px solid #DDE1E7; border-radius: 8px; padding: 15px; }
.card + .card   { margin-top: 16px; }
.card-title     { color: #1D2434; font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.card-meta      { color: #767676; font-size: 0.875rem; }
.card-icon      { fill: #787878; }

.table          { border-top: 1px solid #DDE1E7; }
.table th       { color: #767676; font-size: 13px; font-weight: 600; padding: 8px 16px; }
.table td       { font-size: 14px; padding: 8px 16px; border-bottom: 1px solid #DCE0E6; }
.table-sort     { fill: #787878; }

.menu-icon      { fill: #787878; }
.search-icon    { fill: #787878; margin-right: 8px; }
.divider-dots   { color: #787878; }

.btn            { font-size: 14px; font-weight: 600; padding: 8px 16px; border-radius: 6px; }
.btn-primary    { background: #C8322B; color: #FFFFFF; }
.btn-primary:hover { background: #A92822; }

.error-text     { color: #C9332C; font-size: 14px; margin-top: 4px; }
.error-field    { border: 1px solid #C9332C; }
.hint           { color: #9AA1AC; font-size: 13px; margin-top: 4px; }

.modal          { background: #FFFFFF; border-radius: 8px; padding: 24px; }
.modal-backdrop { background: rgba(29, 36, 51, 0.5); }
```
