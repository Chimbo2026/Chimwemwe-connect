(() => {
  const rates=globalThis.ChimwemweRates;
  const factors={RMB:1,USD:rates.zmwPerCny/rates.zmwPerUsd,ZMW:rates.zmwPerCny};
  const symbols={RMB:'¥',USD:'US$',ZMW:'K'};
  let code='RMB';
  try { const saved=localStorage.getItem('chim-currency'); if(saved in factors)code=saved; } catch {}
  const format=(n,c=code)=>symbols[c]+Math.round(n*factors[c]).toLocaleString('en-US');
  const range=(values,c=code)=>values.map(n=>format(n,c)).join('–');
  globalThis.ChimwemweCurrency={format,range,factors,get code(){return code;}};
  function update(){
    document.querySelectorAll('[data-cny]').forEach(el=>{
      el.textContent=range(el.dataset.cny.split(',').map(Number));
    });
    document.querySelectorAll('option[data-cny-label]').forEach(el=>{
      const original=el.dataset.cnyLabel;
      el.textContent=original.replace(/(?:¥|RMB\s+)([\d,]+)(?:[–-](?:¥|RMB\s+)?([\d,]+))?/g,(_,a,b)=>range([a,b].filter(Boolean).map(x=>Number(x.replaceAll(',','')))));
    });
    const local=document.getElementById('offer-currency');
    if(local&&local.value!==code){local.value=code;local.dispatchEvent(new Event('change'));}
    document.dispatchEvent(new CustomEvent('chim-currency-change',{detail:code}));
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const select=document.getElementById('site-currency');
    if(!select)return;
    document.querySelectorAll('option').forEach(el=>{
      if(/(?:¥|RMB\s+)[\d,]+/.test(el.textContent))el.dataset.cnyLabel=el.textContent;
    });
    select.value=code;
    select.closest('.shell-currency').hidden=false;
    select.addEventListener('change',()=>{
      code=select.value;
      try{localStorage.setItem('chim-currency',code);}catch{}
      update();
    });
    update();
  });
})();
