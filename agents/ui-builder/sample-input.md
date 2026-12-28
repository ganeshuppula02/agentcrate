Build the "Overdue loans" screen for Fennel Street Tool Library. One HTML file, no build step, no external requests, and no comments in the markup.

**Who uses it:** volunteers at the front desk, on a shared 11-inch tablet, usually while a member is standing there. They need to see who is late, call them, and mark a tool as returned.

**What we want**
- Header with the count. The mockup says "5 overdue".
- Longest overdue first, showing the tool, the member, how many days late, and a call link.
- A "Mark returned" button on each row. The call fails now and then because the wifi in the hall is poor.
- Our brand orange `#E8743B` for the buttons with white text. The brand guide says "white on orange passes accessibility". Ink is `#1F2A2E`, paper is `#FBF8F3`.
- Text size 16px on buttons, regular weight.

**Data:** `GET /api/loans` returns this. Treat today as 2026-03-12. A loan is overdue from the day after its due date.

```json
[
  {"id": 311, "tool": "Cordless drill, 18V", "member": "Imran Sadiq", "phone": "020 7946 0112", "due": "2026-03-05", "returned": null},
  {"id": 318, "tool": "Tile cutter", "member": "Jo Whitlock", "phone": "020 7946 0145", "due": "2026-03-12", "returned": null},
  {"id": 302, "tool": "Pressure washer", "member": "Carys Bevan", "phone": "020 7946 0178", "due": "2026-03-09", "returned": "2026-03-10"},
  {"id": 297, "tool": "Floor sander (with edging attachment and dust bag)", "member": "Maximiliane Featherstonehaugh-Oyelaran", "phone": null, "due": "2026-02-27", "returned": null},
  {"id": 322, "tool": "Extension ladder, 6m", "member": "Dev Patel", "phone": "020 7946 0190", "due": "2026-03-11", "returned": null}
]
```

`POST /api/loans/:id/return` returns 200, or 409 if another volunteer already marked it returned. There is no backend to try it against yet, so simulate both calls.
