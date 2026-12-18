// Bank of Zambia published mid-rates. Refresh together from the same date.
const currencyRates={
  asOf:'2026-12-17',
  sourceUrl:'https://www.boz.zm/',
  zmwPerCny:3.2563,
  zmwPerUsd:21.9463
};
if(typeof module!=='undefined'&&module.exports)module.exports=currencyRates;
if(typeof globalThis!=='undefined')globalThis.ChimwemweRates=currencyRates;
