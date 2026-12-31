const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/../extension/modulos/region.js','utf8');
let tested=0;
function run({jar={value:''},GL='AR',enabled=true,path='/',hidden=false,focus=true,video=false,blocked=false,duplicates=false,origin='https://www.youtube.com',session=new Map(),query=''}={}){
 let writes=0,reloads=0,clicks=0,status;
 const document={hidden,hasFocus:()=>focus,documentElement:{setAttribute(k,v){status=v}},querySelectorAll(sel){assert.equal(sel,'script:not([src])');return GL?[{textContent:'ytcfg.set({"GL":"'+GL+'"})'}]:[]},querySelector(sel){assert.equal(sel,'video');return video?{}:null}};
 Object.defineProperty(document,'cookie',{get(){return duplicates?'PREF=gl=AR; PREF=gl=MX':jar.value?'PREF='+jar.value+'; SID=private':'SID=private'},set(v){writes++;assert.match(v,/^PREF=.*; Domain=\.youtube\.com; Path=\/; Max-Age=15552000; Secure; SameSite=Lax$/);if(!blocked)jar.value=v.split(';')[0].slice(5)}});
 const window={YTPlus:{enabled:()=>enabled,modulos:[]}};
 const location={origin,pathname:path,href:origin+path+query,reload(){reloads++}};
 const sandbox={window,YTPlus:window.YTPlus,document,location,sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)},Date,URL};
 vm.runInNewContext(code,sandbox);
 const m=window.YTPlus.modulos[0];m.aplicar();m.aplicar();
 return {writes,reloads,status,jar,session};
}
function check(name,values,writes,reloads,status,expectedCookie){
 const r=run(values);assert.equal(r.writes,writes,name);assert.equal(r.reloads,reloads,name);assert.equal(r.status,status,name);if(expectedCookie!==undefined)assert.equal(r.jar.value,expectedCookie,name);tested++;return r;
}
const jar={value:'f1=123&hl=es&gl=AR&tz=America.Buenos_Aires&weird=%26%3D'};
check('native preference only',{jar},1,1,'aplicada-recargando','f1=123&hl=es&tz=America.Buenos_Aires&weird=%26%3D&gl=US');
check('second new tab same region',{jar,GL:'US'},0,0,'estados-unidos',jar.value);
check('new tab already set',{jar,GL:'US',path:'/@test'},0,0,'estados-unidos',jar.value);
check('disabled',{enabled:false},0,0,'desactivada','');
check('incognito missing pref',{GL:'US'},1,0,'estados-unidos','gl=US');
check('blocked write',{blocked:true},1,0,'preferencia-no-verificada','');
check('duplicate scope',{duplicates:true},0,0,'pref-ambigua','');
check('unknown actual GL',{GL:''},1,0,'preferencia-guardada','gl=US');
check('video never reload',{path:'/watch',video:true},1,0,'preferencia-guardada','gl=US');
check('hidden tab never reload',{hidden:true},1,0,'preferencia-guardada','gl=US');
check('unfocused tab never reload',{focus:false},1,0,'preferencia-guardada','gl=US');
check('explicit GL URL not rewritten',{query:'?gl=AR'},1,0,'preferencia-guardada','gl=US');
check('duplicate gl fields',{jar:{value:'hl=es&gl=MX&f1=123&gl=AR'},GL:'US'},1,0,'estados-unidos','hl=es&f1=123&gl=US');
const s=check('channel refresh once',{path:'/@test'},1,1,'aplicada-recargando','gl=US');
check('refresh loop prevented',{path:'/@test',session:s.session,jar:s.jar},0,0,'preferencia-guardada','gl=US');
check('non YT never touch',{origin:'https://example.com'},0,0,undefined,'');
assert.doesNotMatch(code,/avatar\.click|\.click\(|dispatchEvent/);
console.log(tested+' passed; zero profile clicks, no unrelated cookie mutations.');
