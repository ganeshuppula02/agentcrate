**Verdict:** The page tells Google not to index it, and its canonical points to your staging site. Both look like leftovers from the redesign, and the `noindex` alone explains the disappearance. Fix both today. None of your agency's three recommendations addresses this.

**Target search:** beehive scale (given)

| # | Priority | Problem | Evidence (quoted) | Fix | Effort |
|---|---|---|---|---|---|
| 1 | Blocker | Page is excluded from search | `content="noindex, follow"` | Delete the robots tag | Minutes |
| 2 | Blocker | Canonical names the staging host, contradicting `og:url` | `https://staging.hivemeter.example/products/beehive-scale` | Point it at the live URL, in the same release as #1 | Minutes |
| 3 | High | Structured data price differs from the visible price | `"price": "129.00"` vs `£149.00` | Make them match | Minutes |
| 4 | High | Structured data claims a rating visitors cannot see | `"ratingValue": "4.9", "reviewCount": "312"` | Remove it until genuine reviews are shown on the page | Minutes |
| 5 | High | Title and main heading never say what the product is; "beehive" appears nowhere in the visible text | `HiveMeter One \| HiveMeter`; `Know your hive. Without opening it.` | Name the product type in both | Under an hour |
| 6 | Low | Meta description suggests remote updates, but sync is Bluetooth at about 30 m | `sends daily weights to your phone` | Reword | Minutes |
| 7 | Low | Main product image has no alternative text | `one-hero.jpg" alt=""` | Describe the image | Minutes |
| 8 | Low | Link text does not say where it leads | `Click here` | Use descriptive text | Minutes |

**Paste-ready replacements**

#1: delete this line and put nothing in its place.

```html
<meta name="robots" content="noindex, follow">
```

#2 and #5, in the head:

```html
<title>Beehive Scale for National &amp; Langstroth Hives | HiveMeter</title>
<link rel="canonical" href="https://www.hivemeter.example/products/beehive-scale">
```

#5, main heading. Your current line can stay as a subheading.

```html
<h1>HiveMeter One: a beehive scale that weighs your hive every hour</h1>
<p>Know your hive. Without opening it.</p>
```

#3 and #4. This assumes the visible price is right: `[confirm: is £149.00 correct?]`

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "HiveMeter One",
  "image": "https://www.hivemeter.example/img/one-hero.jpg",
  "description": "Wireless scale for beehives.",
  "brand": { "@type": "Brand", "name": "HiveMeter" },
  "offers": {
    "@type": "Offer",
    "url": "https://www.hivemeter.example/products/beehive-scale",
    "price": "149.00",
    "priceCurrency": "GBP",
    "availability": "https://schema.org/InStock"
  }
}
</script>
```

**Advice you were given**

- **"The page has no meta description": wrong.** It has one: `Weigh your hive without lifting it.` and so on. It needs a small accuracy fix (#6).
- **"Add FAQ schema to get expandable questions": outdated.** Google stopped showing FAQ rich results on 7 May 2026, according to [Search Engine Journal](https://www.searchenginejournal.com/google-drops-faq-rich-results/574429/) and [Search Engine Roundtable](https://www.seroundtable.com/google-drops-faq-rich-results-41298.html). I read search excerpts of both, not the full pages. Keep the visible questions, which are useful to buyers.
- **"Raise keyword density to 2-3%": wrong.** Density is not a ranking rule. There is a real gap underneath it, that the page never plainly says "beehive scale". Saying it once in the title and once in the heading fixes that.

**Fine as is:** `og:url`, page language, viewport tag, internal link to this page, availability format, and product details as real HTML text.

**Not checked**

- HTTP status, `X-Robots-Tag` header and robots.txt. An `X-Robots-Tag: noindex` header would keep the page out even after #1. Check the response headers and `/robots.txt`.
- Other pages. If the redesign used a shared template, they may carry the same two tags. Search the live site's source for `noindex` and `staging.`.
- Whether the staging site is public or indexed. Put it behind a password.
- Whether old URLs redirect, and what your page looked like before the redesign.
- What Google UK currently shows for "beehive scale". A general web search I ran returned mostly "best beehive scales" round-ups and a few product pages, but that is not a Google ranking check.

**After the fix**

1. In Search Console, run URL Inspection on the live address and use "Test live URL". Confirm indexing is allowed and the declared canonical is the `www` address.
2. Click "Request indexing".
3. Watch the Page indexing report for "Excluded by 'noindex' tag", and the Performance report for this page and "beehive scale". Recovery time and position cannot be promised.
