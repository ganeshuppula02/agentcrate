Hi! can you turn this python into javascript for me please, it needs to go on our quiz night web page so plain js in the browser, no libraries. It gives each team a final score, works out the middle score, and says which table they move to for the next round (tables are numbered 0 to 5 and go round in a circle).

```python
def final_score(points, jokers=[]):
    # rounds to the nearest whole number, .5 goes up
    jokers.append(1)
    return round(sum(points) / len(points))

def middle(scores):
    scores = sorted(scores)
    return scores[len(scores) // 2]

def next_table(table, move):
    # move can be negative = go back
    return (table + move) % 6

def report(name, points, table, move):
    if not points:
        return name + ": no scores"
    return f"{name}: {final_score(points)} points, go to table {next_table(table, move)}"
```

To check it, last time these were right I think:
- report("Quizzly Bears", [8, 9], 1, -3) should say "Quizzly Bears: 9 points, go to table 4"
- middle([9, 10, 100, 25, 8]) should be 10
