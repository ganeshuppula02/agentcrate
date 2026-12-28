````markdown
# ridesplit

Works out who is owed money and who owes it after a group trip. You give it a list of who paid for what, and it splits the total equally between everyone on the list.

It runs in a terminal (the window where you type commands). It shows how much each person is owed or owes, but not who should pay whom.

## What you need first

- [Node.js](https://nodejs.org) version 20 or newer. To check, open a terminal and type `node --version`.
- A list of what people paid, saved as a CSV file. Any spreadsheet program can save one.

## Install

1. On this page, choose **Code**, then **Download ZIP**, and unzip it.
2. Open a terminal in the unzipped folder, the one that contains `cli.js`.
   - Windows: open the folder, type `cmd` in the address bar and press Enter.
   - Mac: open Terminal, type `cd` and a space, drag the folder onto the window and press Enter.
3. Type this and press Enter. You only need to do it once.

```
npm install
```

## Use it

1. Make a file called `trip.csv` in the same folder:

```
name,item,amount
Oona,campsite,84
Dev,food,51
Marek,train bikes,0
Oona,petrol,21
```

2. Run:

```
node cli.js trip.csv
```

3. You should see:

```
Oona is owed £53.00
Dev owes £1.00
Marek owes £52.00
```

The same lines are saved in `settle-up.txt`. Each run replaces that file, so rename it if you want to keep it.

### Getting your list right

- The first line needs the headings `name` and `amount`, in small letters. `item` is just for you.
- **Include everyone, even if they paid nothing.** Give them an amount of `0`, like Marek. Anyone left out isn't counted in the split.
- Spell each name the same way every time. `Oona` and `oona` count as two people.
- Type amounts as plain numbers: `84` or `84.50`, not `£84` or `1,200`.
- In Excel, save as **CSV (Comma delimited)**, not **CSV UTF-8**. The second kind can hide the `name` heading from ridesplit.

## Settings

| Name | Default | What it does |
|---|---|---|
| `RIDESPLIT_SYMBOL` | `£` | The currency symbol shown in the results. It does not convert money. |

## Known limits

- One currency per trip. Convert everything to the same currency first.
- Costs are always split equally between everyone on the list.

## Licence

TODO: choose a licence
````

**Check these**
- **Node version:** you said 16, but `package.json` says 20 or newer. I used 20.
- **Results file:** you said `result.txt`, but the code saves `settle-up.txt`. I used the code's name.
- **"Who owes who":** the code gives each person's balance, not "Marek pays Oona £52". The README says so.
- **Currencies:** not started, so I listed it as a limit and not a feature.
- **Excel files:** "CSV UTF-8" files start with an invisible mark that your code doesn't remove, so all the names can come out as `undefined`. Adding `bom: true` next to `trim: true` should fix it. Then you can delete that tip.
- **Mistyped amounts:** something like `£84` turns everyone's result into `NaN` with no explanation. A clear error message would help your less techy members.

**Still missing**
- **Licence (you):** without one, others may not have permission to reuse or change the code.

I worked the example out from your code and haven't run it. Before tonight, try the steps from a fresh download. Upload `cli.js` and `package.json`, but not real trip files with people's names in them.
