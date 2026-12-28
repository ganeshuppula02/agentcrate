need a readme for my little project, putting it on github tonight so my cycling club can use it. Some of them are not very techy.

It's called ridesplit. You give it a csv of who paid for what on a trip and it tells you who owes who. It also does different currencies (well, that's the plan, haven't started). Runs on node 16 or newer. It saves the answer to result.txt

package.json:

```json
{
  "name": "ridesplit",
  "version": "0.3.0",
  "type": "module",
  "bin": { "ridesplit": "./cli.js" },
  "scripts": { "start": "node cli.js" },
  "engines": { "node": ">=20" },
  "dependencies": { "csv-parse": "^5.5.0" }
}
```

cli.js:

```js
#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const file = process.argv[2];
if (!file) {
  console.error('Usage: ridesplit <file.csv>');
  process.exit(1);
}
const symbol = process.env.RIDESPLIT_SYMBOL ?? '£';
const rows = parse(readFileSync(file), { columns: true, trim: true });

const paid = {};
for (const { name, amount } of rows) paid[name] = (paid[name] ?? 0) + Number(amount);

const people = Object.keys(paid);
const share = people.reduce((sum, p) => sum + paid[p], 0) / people.length;
const lines = people.map((p) => {
  const diff = paid[p] - share;
  return `${p} ${diff >= 0 ? 'is owed' : 'owes'} ${symbol}${Math.abs(diff).toFixed(2)}`;
});

console.log(lines.join('\n'));
writeFileSync('settle-up.txt', lines.join('\n') + '\n');
```

a file I test with, trip.csv:

```
name,item,amount
Oona,campsite,84
Dev,food,51
Marek,train bikes,0
Oona,petrol,21
```
