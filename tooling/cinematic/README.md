# Yix Pet Store — cinematic homepage source
This branch contains editable TypeScript and scoped Tailwind CSS. Do not connect this branch to Shopify; Shopify uses the compiled theme on `shopify-theme`.
- Run `npm ci`, then `npm run check` and `npm run build` from `tooling/cinematic`.
- Build outputs `assets/yix-cinema.js` and `assets/yix-cinema.css` at the repo root. Copy these outputs and `sections/yix-pet-home.liquid` to the Shopify-connected branch after review.
- No additional server, paid app or API token required. GSAP/ScrollTrigger is bundled locally; Tailwind is prefixed and preflight is omitted.
- Existing native Shopify products, collections and checkout remain unchanged. The pet finder builds a search URL rather than claiming AI recommendations; hotspots are category links for the stock concept image, and hidden for custom images.
- Native Shopify admin rendering and checkout still require live store testing.
