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
const shapes=[{id:'classic',name:'Clásica',w:120,h:104},{id:'tall',name:'Vertical',w:78,h:142},{id:'flat',name:'Estuche',w:170,h:53},{id:'round',name:'Redonda',w:126,h:102}];
const finishes=[{id:'solid',name:'Seda',mark:'—'},{id:'stars',name:'Estrellas',mark:'✦'},{id:'dots',name:'Confeti',mark:'•••'},{id:'stripes',name:'Rayas',mark:'╱╱'},{id:'shimmer',name:'Nacarado',mark:'✧'}];
const ribbons=[{id:'auto',name:'A juego',color:null},{id:'gold',name:'Champán',color:'#eac47e'},{id:'ivory',name:'Marfil',color:'#fff0d5'},{id:'pine',name:'Pino',color:'#305c48'},{id:'silver',name:'Plata',color:'#d4e3e8'},{id:'rose',name:'Rosa',color:'#d58496'},{id:'navy',name:'Azul',color:'#344d75'}];
let giftDesign={wrap:'carmesi',shape:'classic',finish:'stars',ribbon:'gold'},giftHits=[],openingGift=null,openingTimer;
const pages=['home','visitor','owner','success','loading','notFound'];
let activeTheme='bosque',treeData=null,ownerToken='',messageList=[],noticeTimer;
const apiBase=window.BOSQUE_API||'';
const canvas=$('tree'), ctx=canvas.getContext('2d'), art=document.createElement('canvas'); art.width=canvas.width;art.height=canvas.height;
const W=art.width,H=art.height;
function seeded(n=47){return()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}}
function giftMeta(gift){
 const wrap=wraps.find(w=>w.id===gift.wrap)||wraps[0],shape=shapes.find(w=>w.id===gift.shape)||shapes[0],finish=finishes.find(w=>w.id===gift.finish)||finishes[0],rb=ribbons.find(w=>w.id===gift.ribbon)||ribbons[0];
 return {wrap,shape,finish,ribbon:rb.color||wrap.ribbon,ribbonName:rb.name};
}
function present(c,cx,base,scale,gift,opened=false){
 const {wrap,shape,finish,ribbon}=giftMeta(gift),w=shape.w*scale,h=shape.h*scale,depth=24*scale,x=cx-w/2,y=base-h,round=shape.id==='round';
 c.save();
 c.fillStyle='#28332c38';c.beginPath();c.ellipse(cx,base+3*scale,w*.71,9*scale,0,0,Math.PI*2);c.fill();
 const gradient=c.createLinearGradient(x,y,x+w,y+h);gradient.addColorStop(0,wrap.color);gradient.addColorStop(.72,wrap.color);gradient.addColorStop(1,'#382b39');
 if(round){c.beginPath();c.moveTo(x,y);c.lineTo(x,base-6*scale);c.bezierCurveTo(x,base+10*scale,x+w,base+10*scale,x+w,base-6*scale);c.lineTo(x+w,y);c.closePath()}else{c.beginPath();c.rect(x,y,w,h)}
 c.save();c.clip();c.fillStyle=wrap.color;c.fillRect(x,y,w,h+12*scale);
 if(finish.id==='shimmer'){let g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#ffffff00');g.addColorStop(.22,'#fff9d7a0');g.addColorStop(.42,'#aeb9e55e');g.addColorStop(.68,'#ffe4ed80');g.addColorStop(1,'#00000012');c.fillStyle=g;c.fillRect(x,y,w,h+12*scale)}
 if(finish.id==='stripes'){c.strokeStyle='#fff7d8a0';c.lineWidth=5*scale;for(let a=-h;a<w+h;a+=17*scale){c.beginPath();c.moveTo(x+a,base+10*scale);c.lineTo(x+a+h,y-6*scale);c.stroke()}}
 if(finish.id==='dots'||finish.id==='stars'){c.fillStyle='#fff4d0ca';for(let a=9*scale;a<w;a+=21*scale)for(let b=10*scale;b<h+9*scale;b+=20*scale){let xx=x+a,yy=y+b;if(finish.id==='dots'){c.beginPath();c.arc(xx,yy,2*scale,0,Math.PI*2);c.fill()}else{c.beginPath();c.moveTo(xx,yy-4*scale);c.lineTo(xx+1.3*scale,yy-1.3*scale);c.lineTo(xx+4*scale,yy);c.lineTo(xx+1.3*scale,yy+1.3*scale);c.lineTo(xx,yy+4*scale);c.lineTo(xx-1.3*scale,yy+1.3*scale);c.lineTo(xx-4*scale,yy);c.lineTo(xx-1.3*scale,yy-1.3*scale);c.closePath();c.fill()}}}
 let shade=c.createLinearGradient(x,y,x+w,y);shade.addColorStop(0,'#ffffff2e');shade.addColorStop(.5,'#ffffff00');shade.addColorStop(1,'#00000029');c.fillStyle=shade;c.fillRect(x,y,w,h+12*scale);
 if(!opened){c.fillStyle=ribbon;c.fillRect(cx-w*.066,y,w*.132,h+12*scale);c.fillRect(x,y+h*.45,w,Math.max(5*scale,h*.095));c.fillStyle='#ffffff42';c.fillRect(cx-w*.066,y,w*.03,h+12*scale)}
 c.restore();
 if(round){c.fillStyle=wrap.color;c.beginPath();c.ellipse(cx,y,w*.5,depth*.55,0,0,Math.PI*2);c.fill();c.fillStyle='#fff8e252';c.fill();if(!opened){c.fillStyle=ribbon;c.fillRect(cx-w*.066,y-depth*.4,w*.132,depth*.8)}}
 else{c.fillStyle=wrap.color;c.beginPath();c.moveTo(x+w,y);c.lineTo(x+w+depth,y-depth*.6);c.lineTo(x+w+depth,base-depth*.6);c.lineTo(x+w,base);c.closePath();c.fill();c.fillStyle='#00000029';c.fill();if(!opened){c.fillStyle=ribbon;c.beginPath();c.moveTo(x+w,y+h*.45);c.lineTo(x+w+depth,y+h*.45-depth*.6);c.lineTo(x+w+depth,y+h*.55-depth*.6);c.lineTo(x+w,y+h*.55);c.closePath();c.fill()}
 c.fillStyle=wrap.color;c.beginPath();c.moveTo(x,y);c.lineTo(x+depth,y-depth*.6);c.lineTo(x+w+depth,y-depth*.6);c.lineTo(x+w,y);c.closePath();c.fill();c.fillStyle='#ffffff3b';c.fill();if(!opened){c.fillStyle=ribbon;c.beginPath();c.moveTo(cx-w*.066,y);c.lineTo(cx-w*.066+depth,y-depth*.6);c.lineTo(cx+w*.066+depth,y-depth*.6);c.lineTo(cx+w*.066,y);c.closePath();c.fill()}}
 if(!opened){const bx=cx+(round?0:depth*.42),by=y-(round?depth*.2:depth*.26);c.strokeStyle=ribbon;c.lineWidth=5*scale;c.lineCap='round';c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx-32*scale,by-32*scale,bx-47*scale,by-7*scale,bx,by);c.bezierCurveTo(bx+37*scale,by-33*scale,bx+47*scale,by-6*scale,bx,by);c.stroke();c.fillStyle=ribbon;c.beginPath();c.ellipse(bx,by,5.5*scale,4*scale,0,0,Math.PI*2);c.fill()}
 c.restore();return {x:x-5*scale,y:y-35*scale,w:w+(round?8:depth+8)*scale,h:h+42*scale};
}
function drawGiftCanvas(canvas,gift,scale=1.25){const c=canvas.getContext('2d'),shape=giftMeta(gift).shape;scale=Math.min(scale,canvas.height*.73/(shape.h+34),canvas.width*.88/(shape.w+27));c.clearRect(0,0,canvas.width,canvas.height);present(c,canvas.width*.47,canvas.height*.76,scale,gift)}
function star(c,x,y,r){let g=c.createRadialGradient(x,y,0,x,y,r*2.9);g.addColorStop(0,'#ffe0a7b0');g.addColorStop(1,'#ffc56800');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.9,0,Math.PI*2);c.fill();c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,'#fff3cc');g.addColorStop(.5,'#f2cd77');g.addColorStop(1,'#b68a36');c.fillStyle=g;c.fill();c.strokeStyle='#ffe3a9';c.lineWidth=1;c.stroke()}
function paint(){
 const c=art.getContext('2d'),t=themes.find(x=>x.id===activeTheme)||themes[0],r=seeded(147),cx=340,cy=231,R=212;
 c.clearRect(0,0,W,H);
 // A porcelain snow globe in a winter village; its palette follows the selected decoration.
 const globeColors=activeTheme==='aurora'?['#fcf0e8','#e9bbc3','#cfb9ce']:activeTheme==='nieve'?['#eff7f6','#bad4dc','#91b6c9']:['#fff5da','#c0d9dd','#85afc0'];
 let shadow=c.createRadialGradient(cx,503,8,cx,503,214);shadow.addColorStop(0,'#5a555133');shadow.addColorStop(1,'#5a555100');c.fillStyle=shadow;c.beginPath();c.ellipse(cx,503,220,25,0,0,Math.PI*2);c.fill();
 c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.clip();
 let sky=c.createLinearGradient(0,20,0,445);sky.addColorStop(0,globeColors[2]);sky.addColorStop(.65,globeColors[1]);sky.addColorStop(1,globeColors[0]);c.fillStyle=sky;c.fillRect(cx-R,cy-R,R*2,R*2);
 // Moon and distant layers of mountains.
 let halo=c.createRadialGradient(415,106,4,415,106,63);halo.addColorStop(0,'#fff8debb');halo.addColorStop(1,'#fff8de00');c.fillStyle=halo;c.beginPath();c.arc(415,106,63,0,Math.PI*2);c.fill();c.beginPath();c.arc(415,106,22,0,Math.PI*2);c.fillStyle='#fff5dc';c.fill();
 c.fillStyle='#ecf1ed7a';c.beginPath();c.moveTo(110,305);c.lineTo(172,190);c.lineTo(217,245);c.lineTo(298,141);c.lineTo(395,263);c.lineTo(467,180);c.lineTo(588,309);c.lineTo(600,455);c.lineTo(100,455);c.closePath();c.fill();
 c.fillStyle='#b5cfd3';c.beginPath();c.moveTo(109,333);c.lineTo(184,239);c.lineTo(240,281);c.lineTo(298,228);c.lineTo(386,309);c.lineTo(449,244);c.lineTo(569,340);c.lineTo(600,455);c.lineTo(100,455);c.closePath();c.fill();
 c.fillStyle='#f4f2e9';c.beginPath();c.moveTo(100,355);c.bezierCurveTo(208,305,270,356,361,331);c.bezierCurveTo(447,309,503,329,588,345);c.lineTo(600,470);c.lineTo(90,470);c.closePath();c.fill();
 c.fillStyle='#e1e9e6';c.beginPath();c.moveTo(100,390);c.bezierCurveTo(211,353,292,400,360,371);c.bezierCurveTo(456,338,526,386,580,381);c.lineTo(605,475);c.lineTo(90,475);c.closePath();c.fill();
 // Little snowy evergreens on the hills.
 function miniTree(x,y,h,col){c.fillStyle=col;for(let k=0;k<3;k++){const top=y-h+k*h*.26,ww=h*(.19+k*.12);c.beginPath();c.moveTo(x,top);c.lineTo(x-ww,top+h*.42);c.lineTo(x+ww,top+h*.42);c.closePath();c.fill()}c.fillStyle='#f5f1e9';c.fillRect(x-4,y-10,8,3)}
 [[160,344,74],[192,335,54],[512,354,85],[489,337,57],[550,352,44],[225,364,43]].forEach(([x,y,h],i)=>miniTree(x,y,h,i%2?'#749394':'#8aa8a6'));
 // Cabin: a warm window in the snow.
 c.fillStyle='#a86655';c.fillRect(420,339,65,51);
 c.fillStyle='#664849';c.beginPath();c.moveTo(410,344);c.lineTo(452,309);c.lineTo(494,344);c.closePath();c.fill();
 c.strokeStyle='#fff5e5';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(412,339);c.lineTo(452,306);c.lineTo(492,339);c.stroke();
 c.fillStyle='#7f5049';c.fillRect(467,307,9,19);
 let windowGlow=c.createRadialGradient(448,362,1,448,362,23);windowGlow.addColorStop(0,'#fff0afba');windowGlow.addColorStop(1,'#ffd68100');c.fillStyle=windowGlow;c.fillRect(425,340,47,46);c.fillStyle='#f8d78e';c.fillRect(435,352,17,17);c.fillStyle='#694841';c.fillRect(442,352,2,17);c.fillRect(435,359,17,2);c.fillRect(464,363,13,27);c.fillStyle='#f8eee1';c.fillRect(419,387,70,3);
 // The central tree is a detailed miniature, not a freestanding cone.
 const tx=306,ground=410,treeTop=94;
 c.fillStyle='#7b5c48';c.fillRect(tx-9,ground-36,18,36);
 for(let row=8;row>=0;row--){
   const y=treeTop+row*31,half=17+row*12.8,base=y+72;
   let g=c.createLinearGradient(tx-half,y,tx+half,base);g.addColorStop(0,t.tree[2]);g.addColorStop(.50,t.tree[1]);g.addColorStop(1,t.tree[0]);c.fillStyle=g;c.beginPath();c.moveTo(tx,y-17);
   c.bezierCurveTo(tx-half*.22,y+22,tx-half*.80,y+39,tx-half,base-16);
   for(let j=0;j<10;j++){const xx=tx-half+(j+1)*half/5,yy=base-12+Math.sin((j+1)*Math.PI/10)*11+r()*7;c.quadraticCurveTo(xx-half*.12,yy+5,xx,yy)}
   c.bezierCurveTo(tx+half*.70,y+31,tx+half*.21,y+22,tx,y-17);c.closePath();c.fill();
   // Frost on the needles, in fine scalloped brush strokes.
   c.strokeStyle=activeTheme==='nieve'?'#eef4f1b5':'#e9f1df88';c.lineWidth=2.7;c.lineCap='round';
   for(let j=0;j<9;j++){let f=(j/8)*2-1,xx=tx+half*f*.87,yy=y+46+Math.abs(f)*12+r()*8;c.beginPath();c.moveTo(xx-f*5,yy);c.lineTo(xx+f*8,yy+4);c.stroke()}
   for(let j=0;j<38;j++){let f=r()*2-1,xx=tx+f*half*.89,yy=y+33+r()*23;c.strokeStyle=j%2?'#e5e8cb46':'#103d3440';c.lineWidth=1;c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+f*(4+r()*8),yy+7);c.stroke()}
 }
 // Candy-colored ornaments and a winding gold garland.
 for(let row=0;row<6;row++){const yy=155+row*43,half=25+row*17;c.strokeStyle='#d8b46a';c.lineWidth=1.6;c.beginPath();c.moveTo(tx-half,yy);c.quadraticCurveTo(tx,yy+25,tx+half,yy-4);c.stroke();for(let j=0;j<8+row;j++){const a=j/(7+row),x=tx-half+2*half*a,y=yy*(1-a)+(yy-4)*a+50*a*(1-a);const glow=c.createRadialGradient(x,y,0,x,y,8);glow.addColorStop(0,'#fff3bcac');glow.addColorStop(1,'#f8cb7500');c.fillStyle=glow;c.beginPath();c.arc(x,y,8,0,Math.PI*2);c.fill();c.fillStyle='#ffdf90';c.beginPath();c.arc(x,y,2.1,0,Math.PI*2);c.fill()}}
 for(let i=0;i<28;i++){const yy=125+r()*246,half=12+(yy-94)*.39,x=tx+(r()*2-1)*half*.83,rad=3+r()*4,col=t.orn[i%3];let g=c.createRadialGradient(x-rad*.3,yy-rad*.3,0,x,yy,rad);g.addColorStop(0,'#fff2da');g.addColorStop(.35,col);g.addColorStop(1,col+'cc');c.fillStyle=g;c.beginPath();c.arc(x,yy,rad,0,Math.PI*2);c.fill()}
 star(c,tx,89,18);
 // Small presents are arranged on the snow at the foot of the tree.
 const gifts=treeData?.gifts||[],demo=treeData?gifts:wraps.slice(0,5).map(w=>({wrap:w.id}));
 const visible=demo.slice(0,10);
 giftHits=[];visible.forEach((gift,i)=>{const cx=tx-103+(i%5)*47+(i>=5?11:0),base=i>=5?422:399+(i%2)*6;let scale=(i>=5?.25:.31);const hit=present(c,cx,base,scale,gift);if(gift.id)giftHits.push({...hit,id:gift.id})});
 // Twinkling crystals scattered across the snow.
 for(let i=0;i<50;i++){const x=136+r()*410,y=348+r()*99;c.fillStyle=i%3?'#ffffff7c':'#d2dfde';c.beginPath();c.arc(x,y,.6+r()*1.4,0,Math.PI*2);c.fill()}
 c.restore();
 // Glass, specular highlights and an antique burgundy pedestal.
 let glass=c.createRadialGradient(cx-60,cy-78,42,cx,cy,R);glass.addColorStop(0,'#ffffff00');glass.addColorStop(.86,'#ffffff00');glass.addColorStop(1,'#ffffff91');c.fillStyle=glass;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fill();
 c.strokeStyle='#6d969d';c.lineWidth=3;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();
 c.strokeStyle='#ffffffcc';c.lineWidth=4;c.beginPath();c.arc(cx,cy,R-5,3.55,5.4);c.stroke();
 c.strokeStyle='#ffffff94';c.lineWidth=10;c.lineCap='round';c.beginPath();c.arc(cx,cy,R-24,3.68,4.18);c.stroke();c.strokeStyle='#ffffff80';c.lineWidth=5;c.beginPath();c.arc(cx,cy,R-17,5.7,6.02);c.stroke();
 c.fillStyle='#82424b';c.beginPath();c.ellipse(cx,432,146,17,0,0,Math.PI*2);c.fill();
 const base=c.createLinearGradient(cx-170,430,cx+170,501);base.addColorStop(0,'#773c46');base.addColorStop(.47,'#ab6267');base.addColorStop(1,'#713744');c.fillStyle=base;c.beginPath();c.moveTo(cx-137,434);c.bezierCurveTo(cx-133,460,cx-162,471,cx-161,492);c.quadraticCurveTo(cx,522,cx+161,492);c.bezierCurveTo(cx+162,471,cx+133,460,cx+137,434);c.quadraticCurveTo(cx,451,cx-137,434);c.fill();
 c.strokeStyle='#eac99c';c.lineWidth=2;c.beginPath();c.moveTo(cx-141,469);c.quadraticCurveTo(cx,493,cx+141,469);c.stroke();c.beginPath();c.moveTo(cx-150,488);c.quadraticCurveTo(cx,512,cx+150,488);c.stroke();
 c.fillStyle='#f0cf9d';for(let i=0;i<3;i++){const x=cx+(i-1)*18;c.beginPath();c.moveTo(x,462);c.lineTo(x+4,468);c.lineTo(x,474);c.lineTo(x-4,468);c.closePath();c.fill()}
}
let snow=Array.from({length:95},()=>({x:128+Math.random()*424,y:15+Math.random()*430,r:Math.random()*1.6+.65,v:Math.random()*.47+.22}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function render(){ctx.clearRect(0,0,W,H);ctx.drawImage(art,0,0);ctx.save();ctx.beginPath();ctx.arc(340,231,207,0,Math.PI*2);ctx.clip();for(const p of snow){if(!reduce){p.y+=p.v;p.x+=.14*Math.sin(p.y*.025);if(p.y>445){p.y=15;p.x=128+Math.random()*424}}ctx.fillStyle='rgba(255,255,246,.7)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.restore();if(!reduce)requestAnimationFrame(render)}
function redraw(){paint();if(reduce)render()}
function switchPage(name){pages.forEach(x=>$(x).hidden=x!==name);$('sceneGiftCta').hidden=name!=='visitor';canvas.classList.toggle('clickable-gifts',name==='owner'&&!!treeData?.unlocked&&!!treeData?.count);clearTimeout(noticeTimer);$('notice').hidden=true}
function notify(message,error=false){const n=$('notice');n.textContent=message;n.className='notice'+(error?' error':'');n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,6500)}
function setBusy(form,busy){form.querySelectorAll('button,input,select,textarea').forEach(el=>el.disabled=busy)}
async function request(path,options={}){const headers={'Content-Type':'application/json',...(options.headers||{})};let res;try{res=await fetch(apiBase+path,{...options,headers,cache:'no-store'})}catch{throw Error('No pudimos conectar con el servicio. Comprueba tu conexión.')}let data;try{data=await res.json()}catch{throw Error('El servicio aún no está disponible. Inténtalo más tarde.')}if(!res.ok)throw Object.assign(Error(data.error||'No pudimos completar la solicitud.'),{status:res.status});return data}
function persisted(id){try{return localStorage.getItem('bosque.owner.'+id)||''}catch{return ''}}
function saveOwner(id,token){try{localStorage.setItem('bosque.owner.'+id,token)}catch{/* El código también se muestra para respaldo. */}}
function dateLabel(date){return new Intl.DateTimeFormat('es-CO',{dateStyle:'long',timeStyle:'short'}).format(new Date(date))}
function pageLink(id,guest=false){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('arbol',id);if(guest)url.searchParams.set('visita','1');return url.href}
function showUrl(id){history.replaceState(null,'',pageLink(id))}
async function copy(value){try{await navigator.clipboard.writeText(value)}catch{let field=document.createElement('textarea');field.value=value;document.body.append(field);field.select();let ok=document.execCommand('copy');field.remove();if(!ok)throw Error('No fue posible copiar automáticamente.')} }
function buttonList(container,items,current,callback){$(container).replaceChildren();for(const item of items){const button=document.createElement('button');button.type='button';button.className='theme';button.setAttribute('aria-pressed',String(item.id===current));const sw=document.createElement('span');sw.className='swatch';sw.style.background=item.swatch||'linear-gradient(140deg,'+item.color+' 70%,'+item.ribbon+' 70%)';const name=document.createElement('span');name.textContent=item.name;button.append(sw,name);button.addEventListener('click',()=>callback(item.id));$(container).append(button)}}
function chooseTheme(id){activeTheme=id;buttonList('themes',themes,id,chooseTheme);redraw()}
function giftOptions(id,items,key,type){
 const group=$(id);group.replaceChildren();
 for(const item of items){
   const b=document.createElement('button');b.type='button';b.className='gift-option '+type;b.setAttribute('aria-pressed',String(giftDesign[key]===item.id));b.title=item.name;
   if(type==='shape-option'){const preview=document.createElement('canvas');preview.width=76;preview.height=61;preview.setAttribute('aria-hidden','true');drawGiftCanvas(preview,{wrap:'azul',shape:item.id,finish:'solid',ribbon:'gold'},.275);b.append(preview)}
   else if(type==='finish-option'){const mark=document.createElement('span');mark.className='finish-mark';mark.textContent=item.mark;b.append(mark)}
   else {const sw=document.createElement('span');sw.className='color-dot';sw.style.background=item.color||'linear-gradient(135deg,#eac47e 50%,#b6474f 50%)';b.append(sw)}
   const label=document.createElement('span');label.textContent=item.name;b.append(label);b.onclick=()=>{giftDesign[key]=item.id;renderGiftDesigner()};group.append(b);
 }
}
function renderGiftDesigner(){
 giftOptions('shapes',shapes,'shape','shape-option');giftOptions('finishes',finishes,'finish','finish-option');giftOptions('wraps',wraps,'wrap','color-option');giftOptions('ribbons',ribbons,'ribbon','color-option');
 drawGiftCanvas($('giftPreview'),giftDesign,1.36);
 const m=giftMeta(giftDesign);$('designSummary').textContent=m.shape.name+' · '+m.finish.name+' · '+m.wrap.name+' · Cinta '+m.ribbonName.toLowerCase();
}
function giftStep(letter=false,scroll=false){
 $('designStep').hidden=letter;$('letterStep').hidden=!letter;
 $('progressDesign').classList.toggle('current',!letter);$('progressLetter').classList.toggle('current',letter);
 if(scroll){$('visitor').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});if(letter)$('senderName').focus({preventScroll:true})}
}
function openGift(gift){
 if(!ownerToken||$('owner').hidden||!treeData?.unlocked||typeof gift.message!=='string')return;
 clearTimeout(openingTimer);openingGift=gift;$('unwrapVisual').classList.remove('unwrapping');$('unwrapButton').disabled=false;$('unwrapStage').hidden=false;$('openedLetter').hidden=true;
 $('letterSender').textContent='';$('letterMessage').textContent='';drawGiftCanvas($('unwrapCanvas'),gift,1.17);$('letterDialog').showModal();
}
function unwrapGift(){
 if(!openingGift||$('unwrapButton').disabled)return;$('unwrapButton').disabled=true;$('unwrapVisual').classList.add('unwrapping');
 const reveal=()=>{if(!$('letterDialog').open||!openingGift)return;$('letterSender').textContent='De '+openingGift.sender;$('letterMessage').textContent=openingGift.message;$('unwrapStage').hidden=true;$('openedLetter').hidden=false};
 if(reduce)reveal();else openingTimer=setTimeout(reveal,550);
}
$('unwrapButton').onclick=unwrapGift;$('letterDialog').addEventListener('close',()=>{clearTimeout(openingTimer);openingGift=null;$('letterSender').textContent='';$('letterMessage').textContent=''});
canvas.addEventListener('click',e=>{if($('owner').hidden||!treeData?.unlocked)return;const bounds=canvas.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width*canvas.width,y=(e.clientY-bounds.top)/bounds.height*canvas.height,hit=[...giftHits].reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(hit){const gift=messageList.find(g=>g.id===hit.id);if(gift)openGift(gift)}});
$('sceneGiftCta').onclick=()=>$('visitor').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
$('nextLetter').onclick=()=>giftStep(true,true);$('backDesign').onclick=()=>giftStep(false,true);
function updateScene(data){
 treeData=data;activeTheme=data.theme;document.querySelector('.scene').classList.add('is-tree');
 $('sceneKicker').textContent='TU POSTAL DE NAVIDAD';
 $('sceneTitle').textContent='El árbol de '+data.name;
 $('sceneSubtitle').textContent='Dentro de cada regalo hay una carta esperando el momento de abrirse.';
 $('giftCount').textContent='✦ '+data.count;
 $('sceneFooter').textContent=data.count===1?'regalo bajo el árbol': 'regalos bajo el árbol';
 redraw();
}
function showVisitor(data){ownerToken='';messageList=[];updateScene(data);$('visitorTitle').textContent='Un regalo para '+data.name;$('visitorDesc').textContent=data.unlocked?'Elige un diseño y escribe algo bonito. Podrá abrirlo desde hoy.':'Elige un diseño y escribe algo bonito. Podrá abrirlo el '+dateLabel(data.unlockAt)+'.';$('giftForm').reset();$('charCount').textContent='0 / 700';giftDesign={wrap:'carmesi',shape:'classic',finish:'stars',ribbon:'gold'};renderGiftDesigner();giftStep(false);$('backToOwner').hidden=!persisted(data.id);switchPage('visitor')}
async function showOwner(data,token){ownerToken=token;updateScene(data);$('ownerTitle').textContent='El árbol de '+data.name;$('ownerDescription').textContent='Comparte tu enlace para recibir cartas de quienes quieres.';switchPage('owner');await refreshGifts()}
async function refreshGifts(){
 if(!treeData||!ownerToken)return;
 try{const data=await request('/api/trees/'+treeData.id+'/owner',{headers:{Authorization:'Bearer '+ownerToken}});messageList=data.gifts;updateScene(data);canvas.classList.toggle('clickable-gifts',data.unlocked&&data.count>0);$('giftStatus').textContent=data.count===0?'Tu árbol está esperando sus primeros regalos.':data.unlocked?data.count+' regalo'+(data.count===1?'':'s')+' para abrir. Toca una cajita o selecciónala aquí.':'Se abrirán el '+dateLabel(data.unlockAt)+'.';
 $('giftList').replaceChildren();data.gifts.forEach((gift,i)=>{const b=document.createElement('button');b.type='button';b.className='gift-card';b.disabled=!data.unlocked;const ico=document.createElement('canvas');ico.className='gift-thumb';ico.width=82;ico.height=69;ico.setAttribute('aria-hidden','true');drawGiftCanvas(ico,gift,.28);const name=document.createElement('span');name.textContent=data.unlocked?'Abrir regalo '+(i+1):'Regalo '+(i+1)+' · cerrado';b.append(ico,name);b.onclick=()=>openGift(gift);$('giftList').append(b)})
 }catch(e){notify(e.message,true)}
}
$('guestPreview').onclick=async()=>{if(!treeData)return;try{const data=await request('/api/trees/'+treeData.id);history.replaceState(null,'',pageLink(data.id,true));showVisitor(data);$('visitor').scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})}catch(e){notify(e.message,true)}};
$('backToOwner').onclick=async()=>{if(!treeData)return;const token=persisted(treeData.id);if(!token)return;try{const data=await request('/api/trees/'+treeData.id+'/owner',{headers:{Authorization:'Bearer '+token}});showUrl(data.id);await showOwner(data,token)}catch(e){notify(e.message,true)}};
function showCode(){if(!treeData||!ownerToken)return;$('codeValue').value=treeData.id+'.'+ownerToken;$('codeDialog').showModal()}
function resetHome(){treeData=null;ownerToken='';messageList=[];document.querySelector('.scene').classList.remove('is-tree');history.replaceState(null,'',location.pathname);$('sceneKicker').textContent='CORRESPONDENCIA NAVIDEÑA';$('sceneTitle').innerHTML='Hay regalos que no caben <em>en una caja.</em>';$('sceneSubtitle').textContent='Crea una pequeña esfera de recuerdos y envíala a las personas que hacen especial tu Navidad.';$('giftCount').textContent='✦';$('sceneFooter').textContent='Las palabras bonitas también son un regalo.';chooseTheme('bosque');switchPage('home')}
$('unlock').addEventListener('change',()=>{$('customDate').hidden=$('unlock').value!=='custom';$('customDate').required=$('unlock').value==='custom'});
$('customDate').min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
$('message').addEventListener('input',()=>{$('charCount').textContent=$('message').value.length+' / 700'});
$('createForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;const name=$('ownerName').value.trim();if(!name)return notify('Escribe tu nombre.',true);let unlockAt=Date.now();
 if($('unlock').value==='christmas'){const n=new Date(),x=new Date(n.getFullYear(),11,25);if(x<=n)x.setFullYear(x.getFullYear()+1);unlockAt=x.getTime()}
 if($('unlock').value==='custom'){unlockAt=new Date($('customDate').value+'T00:00:00').getTime();if(!Number.isFinite(unlockAt))return notify('Selecciona una fecha válida.',true);unlockAt=Math.max(Date.now(),unlockAt)}
 setBusy(form,true);try{const result=await request('/api/trees',{method:'POST',body:JSON.stringify({name,theme:activeTheme,unlockAt})});ownerToken=result.token;saveOwner(result.tree.id,ownerToken);showUrl(result.tree.id);await showOwner(result.tree,ownerToken);showCode()}catch(err){notify(err.message,true)}finally{setBusy(form,false)}
});
$('giftForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget;if(!treeData)return;const sender=$('senderName').value.trim(),message=$('message').value.trim();if(!sender||!message)return notify('Escribe tu nombre y una carta.',true);if(!$('adminAccepted').checked)return notify('Confirma que has leído el aviso de privacidad.',true);setBusy(form,true);try{const data=await request('/api/trees/'+treeData.id+'/gifts',{method:'POST',body:JSON.stringify({sender,message,...giftDesign,adminAccepted:true,website:$('website').value})});updateScene(data);form.reset();$('charCount').textContent='0 / 700';switchPage('success');$('success').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}catch(err){notify(err.message,true)}finally{setBusy(form,false)}});
$('anotherGift').onclick=()=>showVisitor(treeData);
$('newTree').onclick=resetHome;
$('recover').onclick=()=>{$('accessError').textContent='';$('accessDialog').showModal()};
$('accessForm').addEventListener('submit',async e=>{e.preventDefault();const f=e.currentTarget;const parts=$('accessCode').value.trim().split('.');if(parts.length!==2||!/^[A-Za-z0-9_-]{16}$/.test(parts[0])||!/^[A-Za-z0-9_-]{43}$/.test(parts[1])){$('accessError').textContent='El código debe estar completo, incluyendo el punto.';return}setBusy(f,true);try{const data=await request('/api/trees/'+parts[0]+'/owner',{headers:{Authorization:'Bearer '+parts[1]}});saveOwner(parts[0],parts[1]);$('accessDialog').close();showUrl(parts[0]);await showOwner(data,parts[1])}catch(err){$('accessError').textContent=err.message}finally{setBusy(f,false)}});
$('copyLink').onclick=async()=>{try{await copy(pageLink(treeData.id,true));notify('¡Enlace copiado!')}catch(e){notify(e.message,true)}};
$('share').onclick=async()=>{const url=pageLink(treeData.id,true);if(navigator.share){try{await navigator.share({title:'El árbol de '+treeData.name,text:'¿Me dejas un regalo en mi árbol de Navidad? 🎄',url});return}catch(e){if(e.name==='AbortError')return}}try{await copy(url);notify('¡Enlace copiado! Envíalo por WhatsApp o Instagram.')}catch(e){notify(e.message,true)}};
$('refresh').onclick=refreshGifts;
$('showCode').onclick=showCode;
$('copyCode').onclick=async()=>{try{await copy($('codeValue').value);$('copyCode').textContent='¡Código copiado!';setTimeout(()=>$('copyCode').textContent='Copiar código',2000)}catch{$('codeValue').select()}};
document.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>$(el.dataset.close).close());
chooseTheme(activeTheme);renderGiftDesigner();if(!reduce)render();
(async()=>{const id=new URL(location.href).searchParams.get('arbol');if(!id)return;switchPage('loading');try{const data=await request('/api/trees/'+encodeURIComponent(id)),token=persisted(id),guest=new URL(location.href).searchParams.get('visita')==='1';if(token&&!guest){try{await request('/api/trees/'+id+'/owner',{headers:{Authorization:'Bearer '+token}});await showOwner(data,token);return}catch(err){if(err.status!==403)throw err}}showVisitor(data)}catch(err){switchPage('notFound');notify(err.message,true)}})();
