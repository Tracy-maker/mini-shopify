# Yix Pet Store | Shopify Theme

A genuine Shopify Online Store theme project and hands-on cross-border pet-retail case study, based on the store-exported **Horizon** theme. The project demonstrates theme customisation and how a merchant can manage a real storefront, rather than recreating Shopify's commerce backend.

- Development store: `yix-pet-store.myshopify.com` (private development; not a live commercial launch).
- `shopify-theme`: connected theme development and preview. Shopify editor changes may be committed back to this branch.
- `main`: reviewed stable theme snapshot. Both branches contain native Shopify theme directories; no MongoDB, Express, React admin or old demo server.

## Theme v0.2 — Yix Pet Atelier

A quiet-luxury, chapter-based storefront with interactive dog/cat editorial scenes, a three-step companion-and-routine shopping guide, real Shopify search links, a brand story, native collection filters, product galleries, 3D media support, shopping bag, search, contact and content templates. The theme includes a conditional product-details section for merchant-provided dimensions, materials and care metafields, and an optional About template. It does not create store pages or product records automatically. Categories link to the selected real Shopify collection, with native product search as a fallback. The editorial concept lifestyle image is AI-generated brand direction, not a photograph of actual merchandise. The merchant can replace it in the theme editor. Product cards retain real Shopify data only. Real products, inventory, prices and checkout are controlled in Shopify Admin; no sample order or claim of a real sale.

## Architecture

| Layer | Current implementation |
| --- | --- |
| Presentation | Shopify Liquid, JSON templates, sections and blocks; HTML, CSS and Horizon JavaScript modules |
| Interaction | Responsive grid, native links, accessible custom-element companion finder, progressive chapter transitions and reduced-motion support |
| Commerce | Shopify-managed products, collections, inventory, cart, customer accounts and checkout |
| Product media | Horizon product galleries support native Shopify-hosted 3D model and XR rendering when actual model media is uploaded; no model uploaded or verified yet |
| Deployment | Shopify GitHub native theme integration; no custom database or external hosting required |
| Quality | Shopify theme structure, schema and Liquid checks; theme editor preview on mobile and desktop |

TypeScript and Tailwind CSS are optional development tools, not requirements of a Shopify theme. If adopted for a later feature, compile the source to browser-ready JS/CSS and keep the connected branch in Shopify's supported directory layout; Shopify does not run a custom npm build from a connected theme. Do not load Tailwind or Three.js from a third-party CDN just to claim a modern tech stack. Native Shopify 3D is preferable for actual product models.

## Development and verification

1. In Shopify Admin, open **Online Store → Themes** and locate the GitHub-connected `shopify-theme` theme. Use Customize or Preview, not Publish.
2. In the Home template edit **Yix Pet Store home** to set a hero photograph, text, and real collections. Configure the native Horizon product section from your catalogue.
3. Review desktop and mobile, keyboard navigation, real product links, cart and empty states. Test 3D only after uploading a suitable model as product media. Never use real payment for a development-store test.
4. For local source checks, use the official Shopify CLI `shopify theme check` from the repository root. Keep the theme's eight standard root directories intact.
5. Verify a GitHub commit appears in the Shopify theme card; after saving a minor editor change, ensure the corresponding Shopify-generated commit appears on `shopify-theme`. Review and merge only tested source changes to `main`.

No paid themes, apps, external model services, billing or payment configuration are required for this starter theme. Actual business launch, production pricing, shipping, taxes and payment setup are separate future decisions.

References: [Shopify theme architecture](https://shopify.dev/docs/storefronts/themes/architecture), [GitHub integration](https://shopify.dev/docs/storefronts/themes/tools/github), [Theme Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check), [product media](https://shopify.dev/docs/storefronts/themes/product-merchandising/media/support-media).

### Merchant setup remaining
Create an About page and assign the `page.about` template, set the Contact page to `page.contact`, curate real dog/cat/play/rest/walk collections and configure the main menu. Add actual product media and optional `custom.materials`, `custom.dimensions`, and `custom.care_instructions` metafields. The guided search uses native Shopify catalogue queries; no product recommendations or stock are fabricated.
