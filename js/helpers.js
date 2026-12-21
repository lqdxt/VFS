/* ---------- helpers ---------- */
const fmtSize=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
const fmtDate=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${String(d.getFullYear()).slice(2)}`};
const ext=n=>(n.split('.').pop()||'').toLowerCase();
const MIME={html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',txt:'text/plain',md:'text/plain',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',ico:'image/x-icon',mp3:'audio/mpeg',mp4:'video/mp4',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf'};
const mime=p=>MIME[ext(p)]||'application/octet-stream';
const TEXT=new Set(['html','htm','css','js','mjs','json','txt','md','svg','xml','csv','lua','py','ts','env','yml','yaml','ini','sh']);
const isText=n=>TEXT.has(ext(n));
const ICON={html:['fa-brands fa-html5','#e44d26'],htm:['fa-brands fa-html5','#e44d26'],css:['fa-brands fa-css3-alt','#2965f1'],js:['fa-brands fa-js','#f7df1e'],mjs:['fa-brands fa-js','#f7df1e'],ts:['fa-solid fa-file-code','#3178c6'],json:['fa-solid fa-file-code','#cbcb41'],md:['fa-brands fa-markdown','#d5d8ee'],py:['fa-brands fa-python','#3776ab'],lua:['fa-solid fa-moon','#4f8cff'],svg:['fa-solid fa-bezier-curve','#ffb13b'],txt:['fa-solid fa-file-lines','#94a3b8'],env:['fa-solid fa-gear','#94a3b8'],zip:['fa-solid fa-file-zipper','#f59e0b'],mp3:['fa-solid fa-file-audio','#34d399'],mp4:['fa-solid fa-file-video','#f472b6']};
['png','jpg','jpeg','gif','webp','ico'].forEach(e=>ICON[e]=['fa-solid fa-file-image','#a78bfa']);
const iconFor=(n,dir)=>{const [c,col]=dir?['fa-solid fa-folder','#38bdf8']:(ICON[ext(n)]||['fa-solid fa-file','#94a3b8']);return `<i class="ic ${c}" style="color:${col}"></i>`};
const res=(base,rel)=>{rel=rel.split(/[?#]/)[0];let parts=(rel[0]==='/'?rel:base.replace(/[^/]*$/,'')+rel).split('/'),o=[];for(const s of parts){if(s==='..')o.pop();else if(s&&s!=='.')o.push(s)}return '/'+o.join('/')};
const totalSize=()=>Object.values(S.files).reduce((a,f)=>a+(f.bin?Math.floor(f.c.length*.75):new Blob([f.c]).size),0);
function log(t,m){logs.push({t,m,ts:new Date().toLocaleTimeString()});if(logs.length>500)logs.shift();if(tab==='Console')drawLog()}
const envAll=()=>({SERVER_PORT:String(S.port),STARTUP_FILE:S.startup,...S.env});
