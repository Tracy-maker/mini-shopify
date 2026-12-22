# Yix Pet Store — cinematic homepage and 3D studio
Use `shopify-theme` as the Shopify connected theme. This branch contains the editable TypeScript, scoped Tailwind CSS, and dependency lockfile.
- Run `npm ci`, `npm run check`, and `npm run build` from `tooling/cinematic`. The outputs are `assets/yix-cinema.js`, `assets/yix-cinema.css`, and `assets/yix-product-3d.js` at the repository root.
- GSAP/ScrollTrigger and Three.js are bundled locally; no CDN runtime, API key, server, or paid app is needed. Tailwind utilities are prefixed.
- The scroll film has three chapters. The hero remains unobstructed photography; the separate design studio presents an original procedural WebGL bowl and supports drag, keyboard rotation, three finish previews, exploded construction and reset. The render loop only runs when visible and while a change is settling; reduced motion uses immediate updates. Static imagery remains for WebGL failure.
- Enable/disable the studio, edit the copy and optionally link a real Shopify product in the section settings. The illustrative colours are not actual purchasable variants; use a real product and verified variant mapping before making such a claim.
- Native product list, cart and checkout are unchanged. The finder uses real Shopify search URLs.
- Tested in local rendered Liquid harness at 1440 and 390 px, including reduced motion and WebGL-disabled fallback. Live Shopify sync and native checkout still need verification.
