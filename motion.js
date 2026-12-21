'use strict';
let lang='ru';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduced.matches;
function setLang(l){lang=l;document.documentElement.lang=l;$$('[data-ru][data-en]').forEach(x=>x.textContent=x.dataset[l]);$$('.langs button').forEach(x=>x.setAttribute('aria-pressed',String(x.id===l)));if($('#notice'))$('#notice').textContent='';syncPause();try{localStorage.setItem('ynbrn-lang',l)}catch{}}
function syncPause(){const b=$('#pause');if(!b)return;b.setAttribute('aria-pressed',String(paused));b.textContent=paused?(lang==='ru'?'Играть':'Play'):(lang==='ru'?'Пауза':'Pause')}
$('#ru').onclick=()=>setLang('ru');$('#en').onclick=()=>setLang('en');try{if(localStorage.getItem('ynbrn-lang')==='en')setLang('en')}catch{};syncPause();
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText('umbrxlled@gmail.com');$('#notice').textContent=lang==='ru'?'Email скопирован':'Email copied'}catch{$('#notice').textContent='umbrxlled@gmail.com'}};
let pending=false;function updateScroll(){const h=document.documentElement.scrollHeight-innerHeight;$('.reading').style.transform='scaleX('+Math.min(1,h>0?scrollY/h:0)+')';const sections=['work','stack','contact'];let active='';for(const id of sections){if(document.getElementById(id).getBoundingClientRect().top<=120)active=id}if(h>0&&scrollY>=h-24)active='contact';$$('.top nav a').forEach(a=>{let on=a.hash==='#'+active;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});pending=false}addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateScroll)}},{passive:true});addEventListener('resize',updateScroll);updateScroll();$$('.case').forEach(d=>d.addEventListener('toggle',updateScroll));
const canvas=$('#field'),ctx=canvas.getContext('2d');const TAU=Math.PI*2;
let W=1,H=1,desired=0,weights=[1,0,0],px=0,py=0,aimX=0,aimY=0,t=0,last=0,visible=true;
let count=100,steps=124,verts=[],alt=[],third=[];
function make(){
  count=W<480?62:94;steps=W<480?96:124;verts=[];alt=[];third=[];
  for(let i=0;i<count;i++){let v=i/(count-1)*2-1;let a=[],b=[],c=[];
    for(let j=0;j<=steps;j++){let u=j/steps*TAU;
      let r=1.28+.37*Math.cos(3*u+.48)+.09*Math.sin(6*u);
      let twist=2*u+.6*Math.sin(3*u),rd=r+.54*v*Math.cos(twist);
      a.push([rd*Math.cos(u),rd*Math.sin(u),.52*Math.sin(3*u+.48)+.60*v*Math.sin(twist)+.17*v*v*Math.cos(4*u)]);
      let phi=v*Math.PI*.48, rr=1.44+.17*Math.cos(5*u)*Math.cos(phi)*Math.cos(phi);
      b.push([rr*Math.cos(phi)*Math.cos(u),rr*Math.cos(phi)*Math.sin(u),1.22*Math.sin(phi)+.23*Math.sin(3*u+phi)*Math.cos(phi)]);
      // Trefoil-knot surface: continuous circular tube that threads through itself in projection.
      let rad=1.02+.48*Math.cos(3*u),section=(v+1)*Math.PI;
      let tube=.30+.07*Math.sin(5*u+.6);
      c.push([(rad+tube*Math.cos(section))*Math.cos(2*u),(rad+tube*Math.cos(section))*Math.sin(2*u),.58*Math.sin(3*u)+tube*Math.sin(section)]);
    }verts.push(a);alt.push(b);third.push(c);
  }
}
function resize(){const rect=canvas.getBoundingClientRect();W=Math.max(1,rect.width);H=Math.max(1,rect.height);const d=Math.min(devicePixelRatio||1,W<480?1.5:2);canvas.width=Math.floor(W*d);canvas.height=Math.floor(H*d);ctx.setTransform(d,0,0,d,0,0);make();draw(t)}
const noise=n=>{let a=Math.sin(n*127.1+311.7)*43758.5453;return a-Math.floor(a)};
const dust=Array.from({length:220},(_,i)=>[noise(i+2),noise(i+612),noise(i+1192)*.75+.15,noise(i+2092)]);
function draw(time){
  if(!ctx)return;
  for(let k=0;k<3;k++)weights[k]+=((k===desired?1:0)-weights[k])*(paused?1:.065);px+=(aimX-px)*.045;py+=(aimY-py)*.045;
  const X=W*.51,Y=H*.49,S=Math.min(W,H)*.224;
  ctx.clearRect(0,0,W,H);
  let rg=ctx.createRadialGradient(X,Y,0,X,Y,Math.min(W,H)*.63);
  rg.addColorStop(0,'rgba(104,108,224,.36)');rg.addColorStop(.55,'rgba(58,54,141,.13)');rg.addColorStop(1,'rgba(3,5,16,0)');
  ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
  for(const [x,y,r,a] of dust){ctx.globalAlpha=.07+.30*a;ctx.fillStyle=a>.82?'#ffc9a9':'#c6c9f8';ctx.fillRect(x*W,y*H,r,r)}ctx.globalAlpha=1;
  let ax=.82+py*.52+.18*Math.sin(time*.25),ay=-.48+px*.65+time*.15,az=-.38+.10*Math.sin(time*.28);
  let ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cc=Math.cos(az),sc=Math.sin(az);
  function project(p,q,r,i,j){let x=p[0]*weights[0]+q[0]*weights[1]+r[0]*weights[2],y=p[1]*weights[0]+q[1]*weights[1]+r[1]*weights[2],z=p[2]*weights[0]+q[2]*weights[1]+r[2]*weights[2];
    z+=.10*Math.sin(j/steps*TAU*4+time*.7+i/count*2)*weights[0];[y,z]=[y*ca-z*sa,y*sa+z*ca];[x,z]=[x*cb+z*sb,-x*sb+z*cb];[x,y]=[x*cc-y*sc,x*sc+y*cc];let k=5.9/(5.9-z);return [X+x*S*k,Y+y*S*k,z,k]}
  let curves=[];
  for(let i=0;i<count;i++){let points=[],depth=0;for(let j=0;j<=steps;j++){let p=project(verts[i][j],alt[i][j],third[i][j],i,j);points.push(p);depth+=p[2]}curves.push({i,points,z:depth/(steps+1)})}
  curves.sort((a,b)=>a.z-b.z);
  for(let {i,points,z} of curves){let f=i/(count-1),light=Math.max(0,Math.min(1,(z+.34)*1.1+.5)),warm=Math.pow(Math.abs(f-.5)*2,1.35);
    let r=Math.round(110+warm*145+light*25),g=Math.round(123+warm*42+light*37),b=Math.round(247-warm*112+light*8);
    let alpha=.19+.53*light+.20*warm;
    ctx.beginPath();for(let j=0;j<points.length;j++){let p=points[j];if(j===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1])}
    ctx.strokeStyle='rgba('+Math.min(r,255)+','+Math.min(g,255)+','+Math.min(b,255)+','+alpha+')';ctx.lineWidth=(i===0||i===count-1)?2.0:.65+light*.55;ctx.stroke();
    if(i%9===0){ctx.strokeStyle='rgba(232,232,255,.09)';ctx.lineWidth=3.0;ctx.stroke()}
  }
  ctx.lineWidth=.55;
  for(let j=0;j<steps;j+=8){ctx.beginPath();for(let i=0;i<count;i++){const p=project(verts[i][j],alt[i][j],third[i][j],i,j);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.strokeStyle='rgba(238,234,254,.15)';ctx.stroke()}
  for(let n=0;n<100;n++){let i=Math.floor(noise(n+70)*count),j=Math.floor(noise(n+81)*steps);let p=project(verts[i][j],alt[i][j],third[i][j],i,j);if(p[2]<-.35)continue;let a=.35+.55*noise(n+77);ctx.globalAlpha=a;ctx.beginPath();ctx.fillStyle=n%4===0?'#ffd3ac':'#f6f0ff';ctx.arc(p[0],p[1],(n%7===0?1.9:.8)*p[3],0,TAU);ctx.fill()}ctx.globalAlpha=1;
  // Fine editorial crop marks, only within the decorative artwork.
  ctx.strokeStyle='rgba(233,231,255,.33)';ctx.lineWidth=1;for(const [x,y,sx,sy] of [[22,58,1,1],[W-22,58,-1,1],[22,H-104,1,-1],[W-22,H-104,-1,-1]]){ctx.beginPath();ctx.moveTo(x+sx*12,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*12);ctx.stroke()}
}
if(ctx){resize();new ResizeObserver(resize).observe(canvas);new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(canvas);
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();aimX=(e.clientX-r.left-r.width/2)/r.width*2;aimY=(e.clientY-r.top-r.height/2)/r.height*2;if(paused)draw(t)});canvas.addEventListener('pointerleave',()=>{aimX=aimY=0});
$('#morph').onclick=()=>{desired=(desired+1)%3;$('#formLabel').textContent=['Latent silk.','Signal lattice.','Orbital knot.'][desired];if(paused)draw(t)};
$('#pause').onclick=()=>{paused=!paused;syncPause();if(paused)draw(t)};
reduced.addEventListener('change',e=>{paused=e.matches;syncPause();draw(t)});
function frame(ts){if(visible&&!paused&&!document.hidden&&ts-last>=33){t+=Math.min(.075,Math.max(0,(ts-last)/1000));last=ts;draw(t)}else if(paused||!visible||document.hidden){last=ts}requestAnimationFrame(frame)}requestAnimationFrame(frame)}
