/* ---------- chrome ---------- */
function chrome(){
 $('#nm').textContent=S.name;document.title=S.name+' · VFS Panel';
 $('#st').parentElement.parentElement.classList.toggle('run',running);
 document.body.classList.toggle('run',running);
 $('#stt').textContent=running?'Running':'Stopped';
 $('#pp').innerHTML=`<i class="fa-solid fa-${running?'stop':'play'}"></i>`;
 $('#pp').title=running?'Stop':'Start';
 $('#tabs').innerHTML=TABS.map(t=>`<button class="${t===tab?'on':''}" data-t="${t}">${t}</button>`).join('');
}
$('#tabs').onclick=e=>{const t=e.target.dataset.t;if(t){tab=t;sel.clear();chrome();draw()}};
$('#pp').onclick=()=>running?stop():start();
$('#mm').onclick=e=>menu(e.currentTarget,[['fa-rotate','Restart',()=>{stop();start()}],['fa-up-right-from-square','Open in new tab',()=>view.url?open(view.url):log('w','Start the server first.')],['fa-download','Export project',exportP]]);
setInterval(()=>{if(running&&tab==='Console')stats()},1000);

/* ---------- menu & dialog ---------- */
let mEl;
function menu(btn,items){
 closeMenu();const r=btn.getBoundingClientRect();mEl=document.createElement('div');mEl.className='menu';
 mEl.innerHTML=items.map((x,i)=>`<button data-i="${i}"><i class="fa-solid ${x[0]}"></i>${x[1]}</button>`).join('');
 document.body.append(mEl);mEl.style.top=Math.min(r.bottom+6,innerHeight-mEl.offsetHeight-10)+'px';mEl.style.left=Math.max(8,Math.min(r.right-mEl.offsetWidth,innerWidth-mEl.offsetWidth-8))+'px';
 mEl.onclick=e=>{const b=e.target.closest('button');if(b){const f=items[b.dataset.i][2];closeMenu();f()}};
}
const closeMenu=()=>{mEl&&mEl.remove();mEl=null};
addEventListener('click',e=>{if(mEl&&!e.target.closest('.menu')&&!e.target.closest('[data-menu]')&&e.target.id!=='mm'&&!e.target.closest('#mm'))closeMenu()},true);
function edit(p){
 const f=S.files[p],d=$('#dlg');
 d.innerHTML=`<div class="ch"><h2>${esc(p)}</h2><span class="d"></span><button class="ib" id="dx" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>`+
 (f.bin?(f.c.startsWith('data:image')?`<img src="${f.c}" alt="">`:`<div class="empty">Binary file, no preview.</div>`):`<textarea id="ta" spellcheck="false"></textarea>`)+
 `<div class="ft"><button class="btn g" id="dx2">Close</button>${f.bin?'':'<button class="btn" id="ds">Save changes</button>'}</div>`;
 if(!f.bin)$('#ta').value=f.c;
 d.showModal();$('#dx').onclick=$('#dx2').onclick=()=>d.close();
 if(!f.bin){const sv=()=>{f.c=$('#ta').value;f.m=Date.now();save();d.close();log('k',`Saved ${p}`);if(running&&view.path)go(view.path);draw()};$('#ds').onclick=sv;$('#ta').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();sv()}}}
}
