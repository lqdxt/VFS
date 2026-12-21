/* ---------- files ---------- */
function list(){
 const o={};
 const add=(p,dir,f)=>{if(!p.startsWith(cwd)||p===cwd)return;const rest=p.slice(cwd.length),seg=rest.split('/')[0];
  if(rest.includes('/')||dir)o[seg+'/']={n:seg,dir:true,p:cwd+seg+'/'};else o[seg]={n:seg,dir:false,p,f}};
 S.dirs.forEach(d=>add(d,true));Object.entries(S.files).forEach(([p,f])=>add(p,false,f));
 return Object.values(o).sort((a,b)=>b.dir-a.dir||a.n.localeCompare(b.n));
}
function addFile(p,c,bin){S.files[p]={c,bin:!!bin,m:Date.now()};}
function del(paths){paths.forEach(p=>{if(p.endsWith('/')){Object.keys(S.files).filter(k=>k.startsWith(p)).forEach(k=>delete S.files[k]);S.dirs=S.dirs.filter(d=>!d.startsWith(p))}else delete S.files[p]});sel.clear();save();draw()}
function rename(p){
 const old=p.split('/').filter(Boolean).pop(),n=prompt('New name',old);if(!n||n===old)return;
 const base=p.replace(/[^/]*\/?$/,''),np=base+n.replace(/^\/+/,'');
 if(p.endsWith('/')){const q=np+'/';Object.keys(S.files).filter(k=>k.startsWith(p)).forEach(k=>{S.files[q+k.slice(p.length)]=S.files[k];delete S.files[k]});S.dirs=S.dirs.map(d=>d.startsWith(p)?q+d.slice(p.length):d)}
 else{S.files[np]=S.files[p];delete S.files[p]}
 save();draw();
}
function dl(p){const f=S.files[p];const b=f.bin?dataBlob(f.c):new Blob([f.c]);const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=p.split('/').pop();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),999)}
$('#up').onchange=async e=>{
 for(const f of e.target.files){const p=cwd+f.name;
  await new Promise(r=>{const fr=new FileReader();fr.onload=()=>{addFile(p,fr.result,!isText(f.name));r()};isText(f.name)?fr.readAsText(f):fr.readAsDataURL(f)});
  log('k','Uploaded '+p)}
 e.target.value='';save();draw();
};
function exportP(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=S.name.replace(/\W+/g,'-')+'.vfs.json';a.click()}
