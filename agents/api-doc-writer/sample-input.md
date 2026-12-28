Can you write docs for this? It's the little API behind our community tool library (people borrow drills, ladders etc). Another volunteer is going to build a phone app that uses it and she's never seen the code. It's Node/Express.

```js
const app = express();
app.use(express.json());

function requireKey(req, res, next) {
  if (req.get("X-Library-Key") !== "maple-shed-4417") {
    return res.status(401).json({ error: "bad key" });
  }
  next();
}

// List tools. ?limit= up to 100 (default 20). ?available=true for only ones on the shelf
app.get("/tools", async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 20, 50);
  let tools = await db.allTools();
  if (req.query.available === "true") {
    tools = tools.filter((t) => !t.borrowedBy);
  }
  res.json({
    count: tools.length,
    tools: tools.slice(0, limit).map((t) => ({ id: t.id, name: t.name, available: !t.borrowedBy })),
  });
});

// Borrow a tool. Max 14 days
app.post("/tools/:id/loans", requireKey, async (req, res) => {
  const { member, days = 7 } = req.body;
  if (!member) return res.status(400).json({ error: "member required" });
  if (days > 14) return res.status(400).json({ error: "14 days max" });
  const tool = await db.findTool(req.params.id);
  if (!tool) return res.status(404).json({ error: "no such tool" });
  if (tool.borrowedBy) return res.status(409).json({ error: "already out" });
  const loan = await db.lend(tool.id, member, days);
  res.status(201).json({ loanId: loan.id, due: loan.due });
});

// Remove a tool for good (admins only)
app.delete("/tools/:id", async (req, res) => {
  await db.removeTool(req.params.id);
  res.status(204).end();
});
```
