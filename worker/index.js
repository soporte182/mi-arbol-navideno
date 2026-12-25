const PAGE_ORIGIN = 'https://soporte182.github.io';
const THEMES = new Set(['bosque','aurora','nieve']);
const WRAPS = new Set(['carmesi','dorado','menta','rosa','azul','marfil']);
const ID = /^[A-Za-z0-9_-]{16}$/;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const MAX_GIFTS=200;
const MIME = {"/":"text/html; charset=utf-8","/index.html":"text/html; charset=utf-8","/style.css":"text/css; charset=utf-8","/app.js":"text/javascript; charset=utf-8","/config.js":"text/javascript; charset=utf-8"};
const security = {'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"};
function cors(req){const origin=req.headers.get('Origin');return origin===PAGE_ORIGIN?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization','Vary':'Origin'}:{}}
function json(req,value,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...security,...cors(req)}})}
function fail(req,message,status=400){return json(req,{error:message},status)}
function random(bytes){const b=crypto.getRandomValues(new Uint8Array(bytes));return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function hash(value){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('')}
function equal(a,b){if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
function clean(value,max){return typeof value==='string'?value.trim().slice(0,max+1):''}
async function body(req){const length=Number(req.headers.get('Content-Length')||0);if(length>10000)throw new Error('too_large');const text=await req.text();if(text.length>10000)throw new Error('too_large');return JSON.parse(text)}
async function getTree(db,id){return db.prepare('SELECT id, name, theme, unlock_at, token_hash FROM trees WHERE id=?').bind(id).first()}
async function projectTree(db,row,owner=false){const count=await db.prepare('SELECT COUNT(*) AS n FROM gifts WHERE tree_id=?').bind(row.id).first();const unlocked=Date.now()>=row.unlock_at;let query='SELECT id, wrap FROM gifts WHERE tree_id=? ORDER BY created_at ASC, id ASC LIMIT 200';
 if(owner&&unlocked)query='SELECT id, wrap, sender, message FROM gifts WHERE tree_id=? ORDER BY created_at ASC, id ASC LIMIT 200';
 const found=await db.prepare(query).bind(row.id).all();return {id:row.id,name:row.name,theme:row.theme,unlockAt:row.unlock_at,unlocked,count:Number(count.n),gifts:found.results};}
async function route(req,env){
 const url=new URL(req.url),path=url.pathname;
 if(req.method==='OPTIONS'&&path.startsWith('/api/'))return new Response(null,{status:204,headers:cors(req)});
 if(req.method==='GET'&&path in MIME&&Object.hasOwn(ASSETS,path))return new Response(ASSETS[path],{headers:{'Content-Type':MIME[path],'Cache-Control':'public, max-age=60',...security}});
 if(req.method==='GET'&&path==='/api/health'){if(!env.DB)return fail(req,'El servicio de almacenamiento no está disponible.',503);await env.DB.prepare('SELECT COUNT(*) AS n FROM trees').first();return json(req,{ok:true});}
 const db=env.DB;
 if(!path.startsWith('/api/'))return new Response('No encontrado',{status:404,headers:security});
 if(!db)return fail(req,'El servicio de almacenamiento no está disponible.',503);
 if(req.method==='POST'&&path==='/api/trees'){
   let input;try{input=await body(req)}catch{return fail(req,'Solicitud no válida.',400)}
   if(!input||typeof input!=='object')return fail(req,'Solicitud no válida.');
   const name=clean(input.name,48),theme=input.theme,provided=input.unlockAt,now=Date.now();
   if(!name||name.length>48||!THEMES.has(theme)||typeof provided!=='number'||!Number.isFinite(provided)||provided>now+400*86400000)return fail(req,'Comprueba el nombre, la decoración y la fecha (máximo 400 días).');
   const id=random(12),token=random(32),unlockAt=Math.max(now,Math.trunc(provided));
   await db.prepare('INSERT INTO trees (id,name,theme,unlock_at,token_hash,created_at) VALUES (?,?,?,?,?,?)').bind(id,name,theme,unlockAt,await hash(token),now).run();
   return json(req,{token,tree:{id,name,theme,unlockAt,unlocked:true=== (Date.now()>=unlockAt),count:0,gifts:[]}},201);
 }
 const match=path.match(/^\/api\/trees\/([A-Za-z0-9_-]{16})(?:\/(owner|gifts))?$/);
 if(!match||!ID.test(match[1]))return fail(req,'Árbol no encontrado.',404);
 const [,id,action]=match;const row=await getTree(db,id);if(!row)return fail(req,'Árbol no encontrado.',404);
 if(req.method==='GET'&&!action)return json(req,await projectTree(db,row));
 if(req.method==='GET'&&action==='owner'){
   const header=req.headers.get('Authorization')||'',token=header.startsWith('Bearer ')?header.slice(7):'';
   if(!TOKEN.test(token)||!equal(await hash(token),row.token_hash))return fail(req,'El código privado no corresponde a este árbol.',403);
   return json(req,await projectTree(db,row,true));
 }
 if(req.method==='POST'&&action==='gifts'){
   let input;try{input=await body(req)}catch{return fail(req,'Solicitud no válida.')}
   if(!input||typeof input!=='object')return fail(req,'Solicitud no válida.');
   const sender=clean(input.sender,48),message=clean(input.message,700),wrap=input.wrap;
   if(input.website||!sender||sender.length>48||!message||message.length>700||!WRAPS.has(wrap))return fail(req,'Completa tu nombre, mensaje y envoltorio.');
   const result=await db.prepare('INSERT INTO gifts (id,tree_id,sender,message,wrap,created_at) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM gifts WHERE tree_id=?) < ?').bind(random(12),id,sender,message,wrap,Date.now(),id,MAX_GIFTS).run();
   if(!result.meta?.changes)return fail(req,'Este árbol llegó al máximo de 200 regalos.',409);
   return json(req,await projectTree(db,row),201);
 }
 return fail(req,'Acción no disponible.',405);
}
export default {async fetch(req,env){try{return await route(req,env)}catch(error){console.error('Request failed',error?.name||'Error');return fail(req,'No pudimos completar esta solicitud. Inténtalo más tarde.',500)}}};
