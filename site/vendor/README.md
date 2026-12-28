`anthropic-sdk.js` is `@anthropic-ai/sdk` 1.21.0 (MIT), bundled for the browser and served with the site so
that visitors' keys never touch third-party scripts. To update it:

    npm i --no-save @anthropic-ai/sdk@VERSION esbuild
    echo 'export { default } from "@anthropic-ai/sdk";' > entry.js
    npx esbuild entry.js --bundle --format=esm --platform=browser --minify --outfile=site/vendor/anthropic-sdk.js
    rm entry.js
