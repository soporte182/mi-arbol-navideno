'use strict';
const $=id=>document.getElementById(id);
const themes=[
  {id:'bosque',name:'Bosque clásico',tree:['#1d5845','#2b7957','#103a31'],orn:['#af4e4f','#f1c879','#e9e2ca'],swatch:'linear-gradient(140deg,#245b48 60%,#c4a158 60%)'},
  {id:'aurora',name:'Aurora rosa',tree:['#65754f','#87946c','#445a3c'],orn:['#d69f9f','#eac2bc','#c7a067'],swatch:'linear-gradient(140deg,#718661 60%,#dfa3aa 60%)'},
  {id:'nieve',name:'Noche nevada',tree:['#527971','#85a29a','#244a46'],orn:['#f4ead4','#afcad3','#d1b0e0'],swatch:'linear-gradient(140deg,#547970 60%,#d9e9ee 60%)'}
];
const wraps=[
  {id:'carmesi',name:'Carmesí',color:'#b6474f',ribbon:'#efd099'},
  {id:'dorado',name:'Dorado',color:'#c59945',ribbon:'#fff1c8'},
  {id:'menta',name:'Menta',color:'#4a8e77',ribbon:'#e4cf92'},
  {id:'rosa',name:'Rosa',color:'#dc9ca1',ribbon:'#fff0c0'},
  {id:'azul',name:'Azul noche',color:'#3b586f',ribbon:'#c8d7dc'},
  {id:'marfil',name:'Marfil',color:'#eee0c7',ribbon:'#a76555'}
];
const pages=['home','visitor','owner','success','loading','notFound'];
let activeTheme='bosque',activeWrap='carmesi',treeData=null,ownerToken='',messageList=[],noticeTimer;
const apiBase=window.BOSQUE_API||'';
const canvas=$('tree'), ctx=canvas.getContext('2d'), art=document.createElement('canvas'); art.width=canvas.width;art.height=canvas.height;
const W=art.width,H=art.height;
function seeded(n=47){return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
function box(ctx,x,y,w,h,wrap,depth=12){
  const {color,ribbon}=wrap;
  ctx.save();
  ctx.fillStyle='#102b2670';ctx.beginPath();ctx.ellipse(x+w*.53,y+h+5,w*.7,9,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#00000025';ctx.beginPath();ctx.moveTo(x+w,y);ctx.lineTo(x+w+depth,y-depth*.6);ctx.lineTo(x+w+depth,y+h-depth*.6);ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fill();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+depth,y-depth*.6);ctx.lineTo(x+w+depth,y-depth*.6);ctx.lineTo(x+w,y);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff24';ctx.fill();
  ctx.fillStyle=ribbon;ctx.fillRect(x+w*.42,y,w*.15,h);ctx.fillRect(x,y+h*.38,w,h*.13);
  ctx.beginPath();ctx.moveTo(x+w*.42,y);ctx.lineTo(x+w*.42+depth,y-depth*.6);ctx.lineTo(x+w*.57+depth,y-depth*.6);ctx.lineTo(x+w*.57,y);ctx.fill();
  ctx.strokeStyle=ribbon;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x+w*.5,y-3);ctx.bezierCurveTo(x+w*.05,y-23,x+w*.08,y-32,x+w*.5,y-3);ctx.bezierCurveTo(x+w*.93,y-33,x+w*.96,y-17,x+w*.5,y-3);ctx.stroke();ctx.restore();
}
function star(c,x,y,r){let g=c.createRadialGradient(x,y,0,x,y,r*2.9);g.addColorStop(0,'#ffe0a7b0');g.addColorStop(1,'#ffc56800');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.9,0,Math.PI*2);c.fill();c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#fff3cc');g.addColorStop(.5,'#f2cd77');g.addColorStop(1,'#b68a36');c.fillStyle=g;c.fill();c.strokeStyle='#ffe3a9';c.lineWidth=1;c.stroke()}
function paint(){
 const c=art.getContext('2d'),t=themes.find(x=>x.id===activeTheme)||themes[0],r=seeded(529),cx=W/2,top=83;
 c.clearRect(0,0,W,H);
 let glow=c.createRadialGradient(cx,345,20,cx,345,280);glow.addColorStop(0,'#d0bc6a26');glow.addColorStop(.55,'#9fb77b15');glow.addColorStop(1,'#d0bc6a00');c.fillStyle=glow;c.fillRect(0,0,W,H);
 // Layered pine boughs and fine needle texture, all drawn to support theme changes.
 c.fillStyle='#0b1b1755';c.beginPath();c.ellipse(cx,570,242,36,0,0,Math.PI*2);c.fill();
 c.fillStyle='#8baea426';c.beginPath();c.ellipse(cx,562,238,30,0,0,Math.PI*2);c.fill();
 c.fillStyle='#735341';c.fillRect(cx-13,486,26,75);
 for(let row=0;row<11;row++){
   const yy=top+row*40,half=20+row*19;
   const bottom=yy+89;
   // Back branches fan out, with a scalloped lower edge.
   let g=c.createLinearGradient(cx-half,yy,cx+half,bottom);g.addColorStop(0,t.tree[2]);g.addColorStop(.45,t.tree[1]);g.addColorStop(1,t.tree[0]);
   c.fillStyle=g;c.beginPath();c.moveTo(cx,yy-25);
   c.bezierCurveTo(cx-half*.20,yy+20,cx-half*.72,yy+37,cx-half,bottom-15);
   for(let j=0;j<9;j++){const xx=cx-half+(j+1)*half*2/9; const end=bottom-13+Math.sin((j+1)*Math.PI/9)*12+r()*9;c.quadraticCurveTo(xx-12,end+11,xx,end)} 
   c.bezierCurveTo(cx+half*.7,yy+35,cx+half*.15,yy+15,cx,yy-25);c.fill();
   for(let j=0;j<80;j++){const pos=r()*2-1,x=cx+pos*half*.96,y=yy+52+Math.abs(pos)*12+r()*23;const len=4+r()*14;c.strokeStyle=j%3===0?'#d6edca28':'#0b29252d';c.lineWidth=.8+r();c.beginPath();c.moveTo(x-pos*len*.35,y-5);c.lineTo(x+pos*len,y+len*.7);c.stroke()}
 }
 // Christmas light garlands.
 for(let row=0;row<7;row++){
  const y=149+row*59,half=43+row*23;
  c.strokeStyle='#b1a77170';c.lineWidth=2;c.beginPath();c.moveTo(cx-half,y);c.quadraticCurveTo(cx,y+38,cx+half,y);c.stroke();
  const count=9+row*3;
  for(let j=0;j<count;j++){const p=j/(count-1),x=cx-half+p*half*2,yy=y+2*38*p*(1-p);const rg=c.createRadialGradient(x,yy,0,x,yy,12);rg.addColorStop(0,'#ffe2a5bb');rg.addColorStop(1,'#efb85700');c.fillStyle=rg;c.beginPath();c.arc(x,yy,12,0,Math.PI*2);c.fill();c.fillStyle=j%3?'#f4d28a':'#fff2bf';c.beginPath();c.arc(x,yy,2.7,0,Math.PI*2);c.fill()}
 }
 for(let j=0;j<38;j++){
  const yy=142+r()*380,half=25+(yy-top)*.43,x=cx+(r()*2-1)*half*.83,rad=5+r()*6,col=t.orn[j%3];
  c.fillStyle='#ad945e';c.fillRect(x-1.6,yy-rad-4,3.2,5);
  let grad=c.createRadialGradient(x-rad*.4,yy-rad*.4,.5,x,yy,rad);grad.addColorStop(0,'#fff0d9');grad.addColorStop(.3,col);grad.addColorStop(1,col+'a8');
  c.beginPath();c.arc(x,yy,rad,0,Math.PI*2);c.fillStyle=grad;c.fill();
 }
 star(c,cx,65,27);
 const gifts=treeData?.gifts||[];
 const demo=treeData?gifts:wraps.slice(0,5).map(w=>({wrap:w.id}));
 const visible=demo.slice(0,12);
 visible.forEach((gift,i)=>{
  const px=cx-200+(i%6)*72+(i>=6?18:0),py=i>=6?563:522+(i%2)*12;
  const ww=48+(i%3)*8,hh=i>=6?32:43+(i%3)*7;
  box(c,px,py,ww,hh,wraps.find(w=>w.id===gift.wrap)||wraps[0]);
 });
}
let snow=Array.from({length:80},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.7+.6,v:Math.random()*.65+.25}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function render(){ctx.clearRect(0,0,W,H);ctx.drawImage(art,0,0);for(const p of snow){if(!reduce){p.y+=p.v;p.x+=.15*Math.sin(p.y*.02);if(p.y>H){p.y=-3;p.x=Math.random()*W}}ctx.fillStyle='rgba(246,242,218,.56)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}if(!reduce)requestAnimationFrame(render)}
function redraw(){paint();if(reduce)render()}
function switchPage(name){pages.forEach(x=>$(x).hidden=x!==name);clearTimeout(noticeTimer);$('notice').hidden=true}
function notify(message,error=false){const n=$('notice');n.textContent=message;n.className='notice'+(error?' error':'');n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,6500)}
function setBusy(form,busy){form.querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=busy)}
async function request(path,options={}){const headers={'Content-Type':'application/json',...(options.headers||{})};let res;try{res=await fetch(apiBase+path,{...options,headers,cache:'no-store'})}catch{throw Error('No pudimos conectar con el servicio. Comprueba tu conexión.')}let data;try{data=await res.json()}catch{throw Error('El servicio aún no está disponible. Inténtalo más tarde.')}if(!res.ok)throw Object.assign(Error(data.error||'No pudimos completar la solicitud.'),{status:res.status});return data}
function persisted(id){try{return localStorage.getItem('bosque.owner.'+id)||''}catch{return ''}}
function saveOwner(id,token){try{localStorage.setItem('bosque.owner.'+id,token)}catch{/* El código también se muestra para respaldo. */}}
function dateLabel(date){return new Intl.DateTimeFormat('es-CO',{dateStyle:'long',timeStyle:'short'}).format(new Date(date))}
function pageLink(id){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('arbol',id);return url.href}
function showUrl(id){history.replaceState(null,'',pageLink(id))}
async function copy(value){try{await navigator.clipboard.writeText(value)}catch{let field=document.createElement('textarea');field.value=value;document.body.append(field);field.select();let ok=document.execCommand('copy');field.remove();if(!ok)throw Error('No fue posible copiar automáticamente.')} }
function buttonList(container,items,current,callback){$(container).replaceChildren();for(const item of items){const button=document.createElement('button');button.type='button';button.className='theme';button.setAttribute('aria-pressed',String(item.id===current));const sw=document.createElement('span');sw.className='swatch';sw.style.background=item.swatch||'linear-gradient(140deg,'+item.color+' 70%,'+item.ribbon+' 70%)';const name=document.createElement('span');name.textContent=item.name;button.append(sw,name);button.addEventListener('click',()=>callback(item.id));$(container).append(button)}}
function chooseTheme(id){activeTheme=id;buttonList('themes',themes,id,chooseTheme);redraw()}
function chooseWrap(id){activeWrap=id;buttonList('wraps',wraps,id,chooseWrap)}
function updateScene(data){
 treeData=data;activeTheme=data.theme;
 $('sceneKicker').textContent='UN RINCÓN DE LUZ';
 $('sceneTitle').textContent='El árbol de '+data.name;
 $('sceneSubtitle').textContent='Cada regalo guarda un mensaje hecho con cariño.';
 $('giftCount').textContent='✦ '+data.count;
 $('sceneFooter').textContent=data.count===1?'regalo bajo el árbol': 'regalos bajo el árbol';
 redraw();
}
function showVisitor(data){updateScene(data);$('visitorTitle').textContent='Un regalo para '+data.name;$('visitorDesc').textContent='Escribe una carta y escoge un envoltorio. '+(data.unlocked?'La podrá abrir desde hoy.':'La podrá abrir el '+dateLabel(data.unlockAt)+'.');switchPage('visitor')}
async function showOwner(data,token){ownerToken=token;updateScene(data);$('ownerTitle').textContent='El árbol de '+data.name;$('ownerDescription').textContent='Comparte tu enlace para recibir cartas de quienes quieres.';switchPage('owner');await refreshGifts()}
async function refreshGifts(){
 if(!treeData||!ownerToken)return;
 try{const data=await request('/api/trees/'+treeData.id+'/owner',{headers:{Authorization:'Bearer '+ownerToken}});messageList=data.gifts;updateScene(data);$('giftStatus').textContent=data.count===0?'Tu árbol está esperando sus primeros regalos.':data.unlocked?data.count+' regalo'+(data.count===1?'':'s')+' para abrir.':'Se abrirán el '+dateLabel(data.unlockAt)+'.';
 $('giftList').replaceChildren();data.gifts.forEach((gift,i)=>{const b=document.createElement('button');b.type='button';b.className='gift-card';b.disabled=!data.unlocked;const ico=document.createElement('span');ico.className='box-icon';ico.textContent='🎁';const name=document.createElement('span');name.textContent=data.unlocked?'Abrir regalo '+(i+1):'Regalo '+(i+1)+' · cerrado';b.append(ico,name);b.onclick=()=>{$('letterSender').textContent='De '+gift.sender;$('letterMessage').textContent=gift.message;$('letterDialog').showModal()};$('giftList').append(b)})
 }catch(e){notify(e.message,true)}
}
function showCode(){if(!treeData||!ownerToken)return;$('codeValue').value=treeData.id+'.'+ownerToken;$('codeDialog').showModal()}
function resetHome(){treeData=null;ownerToken='';messageList=[];history.replaceState(null,'',location.pathname);$('sceneKicker').textContent='UNA NAVIDAD PARA RECORDAR';$('sceneTitle').innerHTML='La magia está<br>en los detalles.';$('sceneSubtitle').textContent='Una carta, un deseo, un pedacito de cariño bajo tu árbol.';$('giftCount').textContent='✦';$('sceneFooter').textContent='Un rincón para las personas que iluminan tu vida.';chooseTheme('bosque');switchPage('home')}
$('unlock').addEventListener('change',()=>{$('customDate').hidden=$('unlock').value!=='custom';$('customDate').required=$('unlock').value==='custom'});
$('customDate').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
$('message').addEventListener('input',()=>{$('charCount').textContent=$('message').value.length+' / 700'});
$('createForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const name=$('ownerName').value.trim();if(!name)return notify('Escribe tu nombre.',true);let unlockAt=Date.now();
 if($('unlock').value==='christmas'){const n=new Date(),x=new Date(n.getFullYear(),11,25);if(x<=n)x.setFullYear(x.getFullYear()+1);unlockAt=x.getTime()}
 if($('unlock').value==='custom'){unlockAt=new Date($('customDate').value+'T00:00:00').getTime();if(!Number.isFinite(unlockAt))return notify('Selecciona una fecha válida.',true);unlockAt=Math.max(Date.now(),unlockAt)}
 setBusy(form,true);try{const result=await request('/api/trees',{method:'POST',body:JSON.stringify({name,theme:activeTheme,unlockAt})});ownerToken=result.token;saveOwner(result.tree.id,ownerToken);showUrl(result.tree.id);await showOwner(result.tree,ownerToken);showCode()}catch(err){notify(err.message,true)}finally{setBusy(form,false)}
});
$('giftForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;if(!treeData)return;const sender=$('senderName').value.trim(),message=$('message').value.trim();if(!sender||!message)return notify('Escribe tu nombre y una carta.',true);setBusy(form,true);try{const data=await request('/api/trees/'+treeData.id+'/gifts',{method:'POST',body:JSON.stringify({sender,message,wrap:activeWrap,website:$('website').value})});updateScene(data);form.reset();$('charCount').textContent='0 / 700';switchPage('success')}catch(err){notify(err.message,true)}finally{setBusy(form,false)}});
$('anotherGift').onclick=()=>showVisitor(treeData);
$('newTree').onclick=resetHome;
$('recover').onclick=()=>{$('accessError').textContent='';$('accessDialog').showModal()};
$('accessForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;const parts=$('accessCode').value.trim().split('.');if(parts.length!==2||!/^[A-Za-z0-9_-]{16}$/.test(parts[0])||!/^[A-Za-z0-9_-]{43}$/.test(parts[1])){$('accessError').textContent='El código debe estar completo, incluyendo el punto.';return}setBusy(f,true);try{const data=await request('/api/trees/'+parts[0]+'/owner',{headers:{Authorization:'Bearer '+parts[1]}});saveOwner(parts[0],parts[1]);$('accessDialog').close();showUrl(parts[0]);await showOwner(data,parts[1])}catch(err){$('accessError').textContent=err.message}finally{setBusy(f,false)}});
$('copyLink').onclick=async()=>{try{await copy(pageLink(treeData.id));notify('¡Enlace copiado!')}catch(e){notify(e.message,true)}};
$('share').onclick=async()=>{const url=pageLink(treeData.id);if(navigator.share){try{await navigator.share({title:'El árbol de '+treeData.name,text:'¿Me dejas un regalo en mi árbol de Navidad? 🎄',url});return}catch(e){if(e.name==='AbortError')return}}try{await copy(url);notify('¡Enlace copiado! Envíalo por WhatsApp o Instagram.')}catch(e){notify(e.message,true)}};
$('refresh').onclick=refreshGifts;
$('showCode').onclick=showCode;
$('copyCode').onclick=async()=>{try{await copy($('codeValue').value);$('copyCode').textContent='¡Código copiado!';setTimeout(()=>$('copyCode').textContent='Copiar código',2000)}catch{$('codeValue').select()}};
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>$(el.dataset.close).close());
chooseTheme(activeTheme);chooseWrap(activeWrap);if(!reduce)render();
(async()=>{const id=new URL(location.href).searchParams.get('arbol');if(!id)return;switchPage('loading');try{const data=await request('/api/trees/'+encodeURIComponent(id)),token=persisted(id);if(token){try{await request('/api/trees/'+id+'/owner',{headers:{Authorization:'Bearer '+token}});await showOwner(data,token);return}catch(err){if(err.status!==403)throw err}}showVisitor(data)}catch(err){switchPage('notFound');notify(err.message,true)}})();
