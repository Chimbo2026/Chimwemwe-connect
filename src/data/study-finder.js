(function(root){
  const fields={tech:'Computing & engineering',business:'Business & economics',agri:'Agriculture & environment',media:'Media & creative arts',education:'Education'};
  const patterns={
    tech:/computer|software|engineering|architecture|technology|hydro|safety|urban planning|informatics|artificial intelligence/i,
    business:/econom|trade|finance|business|account|management|commerce/i,
    agri:/agricultur|forest|horticultur|environment|food|tea science/i,
    media:/media|communication|design|film|art|journalism/i,
    education:/education|teaching|pedagogy/i
  };
  const generic=/^(?:.*(?:-taught programs|undergraduate programs)|technology, computing, engineering|business, finance, economics|science, engineering, arts|education, computing, business)$/i;
  function estimate(u){return u.tuition?.min!=null&&u.tuition?.max!=null&&u.dorm?.minAnnual!=null&&u.dorm?.maxAnnual!=null?{min:u.tuition.min+u.dorm.minAnnual,max:u.tuition.max+u.dorm.maxAnnual}:null;}
  function universities(list,profile){
    return list.filter(u=>{
      const cost=estimate(u);
      return (!profile.field||u.fields.includes(profile.field)) &&
        (!profile.budget||cost&&cost.min<=Number(profile.budget)) &&
        (!profile.language||u.teachingLanguage===profile.language||u.teachingLanguage==='both'||u.teachingLanguage==='unknown');
    }).sort((a,b)=>(estimate(a)?.min??Infinity)-(estimate(b)?.min??Infinity));
  }
  function programs(list,profile){
    if(!profile.field)return [];
    const groups=universities(list,profile).map(u=>{
      const seen=new Set();
      return u.programs.filter(p=>{
        const name=p.name.toLowerCase();
        if(seen.has(name)||generic.test(p.name)||!patterns[profile.field]?.test(p.name)||
          (profile.language&&p.language!==(profile.language==='en'?'English':'Chinese')&&p.language!=='Confirm with university'))return false;
        seen.add(name);return true;
      }).map(p=>({university:u,program:p}));
    });
    const results=[];
    for(let i=0;groups.some(g=>g.length>i);i++)for(const group of groups)if(group[i])results.push(group[i]);
    return results;
  }
  function daysUntil(date,now=new Date()){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return null;
    const target=Date.parse(date+'T00:00:00Z');
    if(!Number.isFinite(target)||new Date(target).toISOString().slice(0,10)!==date)return null;
    const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    return Math.round((target-today)/86400000);
  }
  const api={fields,estimate,universities,programs,daysUntil};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.ChimwemweFinder=api;
})(globalThis);
