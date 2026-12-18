const fs = require('node:fs');
const path = require('node:path');
const dataPath = path.resolve(__dirname, '../src/data/universities.js');
const { rawRecords } = require(dataPath);
const fields = ['id','key','name','shortName','city','province','field','fields','teachingLanguage','tuitionMin','tuitionMax','roomTypes','awards','extras','conditions','sourceUrl','links','verifiedOn','monthsPerYear','notes','guideYear','intakeYear','offers','rowFields','scholarshipTypes','calculator','facts','programs'];
const jsonFields = new Set(['fields','roomTypes','awards','extras','conditions','links','calculator','facts','programs']);
const numberFields = new Set(['tuitionMin','tuitionMax','monthsPerYear','guideYear','intakeYear']);
const quote = x => '"' + String(x ?? '').replaceAll('"','""') + '"';
function parseCSV(text) {
  const rows=[]; let row=[], cell='', quoted=false;
  for (let i=0;i<text.length;i++) {
    const c=text[i];
    if (quoted) {
      if (c==='"' && text[i+1]==='"') {cell+='"';i++}
      else if (c==='"') quoted=false;
      else cell+=c;
    } else if (c==='"') quoted=true;
    else if (c===',') {row.push(cell);cell=''}
    else if (c==='\n') {row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell=''}
    else cell+=c;
  }
  if (quoted) throw Error('Unclosed CSV quote');
  if (cell || row.length) {row.push(cell.replace(/\r$/,''));rows.push(row)}
  return rows;
}
const mode=process.argv[2];
const file=path.resolve(process.argv[3] || 'exports/universities.csv');
if (mode==='export') {
  const rows=rawRecords.map(u=>fields.map(k=>{
    const v=k==='tuitionMin'?u.tuition.min:k==='tuitionMax'?u.tuition.max:k==='roomTypes'?u.dorm.roomTypes:u[k];
    return jsonFields.has(k)?JSON.stringify(v):v;
  }));
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,[fields,...rows].map(row=>row.map(quote).join(',')).join('\n')+'\n');
  console.log(file);
} else if (mode==='import') {
  const rows=parseCSV(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  const header=rows.shift();
  if (fields.some(f=>!header.includes(f))) throw Error('Missing required columns');
  const records=rows.filter(r=>r.some(Boolean)).map(row=>{
    const o={};
    for (const k of fields) {
      const v=row[header.indexOf(k)] ?? '';
      o[k]=jsonFields.has(k)?JSON.parse(v):numberFields.has(k)?(v===''?null:Number(v)):k==='offers'?v==='true':v;
    }
    const {tuitionMin,tuitionMax,roomTypes,...rest}=o;
    if (!rest.id || !rest.key || !rest.name || (tuitionMin!=null && (!Number.isFinite(tuitionMin) || tuitionMin>tuitionMax))) throw Error('Invalid university: '+rest.id);
    const annual=roomTypes.map(r=>r.annual);
    return {...rest,tuition:{min:tuitionMin,max:tuitionMax,currency:'CNY',basis:'per year'},dorm:{minAnnual:annual.length?Math.min(...annual):null,maxAnnual:annual.length?Math.max(...annual):null,roomTypes}};
  });
  if (new Set(records.map(r=>r.key)).size!==records.length || new Set(records.map(r=>r.id)).size!==records.length) throw Error('Duplicate IDs');
  const source=fs.readFileSync(dataPath,'utf8');
  const start=source.indexOf('const records = '), end=source.indexOf(';\nfunction discountedTuition',start);
  if (start<0 || end<0) throw Error('Data markers missing');
  fs.writeFileSync(dataPath,source.slice(0,start)+'const records = '+JSON.stringify(records,null,2)+source.slice(end));
  console.log('Imported '+records.length+' universities. Run npm test and npm run build.');
} else throw Error('Use export or import');
