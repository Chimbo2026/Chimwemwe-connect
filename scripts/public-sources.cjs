const fs=require('node:fs'), path=require('node:path');
function cleanPublicSources(root) {
  for(const entry of fs.readdirSync(root,{withFileTypes:true})) {
    const file=path.join(root,entry.name);
    if(entry.isDirectory()) cleanPublicSources(file);
    else if(file.endsWith('.html')) {
      const original=fs.readFileSync(file,'utf8');
      const result=original.replace(/<a\b[^>]*\bhref=""[^>]*>[\s\S]*?<\/a>/gi,'');
      if(result!==original) fs.writeFileSync(file,result);
    }
  }
}
module.exports={cleanPublicSources};
