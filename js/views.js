/* ---------- views ---------- */
function stats(){
 const g=id=>document.getElementById(id);if(!g('s1'))return;
 g('s1').textContent=reqs;g('s2').textContent=Object.keys(S.files).length;g('s3').textContent=fmtSize(totalSize());
 g('s4').textContent=running?S.port:'-';
 const u=Math.floor((Date.now()-t0)/1000);g('s5').textContent=running?`${Math.floor(u/3600)}h ${Math.floor(u%3600/60)}m ${u%60}s`:'-';
}
function drawLog(){
 const el=$('#log');if(!el)return;const near=el.scrollHeight-el.scrollTop-el.clientHeight<40;
 const tag={i:'[i]',k:'[✓]',w:'[!]',e:'[✗]',m:'[→]',c:'$',o:''};
 el.innerHTML=logs.filter(l=>!filter||l.m.toLowerCase().includes(filter)).map(l=>`<div>${tag[l.t]?`<span class="t ${l.t}">${tag[l.t]}</span> `:''}${esc(l.m)||'&nbsp;'}</div>`).join('');
 if(near)el.scrollTop=el.scrollHeight;stats();
}
function draw(){
 closeMenu();const m=$('#main');
 if(tab==='Console'){
  m.innerHTML=`<div class="card stats"><div><small>Requests</small><b id="s1"></b></div><div><small>Files</small><b id="s2"></b></div><div><small>Storage</small><b id="s3"></b></div><div style="grid-column:span 1"><small>Port</small><b id="s4"></b></div><div style="grid-column:span 2"><small>Uptime</small><b id="s5"></b></div></div>
  <div class="card con"><div class="ch"><h2>Console</h2><span class="d">${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}</span>
  <button class="ib" id="c1" title="Search"><i class="fa-solid fa-magnifying-glass"></i></button><button class="ib" id="c2" title="Clear"><i class="fa-regular fa-trash-can"></i></button><button class="ib" id="c3" title="Copy"><i class="fa-regular fa-copy"></i></button><button class="ib" id="c4" title="Download"><i class="fa-solid fa-download"></i></button></div>
  ${showSearch?'<div class="srch"><input id="cs" placeholder="Filter log" value="'+esc(filter)+'"></div>':''}<div class="log" id="log"></div><form class="cmd" id="cf"><input id="ci" placeholder="Type a command: ll, npm install, node -v" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Command"><button class="btn g" type="submit">Run</button></form></div>`;
  $('#c1').onclick=()=>{showSearch=!showSearch;if(!showSearch)filter='';draw()};
  if(showSearch){$('#cs').oninput=e=>{filter=e.target.value.toLowerCase();drawLog()};$('#cs').focus()}
  $('#c2').onclick=()=>{logs=[];drawLog()};
  const txt=()=>logs.map(l=>`${l.ts} ${l.m}`).join('\n');
  $('#c3').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(txt());
  $('#c4').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt()]));a.download='console.log';a.click()};
  drawLog();
  $('#cf').onsubmit=e=>{e.preventDefault();const i=$('#ci'),t=i.value;i.value='';runCmd(t)};
  $('#ci').onkeydown=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();hi=Math.max(0,Math.min(hist.length,hi+(e.key==='ArrowUp'?-1:1)));e.target.value=hist[hi]||''}};
 }
 else if(tab==='Files'){
  const items=list(),crumbs=cwd.split('/').filter(Boolean);
  m.innerHTML=`<div class="card"><div class="ch"><button class="ib" id="f0" title="New folder"><i class="fa-solid fa-folder-plus"></i></button><h2>Files</h2><span class="d"></span>
  ${sel.size?`<button class="ib" id="fd" title="Delete selected" style="color:var(--err)"><i class="fa-regular fa-trash-can"></i></button>`:''}
  <button class="ib" id="f1" title="New file"><i class="fa-solid fa-file-circle-plus"></i></button><button class="ib" id="f2" title="Upload"><i class="fa-solid fa-arrow-up-from-bracket"></i></button></div>
  <div class="crumb"><a data-c="/">root</a>${crumbs.map((c,i)=>` / <a data-c="/${crumbs.slice(0,i+1).join('/')}/">${esc(c)}</a>`).join('')}</div>
  <div class="row h"><input type="checkbox" id="all" aria-label="Select all"><span style="width:24px"></span><span class="nm">Name</span><span class="sz">Size</span><span class="md">Modified</span><span style="width:38px"></span></div>
  ${cwd!=='/'?`<div class="row"><span style="width:22px"></span><i class="ic fa-solid fa-turn-up" style="color:var(--mut)"></i><span class="nm" data-up>..</span><span style="width:38px"></span></div>`:''}
  ${items.map(x=>`<div class="row" data-p="${esc(x.p)}"><input type="checkbox" ${sel.has(x.p)?'checked':''} aria-label="Select ${esc(x.n)}">${iconFor(x.n,x.dir)}<span class="nm" data-open>${esc(x.n)}</span><span class="sz">${x.dir?'-':fmtSize(x.f.bin?Math.floor(x.f.c.length*.75):new Blob([x.f.c]).size)}</span><span class="md">${x.dir?'':fmtDate(x.f.m)}</span><button class="ib" data-menu aria-label="Actions"><i class="fa-solid fa-ellipsis"></i></button></div>`).join('')}
  ${items.length?'':'<div class="empty"><i class="fa-regular fa-folder-open"></i>This folder is empty. Create or upload a file to get started.</div>'}</div>`;
  $('#f0').onclick=()=>{const n=prompt('Folder name');if(n){S.dirs.push(cwd+n.replace(/^\/+|\/+$/g,'')+'/');save();draw()}};
  $('#f1').onclick=()=>{const n=prompt('File name (e.g. page.html)');if(n){addFile(cwd+n.replace(/^\/+/,''),'');save();edit(cwd+n.replace(/^\/+/,''));draw()}};
  $('#f2').onclick=()=>$('#up').click();
  if($('#fd'))$('#fd').onclick=()=>confirm(`Delete ${sel.size} item(s)?`)&&del([...sel]);
  $('#all').onchange=e=>{sel=e.target.checked?new Set(items.map(x=>x.p)):new Set();draw()};
  m.querySelectorAll('.crumb a').forEach(a=>a.onclick=()=>{cwd=a.dataset.c;sel.clear();draw()});
  m.onclick=e=>{
   const row=e.target.closest('.row');if(!row)return;
   if(e.target.dataset.up!==undefined){cwd=cwd.replace(/[^/]+\/$/,'');sel.clear();return draw()}
   const p=row.dataset.p;if(!p)return;
   if(e.target.type==='checkbox'&&e.target.id!=='all'){e.target.checked?sel.add(p):sel.delete(p);return draw()}
   if(e.target.dataset.open!==undefined){if(p.endsWith('/')){cwd=p;sel.clear();draw()}else edit(p);return}
   const b=e.target.closest('[data-menu]');if(b)menu(b,[...(p.endsWith('/')?[]:[['fa-pen-to-square','Edit',()=>edit(p)],['fa-eye','Open in View',()=>{tab='View';chrome();draw();running?go(p):log('w','Start the server first.')}],['fa-download','Download',()=>dl(p)]]),['fa-i-cursor','Rename',()=>rename(p)],['fa-trash','Delete',()=>confirm('Delete '+p+'?')&&del([p])]]);
  };
 }
 else if(tab==='Environment'){
  const sys=[['SERVER_PORT',String(S.port)],['STARTUP_FILE',S.startup]];
  m.onclick=null;
  m.innerHTML=`<div class="card"><div class="ch" style="flex-wrap:wrap"><h2 style="width:100%">Environment variables</h2><div class="seg"><button class="${envRaw?'':'on'}" data-r="0">Table</button><button class="${envRaw?'on':''}" data-r="1">Raw .env</button></div><button class="btn" id="ea">Add variable</button></div>
  ${envRaw?`<div class="set"><textarea id="er" style="height:200px;font:14px/1.6 var(--mono)" spellcheck="false">${esc(Object.entries(S.env).map(([k,v])=>k+'='+v).join('\n'))}</textarea><div class="acts"><button class="btn" id="es">Save .env</button></div></div>`:
  `<div class="envr" style="color:var(--mut)"><span>Key</span><span>Value</span><span></span></div>`+
  sys.map(([k,v])=>`<div class="envr"><code><i class="fa-solid fa-lock lk"></i>${k}</code><span style="font:15px var(--mono);color:#c9ccea">${esc(v)}</span><button class="ib" data-cp="${esc(v)}" aria-label="Copy"><i class="fa-regular fa-copy"></i></button></div>`).join('')+
  Object.entries(S.env).map(([k,v])=>`<div class="envr"><code>${esc(k)}</code><span style="font:15px var(--mono);color:#c9ccea;word-break:break-all">${esc(v)}</span><button class="ib" data-rm="${esc(k)}" aria-label="Remove"><i class="fa-regular fa-trash-can"></i></button></div>`).join('')}
  <div class="note">System variables are managed automatically from Settings. Your variables are available to pages as <code style="font-family:var(--mono)">process.env</code>.</div></div>`;
  m.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{envRaw=b.dataset.r==='1';draw()});
  $('#ea').onclick=()=>{const k=prompt('Variable name');if(!k)return;const v=prompt('Value for '+k)||'';S.env[k.trim()]=v;save();draw()};
  m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{delete S.env[b.dataset.rm];save();draw()});
  m.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(b.dataset.cp));
  if($('#es'))$('#es').onclick=()=>{const o={};$('#er').value.split('\n').forEach(l=>{const i=l.indexOf('=');if(i>0)o[l.slice(0,i).trim()]=l.slice(i+1).trim()});S.env=o;save();draw()};
 }
 else if(tab==='View'){
  m.onclick=null;
  if(!running){m.innerHTML=`<div class="card"><div class="empty"><i class="fa-solid fa-power-off"></i>The server is stopped. Start it to preview your site here.<br><br><button class="btn" id="vs">Start server</button></div></div>`;$('#vs').onclick=start;return}
  m.innerHTML=`<div class="card"><div class="bar"><button class="ib" id="vb" title="Reload"><i class="fa-solid fa-rotate-right"></i></button><div class="addr">localhost:${S.port}<input id="path" aria-label="Path"></div><button class="ib" id="vc" title="Copy link"><i class="fa-regular fa-copy"></i></button><button class="ib" id="vo" title="Open in new tab"><i class="fa-solid fa-up-right-from-square"></i></button></div><iframe id="fr" title="Preview"></iframe></div>`;
  $('#fr').src=view.url;$('#path').value=view.path;
  $('#vb').onclick=()=>go(view.path||'/'+S.startup);
  $('#path').onkeydown=e=>{if(e.key==='Enter')go(res('/',e.target.value||'/'))};
  $('#vo').onclick=()=>open(view.url);
  $('#vc').onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(view.url);
 }
 else{
  m.onclick=null;
  m.innerHTML=`<div class="card"><div class="set"><label>Server name</label><input id="sn" value="${esc(S.name)}"></div>
  <div class="set"><label>Port (shown in the address and SERVER_PORT)</label><input id="sp" type="number" min="1" max="65535" value="${S.port}"></div>
  <div class="set"><label>Startup file</label><input id="sf" value="${esc(S.startup)}"></div>
  <div class="set"><div class="acts"><button class="btn" id="ss">Save settings</button></div></div></div>
  <div class="card"><div class="set"><label>Project</label><div class="acts"><button class="btn g" id="se"><i class="fa-solid fa-download"></i>&nbsp; Export</button><button class="btn g" id="si"><i class="fa-solid fa-upload"></i>&nbsp; Import</button><button class="btn r" id="sr">Reset all files</button></div></div></div><input type="file" id="imp" accept=".json" hidden>`;
  $('#ss').onclick=()=>{S.name=$('#sn').value||'Local Name';S.port=+$('#sp').value||25826;S.startup=$('#sf').value||'index.html';save();chrome();log('k','Settings saved.');if(running){stop();start()}};
  $('#se').onclick=exportP;$('#si').onclick=()=>$('#imp').click();
  $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!d.files)throw 0;stop();S=d;save();cwd='/';chrome();draw();log('k','Project imported.')}catch(x){alert('That file is not a valid VFS project.')}})};
  $('#sr').onclick=()=>{if(confirm('Delete everything and restore the starter files?')){stop();S=DEF();save();cwd='/';chrome();draw()}};
 }
}
chrome();draw();
log('i','Establishing console session…');log('k','Console connected');
