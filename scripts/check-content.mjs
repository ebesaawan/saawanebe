import {readFile,readdir,access} from 'node:fs/promises';
const supported=new Set(['section','text','image','image_text','comparison','gallery','columns','metrics','video']);
for(const file of await readdir('content/case-studies')){
 if(!file.endsWith('.json'))continue;
 const p=JSON.parse(await readFile('content/case-studies/'+file,'utf8'));
 if(!p.name||!p.title||!p.summary||!Array.isArray(p.sections))throw Error('Invalid project: '+file);
 for(const b of p.sections){if(!supported.has(b._block))throw Error(file+' unsupported block '+b._block);if(b._block==='section'&&!b.title)throw Error(file+' missing section title');
 for(const v of [...(b.visuals||[]),b.visual,b.before,b.after].filter(Boolean)){if(!v.image&&!v.source)throw Error(file+' missing image');if(v.image?.startsWith('/uploads/'))await access('public'+v.image);}
 }
 for(const image of [p.cover?.image,p.cover?.secondary_image])if(image?.startsWith('/uploads/'))await access('public'+image);
 console.log(file+': '+p.sections.length+' blocks');
}
