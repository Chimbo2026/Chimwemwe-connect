const pattern=/(?:¥|RMB\s+)([\d,]+)(?:\s*[–-]\s*(?:¥|RMB\s+)?([\d,]+))?/g;
function annotate(html){
  let skip=0,option=false;
  return html.split(/(<[^>]*>)/g).map(part=>{
    if(part.startsWith('<')){
      if(/^<(script|style)\b/i.test(part))skip++;
      if(/^<\/(script|style)>/i.test(part))skip=Math.max(0,skip-1);
      if(/^<option\b/i.test(part))option=true;
      if(/^<\/option>/i.test(part))option=false;
      return part;
    }
    if(skip)return part;
    if(option)return part;
    return part.replace(/\s*\(~\$[\d,–-]+\)/g,'').replace(pattern,(_,a,b)=>{
      const nums=[a,b].filter(Boolean).map(x=>Number(x.replaceAll(',','')));
      return '<span data-cny="'+nums.join(',')+'">'+nums.map(n=>'¥'+n.toLocaleString('en-US')).join('–')+'</span>';
    });
  }).join('');
}
module.exports={annotate};
