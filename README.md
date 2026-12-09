# Mini Shopify — commerce foundation

Independent repository: `Tracy-maker/mini-shopify`. Migrated from the `mini-shopify` branch of `Tracy-maker/online-shop`. The original Online Shop remains unchanged. This is an educational, non-commercial prototype, not affiliated with Shopify.

## Architecture

Two React + TypeScript / Vite applications share one Express / Node.js API and one dedicated MongoDB database. The existing workspace layout is reused; no paid services, payment provider, email vendor or AI key is required. A merchant owns multiple stores. Every management request checks store ownership on the server and scopes product queries to that store. SKU is unique per store. Public catalogues expose only published stores and active products.

```text
admin (merchant workspace) :5173 ─┐
                                  ├─ REST API :4000 ─ MongoDB / mini_shopify
frontend (storefront)      :5174 ─┘
```

## Run locally (Node.js 22, Yarn Classic)

1. Install dependencies: `yarn install`.
2. Copy `backend/.env.example` to `backend/.env` and configure a dedicated MongoDB URI and fresh random JWT secret (32+ characters). The API explicitly selects database `mini_shopify`; it does not use the Online Shop environment variable names. Use a separate database user with access only to this database.
3. Start all three workspaces with `yarn dev`.
4. Open the merchant workspace at http://localhost:5173. Register a test merchant, create a store, add a product, publish the catalogue and open the storefront.
5. Use `yarn test` for domain tests and `yarn build` for the frontend builds.

For a hosted demo, configure `VITE_API_BASE` and `VITE_STOREFRONT_URL` for the admin build, `VITE_API_BASE` for the storefront build, and the API origin allowlist. A hosted deployment is not configured in this phase.

## Phase 1 scope

- Merchant registration and login, owner-only store switching and store creation.
- Generic catalogue, per-store SKU, stock, price in integer cents, product editing and archiving.
- Publish/unpublish and a public catalogue preview.
- No live payments, no placeholder AI chat, no fake order records or mandatory third-party services.
- Original fashion code is preserved in the original branch, not mixed into the new platform's runtime.

## Next phases

Order and cart flow with server-side pricing, transactional inventory and simulated payment; customer history, discounts and shipping; analytics from actual orders; simple JSON theme editor; role-based staff access; then integration with the existing Fashion and Flower storefronts. Add rate limiting, email/account recovery, integration tests and deployment configuration before public use. Do not use real customer data or payments at this stage.
