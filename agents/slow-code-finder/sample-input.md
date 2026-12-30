this python bit runs every hour and takes nearly a minute now, used to be instant when we were small. about 38,000 orders and 11,000 customers. My colleague says python is just slow and we should get a 16 core server and split it with multiprocessing, or rewrite it in Rust. I suspect loading the CSVs. Would like it under 5 seconds.

```python
def add_names(orders, customers):
    result = []
    for order in orders:
        for c in customers:
            if c["email"].strip().lower() == order["email"].strip().lower():
                result.append({**order, "name": c["name"]})
                break
    return result
```

orders and customers are lists of dicts from csv.DictReader. Some customers are in there twice with different names because of an old import, don't ask. Output goes to the invoices so it can't change.
