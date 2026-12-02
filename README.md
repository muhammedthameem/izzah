# Izzah Business Hub

React + TypeScript + Vite + Tailwind CSS working demo for Izzah Agencies.

## Run

`npm install` then `npm run dev`. Build: `npm run build`. Tests: `npm test`.

## Working demo

Dashboard KPIs and charts derive from synthetic sales records. Retail and wholesale sales validate stock and credit, deduct inventory, create invoices, update client balances, and add stock movements. Purchases create orders; confirmed receipt updates stock exactly once and recalculates average cost. Clients support partial payment collections with oldest-invoice allocation. Includes product creation, stock adjustments with reasons, suppliers, sales reports/CSV export, stock and payment alerts, demo staff records, business settings, theme switching, printable invoices and installable PWA assets.

Data persists in localStorage in this browser only. Export a JSON backup from Settings. Reset requires confirmation. All sample records and contacts are synthetic. Amounts shown as INR; demo pricing has no GST configured. Main location only. Payment recording does not process a payment.

## Boundaries

This is an interactive demo, not production financial software. User accounts, roles, invitations and login are visibly simulated. No passwords are collected and no invitations are sent. Local browser state is not an authorization boundary. Never enter real private business data here. Transactions are blocked while the browser reports offline. Static assets may cache; authenticated pages and API data are not cached; offline reload is not guaranteed. Real-device install/printing behavior still needs verification.

## Production implementation remaining

Connect Supabase Auth and tenant membership; create RLS-secured tables and immutable ledgers; move posting to transactional RPCs with row locking and idempotency; implement invitation Edge Function, recovery and SMTP; migrate to server-authoritative numeric calculations and realtime queries. Add GST policy, invoice numbering, unit conversion, locations/transfers, reservations, purchase billing/payables, returns/credit notes, granular roles, private uploads, audit history and server-generated reports. Run tenant-isolation, concurrency and reconciliation tests before real use. The attached workflow is the production specification; this demo does not claim to complete all its phases.
