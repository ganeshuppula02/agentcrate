**Before you share this:** In this code, anyone who knows the address can permanently delete tools, because the delete route has no key check. The library key is also written in the code you pasted, near the top. Replace it, and send the new one to your volunteer privately.

# Tool Library API

Lists the tools in the community library, records loans, and removes tools.

Base address: `https://api.example.com` (placeholder, use the real one)

Access: borrowing needs the library key, sent in a header called `X-Library-Key`. Ask the library team for it.

| Method and path | What it does |
|---|---|
| `GET /tools` | List tools |
| `POST /tools/:id/loans` | Borrow a tool |
| `DELETE /tools/:id` | Remove a tool permanently |

## GET /tools

Lists tools. Changes nothing. No key needed.

| Input | Where | Type | Required | Default and limits | Notes |
|---|---|---|---|---|---|
| `limit` | query | number | no | 20, at most 50 | Over 50 is cut to 50 with no error. `0` or text gives 20. Don't send negatives: they return the wrong tools |
| `available` | query | text | no | all tools | Only exactly `true` filters to tools on the shelf. Anything else is ignored |

Example

```
GET /tools?available=true&limit=2
```

```
200 OK
{
  "count": 14,
  "tools": [
    { "id": "t1", "name": "Cordless drill", "available": true },
    { "id": "t2", "name": "Step ladder", "available": true }
  ]
}
```

(Values are illustrative.) `count` is how many tools matched, not how many were returned. There is no way to ask for the next page, so tools beyond the first 50 can't be listed.

This route returns no errors of its own.

## POST /tools/:id/loans

Lends a tool to a member and saves the loan. Repeating the call while the tool is out returns 409.

| Input | Where | Type | Required | Default and limits | Notes |
|---|---|---|---|---|---|
| `X-Library-Key` | header | text | yes | | The library key |
| `Content-Type` | header | text | yes | `application/json` | Needed for the body to be read |
| `id` | path | text | yes | | From `GET /tools` |
| `member` | body | not visible in the code | yes | | Not checked against a member list here |
| `days` | body | number | no | 7, at most 14 | Send a whole number from 1 to 14. Zero, negatives and most text are not rejected |

Example

```
POST /tools/t1/loans
X-Library-Key: <your key>
Content-Type: application/json

{ "member": "sam-example", "days": 5 }
```

```
201 Created
{ "loanId": "loan-301", "due": "2027-03-06" }
```

(Values are illustrative. The real formats of `loanId` and `due` are not visible in the code.)

Errors are checked in this order. Each has a body like `{ "error": "bad key" }`.

| Error | When it happens | What to do |
|---|---|---|
| 401 `bad key` | Key missing or wrong | Check the header |
| 400 `member required` | `member` missing or empty | Send a member |
| 400 `14 days max` | `days` is over 14 | Ask for 14 or fewer |
| 404 `no such tool` | No tool has that id | Refresh the tool list |
| 409 `already out` | Someone has it | Show it as unavailable |

## DELETE /tools/:id

Removes a tool permanently. There is no undo in this API. Who may use this is being confirmed, so please don't build it into the app yet.

| Input | Where | Type | Required | Default and limits | Notes |
|---|---|---|---|---|---|
| `id` | path | text | yes | | From `GET /tools` |

Example

```
DELETE /tools/t9
```

```
204 No Content
```

This route returns no errors of its own. It has no "not found" reply, so a 204 doesn't prove the tool existed.

---

**For the team, not for publishing**

| # | Where | Code does | Comment or neighbour suggests | Question |
|---|---|---|---|---|
| 1 | `DELETE /tools/:id` | No key check | "admins only" | Is there a check elsewhere? If not, add one before sharing the address |
| 2 | `requireKey` | One shared key, written in the code | | Can it move to a private setting? A key built into a phone app can be dug out by users, so how should the app prove who is borrowing? |
| 3 | `GET /tools` | Caps `limit` at 50 | "up to 100" | Which is right? |
| 4 | `POST` loans | Accepts `days` of 0, negatives or words | "Max 14 days" | Should these be refused? |
| 5 | `DELETE /tools/:id` | Deletes without checking if the tool is on loan | Borrowing checks first | Should a borrowed tool be protected? |
| 6 | Whole API | No route to return a tool | | How do returns happen? The app will probably need this |

Not visible in the code: id, member and due-date formats, what happens if the database fails, and any limit on how often the API can be called.
