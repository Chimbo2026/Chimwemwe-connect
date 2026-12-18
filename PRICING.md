# Pricing configuration

Edit `src/data/pricing.json` after the owner confirms the terms. Set `model` to `flat`, `tiered`, or `onAdmission`. Leave it as the TODO value to show pricing on request.

For every published field, replace `value`, `sourceUrl` and `verifiedOn` with the confirmed value, a public HTTPS source, and a date in YYYY-MM-DD format. Set `modelSource` for the selected model as well.

- Flat uses `flat.amountCny` and `flat.includes` (a list of strings).
- Tiered uses `tiered.tiers` (a list of objects with `label`, `priceRange` and `includes`).
- On admission uses `onAdmission.freeUntil`, `feeCny`, `refundPolicy` and `includes`.
- Shared fields cover service scope, payment timing, exclusions, refunds and payment instructions for Zambia and Malawi.

The WhatsApp button uses the verified international digits in `src/data/company.js`. Keep the placeholder until the owner confirms the number.

Run `npm run build` and `node scripts/test-pricing.cjs` after updating the configuration.
