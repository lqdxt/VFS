const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const KEY='vfs-panel-v1';
const TABS=['Console','Files','Environment','View','Settings'];
const DEF=()=>({name:'Local Name',port:25826,startup:'index.html',env:{},dirs:['/assets/'],files:{
'/index.html':{m:Date.now(),c:`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Hello VFS</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<h1>It works.</h1>
<p>This page is served from your virtual file system on port <b id="p"></b>.</p>
<p><a href="about.html">About page</a></p>
<script src="script.js"></script>
</body>
</html>`},
'/about.html':{m:Date.now(),c:`<!doctype html>
<html><head><link rel="stylesheet" href="style.css"><title>About</title></head>
<body><h1>About</h1><p>Links between your pages work too.</p><a href="/index.html">Back home</a></body></html>`},
'/style.css':{m:Date.now(),c:`body{font:18px/1.5 system-ui;background:#101226;color:#eee;display:grid;place-content:center;min-height:90vh;text-align:center}
a{color:#7aa2ff}`},
'/script.js':{m:Date.now(),c:`document.getElementById('p').textContent = process.env.SERVER_PORT;
console.log('Hello from the VFS!', process.env);`}}});
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
S=S||DEF();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){log('e','Storage is full; changes were not saved.')}};
let tab='Console',cwd='/',sel=new Set(),envRaw=false,showSearch=false,filter='';
let running=false,t0=0,reqs=0,logs=[],view={path:'',url:''},made=[];
