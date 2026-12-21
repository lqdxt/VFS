/* ---------- server ---------- */
function start(){
 if(running)return;
 log('i','Starting virtual server…');
 if(!S.files['/'+S.startup.replace(/^\//,'')]){log('e',`Startup file "${S.startup}" not found. Add it in Files or change it in Settings.`);return}
 running=true;t0=Date.now();reqs=0;
 log('k',`Listening on http://localhost:${S.port}`);
 go('/'+S.startup.replace(/^\//,''));chrome();if(tab==='View'||tab==='Console')draw();
}
function stop(){
 if(!running)return;running=false;view={path:'',url:''};killUrls();
 log('w','Server stopped.');chrome();draw();
}
function killUrls(){made.forEach(u=>URL.revokeObjectURL(u));made=[]}
const mkUrl=b=>{const u=URL.createObjectURL(b);made.push(u);return u};
const dataBlob=u=>{const [h,d]=u.split(','),m=h.match(/:(.*?);/)[1],b=atob(d),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m})};
function hit(p,code=200){reqs++;log(code===200?'m':'e',`GET ${p} ${code}`)}
function go(path){
 if(!running)return;
 killUrls();
 if(path.endsWith('/'))path+='index.html';
 let f=S.files[path];
 if(!f){hit(path,404);view={path,url:mkUrl(new Blob([`<body style="font:18px system-ui;padding:40px;background:#101226;color:#eee"><h1>404</h1><p>${esc(path)} isn't in the virtual file system.</p>`],{type:'text/html'}))};return paint()}
 hit(path);
 const cache={};
 const blobFor=p=>{if(cache[p])return cache[p];const g=S.files[p];hit(p);let b;
  if(g.bin)b=dataBlob(g.c);else{let t=g.c;if(ext(p)==='css')t=t.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(m,q,u)=>{if(/^(data:|https?:|#)/.test(u))return m;const r=res(p,u);return S.files[r]?`url("${blobFor(r)}")`:m});b=new Blob([t],{type:mime(p)})}
  return cache[p]=mkUrl(b)};
 if(ext(path)==='html'||ext(path)==='htm'){
  const doc=new DOMParser().parseFromString(f.c,'text/html');
  doc.querySelectorAll('[src],[href]').forEach(el=>{for(const a of['src','href']){const v=el.getAttribute(a);if(!v||/^(https?:|\/\/|data:|blob:|#|mailto:|javascript:)/i.test(v))continue;const r=res(path,v);if(!S.files[r])continue;
   if(el.tagName==='A'){el.setAttribute('href','#');el.dataset.vfs=r}else el.setAttribute(a,blobFor(r))}});
  const s=doc.createElement('script');
  s.textContent=`window.process={env:${JSON.stringify(envAll()).replace(/</g,'\\u003c')}};addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-vfs]');if(a){e.preventDefault();parent.postMessage({vfs:a.dataset.vfs},'*')}});['log','info','warn','error'].forEach(function(k){var o=console[k];console[k]=function(){o.apply(console,arguments);parent.postMessage({log:k,msg:[].map.call(arguments,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')}});addEventListener('error',function(e){parent.postMessage({log:'error',msg:e.message+' (line '+e.lineno+')'},'*')})`;
  doc.head.prepend(s);
  view={path,url:mkUrl(new Blob(['<!doctype html>'+doc.documentElement.outerHTML],{type:'text/html'}))};
 }else view={path,url:blobFor(path)};
 paint();
}
function paint(){const fr=$('#fr');if(fr)fr.src=view.url;const a=$('#path');if(a)a.value=view.path;if(tab==='Console')stats()}
addEventListener('message',e=>{const d=e.data||{};if(d.vfs)go(d.vfs);if(d.log)log(d.log==='error'?'e':d.log==='warn'?'w':'i','[page] '+d.msg)});
