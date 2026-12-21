/* Terminal: a small shell that works on the virtual file system */
let tcwd='/',hist=[],hi=0;
const out=(m,t='o')=>String(m).split('\n').forEach(l=>log(t,l));
const tp=a=>res(tcwd,a||'.');
const tdir=p=>p==='/'||S.dirs.includes(p+'/')||Object.keys(S.files).some(k=>k.startsWith(p+'/'));
const fsz=f=>f.bin?Math.floor(f.c.length*.75):new Blob([f.c]).size;
const fmtv=x=>{try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}};
function entries(p){
 const base=p==='/'?'/':p+'/',o={};
 const add=(k,dir)=>{if(!k.startsWith(base)||k===base)return;const rest=k.slice(base.length),seg=rest.split('/')[0];
  if(dir||rest.includes('/'))o[seg+'/']={n:seg+'/',dir:1};else o[seg]={n:seg,f:S.files[k]}};
 S.dirs.forEach(d=>add(d,1));Object.keys(S.files).forEach(k=>add(k,0));
 return Object.values(o).sort((a,b)=>(b.dir||0)-(a.dir||0)||a.n.localeCompare(b.n));
}
function rmPath(p,rec){
 if(S.files[p]){delete S.files[p];return true}
 if(tdir(p)){if(!rec){out(`rm: ${p} is a directory (use rm -r)`,'e');return false}
  Object.keys(S.files).forEach(k=>k.startsWith(p+'/')&&delete S.files[k]);S.dirs=S.dirs.filter(d=>!d.startsWith(p+'/'));return true}
 out(`rm: ${p}: no such file or directory`,'e');return false;
}
const HELP=`Commands
  ls, ll [dir]        list files (ll shows sizes and dates)
  cd, pwd             change or show the current folder
  cat <file>          print a file
  touch <file>        create an empty file
  mkdir <dir>         create a folder
  rm [-r] <path>      delete a file or folder
  mv <from> <to>      move or rename
  cp <from> <to>      copy a file
  echo <text> [> file]  print text, or write it to a file
  env                 show environment variables
  node <file.js>      run a script (browser JavaScript, no require)
  start | stop | restart   control the virtual server
  clear               clear the console`;
const CMDS={
 help:()=>out(HELP),
 clear:()=>{logs=[];drawLog()},
 pwd:()=>out(tcwd),
 cd:([a])=>{const p=a?tp(a):'/';if(!tdir(p))return out(`cd: ${a}: no such directory`,'e');tcwd=p==='/'?'/':p+'/'},
 ls:([a])=>{const p=tp(a);if(!tdir(p))return out(`ls: ${a||p}: no such directory`,'e');out(entries(p).map(x=>x.n).join('  ')||'(empty)')},
 ll:([a])=>{const p=tp(a);if(!tdir(p))return out(`ll: ${a||p}: no such directory`,'e');const e=entries(p);if(!e.length)return out('(empty)');
  out(e.map(x=>`${x.dir?'d':'-'}  ${(x.dir?'-':fmtSize(fsz(x.f))).padStart(8)}  ${(x.dir?'':fmtDate(x.f.m)).padEnd(8)}  ${x.n}`).join('\n'))},
 cat:([a])=>{if(!a)return out('usage: cat <file>','w');const f=S.files[tp(a)];if(!f)return out(`cat: ${a}: no such file`,'e');out(f.bin?'(binary file)':f.c)},
 touch:([a])=>{if(!a)return out('usage: touch <file>','w');const p=tp(a);if(S.files[p])S.files[p].m=Date.now();else S.files[p]={c:'',m:Date.now()};save()},
 mkdir:([a])=>{if(!a)return out('usage: mkdir <dir>','w');S.dirs.push(tp(a)+'/');save()},
 rm:(args)=>{const rec=args.some(x=>/^-\w*r/.test(x)),t=args.filter(x=>x[0]!=='-');if(!t.length)return out('usage: rm [-r] <path>','w');t.forEach(x=>rmPath(tp(x),rec));save()},
 mv:([a,b])=>{if(!a||!b)return out('usage: mv <from> <to>','w');const s=tp(a);let d=tp(b);
  if(S.files[s]){if(tdir(d))d+='/'+s.split('/').pop();S.files[d]=S.files[s];delete S.files[s]}
  else if(tdir(s)){Object.keys(S.files).forEach(k=>{if(k.startsWith(s+'/')){S.files[d+k.slice(s.length)]=S.files[k];delete S.files[k]}});S.dirs=S.dirs.map(x=>x.startsWith(s+'/')?d+x.slice(s.length):x)}
  else return out(`mv: ${a}: no such file or directory`,'e');save()},
 cp:([a,b])=>{if(!a||!b)return out('usage: cp <from> <to>','w');const s=tp(a);let d=tp(b);if(!S.files[s])return out(`cp: ${a}: no such file`,'e');
  if(tdir(d))d+='/'+s.split('/').pop();S.files[d]={...S.files[s],m:Date.now()};save()},
 echo:(args)=>{const i=args.findIndex(x=>x==='>'||x==='>>');if(i<0)return out(args.join(' '));
  const txt=args.slice(0,i).join(' '),p=tp(args[i+1]);if(!args[i+1])return out('echo: missing file name','e');
  S.files[p]={c:(args[i]==='>>'&&S.files[p]?S.files[p].c+'\n':'')+txt,m:Date.now()};save()},
 env:()=>out(Object.entries(envAll()).map(([k,v])=>`${k}=${v}`).join('\n')),
 start:()=>start(),stop:()=>stop(),restart:()=>{stop();start()},
 node:([a,...rest])=>{
  if(!a||a==='-v'||a==='--version')return out('VFS runtime: JavaScript running inside your browser (no real Node.js)');
  const f=S.files[tp(a)];if(!f||f.bin)return out(`node: cannot find ${a}`,'e');
  const con={log:(...x)=>out(x.map(fmtv).join(' ')),info:(...x)=>out(x.map(fmtv).join(' ')),warn:(...x)=>out(x.map(fmtv).join(' '),'w'),error:(...x)=>out(x.map(fmtv).join(' '),'e')};
  try{new Function('console','process','require',f.c)(con,{env:envAll(),argv:['node',tp(a),...rest],cwd:()=>tcwd,exit(){}},m=>{throw new Error(`require('${m}') is not available in the virtual runtime`)})}
  catch(e){out(`${e.name}: ${e.message}`,'e')}},
 npm:([a])=>{
  if(a==='-v'||a==='--version')return out('VFS shim (no real npm)');
  if(a==='start')return start();
  if(a==='install'||a==='i'||a==='add')return out('npm needs a real machine, so nothing was installed. For libraries, upload the .js file in Files and load it with a <script> tag.','w');
  out('Only "npm start" is supported here. Type help for the list of commands.','w')},
};
CMDS.dir=CMDS.ll;CMDS.printenv=CMDS.env;CMDS.cls=CMDS.clear;
function runCmd(line){
 line=(line||'').trim();if(!line)return;
 hist.push(line);hi=hist.length;log('c',line);
 const tok=(line.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(s=>s.replace(/^(["'])(.*)\1$/,'$2'));
 const f=CMDS[tok[0]];
 if(!f)return out(`command not found: ${tok[0]}. Type help for the list of commands.`,'e');
 try{f(tok.slice(1))}catch(e){out(e.message,'e')}
}
