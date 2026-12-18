# University data

The editable source is `src/data/universities.js`. It contains university records and shared planning assumptions. The build derives year-one ranges, the highest-tuition/cheapest-room comparison value and calculator scenarios. Unknown values are null. The existing ranges remain visible.

1. Run `npm run export:csv` to create `exports/universities.csv`.
2. Edit it in a spreadsheet. Keep IDs stable. Structured columns such as awards, rooms, programs and calculator scenarios contain JSON; preserve their syntax. Blank numeric cells mean unpublished.
3. Run `npm run import:csv -- exports/universities.csv`.
4. Run `npm test` and `npm run build`. Review the generated `dist/index.html` and official sources before publishing.

The CSV covers university records. Shared site assumptions remain in `siteFacts` in the data file. The export is a working copy and is ignored by Git. Review scholarship eligibility, source URLs and verification dates when updating records.

The frontend uses a dependency-free Node build. Serve `dist` locally after building. Firebase Hosting builds `dist` before deployment. University markup templates live in `src/templates`; numerical values are rendered from the data file.

For mobile checks, build and run `node scripts/browser-check.cjs` with Chrome installed. Set `CHROME_PATH` if Chrome is elsewhere.
