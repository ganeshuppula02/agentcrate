Our main product page dropped out of Google about two weeks after the redesign went live on 3 November 2026. Before that it sat around position 6 for "beehive scale". The live address is https://www.hivemeter.example/products/beehive-scale. We sell to hobby beekeepers in the UK.

Our agency looked at it and sent three recommendations:

1. The page has no meta description, so write one.
2. Add FAQ schema so we get the expandable questions under our result.
3. Raise the keyword density of "beehive scale" to 2-3%.

Are they right? What should we fix, and in what order? This is the full HTML:

```html
<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="utf-8">
  <title>HiveMeter One | HiveMeter</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Weigh your hive without lifting it. HiveMeter One sends daily weights to your phone so you can spot swarms and low winter stores.">
  <meta property="og:title" content="HiveMeter One">
  <meta property="og:url" content="https://www.hivemeter.example/products/beehive-scale">
  <meta property="og:image" content="https://www.hivemeter.example/img/one-hero.jpg">
  <link rel="stylesheet" href="/assets/main.4f1c.css">
  <link rel="canonical" href="https://staging.hivemeter.example/products/beehive-scale">
  <meta name="robots" content="noindex, follow">
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "HiveMeter One",
    "image": "https://www.hivemeter.example/img/one-hero.jpg",
    "description": "Wireless scale for beehives.",
    "brand": { "@type": "Brand", "name": "HiveMeter" },
    "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "312" },
    "offers": {
      "@type": "Offer",
      "price": "129.00",
      "priceCurrency": "GBP",
      "availability": "https://schema.org/InStock"
    }
  }
  </script>
</head>
<body>
  <header>
    <a href="/"><img src="/img/logo.svg" alt="HiveMeter"></a>
    <nav>
      <a href="/products/beehive-scale">HiveMeter One</a>
      <a href="/guides">Guides</a>
      <a href="/support">Support</a>
    </nav>
  </header>
  <main>
    <h1>Know your hive. Without opening it.</h1>
    <img src="/img/one-hero.jpg" alt="">
    <p>HiveMeter One slides under a standard National or Langstroth hive and weighs it every hour. Check the app over breakfast instead of suiting up.</p>
    <p class="price">£149.00 <span>including UK delivery</span></p>
    <button id="buy">Add to basket</button>

    <h2>What the weight tells you</h2>
    <ul>
      <li>A sudden drop of 1.5 to 3 kg in spring often means a swarm has left.</li>
      <li>A steady rise in early summer shows a nectar flow, so you can add a super in time.</li>
      <li>A slow winter decline shows how fast stores are being used.</li>
    </ul>

    <h2>Specification</h2>
    <table>
      <tr><th>Capacity</th><td>120 kg</td></tr>
      <tr><th>Accuracy</th><td>+/- 100 g</td></tr>
      <tr><th>Battery</th><td>4 x AA, about 12 months</td></tr>
      <tr><th>Connection</th><td>Bluetooth, range about 30 m</td></tr>
      <tr><th>Weatherproofing</th><td>IP65</td></tr>
    </table>

    <h2>Questions</h2>
    <h3>Does it need Wi-Fi?</h3>
    <p>No. Readings are stored on the scale and sync by Bluetooth when your phone is within about 30 m.</p>
    <h3>Will it fit a WBC hive?</h3>
    <p>Not at the moment. It fits National and Langstroth floors.</p>

    <p>Want to learn more about winter feeding? <a href="/guides/winter-stores">Click here</a>.</p>
  </main>
  <footer>
    <p>HiveMeter Ltd, Hereford. <a href="/returns">30-day returns</a></p>
  </footer>
  <script src="/assets/app.91be.js" defer></script>
</body>
</html>
```
