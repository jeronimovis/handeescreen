/* HandeeScreen on any web page. By Jerónimo Visñovezky, jeronimov.org
   This file has five parts:
   1. The marks    what you write and how it becomes a drawing
   2. The place    how the marks stay on the page when it scrolls
   3. The pointer  the hands, the magnifying glass, the torch and the click
   4. The tools    undo, pen, text, correction, shapes
   5. The bar      buttons, keys, curtain, timer
   The same file works in the browser extension and in the Windows program. What is different in each
   place is in HandeeLink (see link.js): where the choices are kept, how to take a picture of the page
   for the magnifying glass and, in the Windows program, how to share the mouse with other programs. */
(()=>{
'use strict';
if(globalThis.Handee)return;
const LINK=globalThis.HandeeLink||{},DESK=!!LINK.desk; /* DESK: over the whole screen, not over a web page */

/* How the bar and the pointers look */
const CSS=`
#ui{--bar:#fff;--text:#1b2530;--soft:#5a6772;--edge:#ccd4d9;--on:#1b2530;--onx:#fff;--hot:#cf2636;--desk:#e9eef0;--pop:0 10px 30px -8px rgba(15,30,45,.45),0 0 0 1px rgba(15,30,45,.12)}
#ui[data-theme=dark]{--bar:#1a2228;--text:#e9eef2;--soft:#9fadb8;--edge:#35414a;--on:#e9eef2;--onx:#1a2228;--hot:#ff8a90;--desk:#2a343c;--pop:0 10px 30px -8px rgba(0,0,0,.7),0 0 0 1px #35414a}
*{box-sizing:border-box}[hidden]{display:none!important}
#ui{color:var(--text);font:500 16px/1.3 HandeeNews,Georgia,serif;text-align:left}
button{font:inherit;color:inherit;margin:0;background:none;border:1px solid transparent;border-radius:4px;min-height:34px;padding:0 10px;cursor:pointer;white-space:nowrap}
button:hover{border-color:var(--edge)}button[aria-pressed=true]{background:var(--on);color:var(--onx)}button:disabled{opacity:.35;cursor:default;border-color:transparent}
:focus-visible{outline:3px solid #2f7de1;outline-offset:1px}
#cap,#zone{position:fixed;inset:0;touch-action:none;user-select:none;-webkit-user-select:none}
#bar{position:fixed;display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:calc(100vw - 16px)}#bar.top{flex-direction:column-reverse}
#rail,#opts{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;background:var(--bar);border-radius:7px;box-shadow:var(--pop)}
#rail{gap:1px;padding:4px}#rail button{width:36px;height:36px;padding:0;display:grid;place-items:center}
#rail i{width:1px;height:24px;margin:0 4px;background:var(--edge)}#rail #grip{width:22px;cursor:move;touch-action:none;color:var(--soft)}
#opts{gap:4px 14px;padding:5px 12px;max-width:min(1060px,calc(100vw - 16px))}#opts .set{display:flex;align-items:center;gap:3px}
#opts .hint{color:var(--soft);padding:5px 0}
.dot{width:26px;min-height:26px;padding:0;margin:0 2px;border-radius:50%;border:2px solid var(--bar);background:var(--c);box-shadow:0 0 0 1px var(--edge)}
.dot:hover{border-color:var(--bar)}.dot[aria-pressed=true]{background:var(--c);box-shadow:0 0 0 2px var(--text)}
.wid{width:34px;padding:0;display:grid;place-items:center}.wid i{display:block;width:20px;border-radius:9px;background:currentColor}
.skin{width:50px;height:42px;padding:0;overflow:hidden;position:relative}.skin img{position:absolute;pointer-events:none;max-width:none}
.skin[aria-pressed=true]{background:none;border-color:var(--on);box-shadow:inset 0 -4px 0 var(--on)}
.sym{display:grid;grid-template-columns:repeat(20,34px);max-width:100%;overflow:auto}.sym button{padding:0;font:18px/1 "Segoe UI","Helvetica Neue","Noto Sans",Arial,sans-serif}
input[type=range]{width:90px;margin:0 4px;accent-color:var(--on)}
svg.i{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}
#toast{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 16px;min-height:44px;padding-right:16px;background:var(--on);color:var(--onx);border-radius:6px;box-shadow:var(--pop)}#toast button{border-color:currentColor;min-height:30px;margin-right:-8px}
#clock{position:fixed;right:22px;top:14px;padding:8px 12px 10px;background:var(--bar);border-radius:7px;box-shadow:var(--pop);text-align:center;width:172px}
#clock b{display:block;font-weight:500;font-size:54px;line-height:1.1;font-variant-numeric:tabular-nums lining-nums;cursor:move;touch-action:none}
#clock.end b{color:var(--hot)}#clock div{display:flex;justify-content:space-between}#clock button{padding:0 7px}
#curtain{position:fixed;background:#3d5166;cursor:ns-resize;touch-action:none}#curtain::before{content:"";position:absolute;left:0;right:0;top:0;height:26px;background:rgba(0,0,0,.22)}
#curtain i{position:absolute;left:50%;top:10px;width:92px;height:6px;margin-left:-46px;border-radius:3px;background:rgba(255,255,255,.8)}
.space svg text{white-space:pre;font-weight:400}
#cap.desk{background:rgba(128,128,128,.01)}#zone{background:rgba(10,18,26,.45);cursor:crosshair}
#zone i{position:fixed;border:3px solid #ffe14d;background:rgba(255,255,255,.18)}#zone div{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;padding:10px 12px 10px 18px;background:var(--bar);border-radius:7px;box-shadow:var(--pop);cursor:default}
#zone button{border-color:var(--edge)}
#ed{position:absolute}#ed textarea{display:block;box-sizing:content-box;margin:0;padding:0;border:0;border-radius:2px;outline:0;resize:none;overflow:hidden;white-space:pre-wrap;overflow-wrap:break-word;box-shadow:0 0 0 1.5px #2f7de1}
.ov{fill:none;stroke:#2f7de1;stroke-width:1.5px}.hd{fill:#fff;stroke:#2f7de1;stroke-width:1.5px}
#air{position:fixed;inset:0;pointer-events:none;overflow:hidden}#air>*{position:absolute;left:0;top:0}
#shade,#ptr{transform-origin:0 0;will-change:transform}#shade img,#ptr img{position:absolute;max-width:none}
#lens{border-radius:50%;overflow:hidden;background:#d3dbde;will-change:transform}#lens canvas{display:block;width:100%;height:100%}
#dark{width:100%;height:100%}.ring{border:3px solid;border-radius:50%;width:56px;height:56px;margin:-28px 0 0 -28px}
@media print{#cap,#air,#ui,#curtain{display:none}}`;

/* =====================================================================
   1. THE MARKS
   An item is never changed in place: a changed item is a new object. That makes undo easy.
   ===================================================================== */
const INKS=['ink','red','blue','green','orange','purple','grey'],MARKS=['yellow','lime','pink','sky','peach'];
/* two sets of inks: for light pages and for dark ones. Each item remembers which one it needs (dk) */
const PAL=[{ink:'#1f2f6b',red:'#cf2636',blue:'#1668d8',green:'#17803d',orange:'#cf640a',purple:'#7b3fc2',grey:'#66727e',paper:'#fffefa'},
  {ink:'#e3ebf7',red:'#ff8a90',blue:'#7fb7ff',green:'#74d493',orange:'#ffb067',purple:'#c9a2ff',grey:'#a3b0bb',paper:'#242d35'}];
const MARK={yellow:'#ffe14d',lime:'#a5ec76',pink:'#ff9ecb',sky:'#8fd3ff',peach:'#ffc078'};
const FONTS={hand:'HandeeKalam,"Segoe Print","Comic Sans MS",cursive',serif:'HandeeNews,Georgia,serif',sans:'"Segoe UI","Helvetica Neue","Noto Sans",Arial,sans-serif'};

const up=(o,p)=>Object.assign({},o,p),uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n1=v=>Math.round(v*10)/10;
function shaky(id){ /* always the same wobble for the same item */
  let s=7;for(const c of String(id))s=(s*31+c.charCodeAt(0))%2147483647;
  return n=>{s=(s*16807)%2147483647;return (s/2147483647-.5)*n};
}

/* ---------- Text ---------- */
const mctx=document.createElement('canvas').getContext('2d');
let laid=new WeakMap();
function layout(str,size,font,maxW,cut){ /* cut: a word that is longer than the line goes on in the next one, as in a text box */
  mctx.font=size+'px '+(FONTS[font]||FONTS.hand);
  const wide=t=>mctx.measureText(t).width,lines=[];
  for(const para of String(str).split('\n')){
    let line='';
    for(const bit of para.match(/\s*\S+|\s+$/g)||['']){
      if(line&&wide(line+bit)>maxW){lines.push(line);line=bit.trimStart()}else line+=bit;
      while(cut&&wide(line)>maxW){const c=Array.from(line);let a=1,z=c.length;while(a<z){const m=(a+z+1)>>1;if(wide(c.slice(0,m).join(''))<=maxW)a=m;else z=m-1}if(a>=c.length)break;lines.push(c.slice(0,a).join(''));line=c.slice(a).join('')}
    }
    lines.push(line);
  }
  const m=mctx.measureText('x'),A=m.fontBoundingBoxAscent||size*.95,D=m.fontBoundingBoxDescent||size*.35;
  return {lines,w:Math.max(...lines.map(wide),1),A,D};
}
const base=(l,lh)=>(lh-l.A-l.D)/2+l.A; /* from the top of a line to its baseline: the same sum that browsers do */
function textLay(it){let l=laid.get(it);if(!l){l=layout(it.str,it.s,it.f,it.w,true);laid.set(it,l)}return l}
function words(lines,x,y,lh,l,size,font,fill,mid,halo){ /* halo: an outline in the colour of the page, so the words can be read over other words */
  return '<text xml:space="preserve" font-size="'+n1(size)+'" font-family="'+esc(FONTS[font]||FONTS.hand)+'" fill="'+fill+'"'+(mid?' text-anchor="middle"':'')+
    (halo?' paint-order="stroke" stroke="'+halo+'" stroke-width="'+n1(size*.24)+'" stroke-linejoin="round"':'')+'>'+
    lines.map((t,i)=>'<tspan x="'+n1(x)+'" y="'+n1(y+i*lh+base(l,lh))+'">'+(esc(t)||' ')+'</tspan>').join('')+'</text>';
}
function fitIn(str,w,h,size,font){ /* the biggest size, up to the one chosen, that fits in a box */
  for(;;){const lh=size*1.25,l=layout(str,size,font,w,size<=10);if(size<=10||(l.lines.length*lh<=h&&l.w<=w+1))return {l,lh,size};size-=size>30?2:1}
}
function label(it,x,y,w,h){
  if(!it.str)return '';
  const q=fitIn(it.str,Math.max(w-14,10),Math.max(h-8,10),it.s,it.f);
  return words(q.l.lines,x+w/2,y+(h-q.l.lines.length*q.lh)/2,q.lh,q.l,q.size,it.f,col(it),true,paperOf(it));
}
const lineFor=s=>Math.round(s*1.32);

/* ---------- Lines and shapes, slightly shaky like a drawing ---------- */
const col=it=>PAL[it.dk?1:0][it.c]||PAL[0].ink,paperOf=it=>PAL[it.dk?1:0].paper,redOf=it=>PAL[it.dk?1:0].red;
function stroke(it){const w=it.sw||(it.t==='pen'||it.t==='line'?it.w:0)||2.6;return 'fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="'+col(it)+'" stroke-width="'+n1(w)+'"'+(it.dash?' stroke-dasharray="'+n1(w*3.2+3)+' '+n1(w*2.6+4)+'"':'')} /* w is the width of the thing, sw the thickness of its line; pens and lines only have w */
function wob(r,x1,y1,x2,y2,k){
  const d=Math.min(1,Math.hypot(x2-x1,y2-y1)/90),a=(k||1)*3*d,b=(k||1)*6*d;
  return 'M'+n1(x1+r(a))+' '+n1(y1+r(a))+'Q'+n1((x1+x2)/2+r(b))+' '+n1((y1+y2)/2+r(b))+' '+n1(x2+r(a))+' '+n1(y2+r(a));
}
function boxPath(r,x,y,w,h){return wob(r,x,y,x+w,y)+wob(r,x+w,y,x+w,y+h)+wob(r,x+w,y+h,x,y+h)+wob(r,x,y+h,x,y)}
function ovalPath(r,x,y,w,h){
  const P=[],n=10,a0=-2+r(.4);
  for(let i=0;i<=n+1;i++){const a=a0+i*2*Math.PI/n,k=1+r(.025);P.push([x+w/2+Math.cos(a)*w/2*k,y+h/2+Math.sin(a)*h/2*k])}
  let d='M'+n1(P[0][0])+' '+n1(P[0][1]);
  for(let i=0;i<n;i++){ /* smooth curve through the points */
    const p0=P[i?i-1:n-1],p1=P[i],p2=P[i+1],p3=P[Math.min(i+2,n+1)];
    d+='C'+[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]].map(n1).join(' ');
  }
  return d;
}
function penPath(p){
  if(p.length<4)return 'M'+p[0]+' '+p[1]+'h.1';
  let d='M'+p[0]+' '+p[1];
  if(p.length<6)return d+'L'+p[2]+' '+p[3];
  for(let i=2;i<p.length-2;i+=2)d+='Q'+p[i]+' '+p[i+1]+' '+n1((p[i]+p[i+2])/2)+' '+n1((p[i+1]+p[i+3])/2);
  return d+'L'+p[p.length-2]+' '+p[p.length-1];
}

/* ---------- Where things are ---------- */
function bounds(it,all){
  let x,y,X,Y;const grow=(a,b)=>{x=Math.min(x,a);X=Math.max(X,a);y=Math.min(y,b);Y=Math.max(Y,b)};
  switch(it.t){
    case 'pen':case 'hl':x=X=it.p[0];y=Y=it.p[1];for(let i=2;i<it.p.length;i+=2)grow(it.p[i],it.p[i+1]);return [x,y,X-x,Y-y];
    case 'line':{const e=ends(it,all);return [Math.min(e[0],e[2]),Math.min(e[1],e[3]),Math.abs(e[0]-e[2]),Math.abs(e[1]-e[3])]}
    case 'text':{const l=textLay(it);return [it.x,it.y,l.w,l.lines.length*it.lh]}
    case 'fix':{const l=layout(it.str||'',it.s,'hand',600),m=(it.x1+it.x2)/2;x=Math.min(it.x1,it.x2)-4;X=Math.max(it.x1,it.x2)+4;y=Math.min(it.y1,it.y2)-8;Y=Math.max(it.y1,it.y2)+14;if(it.str){grow(m-l.w/2,fixTop(it,l));grow(m+l.w/2,y)}return [x,y,X-x,Y-y]}
    default:return [it.x,it.y,it.w,it.h];
  }
}
const fixTop=(it,l)=>it.b-(l.lines.length-1)*it.s*1.2-base(l,it.s*1.2); /* b: where the last line of the correction stands */
const mid=b=>[b[0]+b[2]/2,b[1]+b[3]/2];
function edge(it,b,tx,ty){ /* the point on the border of an item that faces (tx,ty) */
  const pad=8,[cx,cy]=mid(b),dx=tx-cx,dy=ty-cy,hw=b[2]/2+pad,hh=b[3]/2+pad;if(!dx&&!dy)return [cx,cy];
  const k=it.t==='oval'?1/Math.hypot(dx/hw,dy/hh):Math.min(hw/Math.abs(dx||1e-6),hh/Math.abs(dy||1e-6));
  return k<1?[cx+dx*k,cy+dy*k]:[cx,cy];
}
function ends(it,all){ /* an arrow stays tied to the things at its ends (fa, fb) */
  const A=it.fa&&all&&all.get(it.fa),B=it.fb&&all&&all.get(it.fb),ba=A&&bounds(A,all),bb=B&&bounds(B,all);
  let a=A?mid(ba):it.a,b=B?mid(bb):it.b;const ca=a,cb=b;
  if(A)a=edge(A,ba,cb[0],cb[1]);if(B)b=edge(B,bb,ca[0],ca[1]);
  return [a[0],a[1],b[0],b[1]];
}

/* ---------- One item ---------- */
function draw(it,all){
  const r=shaky(it.id);
  switch(it.t){
    case 'pen':return '<path d="'+penPath(it.p)+'" '+stroke(it)+'/>';
    case 'hl':return '<path fill="none" stroke-linecap="round" stroke-linejoin="round" d="'+penPath(it.p)+'" stroke="'+(MARK[it.c]||MARK.yellow)+'" stroke-width="'+it.w+'" opacity="'+(it.dk?.36:DESK?.42:.6)+'"/>';
    case 'line':{
      const [x1,y1,x2,y2]=ends(it,all),a=Math.atan2(y2-y1,x2-x1),z=9+it.w*2.6,st=stroke(up(it,{dash:0}));
      const tip=(x,y,a)=>'<path d="'+[.45,-.45].map(k=>wob(r,x,y,x-z*Math.cos(a+k),y-z*Math.sin(a+k),.4)).join('')+'" '+st+'/>';
      return '<path d="'+wob(r,x1,y1,x2,y2,.55)+'" '+stroke(it)+'/>'+(it.heads>0?tip(x2,y2,a):'')+(it.heads>1?tip(x1,y1,a+Math.PI):'');
    }
    case 'box':case 'oval':{
      const {x,y,w,h}=it,oval=it.t==='oval',solid=oval?'<ellipse cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" rx="'+w/2+'" ry="'+h/2+'"':'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';
      return (it.fill?solid+' fill="'+col(it)+'" fill-opacity=".16"/>':'')+'<path d="'+(oval?ovalPath:boxPath)(r,x,y,w,h)+'" '+stroke(it)+'/>'+
        (oval?label(it,x+w*.13,y+h*.13,w*.74,h*.74):label(it,x,y,w,h));
    }
    case 'text':{const l=textLay(it);return words(l.lines,it.x,it.y,it.lh,l,it.s,it.f,col(it),false,it.card?'':paperOf(it))}
    case 'fix':{
      const l=layout(it.str||'',it.s,'hand',600),m=(it.x1+it.x2)/2,gap=Math.abs(it.x2-it.x1)<8;
      return '<path fill="none" stroke-linecap="round" stroke-linejoin="round" d="'+(gap?'M'+(m-6)+' '+(it.y1+11)+'L'+m+' '+it.y1+'L'+(m+6)+' '+(it.y1+11):wob(r,it.x1,it.y1,it.x2,it.y2,.8))+'" stroke="'+redOf(it)+'" stroke-width="'+n1(Math.max(2,it.s/8))+'"/>'+
        (it.str?words(l.lines,m,fixTop(it,l),it.s*1.2,l,it.s,'hand',redOf(it),true,paperOf(it)):'');
    }
  }
  return '';
}
function card(x,y,w,h,it){return '<rect x="'+n1(x-9)+'" y="'+n1(y-3)+'" width="'+n1(w+18)+'" height="'+n1(h+6)+'" rx="4" fill="'+paperOf(it)+'" stroke="#0b1a2a" stroke-opacity=".18"/>'} /* the slip of paper behind a text */
const mapOf=list=>new Map(list.map(i=>[i.id,i]));

/* ---------- Is the mouse on it?  2 = yes, 1 = on the empty inside, 0 = no ---------- */
function near(p,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,k=Math.max(0,Math.min(1,((p[0]-x1)*dx+(p[1]-y1)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-x1-k*dx,p[1]-y1-k*dy)}
function hit(it,p,tol,all){
  if(it.t==='pen'||it.t==='hl'){const q=it.p,t=it.w/2+tol;if(q.length<4)return Math.hypot(p[0]-q[0],p[1]-q[1])<=t?2:0;for(let i=0;i<q.length-2;i+=2)if(near(p,q[i],q[i+1],q[i+2],q[i+3])<=t)return 2;return 0}
  if(it.t==='line')return near(p,...ends(it,all))<=it.w/2+tol?2:0;
  const [x,y,w,h]=bounds(it,all);if(p[0]<x-tol||p[0]>x+w+tol||p[1]<y-tol||p[1]>y+h+tol)return 0;
  if((it.t==='box'||it.t==='oval')&&!it.fill){
    if(it.t==='box')return Math.min(Math.abs(p[0]-x),Math.abs(p[0]-x-w),Math.abs(p[1]-y),Math.abs(p[1]-y-h))<=tol+3?2:1;
    const k=Math.hypot((p[0]-x-w/2)/(w/2),(p[1]-y-h/2)/(h/2));return Math.abs(k-1)*Math.min(w,h)/2<=tol+4?2:k<1?1:0;
  }
  return 2;
}

/* ---------- Rough shapes become neat when you hold still ---------- */
function neat(p){
  const n=p.length/2;let L=0,x=1e9,y=1e9,X=-1e9,Y=-1e9;
  for(let i=0;i<n;i++){const a=p[2*i],b=p[2*i+1];x=Math.min(x,a);X=Math.max(X,a);y=Math.min(y,b);Y=Math.max(Y,b);if(i)L+=Math.hypot(a-p[2*i-2],b-p[2*i-1])}
  const x0=p[0],y0=p[1],x1=p[2*n-2],y1=p[2*n-1],chord=Math.hypot(x1-x0,y1-y0),w=X-x,h=Y-y;
  let far=0;for(let i=0;i<n;i++)far=Math.max(far,near([p[2*i],p[2*i+1]],x0,y0,x1,y1));
  if(chord>40&&far<chord*.07+4)return {t:'line',a:[x0,y0],b:[x1,y1],heads:0};
  if(chord>L*.22||w<26||h<26)return null;
  let eo=0,eb=0;const k=Math.min(w,h)/2;
  for(let i=0;i<n;i++){const a=p[2*i],b=p[2*i+1];eo+=Math.abs(Math.hypot((a-x-w/2)/(w/2),(b-y-h/2)/(h/2))-1);eb+=Math.min(a-x,X-a,b-y,Y-b)/k}
  eo/=n;eb/=n;if(Math.min(eo,eb)>.13)return null;
  return {t:eo<eb?'oval':'box',x,y,w,h,str:'',s:26,f:P.f};
}

/* =====================================================================
   2. THE PLACE: everything lives in two boxes added to the page, closed to the page's own styles
   "under" holds the highlighter, which mixes with the page; "host" holds all the rest.
   ===================================================================== */
const root=document.documentElement,SVGNS='http://www.w3.org/2000/svg';
const box0=(z,more)=>{const d=document.createElement('div');d.style.cssText=('all:initial;position:absolute;left:0;top:0;width:0;height:0;z-index:'+z+';'+(more||'')).replace(/;/g,'!important;');return d};
const under=box0(2147483646,'mix-blend-mode:multiply;pointer-events:none;'),host=box0(2147483647);host.id='handeescreen';
const uroot=under.attachShadow({mode:'open'}),sroot=host.attachShadow({mode:'open'});
const SPACE='.space{position:absolute;left:0;top:0;width:0;height:0}.space.in{position:fixed}.space svg{display:block;position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}@media print{.space svg{print-color-adjust:exact;-webkit-print-color-adjust:exact}}';
uroot.innerHTML='<style>'+SPACE+'</style><div class="space"><svg xmlns="'+SVGNS+'"></svg></div>';
sroot.innerHTML='<style>'+SPACE+CSS+'</style><div class="space"><svg xmlns="'+SVGNS+'"><g></g><g></g></svg></div><div id="cap"></div><div class="space"><div id="ed" hidden></div></div>'+
  '<div id="curtain" hidden><i></i></div>'+
  '<div id="air" aria-hidden="true" hidden><div id="shade"><img alt=""></div><canvas id="dark"></canvas><div id="lens"><canvas></canvas></div><div id="ptr"><img alt=""></div></div>'+
  '<div id="ui" data-theme="light" lang="en"><div id="bar"><div id="toast" role="status" hidden></div><div id="opts" hidden></div><div id="rail" role="toolbar" aria-label="HandeeScreen tools"></div></div>'+
  '<div id="clock" hidden><b id="time" role="timer">3:00</b><div><button id="tless" aria-label="Less time">−</button><button id="tgo">Start</button><button id="tmore" aria-label="More time">+</button><button id="tx" aria-label="Close the timer">×</button></div></div><div id="zone" hidden><i hidden></i><div>Drag a frame over the part of the screen you share.<button>Whole screen</button><button>Cancel</button></div></div></div>';
const $=id=>sroot.getElementById(id),cap=$('cap'),ed=$('ed'),ui=$('ui'),bar=$('bar'),curtain=$('curtain'),zone=$('zone');if(DESK)cap.className='desk';
const svg=sroot.querySelector('svg'),[itemsG,overG]=svg.children,hlG=uroot.querySelector('svg'),spaces=[...sroot.querySelectorAll('.space'),uroot.querySelector('.space')];
const mine=e=>e===host||e===under;

/* Most pages scroll as a whole. Some (Google Docs, mail, chats) scroll inside a box: then the marks follow that box */
let inner=null;
function deep(x,y){let e=document.elementsFromPoint(x,y).find(n=>!mine(n));while(e&&e.shadowRoot){const n=e.shadowRoot.elementFromPoint(x,y);if(!n||n===e)break;e=n}return e}
const parentOf=e=>e.parentElement||(e.getRootNode&&e.getRootNode().host)||null;
function scrolls(e,dx,dy){ /* does this element scroll (in that direction)? */
  if(e===root||e===document.scrollingElement)return false;
  const c=getComputedStyle(e),yes=v=>v==='auto'||v==='scroll'||v==='overlay';if(e===document.body&&getComputedStyle(root).overflowY==='visible')return false;
  const y=yes(c.overflowY)&&e.scrollHeight>e.clientHeight+2,x=yes(c.overflowX)&&e.scrollWidth>e.clientWidth+2;
  if(dx===undefined)return y;
  return !!((y&&dy&&(dy<0?e.scrollTop>0:e.scrollTop+e.clientHeight<e.scrollHeight-1))||(x&&dx&&(dx<0?e.scrollLeft>0:e.scrollLeft+e.clientWidth<e.scrollWidth-1)));
}
function scrollerAt(x,y,dx,dy){for(let e=deep(x,y);e;e=parentOf(e))if(scrolls(e,dx,dy))return e;return null}
function settle(x,y){ /* before the first mark: does the page scroll here, or a big box inside it? */
  if(inner&&!inner.isConnected)place();if(items.length||(inner&&(past.length||future.length)))return;
  const e=scrollerAt(x,y),big=e&&e.clientWidth*e.clientHeight>innerWidth*innerHeight*.35;hang(big?e:null);
}
function hang(to){ /* the marks hang from another box (or from the page) and stay where they are on the screen, also the ones that undo brings back */
  const a=spaces[0].getBoundingClientRect();inner=to;place();const b=spaces[0].getBoundingClientRect(),dx=a.left-b.left,dy=a.top-b.top;
  if((!dx&&!dy)||!(items.length||past.length||future.length))return;
  const seen=new Map(),mv=l=>l.map(i=>{if(!seen.has(i))seen.set(i,moved(i,dx,dy));return seen.get(i)});items=mv(items);past=past.map(mv);future=future.map(mv);render();
}
function place(){
  if(inner&&!inner.isConnected){if(!grab&&!editing)hang(null);return} /* the page took the box away, as some do when you open another section */
  let t='';if(inner){const b=inner.getBoundingClientRect();t='translate('+(b.left+inner.clientLeft-inner.scrollLeft)+'px,'+(b.top+inner.clientTop-inner.scrollTop)+'px)'}
  const cut=inner?'inset('+inner.scrollTop+'px '+-(inner.scrollLeft+inner.clientWidth)+'px '+-(inner.scrollTop+inner.clientHeight)+'px '+inner.scrollLeft+'px)':'';
  spaces.forEach(s=>{s.classList.toggle('in',!!inner);s.style.transform=t;if(!s.contains(ed))s.style.clipPath=cut});
  if(!inner)els.forEach(e=>e.g.style.display='');
  else{ /* what has scrolled out of the box is hidden */
    const a=inner.scrollTop,z=a+inner.clientHeight;for(const it of items){const e=els.get(it.id);if(e){const b=bounds(it,byId);e.g.style.display=b[1]>z||b[1]+b[3]<a?'none':''}}
  }
}
const at=e=>{const b=spaces[0].getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};

/* ---------- What is on the page under the mouse ---------- */
const cctx=(()=>{const c=document.createElement('canvas');c.width=c.height=1;return c.getContext('2d',{willReadFrequently:true})})();
function rgba(s){cctx.clearRect(0,0,1,1);cctx.fillStyle='#000';cctx.fillStyle=s;cctx.fillRect(0,0,1,1);return cctx.getImageData(0,0,1,1).data}
function darkAt(x,y){ /* is the page dark here? */
  if(DESK)return P.dk;
  let light=0,left=1; /* a see-through colour mixes with what is behind it. left: how much of what is behind still shows */
  for(let e=deep(x,y);e&&left>.02;e=parentOf(e)){
    if(e.tagName==='VIDEO')return true;
    const s=getComputedStyle(e).backgroundColor;if(!s||s==='transparent'||s==='rgba(0, 0, 0, 0)')continue;
    const c=rgba(s),k=left*c[3]/255;light+=(c[0]*.3+c[1]*.59+c[2]*.11)*k;left-=k;
  }
  const night=getComputedStyle(root).colorScheme.includes('dark')&&matchMedia('(prefers-color-scheme:dark)').matches;
  return light+left*(night?18:255)<115;
}
function lineAt(x,y){ /* the printed line under the mouse: its box and the size of its letters */
  const was=cap.style.pointerEvents;cap.style.pointerEvents='none';let out=null;
  try{
    let r=null;if(document.caretRangeFromPoint)r=document.caretRangeFromPoint(x,y);else{const c=document.caretPositionFromPoint(x,y);if(c){r=document.createRange();r.setStart(c.offsetNode,c.offset)}} /* the second one is for Firefox before 150 */
    const n=r&&r.startContainer;
    if(n&&n.nodeType===3&&n.data.length){
      for(const o of [r.startOffset,r.startOffset-1]){
        if(o<0||o>=n.data.length)continue;r.setStart(n,o);r.setEnd(n,o+1);const b=r.getClientRects()[0];
        if(b&&b.height&&y>b.top-8&&y<b.bottom+10&&x>b.left-40&&x<b.right+40){const q=spaces[0].getBoundingClientRect();out={top:b.top-q.top,bottom:b.bottom-q.top,size:parseFloat(getComputedStyle(n.parentElement).fontSize)||16};break}
      }
    }
  }catch(e){}
  cap.style.pointerEvents=was;return out;
}

/* =====================================================================
   3. THE POINTER: moves on springs, the tip is always exactly on the mouse
   ===================================================================== */
/* What the person last chose (the extension keeps it) */
const P={color:'ink',w:4,mark:'yellow',mw:22,s:28,f:'hand',card:true,fill:false,dash:false,heads:1,skin:'blue',psize:1,side:-1,back:true,press:false,sound:true,vol:70,theme:'light',tool:'point',bar:null,dk:false,fs:21,areas:{}};
P.skinCol={blue:'#1546e0',green:'#1fa34a',glass:'#d8322b',torch:'#d8322b'};
const keep=()=>LINK.keep&&LINK.keep(P);
const areaKey=()=>innerWidth+'x'+innerHeight; /* the working area: the part of the screen that is shared. Each screen size has its own */
const area=()=>(DESK&&P.areas[areaKey()])||{x:0,y:0,w:innerWidth,h:innerHeight};

/* ---------- The pointers, drawn as SVG ----------
   Every pointer is drawn with its tip at 0,0 and the stick going straight down.
   c = colour, az = where the light comes from, L = length of the stick. */
function mix(a,b,t){
  var p=function(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})},x=p(a),y=p(b);
  return '#'+x.map(function(v,i){return ('0'+Math.round(v+(y[i]-v)*t).toString(16)).slice(-2)}).join('');
}
function puff(id,az,o){ /* gives a flat shape volume: diffuse light + shine */
  return '<filter id="'+id+'" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">'+
  '<feGaussianBlur in="SourceAlpha" stdDeviation="'+o.r+'" result="b"/>'+(o.r2?'<feGaussianBlur in="SourceAlpha" stdDeviation="'+o.r2+'" result="b2"/><feComposite in="b" in2="b2" operator="arithmetic" k1="0" k2=".55" k3=".45" k4="0" result="b"/>':'')+
  '<feDiffuseLighting in="b" surfaceScale="'+o.h+'" diffuseConstant="'+o.kd+'" lighting-color="#fff" result="d"><feDistantLight azimuth="'+az+'" elevation="'+o.el+'"/></feDiffuseLighting><feGaussianBlur in="d" stdDeviation="'+(o.sm||o.r/5)+'" result="d"/>'+
  '<feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="'+(1-o.amb)+'" k2="'+o.amb+'" k3="0" k4="0" result="lit"/>'+
  '<feSpecularLighting in="b" surfaceScale="'+o.h+'" specularConstant="'+o.ks+'" specularExponent="'+o.ex+'" lighting-color="#fff" result="s"><feDistantLight azimuth="'+az+'" elevation="'+(o.sel||o.el)+'"/></feSpecularLighting><feGaussianBlur in="s" stdDeviation="'+(o.sm?o.sm*.8:o.r/6)+'" result="s"/>'+
  '<feComposite in="lit" in2="s" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="m"/>'+
  '<feComposite in="m" in2="SourceAlpha" operator="in"/></filter>';
}
var SOFT='<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter>';

function stick(cx,y0,L,w,kind,c){
  var w2=w*1.75,x=function(t,k){return cx+(w+(w2-w)*t)*(k-.5)},s='',i,y,t;
  var poly='M'+x(0,0)+' '+y0+'L'+x(0,1)+' '+y0+'L'+x(1,1)+' '+L+'L'+x(1,0)+' '+L+'Z';
  if(kind==='sil') return '<path d="'+poly+'"/>';
  var stops=kind==='metal'
    ? [[0,'#5c5a57'],[.12,'#8f8b86'],[.27,'#f4f1ec'],[.36,'#cfcac3'],[.55,'#9a958e'],[.72,'#77726c'],[.88,'#a9a49c'],[1,'#4e4b48']]
    : [[0,mix(c,'#000000',.22)],[.16,mix(c,'#000000',.05)],[.34,mix(c,'#ffffff',.42)],[.55,c],[.82,mix(c,'#000000',.14)],[1,mix(c,'#000000',.36)]];
  s+='<linearGradient id="st" x1="0" x2="1">'+stops.map(function(a){return '<stop offset="'+a[0]+'" stop-color="'+a[1]+'"/>'}).join('')+'</linearGradient>';
  s+='<path d="'+poly+'" fill="url(#st)"/>';
  if(kind==='bamboo'){
    for(i=1;i<14;i++){ /* fibres */
      var k=i/14+(i%3-1)*.012;
      s+='<path d="M'+x(0,k)+' '+y0+'L'+x(1,k)+' '+L+'" stroke="'+(i%2?'#000':'#fff')+'" stroke-opacity="'+(i%2?.09:.16)+'" stroke-width="'+(1.5+i%3)+'"/>';
    }
    for(y=y0+52,i=0;y<L;y+=300+i*26,i++){ /* joints */
      t=(y-y0)/(L-y0);var a=x(t,-.03),b=x(t,1.03),d=9;
      s+='<path d="M'+a+' '+y+'Q'+cx+' '+(y+d*2)+' '+b+' '+y+'" fill="none" stroke="'+mix(c,'#000000',.38)+'" stroke-width="15" stroke-linecap="round" stroke-opacity=".5" transform="translate(0 7)"/>'+
         '<path d="M'+a+' '+y+'Q'+cx+' '+(y+d*2)+' '+b+' '+y+'" fill="none" stroke="'+mix(c,'#ffffff',.22)+'" stroke-width="12" stroke-linecap="round"/>';
    }
  }
  return s;
}

/* 1 and 2. The hands. Each one is a single outline; soft lines suggest the fingers.
   The same outline does for both sides: only the lines change. */
var HANDS={
  blue:{
    hand:'M-30 38C-32 12-16 0 4 0C25 0 38 13 40 36C44 100 50 150 56 218C58 200 72 193 86 196C102 199 109 210 111 224C120 211 138 211 148 221C157 230 160 240 161 252C173 243 190 252 197 270C207 292 212 322 214 354C221 420 208 500 192 556C186 590 184 612 184 640L20 640C16 590-4 562-26 526C-40 504-62 490-78 464C-98 430-98 382-84 352C-72 328-50 320-34 332C-26 312-20 292-20 268C-20 200-26 120-30 38Z',
    back:'M57 226C60 262 66 296 74 328M112 232C115 266 117 298 117 328M161 260C163 290 163 316 160 342',
    palm:'M57 226C52 280 54 330 58 356C62 388 100 392 110 362M112 232C110 290 108 330 110 358C116 392 154 392 160 362M161 260C160 300 158 336 160 362C166 388 198 384 206 356M-34 336C-10 330 2 352-8 378C-16 398-30 408-44 412',
    stick:[100,668,92,'bamboo'],puff:{r:32,r2:12,h:50,sm:6,kd:1.2,el:56,amb:.42,ks:.15,ex:9}
  },
  green:{
    hand:'M-46 48C-48 14-26 0 0 0C26 0 46 16 48 48C50 110 56 170 64 238C74 220 96 218 110 228C120 236 125 248 126 262C140 250 160 252 171 266C178 275 180 286 180 298C196 290 214 300 221 320C232 360 226 440 196 510L-64 510C-86 470-92 430-92 396C-112 366-134 320-140 274C-146 228-122 200-96 204C-70 208-62 238-56 268C-52 288-46 300-38 308C-32 260-42 140-46 48Z',
    back:'M65 246C68 282 74 312 82 340M127 270C129 300 130 326 128 352M180 306C180 332 176 356 170 380M-38 314C-36 340-40 362-50 384',
    palm:'M65 246C58 290 58 330 64 352C72 382 112 380 122 354M127 270C122 310 120 336 124 358C132 390 166 388 174 362M180 306C176 336 172 356 176 374C184 398 208 394 216 374M-38 314C-30 344-34 372-52 396',
    cuff:'M-84 540C-88 494-62 470-22 468C50 480 90 478 160 466C196 466 214 494 210 540C208 584 184 604 150 602C90 612 30 612-30 604C-62 604-82 584-84 540Z',
    stick:[62,590,86,'metal'],puff:{r:42,r2:16,h:66,sm:9,kd:1.18,el:58,amb:.42,ks:.7,ex:20,sel:50}
  }
};
function hand(which,isBack){
  return function(c,az,L,sil){
    var H=HANDS[which],S=H.stick,cuffB='M14 622Q98 652 188 626L186 640L160 678Q98 694 42 676L16 638Z',dk=mix(c,'#000000',.8);
    if(sil) return stick(S[0],S[1],L,S[2],'sil')+'<path d="'+H.hand+'"/><path d="'+(H.cuff||cuffB)+'"/>';
    var rod=S[3]==='metal'?c:(c==='#1546e0'?mix(c,'#a9f3ea',.66):mix(c,'#ffffff',.5));
    return '<defs>'+puff('pf',az,H.puff)+SOFT+'<filter id="fine"><feGaussianBlur stdDeviation="3.2"/></filter><clipPath id="ch"><path d="'+H.hand+'"/></clipPath></defs>'+
      stick(S[0],S[1],L,S[2],S[3],rod)+
      '<path d="'+H.hand+'" fill="'+c+'" filter="url(#pf)"/>'+
      '<g clip-path="url(#ch)" fill="none" stroke="'+dk+'" stroke-linecap="round"><path d="'+H[isBack?'back':'palm']+'" stroke-width="20" stroke-opacity=".42" filter="url(#soft)"/><path d="'+H[isBack?'back':'palm']+'" stroke-width="6" stroke-opacity="'+(isBack?.35:.6)+'" filter="url(#fine)"/>'+
      (H.cuff?'<path d="M-90 484Q60 500 220 476" stroke-opacity=".6" stroke-width="26" filter="url(#soft)"/>':'')+'</g>'+
      (H.cuff?'<path d="'+H.cuff+'" fill="'+c+'" filter="url(#pf)"/>':
        '<path d="'+cuffB+'" fill="'+mix(c,'#000000',.3)+'"/><path d="M14 622Q98 652 188 626L186 640Q98 668 16 638Z" fill="'+mix(c,'#ffffff',.12)+'"/><path d="M186 640L160 678L128 685L140 656Z" fill="#000" fill-opacity=".2"/>');
  };
}

/* 3. Magnifying glass: the lens itself shows an enlarged picture of the page */
var R=330; /* radius of the glass */
function glass(c,az,L,sil){
  var ring='M0 '+(-R-34)+'A'+(R+34)+' '+(R+34)+' 0 1 1 0 '+(R+34)+'A'+(R+34)+' '+(R+34)+' 0 1 1 0 '+(-R-34)+'Z',
      hole='M0 '+(-R)+'A'+R+' '+R+' 0 1 0 0 '+R+'A'+R+' '+R+' 0 1 0 0 '+(-R)+'Z';
  if(sil) return stick(0,R+20,L,92,'sil')+'<path d="'+ring+'"/>';
  return '<defs>'+puff('pr',az,{r:9,h:24,kd:1.15,el:52,amb:.25,ks:.9,ex:24})+
    '<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset=".88" stop-color="#0b1a2a" stop-opacity="0"/><stop offset="1" stop-color="#0b1a2a" stop-opacity=".22"/></radialGradient></defs>'+
    stick(0,R+90,L,96,'wood',c)+
    '<path d="M-38 '+(R+14)+'L38 '+(R+14)+'L54 '+(R+120)+'L-54 '+(R+120)+'Z" fill="#c9a14a" filter="url(#pr)"/>'+
    '<path d="M-60 '+(R+116)+'h120v34h-120z" fill="#d8b562" filter="url(#pr)"/>'+
    '<circle r="'+R+'" fill="url(#gl)"/>'+
    '<path d="M'+(-R*.8)+' '+(-R*.18)+'A'+R*.82+' '+R*.82+' 0 0 1 '+(-R*.18)+' '+(-R*.8)+'" transform="rotate('+(az-225)+')" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="16" stroke-linecap="round"/>'+
    '<path d="'+ring+hole+'" fill-rule="evenodd" fill="#c9a14a" filter="url(#pr)"/>';
}

/* 4. Torch: only the body is drawn here, the light is painted on a canvas */
var TD=640; /* distance from the light to the torch */
function torch(c,az,L){
  var g=function(id,a){return '<linearGradient id="'+id+'" x1="0" x2="1">'+a.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>'}).join('')+'</linearGradient>'},
      body=[[0,mix(c,'#000000',.55)],[.2,c],[.33,mix(c,'#ffffff',.6)],[.44,c],[.75,mix(c,'#000000',.3)],[1,mix(c,'#000000',.68)]],
      met=[[0,'#3b3d42'],[.22,'#a8adb5'],[.33,'#ffffff'],[.46,'#b4b9c1'],[.8,'#5b5e65'],[1,'#2b2c30']],y=TD,s='',i;
  for(i=0;i<9;i++) s+='<path d="M-74 '+(y+330+i*22)+'Q0 '+(y+346+i*22)+' 74 '+(y+330+i*22)+'" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="7"/>';
  return '<defs>'+g('tb',body)+g('tm',met)+'<radialGradient id="tg"><stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#ffe9a0"/><stop offset="1" stop-color="#ffe08a" stop-opacity=".25"/></radialGradient></defs>'+
    '<path d="M-74 '+(y+290)+'L74 '+(y+290)+'L112 '+L+'L-112 '+L+'Z" fill="url(#tb)"/>'+s+
    '<path d="M-122 '+(y+60)+'C-122 '+(y+190)+' -78 '+(y+200)+' -78 '+(y+300)+'Q0 '+(y+322)+' 78 '+(y+300)+'C78 '+(y+200)+' 122 '+(y+190)+' 122 '+(y+60)+'Z" fill="url(#tb)"/>'+
    '<path d="M-134 '+y+'L-134 '+(y+64)+'Q0 '+(y+104)+' 134 '+(y+64)+'L134 '+y+'Z" fill="url(#tm)"/>'+
    '<ellipse cx="0" cy="'+y+'" rx="134" ry="38" fill="#4a4c52"/><ellipse cx="0" cy="'+y+'" rx="118" ry="30" fill="url(#tg)"/>'+
    '<rect x="-26" y="'+(y+590)+'" width="52" height="120" rx="26" fill="#1d1e21"/><rect x="-17" y="'+(y+602)+'" width="34" height="50" rx="17" fill="#e9e9ea"/>';
}

const calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const SKINS={
  blue:{name:'Blue hand',draw:hand('blue',false),back:hand('blue',true),k:.3,x:-150,w:760,y:-40},
  green:{name:'Green hand',draw:hand('green',false),back:hand('green',true),k:.27,x:-190,w:760,y:-40},
  glass:{name:'Magnifying glass',draw:glass,k:.36,x:-400,w:800,y:-400},
  torch:{name:'Torch',draw:torch,k:.4,x:-240,w:480,y:560}
};
if(!LINK.shot)delete SKINS.glass; /* on a normal web page nobody can take the picture that the glass needs */
const SKINCOL={Blue:'#1546e0',Green:'#1fa34a',Red:'#d8322b',Yellow:'#f2b30c',Pink:'#ee5a9c',Black:'#30343b'};
const air=$('air'),shade=$('shade'),ptr=$('ptr'),lens=$('lens'),lcv=lens.firstChild,dark=$('dark'),dctx=dark.getContext('2d');
const tip={x:innerWidth*.62,y:innerHeight*.5};
let a=0,va=0,h=1,vh=0,off=0,vx=0,spin=1,last=0,running=false,down=false,lt=0;

const isHand=()=>!!SKINS[P.skin].back;
const art=k=>P.back&&SKINS[k].back?SKINS[k].back:SKINS[k].draw;
const flip=()=>isHand()&&P.back?-P.side:P.side; /* turning the hand also moves the thumb to the other side */
const lightAt=()=>flip()>0?225-P.side*22:315+P.side*22; /* the light always comes from the top left */
const psize=()=>P.psize*(innerWidth<760?.6:1);
function svgURL(fn,c,az,L,vb,sil,w,ht){
  return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" width="'+w+'" height="'+ht+'">'+
    (sil?'<filter id="z" filterUnits="userSpaceOnUse" x="-600" y="-600" width="1400" height="'+(L+900)+'"><feGaussianBlur stdDeviation="16"/></filter><g filter="url(#z)">'+fn(c,az,L,true)+'</g>':fn(c,az,L))+'</svg>');
}
function drawPointer(){ /* only when the skin, colour, size or side changes */
  const T=SKINS[P.skin],k=T.k*psize(),L=Math.ceil(Math.max(innerHeight*1.45,700)/k),pad=80,ht=L-T.y,c=P.skinCol[P.skin];
  const put=(img,sil)=>{
    const x=T.x-(sil?pad:0),y=T.y-(sil?pad:0),w=T.w+(sil?pad*2:0),hh=ht+(sil?pad:0);
    img.src=svgURL(art(P.skin),c,lightAt(),L,x+' '+y+' '+w+' '+hh,sil,w*k,hh*k);
    img.style.cssText='left:'+x*k+'px;top:'+y*k+'px;width:'+w*k+'px;height:'+hh*k+'px';
  };
  put(ptr.firstChild,false);
  const t=P.skin==='torch',g=P.skin==='glass';
  shade.hidden=t;if(!t)put(shade.firstChild,true);
  lens.hidden=!g;dark.hidden=!t;
  if(g){const r=R*k,d=devicePixelRatio||1;lens.style.width=lens.style.height=2*r+'px';lens.style.margin=-r+'px 0 0 '+-r+'px';lcv.width=lcv.height=Math.round(2*r*d);if(!shot)snap(0)}
  wake();
}
/* The glass needs a picture of the page. The pointer hides for a moment while the browser takes it */
let shot=null,snapT=0,snapAt=0;
const nap=ms=>new Promise(r=>setTimeout(r,ms)),twice=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
function snap(ms){if(glassOn()){clearTimeout(snapT);snapT=setTimeout(takeShot,Math.max(ms,snapAt+600-performance.now(),0))}} /* browsers allow two pictures a second */
let taking=0;const glassOn=()=>open&&tool==='point'&&P.skin==='glass';
function dropShot(){clearTimeout(snapT);if(shot)shot.im.close();shot=null}
async function takeShot(){
  if(!LINK.shot||!glassOn())return;
  const id=++taking;snapAt=performance.now();air.style.visibility='hidden';let im=null;const y=scrollY,x=scrollX;
  try{await twice();await nap(20);const b=await LINK.shot();if(b)im=await createImageBitmap(b)}catch(e){}
  if(id!==taking){if(im)im.close();return} /* a newer picture is on its way: that one brings the pointer back */
  if(zone.hidden)air.style.visibility='';if(!glassOn()){if(im)im.close();return}
  if(im){if(shot)shot.im.close();shot={im,x,y,q:im.width/innerWidth}}else if(!shot)toast(DESK?'The glass can’t see the screen.':'The glass can’t see this page. Click the HandeeScreen icon again.');
  paint();
}
function lensDraw(r,m){
  const c=lcv.getContext('2d'),k=lcv.width/(2*r);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,lcv.width,lcv.height);if(!shot)return;
  const X=tip.x+scrollX-shot.x,Y=tip.y+scrollY-shot.y,z=k*m/shot.q;c.imageSmoothingQuality='high';c.setTransform(z,0,0,z,k*(r-X*m),k*(r-Y*m));c.drawImage(shot.im,0,0);
}
function skinPic(k,box){ /* the little picture on a button */
  const v={blue:[.068,40,280],green:[.073,40,290],glass:[.042,0,190],torch:[.05,0,960]}[k],t=P.back&&SKINS[k].back,i=new Image(),z=v[0]*1200;
  i.alt='';i.src=svgURL(art(k),P.skinCol[k],t?245:293,2400,(v[1]-600)+' '+(v[2]-600)+' 1200 1200',false,z,z);
  i.style.cssText='left:'+(24-z/2)+'px;top:'+(19-z/2)+'px;transform:rotate(-20deg) scaleX('+(t?1:-1)+')';box.appendChild(i);
}

const rest=()=>P.side*(23+P.side*(tip.x/innerWidth-.5)*20);
function wake(){if(!running&&tool==='point'){running=true;last=performance.now();requestAnimationFrame(frame)}}
function frame(now){
  if(tool!=='point'||!open){running=false;return}
  const dt=Math.min((now-last)/1000,.034),target=rest()+Math.max(-24,Math.min(24,vx*9)),th=down?0:1;last=now;
  if(calm){a=target;h=th;va=vh=0}
  else for(let i=0;i<4;i++){const s=dt/4;va+=((target-a)*130-va*13)*s;a+=va*s;vh+=((th-h)*(down?1500:420)-vh*(down?60:22))*s;h+=vh*s}
  vx*=Math.pow(.002,dt);if(Math.abs(vx)<.01)vx=0;
  paint();
  if(vx||down||off||Math.abs(target-a)>.03||Math.abs(va)>.05||Math.abs(th-h)>.002||Math.abs(vh)>.01)requestAnimationFrame(frame);else running=false;
}
function paint(){
  if(tool!=='point')return;
  const T=SKINS[P.skin],z=psize(),k=T.k*z,s=1+.05*(h-1)*(isHand()?1:0),slide='translate(0,'+off*innerHeight*1.5+'px)',sc='scale('+flip()*spin*s+','+s+')';
  ptr.style.transform='translate('+tip.x+'px,'+tip.y+'px) rotate('+a+'deg) '+slide+' '+sc;
  shade.style.transform='translate('+(tip.x+(4+h*17)*z)+'px,'+(tip.y+(5+h*21)*z)+'px) rotate('+a+'deg) '+slide+' '+sc;
  shade.style.opacity=.42-.16*h;
  if(P.skin==='glass'){
    const m=2.1+(1-h)*1.3,r=R*k,rad=a*Math.PI/180,d=off*innerHeight*1.5;
    lens.style.transform='translate('+(tip.x-Math.sin(rad)*d)+'px,'+(tip.y+Math.cos(rad)*d)+'px)';
    lensDraw(r,m);
  }
  if(P.skin==='torch')night(k,z);
}
function night(k,z){ /* half size: the edges are soft anyway */
  const w=Math.ceil(innerWidth/2),ht=Math.ceil(innerHeight/2),on=1-off,r=205*z*(.72+.28*h),D=TD*k,c=dctx;let q;
  if(dark.width!==w||dark.height!==ht){dark.width=w;dark.height=ht}
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,w,ht);
  const q0=area();c.save();c.beginPath();c.rect(q0.x/2,q0.y/2,q0.w/2,q0.h/2);c.clip();
  c.fillStyle='rgba(5,9,16,'+.86*on+')';c.fillRect(0,0,w,ht);if(on<.05){c.restore();return}
  c.setTransform(.5,0,0,.5,tip.x/2,tip.y/2);c.rotate(a*Math.PI/180);c.globalCompositeOperation='destination-out';
  for(let i=0;i<8;i++){q=.62+i*.055;c.fillStyle='rgba(0,0,0,.035)';c.beginPath();c.moveTo(-118*k*q,D);c.lineTo(118*k*q,D);c.lineTo(r*q*.86,0);c.lineTo(-r*q*.86,0);c.fill()}
  c.scale(1,1.14);
  const spot=st=>{q=c.createRadialGradient(0,0,0,0,0,r);st.forEach(s=>q.addColorStop(s[0],s[1]));c.fillStyle=q;c.beginPath();c.arc(0,0,r,0,7);c.fill()};
  spot([[0,'rgba(0,0,0,1)'],[.62,'rgba(0,0,0,1)'],[.8,'rgba(0,0,0,.72)'],[1,'rgba(0,0,0,0)']]);
  c.globalCompositeOperation='source-over';
  const g=.2+(1-h)*.16;spot([[0,'rgba(255,240,190,'+g+')'],[.6,'rgba(255,232,160,'+g*.7+')'],[1,'rgba(255,225,140,0)']]);c.restore();
}
function follow(e){
  const dt=Math.max(e.timeStamp-lt,1);if(dt<120)vx=vx*.6+(e.clientX-tip.x)/dt*.4;lt=e.timeStamp;
  tip.x=e.clientX;tip.y=e.clientY;if(tool==='point'){paint();wake()}
}
function tap(){
  if(!isHand())return;toc();
  if(calm||!ptr.animate)return;
  const d=document.createElement('div');d.className='ring';d.style.borderColor=P.skinCol[P.skin];d.style.left=tip.x+'px';d.style.top=tip.y+'px';
  air.insertBefore(d,ptr);
  d.animate([{transform:'scale(.15)',opacity:.9},{transform:'scale(1)',opacity:0}],{duration:420,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>d.remove();
}
let coming=null,sliding=0; /* the pointer that is on its way, and the number of the last slide: a new one stops the one before */
function chooseSkin(k){
  if(!SKINS[k]||k===(coming||P.skin))return;
  const set=()=>{coming=null;P.skin=k;keep();if(k!=='glass')dropShot();options();drawPointer()};
  if(calm||tool!=='point'){set();return}
  coming=k;slide(off,1,130,async()=>{const id=sliding;set();if(k==='glass'){dropShot();await takeShot()}if(id===sliding)slide(1,0,260)});
}
function slide(from,to,ms,then){ /* the old pointer drops away and the new one comes up */
  const id=++sliding,t0=performance.now();(function go(now){if(id!==sliding)return;const p=Math.max(0,Math.min(1,(now-t0)/ms)),e=to?p*p:1-Math.pow(1-p,3);off=from+(to-from)*e;paint();if(p<1)requestAnimationFrame(go);else{off=to;if(then)then()}})(t0);
}
function turn(){ /* the hand spins round on its stick */
  if(!isHand()||spin!==1)return;
  const swap=()=>{P.back=!P.back;keep();options();drawPointer()};if(calm){swap();return}
  const t0=performance.now();let done=false;
  (function go(now){const q=Math.max(0,Math.min(1,(now-t0)/280));if(q>=.5&&!done){done=true;swap()}
    spin=q<1?Math.max(.02,Math.abs(Math.cos(q*Math.PI))):1;paint();if(q<1)requestAnimationFrame(go)})(t0);
}

/* ---------- The click ----------
   Eight fading tones measured from the recording: [pitch in Hz, fade in ms, volume, phase] */
const TOC=[[649,3.76,.908,1.72],[822,2.11,.571,-2.17],[1163,6.87,.28,-.62],[851,5.9,.235,-.4],[284,7.11,.192,-1.71],[1059,6.17,.099,-1.36],[494,13.25,.078,2.61],[245,19.34,.048,1.86]];
let AC,tocs;
function tocWave(rate){
  const n=Math.round(rate*.12),d=new Float32Array(n);let low=0,mid0=0,soft=0,peak=0;
  for(let i=0;i<n;i++){
    const t=i/rate*1000,noise=Math.random()*2-1;let v=0;low+=(noise-low)*.07;mid0+=(noise-mid0)*.42;soft+=(mid0-soft)*.42;
    for(const m of TOC)v+=m[2]*Math.exp(-t/m[1])*Math.cos(2*Math.PI*m[0]*t/1000+m[3]);
    v+=soft*.3*Math.exp(-t/3)+soft*.014*Math.exp(-t/25)+low*.13*Math.exp(-t/50); /* the scratch of the touch and the echo of the room */
    d[i]=v*Math.min(1,t/.25)*Math.min(1,(120-t)/20);peak=Math.max(peak,Math.abs(d[i]));
  }
  return d.map(v=>v/peak);
}
function toc(when,rate,vol){
  if(!P.sound&&!when)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    if(!tocs){const w=tocWave(AC.sampleRate);tocs=AC.createBuffer(1,w.length,AC.sampleRate);tocs.getChannelData(0).set(w)}
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=tocs;
    s.playbackRate.value=rate||.96+Math.random()*.08;g.gain.value=vol||Math.min(1,Math.pow(P.vol/100,1.7)*(.88+Math.random()*.24)); /* no two taps are identical */
    s.connect(g);g.connect(AC.destination);s.start(AC.currentTime+(when||0));
  }catch(e){}
}
/* =====================================================================
   4. THE TOOLS
   ===================================================================== */
/* ---------- The marks and undo ---------- */
let items=[],past=[],future=[],sel=new Set(),byId=new Map(),open=false;
let tool='mouse',marquee=null,aim=null,editing=null,grab=null,handles=[],dkNow=false;
function commit(list,from){ /* every change goes through here */
  past.push(from||items);if(past.length>200)past.shift();future=[];items=list;render();options();
}
const change=(list,from)=>commit(list,from);
function preview(list){items=list;render()} /* while dragging: not in the undo list yet */
function step(from,to){finishEdit();if(!from.length)return;to.push(items);items=from.pop();sel=new Set([...sel].filter(id=>items.some(i=>i.id===id)));render();options()}
const undo=()=>step(past,future),redo=()=>step(future,past);
function clearAll(){finishEdit();if(!items.length)return;sel.clear();change([]);toast('All your marks are gone.','Bring them back',undo)}

/* ---------- Drawing on screen ---------- */
const els=new Map();
function render(){
  byId=mapOf(items);const prev=new Map();
  for(const it of items){
    let e=els.get(it.id);
    if(!e){e={g:document.createElementNS(SVGNS,'g')};e.g.dataset.id=it.id;els.set(it.id,e)}
    if(e.it!==it||it.t==='line'){
      let html=draw(it,byId);if(it.t==='text'&&it.card){const b=bounds(it,byId);html=card(...b,it)+html}
      if(e.html!==html){e.g.innerHTML=html;e.html=html}e.it=it;
    }
    const now=!!editing&&editing.id===it.id; /* the words being written show in the text box, not here */
    if(now!==!!e.now||now){e.now=now;[...e.g.children].forEach(n=>{if(n.tagName==='text'||it.t==='text')n.style.visibility=now?'hidden':''})}
    const layer=it.t==='hl'&&!it.dk?hlG:itemsG,p=prev.get(layer),next=p?p.nextSibling:layer.firstChild;if(next!==e.g)layer.insertBefore(e.g,next);prev.set(layer,e.g);
  }
  for(const [id,e] of els)if(!byId.has(id)){e.g.remove();els.delete(id)}
  overlay();if($('undo')){$('undo').disabled=!past.length;$('redo').disabled=!future.length;$('wipe').disabled=!items.length}
  if(inner)place();snap(250);
}
const chosen=()=>items.filter(i=>sel.has(i.id));
function boxOf(list){
  let x=1e9,y=1e9,X=-1e9,Y=-1e9;for(const i of list){const b=bounds(i,byId);x=Math.min(x,b[0]);y=Math.min(y,b[1]);X=Math.max(X,b[0]+b[2]);Y=Math.max(Y,b[1]+b[3])}
  return [x,y,X-x,Y-y];
}
function overlay(){ /* the frame and the handles of what is selected */
  const z=5.5,rect=(b,g)=>'<rect class="ov" x="'+(b[0]-g)+'" y="'+(b[1]-g)+'" width="'+(b[2]+2*g)+'" height="'+(b[3]+2*g)+'"/>';
  const hd=(x,y,c,k)=>{handles.push({x,y,c,k});return '<rect class="hd" x="'+(x-z)+'" y="'+(y-z)+'" width="'+2*z+'" height="'+2*z+'"/>'};
  let s='';const list=chosen();handles=[];
  if(list.length&&!editing){
    if(list.length===1&&list[0].t==='line'){const e=ends(list[0],byId);s+='<path class="ov" d="M'+e.slice(0,2)+'L'+e.slice(2)+'"/>'+hd(e[0],e[1],'move','a')+hd(e[2],e[3],'move','b')}
    else{
      const g=list.length===1&&list[0].card?13:7,b=boxOf(list);s+=rect(b,g)+hd(b[0]-g,b[1]-g,'nwse-resize','nw')+hd(b[0]+b[2]+g,b[1]-g,'nesw-resize','ne')+hd(b[0]-g,b[1]+b[3]+g,'nesw-resize','sw')+hd(b[0]+b[2]+g,b[1]+b[3]+g,'nwse-resize','se');
      if(list.length===1&&list[0].t==='text')s+=hd(b[0]+b[2]+g,b[1]+b[3]/2,'ew-resize','e');
    }
  }
  if(marquee)s+='<rect class="ov" stroke-dasharray="5 4" x="'+marquee[0]+'" y="'+marquee[1]+'" width="'+marquee[2]+'" height="'+marquee[3]+'"/>';
  if(aim&&byId.has(aim))s+=rect(bounds(byId.get(aim),byId),8);
  overG.innerHTML=s;
}
const handleAt=p=>handles.find(k=>Math.abs(k.x-p[0])<9&&Math.abs(k.y-p[1])<9);
function pick(p,strong){ /* the item under the mouse: the top one, but a full thing wins over an empty box */
  let weak=null;
  for(let i=items.length-1;i>=0;i--){const k=hit(items[i],p,6,byId);if(k===2)return items[i];if(k&&!weak)weak=items[i]}
  return strong?null:weak;
}

/* ---------- Writing: a text box on top of the page, with the same letters ---------- */
function edit(o){ /* o: id, str, x,y,w, size,lh,font,color,dk, middle:[y,h], up: bottom, done(str) */
  finishEdit();editing=o;
  ed.hidden=false;ed.innerHTML='<textarea spellcheck="false" rows="1" aria-label="Your text"></textarea>';
  const t=ed.firstChild;t.value=o.str||'';t.oninput=placeEdit;
  render();options();placeEdit();t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length);
}
function placeEdit(){
  if(!editing)return;
  const o=editing,t=ed.firstChild;let size=o.size,lh=o.lh,l;
  if(o.middle){const f=fitIn(t.value||' ',o.w,o.middle[1],o.size,o.font);size=f.size;lh=f.lh;l=f.l}else l=layout(t.value,size,o.font,o.w,o.up===undefined);
  const n=Math.max(1,l.lines.length)*lh;let y=o.y;
  if(o.middle)y=o.middle[0]+(o.middle[1]-n)/2;if(o.up!==undefined)y=o.up-n;
  const w=o.middle?o.w:o.up!==undefined?Math.max(l.w+24,140):Math.min(o.w,Math.max(l.w+size*1.2,size*3)),x=o.up!==undefined?o.x-w/2:o.x;
  const m=layout('x',size,o.font,99),A=Math.round(m.A),D=Math.round(m.D),nudge=base(m,lh)-(lh-A-D)/2-A; /* browsers round the height of the letters */
  ed.style.left=x+'px';ed.style.top=y+nudge+'px';
  const pal=PAL[o.dk?1:0],back=o.middle?'transparent':pal.paper; /* the page never hides what you are typing */
  t.style.cssText='width:'+(w+2)+'px;height:'+n+'px;font:400 '+size+'px/'+lh+'px '+FONTS[o.font]+';color:'+o.color+';caret-color:'+o.color+';background:'+back+(o.middle||o.up!==undefined?';text-align:center':'');
  if(t.scrollHeight>t.clientHeight+2)t.style.height=t.scrollHeight+'px'; /* some browsers cut a long address in other places */
}
function finishEdit(){
  if(!editing)return false;
  const o=editing,v=ed.firstChild.value;editing=null;ed.hidden=true;ed.innerHTML='';o.done(v.replace(/\s+$/,''));render();options();return true;
}
const put=it=>items.map(i=>i.id===it.id?it:i);
function editItem(it,fresh){ /* fresh: a sign for a missing word that only stays if you write the word */
  const mid=(x,y,w,h)=>edit({id:it.id,x:x+7,w:w-14,middle:[y+4,h-8],size:it.s,font:it.f,color:col(it),dk:it.dk,str:it.str,done:v=>v!==(it.str||'')&&change(put(up(byId.get(it.id),{str:v})))});
  if(it.t==='text')return edit({id:it.id,str:it.str,x:it.x,y:it.y,w:it.w,size:it.s,lh:it.lh,font:it.f,color:col(it),dk:it.dk,text:it,
    done:v=>{const n=byId.get(it.id)||it;if(!v){sel.delete(it.id);change(drop([it.id]))}else if(v!==n.str)change(put(up(n,{str:v})))}});
  if(it.t==='box')return mid(it.x,it.y,it.w,it.h);
  if(it.t==='oval')return mid(it.x+it.w*.13,it.y+it.h*.13,it.w*.74,it.h*.74);
  if(it.t==='fix'){const lh=it.s*1.2;return edit({id:it.id,str:it.str,x:(it.x1+it.x2)/2,up:it.b-base(layout('x',it.s,'hand',99),lh)+lh,w:600,size:it.s,lh,font:'hand',color:redOf(it),dk:it.dk,
    done:v=>{const gap=Math.abs(it.x2-it.x1)<8;if(fresh){const rest=items.filter(i=>i.id!==it.id);if(v)commit(put(up(byId.get(it.id)||it,{str:v})),rest);else{items=rest;render()}}else if(!v&&gap)change(drop([it.id]));else if(v!==it.str)change(put(up(byId.get(it.id),{str:v})))}})}
}
const writable=it=>['text','box','oval','fix'].includes(it.t);
function write(p){
  const lh=lineFor(P.s),q=area(),right=(DESK?q.x+q.w:inner?inner.scrollLeft+inner.clientWidth:scrollX+root.clientWidth)-24;
  const it={id:uid(),t:'text',x:p[0],y:p[1]-lh/2,w:Math.max(160,Math.min(760,right-p[0])),s:P.s,lh,f:P.f,c:P.color,card:P.card,dk:dkNow,str:''};
  const o={id:it.id,str:'',x:it.x,y:it.y,w:it.w,size:it.s,lh,font:it.f,color:col(it),dk:it.dk,text:it};
  o.done=v=>{if(v)change(items.concat(up(o.text,{str:v})))};edit(o);
}

/* ---------- Changing things ---------- */
function drop(ids){ /* takes items out; arrows tied to them stay where they were */
  const out=new Set(ids);
  return items.filter(i=>!out.has(i.id)).map(i=>{
    if(i.t!=='line'||(!out.has(i.fa)&&!out.has(i.fb)))return i;
    const e=ends(i,byId);return up(i,{a:[e[0],e[1]],b:[e[2],e[3]],fa:out.has(i.fa)?null:i.fa,fb:out.has(i.fb)?null:i.fb});
  });
}
function moved(i,dx,dy){
  switch(i.t){
    case 'pen':case 'hl':return up(i,{p:i.p.map((v,k)=>n1(v+(k%2?dy:dx)))});
    case 'line':return up(i,{a:[i.a[0]+dx,i.a[1]+dy],b:[i.b[0]+dx,i.b[1]+dy]});
    case 'fix':return up(i,{x1:i.x1+dx,x2:i.x2+dx,y1:i.y1+dy,y2:i.y2+dy,b:i.b+dy});
    default:return up(i,{x:n1(i.x+dx),y:n1(i.y+dy)});
  }
}
function scaled(i,F,sx,sy){
  const X=x=>n1(F[0]+(x-F[0])*sx),Y=y=>n1(F[1]+(y-F[1])*sy),k=i.s?Math.max(sx,Math.min(1,8/i.s)):sx; /* letters never get smaller than 8 */
  switch(i.t){
    case 'pen':case 'hl':return up(i,{p:i.p.map((v,k)=>k%2?Y(v):X(v))});
    case 'line':return up(i,{a:[X(i.a[0]),Y(i.a[1])],b:[X(i.b[0]),Y(i.b[1])]});
    case 'fix':return up(i,{x1:X(i.x1),x2:X(i.x2),y1:Y(i.y1),y2:Y(i.y2),b:Y(i.b),s:n1(i.s*k)});
    case 'text':return up(i,{x:X(i.x),y:Y(i.y),w:n1(i.w*k),s:n1(i.s*k),lh:n1(i.lh*k)});
    default:return up(i,{x:X(i.x),y:Y(i.y),w:Math.max(12,n1(i.w*sx)),h:Math.max(12,n1(i.h*sy))});
  }
}
function setProp(o){ /* colour, size, width… for what is selected or being written */
  const line=i=>i.t==='pen'||i.t==='line',shape=i=>i.t==='box'||i.t==='oval';
  const fits=i=>{
    const n={};
    if('c' in o&&i.t!=='hl'&&i.t!=='fix')n.c=o.c;
    if('mark' in o&&i.t==='hl')n.c=o.mark;
    if('w' in o){if(line(i))n.w=o.w;else if(shape(i))n.sw=o.w}
    if('s' in o&&i.s&&i.t!=='fix'){n.s=o.s;if(i.t==='text')n.lh=lineFor(o.s)}
    if('fs' in o&&i.t==='fix')n.s=o.fs;
    if('f' in o&&i.f)n.f=o.f;
    if('card' in o&&i.t==='text')n.card=o.card;
    if('fill' in o&&shape(i))n.fill=o.fill;
    if('dash' in o&&(line(i)||shape(i)))n.dash=o.dash;
    if('heads' in o&&i.t==='line'&&i.heads)n.heads=o.heads;
    return Object.keys(n).length?up(i,n):i;
  };
  if(editing){
    const live=byId.get(editing.id);
    if(editing.text){const t=editing.text=fits(editing.text);Object.assign(editing,{size:t.s,lh:t.lh,font:t.f,color:col(t)});if(live)change(put(fits(live)))}
    else if(live&&live.t!=='fix'){const n=fits(live);editing.color=col(n);change(put(n))}
    placeEdit();
  }else if(sel.size)change(items.map(i=>sel.has(i.id)?fits(i):i));
}
function copies(list,dx,dy){ /* new names for everything, and arrows tied to the copies */
  const ids={};list.forEach(i=>ids[i.id]=uid());
  return list.map(i=>{
    const n=moved(up(i,{id:ids[i.id]}),dx,dy);
    if(i.t==='line'){const e=ends(i,byId);n.a=[e[0]+dx,e[1]+dy];n.b=[e[2]+dx,e[3]+dy];n.fa=ids[i.fa]||null;n.fb=ids[i.fb]||null}
    return n;
  });
}
function duplicate(){if(!sel.size)return;const c=copies(chosen(),24,24);sel=new Set(c.map(i=>i.id));change(items.concat(c))}
function erase(){if(sel.size){const l=drop([...sel]);sel.clear();change(l)}}

/* ---------- What each tool does: press(p,e) gives back {move(p,e), up(p,e), cancel()} ---------- */
const TOOLS={
  mouse:{name:'Normal mouse',key:'Esc',icon:'<path d="M6 3.5l12.2 9.3-5.6.6 3 6-2.4 1.2-3-6L6 18.6z"/>'},
  point:{name:'Pointer',key:'H',icon:'<path d="M9 13.2V4.9a1.6 1.6 0 0 1 3.2 0V11l4.9 1.1a2.2 2.2 0 0 1 1.8 2.4l-.4 3.4a3.4 3.4 0 0 1-3.3 3h-2.7a3.6 3.6 0 0 1-2.9-1.4L5.7 15.4a1.4 1.4 0 0 1 2.1-1.8L9 14.6"/>'},
  pen:{name:'Pen',key:'P',icon:'<path d="M4 20l1.1-4.3L16.4 4.4a1.8 1.8 0 0 1 2.5 0l.7.7a1.8 1.8 0 0 1 0 2.5L8.3 18.9zM14.4 6.4l3.2 3.2"/>'},
  marker:{name:'Highlighter',key:'M',icon:'<path d="M9.5 14.5L7.7 12.7 16 4.4l3.6 3.6-8.3 8.3zM7.7 12.7l-1.6 4.4 1 1 4.2-1.8M4 20.5h12"/>'},
  eraser:{name:'Eraser',key:'E',icon:'<path d="M8.6 19.5l-4.7-4.7a1.5 1.5 0 0 1 0-2.1l8.5-8.6a1.5 1.5 0 0 1 2.1 0l5.4 5.4a1.5 1.5 0 0 1 0 2.1l-7.9 7.9zM8.2 8.3l7.5 7.5M12 19.5h8.4"/>'},
  text:{name:'Text',key:'T',icon:'<path d="M5 7V4.6h14V7M12 4.6v15M9 19.6h6"/>'},
  fix:{name:'Correction',key:'X',icon:'<path d="M4 18c4-1.6 10-1.6 16-.6" style="stroke:var(--hot)" stroke-width="2.4"/><path d="M7.5 9.5l3.2 3.2L17.5 5"/>'},
  box:{name:'Box',key:'B',icon:'<path d="M4 5.8h16v12.7H4z"/>'},
  oval:{name:'Oval',key:'O',icon:'<ellipse cx="12" cy="12" rx="8.5" ry="6.5"/>'},
  arrow:{name:'Arrow',key:'A',icon:'<path d="M4.8 19.2L19 5M10.5 5H19v8.5"/>'},
  line:{name:'Line',key:'L',icon:'<path d="M5 19L19 5"/>'},
  select:{name:'Select and move',key:'S',icon:'<path d="M12 3.5v17M3.5 12h17M9.5 6L12 3.5 14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5L3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>'}
};
const pressing={
  point(){down=true;tap();return {up(){if(DESK)snap(0)},cancel(){}}}, /* on the screen, a click gives the glass a new picture */
  select(p,e){
    const k=handleAt(p);if(k)return dragHandle(k.k,p);
    const it=pick(p);
    if(!it){
      const had=new Set(sel),old=e.shiftKey?new Set(sel):new Set();sel=new Set(old);render();options();
      return {move(q){marquee=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1])];const m=marquee;sel=new Set(old);
          for(const i of items){const b=bounds(i,byId);if(b[0]<m[0]+m[2]&&b[0]+b[2]>m[0]&&b[1]<m[1]+m[3]&&b[1]+b[3]>m[1])sel.add(i.id)}overlay()},
        up(){marquee=null;overlay();options()},cancel(){marquee=null;sel=had;overlay();options()}};
    }
    const had=new Set(sel);if(e.shiftKey){if(sel.has(it.id))sel.delete(it.id);else sel.add(it.id)}else if(!sel.has(it.id))sel=new Set([it.id]);
    const from=items,was=new Set(sel);let far=0;render();options();
    if(e.altKey){const c=copies(chosen(),0,0);sel=new Set(c.map(i=>i.id));items=from.concat(c)}
    const start=items;
    return {move(q){const dx=q[0]-p[0],dy=q[1]-p[1];far=Math.max(far,Math.hypot(dx,dy));if(far>=4)preview(start.map(i=>sel.has(i.id)?moved(i,dx,dy):i))},
      up(){if(far>=4)commit(items,from);else if(items!==from){items=from;sel=was;render()}},cancel(){items=from;sel=had;render();options()}};
  },
  pen(p){return ink(p,{t:'pen',c:P.color,w:P.w})},
  marker(p){return ink(p,{t:'hl',c:P.mark,w:P.mw})},
  eraser(p){
    const from=items;let gone=false,prev=p;
    const rub=q=>{const n=Math.ceil(Math.hypot(q[0]-prev[0],q[1]-prev[1])/8)||1,ids=new Set();
      for(let k=1;k<=n;k++){const s=[prev[0]+(q[0]-prev[0])*k/n,prev[1]+(q[1]-prev[1])*k/n];for(const i of items)if(!ids.has(i.id)&&hit(i,s,9,byId)===2)ids.add(i.id)}
      prev=q;if(ids.size){gone=true;preview(drop(ids))}};
    rub(p);return {move:rub,up(){if(gone)commit(items,from)},cancel(){items=from;render()}};
  },
  text(p){const it=pick(p,true)||pick(p);return {up(){it&&writable(it)?editItem(it):write(p)},cancel(){}}},
  fix(p,e){
    const old=pick(p,true);if(old&&old.t==='fix')return {up(){editItem(old)},cancel(){}};
    const l=lineAt(e.clientX,e.clientY),from=items,s=l?n1(Math.max(15,Math.min(46,l.size*1.05))):P.fs; /* the size follows the printed text */
    const it={id:uid(),t:'fix',x1:p[0],y1:l?l.bottom-l.size*.32:p[1],x2:p[0],y2:l?l.bottom-l.size*.32:p[1],b:l?l.top+l.size*.08:p[1]-s*.72,s,str:'',dk:dkNow};
    let n=it;return {move(q){const z=[q[0],Math.abs(q[1]-p[1])<14?p[1]:q[1]],[a,b]=z[0]<p[0]?[z,p]:[p,z];n=up(it,Math.abs(q[0]-p[0])<8?{}:{x1:a[0],y1:a[1],x2:b[0],y2:b[1]});preview(from.concat(n))},
      up(){if(n===it||n.x1===n.x2){preview(from.concat(n));editItem(n,true)}else{items=from;change(from.concat(n));editItem(n)}},cancel(){items=from;render()}};
  },
  box(p){return shape(p,'box')},oval(p){return shape(p,'oval')},arrow(p){return connect(p,P.heads||1)},line(p){return connect(p,0)}
};
function ink(p,o){
  const from=items;let q=[n1(p[0]),n1(p[1])],it=up(o,{id:uid(),p:q,dk:dkNow}),timer=0,done=null,lastP=p;
  preview(from.concat(it));
  const still=()=>{clearTimeout(timer);if(o.t==='pen')timer=setTimeout(()=>{const n=neat(q);if(n){done=up({id:it.id,c:o.c,w:o.w,dk:it.dk},n);if(n.t!=='line')done.sw=o.w;preview(from.concat(done))}},550)};
  return {move(a,e){
      if(done)return;const ev=e.getCoalescedEvents?e.getCoalescedEvents():[];
      for(const c of ev.length?ev.map(at):[a]){const l=q.length;if(Math.hypot(c[0]-q[l-2],c[1]-q[l-1])>1.6)q=q.concat(n1(c[0]),n1(c[1]))}
      if(e.shiftKey)q=[q[0],q[1],n1(a[0]),Math.abs(a[1]-q[1])<14?q[1]:n1(a[1])];
      if(Math.hypot(a[0]-lastP[0],a[1]-lastP[1])>4){lastP=a;still()}
      it=up(it,{p:q});preview(from.concat(it))},
    up(){clearTimeout(timer);commit(from.concat(done||it),from)},cancel(){clearTimeout(timer);items=from;render()}};
}
function shape(p,t){
  const from=items,id=uid();let n=null;
  return {move(q,e){let w=q[0]-p[0],h=q[1]-p[1];if(e.shiftKey){const m=Math.max(Math.abs(w),Math.abs(h));w=Math.sign(w||1)*m;h=Math.sign(h||1)*m}
      n={id,t,x:n1(Math.min(p[0],p[0]+w)),y:n1(Math.min(p[1],p[1]+h)),w:n1(Math.abs(w)),h:n1(Math.abs(h)),c:P.color,sw:P.w,fill:P.fill,dash:P.dash,str:'',s:Math.max(P.s,20),f:P.f,dk:dkNow};if(n.w>3&&n.h>3)preview(from.concat(n))},
    up(){if(n&&n.w>14&&n.h>14){commit(from.concat(n),from);sel=new Set([id]);render();options()}
      else{items=from;render();const it=pick(p);if(it&&it.t===t)editItem(it)}},cancel(){items=from;render()}};
}
function target(p,not){const it=pick(p);return it&&['box','oval','text'].includes(it.t)&&it.id!==not?it.id:null}
function connect(p,heads){
  const from=items,id=uid(),fa=target(p);let n=null;
  return {move(q,e){let b=q;const fb=target(q);aim=fb&&fb!==fa?fb:null;
      if(e.shiftKey&&!aim){const g=Math.round(Math.atan2(q[1]-p[1],q[0]-p[0])/(Math.PI/4))*Math.PI/4,d=Math.hypot(q[0]-p[0],q[1]-p[1]);b=[p[0]+Math.cos(g)*d,p[1]+Math.sin(g)*d]}
      const inside=fa&&fb===fa; /* a line inside a box is just a line */
      n={id,t:'line',a:p,b:b.map(n1),fa:inside?null:fa,fb:aim,c:P.color,w:P.w,dash:P.dash,heads,dk:dkNow};preview(from.concat(n))},
    up(){aim=null;if(n&&(Math.hypot(n.a[0]-n.b[0],n.a[1]-n.b[1])>12||n.fb)){commit(from.concat(n),from);sel=new Set([id]);render();options()}else{items=from;render()}},
    cancel(){aim=null;items=from;render()}};
}
function dragHandle(k,p){
  const from=items,list=chosen(),one=list[0],end=()=>{aim=null;if(items!==from)commit(items,from);else overlay()},cancel=()=>{aim=null;items=from;render()};
  if(k==='a'||k==='b')return {move(q){const t=target(q,one.id),other=k==='a'?one.fb:one.fa;aim=t&&t!==other?t:null;preview(from.map(i=>i===one?up(one,{[k]:q.map(n1),['f'+k]:aim}):i))},up:end,cancel};
  if(k==='e')return {move(q){preview(from.map(i=>i===one?up(one,{w:Math.max(one.s*2,n1(q[0]-one.x))}):i))},up:end,cancel};
  const b=boxOf(list),F=[k.includes('w')?b[0]+b[2]:b[0],k.includes('n')?b[1]+b[3]:b[1]],C=[k.includes('w')?b[0]:b[0]+b[2],k.includes('n')?b[1]:b[1]+b[3]];
  return {move(q,e){
      const w=Math.abs(C[0]-F[0]),h=Math.abs(C[1]-F[1]);let sx=w<1?1:Math.max(.08,(q[0]-F[0])/(C[0]-F[0])),sy=h<1?1:Math.max(.08,(q[1]-F[1])/(C[1]-F[1])); /* a flat line has nothing to stretch on its thin side */
      if(e.shiftKey||list.some(i=>i.t==='text'||i.t==='fix'))sx=sy=h<w*.03?sx:w<h*.03?sy:Math.max(sx,sy);
      preview(from.map(i=>sel.has(i.id)?scaled(i,F,sx,sy):i))},up:end,cancel};
}

/* =====================================================================
   5. THE BAR, the keys and what happens in class
   ===================================================================== */
let borrowed=null,hAt=0; /* the tool to go back to after holding H */
const through=()=>tool==='point'&&P.press&&isHand(); /* the hand presses the links and buttons of the page */
function letGo(){const f=document.activeElement;if(f&&f!==document.body&&f!==host&&f.blur)f.blur()} /* takes the keyboard back from a box of the page */
function setTool(t){
  finishEdit();if(t!=='mouse')letGo();if(t===tool)return;
  tool=t;P.tool=t;dropShot();if(!borrowed)keep();if(t!=='select')sel.clear();symbols=false;
  sroot.querySelectorAll('#rail [data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));
  if(t!=='mouse')look(innerWidth/2,innerHeight/2);
  air.hidden=t!=='point';if(t==='point'){a=rest();va=vx=0;down=false;drawPointer()}
  grips();render();options();
}
function grips(){ /* who gets the mouse: the tool or the page */
  cap.style.display=open&&tool!=='mouse'&&!through()?'':'none';cursor();if(DESK)share(true);else hidePageMouse();
}
/* On the screen: outside the tools and the working area, the mouse belongs to the other programs */
const mouse={x:-1,y:-1};
let ours=false; /* the mouse is on the tools. When it leaves them, the keyboard goes back to the other programs */
function share(rest){const e=sroot.elementFromPoint(mouse.x,mouse.y),was=ours;ours=open&&(!!grab||(!!e&&sroot.contains(e)));LINK.solid(ours);if((rest||was&&!ours)&&(tool==='mouse'||through()))LINK.rest()}
function fitArea(){ /* puts the tools in the working area */
  if(!DESK)return;const q=area(),c=$('clock'),px=(e,o)=>{for(const k in o)e.style[k]=o[k]+'px'};
  cap.style.inset='auto';px(cap,{left:q.x,top:q.y,width:q.w,height:q.h});px(c,{left:q.x+q.w-186,top:q.y+14});c.style.right='auto';
  if(!curtain.hidden)drawCurtain(curtain.offsetTop);
}
function setArea(q){
  const k=areaKey();if(q)P.areas[k]=q;else delete P.areas[k];zone.hidden=true;fitArea();
  if(q){const above=q.y,below=innerHeight-q.y-q.h,x=(q.x+q.w/2)/innerWidth; /* the bar goes outside, where the students don't see it */
    if(Math.max(above,below)>=108)P.bar=below>=108?{x,top:true,d:q.y+q.h+8}:{x,top:false,d:innerHeight-q.y+8};
    else toast('There’s no room for the bar outside the frame. A strip above or below it would hide the bar from your students.')}
  keep();placeBar();if(tool==='point')drawPointer();share();
}
function askArea(){
  finishEdit();const q=P.areas[areaKey()],f=zone.firstChild;f.hidden=!q;zone.hidden=false;air.style.visibility='hidden';
  if(q)f.style.cssText='left:'+q.x+'px;top:'+q.y+'px;width:'+q.w+'px;height:'+q.h+'px';share();
}
const endArea=()=>{zone.hidden=true;air.style.visibility='';share()};
if(DESK){
  const [all,no]=zone.querySelectorAll('button'),f=zone.firstChild;all.onclick=()=>{air.style.visibility='';setArea(null)};no.onclick=endArea;
  zone.addEventListener('pointerdown',e=>{if(e.target.closest('div')!==zone)return;const x=e.clientX,y=e.clientY;let q=null;
    dragging(e,v=>{q={x:Math.max(0,Math.min(x,v.clientX)),y:Math.max(0,Math.min(y,v.clientY)),w:Math.abs(v.clientX-x),h:Math.abs(v.clientY-y)};f.hidden=false;f.style.cssText='left:'+q.x+'px;top:'+q.y+'px;width:'+q.w+'px;height:'+q.h+'px'},
      ()=>{if(q&&q.w>160&&q.h>120){air.style.visibility='';setArea(q)}else f.hidden=true})});
  LINK.at((x,y)=>{if(!open)return;mouse.x=x;mouse.y=y;const q=area(),e=sroot.elementFromPoint(x,y);
    if(tool==='point'&&(e===cap||through()&&!(e&&sroot.contains(e)))&&x>=q.x&&y>=q.y&&x<q.x+q.w&&y<q.y+q.h)follow({clientX:x,clientY:y,timeStamp:performance.now()});share()});
  LINK.pressed(()=>{const e=sroot.elementFromPoint(mouse.x,mouse.y);const q=area();if(open&&through()&&!(e&&sroot.contains(e))&&mouse.x>=q.x&&mouse.y>=q.y&&mouse.x<q.x+q.w&&mouse.y<q.y+q.h){down=true;tap();wake();setTimeout(()=>{down=false;wake()},130)}});
}
let mouseCSS=null;
function hidePageMouse(){
  const on=open&&through();if(on===!!mouseCSS)return;
  if(on){mouseCSS=document.createElement('style');mouseCSS.textContent='*,*::before,*::after{cursor:none!important}';(document.head||root).appendChild(mouseCSS)}else{mouseCSS.remove();mouseCSS=null;air.style.opacity=''}
}
function look(x,y){const d=darkAt(x,y);if(d!==dkNow){dkNow=d;cursor();options()}} /* light or dark page: the inks change */
function cursor(){
  let c='';
  if(tool==='pen'||tool==='marker'||tool==='eraser'){
    const w=tool==='pen'?P.w:tool==='marker'?P.mw:18,d=Math.max(6,w),q=Math.ceil(d)+4,f=tool==='pen'?PAL[dkNow?1:0][P.color]:tool==='marker'?MARK[P.mark]:'none';
    c='url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+q+'" height="'+q+'"><circle cx="'+q/2+'" cy="'+q/2+'" r="'+d/2+'" fill="'+f+'" fill-opacity="'+(tool==='marker'?.6:1)+'" stroke="'+(tool==='pen'?'#fff':'#777')+'" stroke-width="1.2"/></svg>')+'") '+Math.round(q/2)+' '+Math.round(q/2)+',crosshair';
  }else if(tool==='point')c='none';else if(tool==='text')c='text';else if(tool!=='select')c='crosshair';else c='default';
  cap.style.cursor=c;
}

/* ---------- Mouse, pen and touch ---------- */
const touches=new Map();let pan=null,penSeen=false;
const spread=()=>{const t=[...touches.values()];return [t.reduce((s,p)=>s+p[0],0)/t.length,t.reduce((s,p)=>s+p[1],0)/t.length]};
function scrollPage(x,y,dx,dy){const e=scrollerAt(x,y,dx,dy);if(e)e.scrollBy({left:dx,top:dy,behavior:'instant'});else scrollBy({left:dx,top:dy,behavior:'instant'})}
cap.addEventListener('mousedown',e=>e.preventDefault());
cap.addEventListener('contextmenu',e=>e.preventDefault());
cap.addEventListener('pointerdown',e=>{
  if(e.pointerType==='pen')penSeen=true;
  if(e.pointerType==='touch'){touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(touches.size===2||penSeen){if(grab&&grab.cancel)grab.cancel();grab=null;down=false;pan=spread();return}} /* two fingers (or a finger, if you write with a pen) move the page */
  if(e.button)return;
  const wasWriting=finishEdit();if(wasWriting&&(tool==='text'||tool==='fix'))return;
  letGo();try{cap.setPointerCapture(e.pointerId)}catch(x){}
  follow(e);look(e.clientX,e.clientY);settle(e.clientX,e.clientY);grab=pressing[tool](at(e),e)||{};
});
cap.addEventListener('dblclick',e=>{if(tool!=='select')return;const p=at(e),it=pick(p);if(it&&writable(it))editItem(it);else if(!it)write(p)});
cap.addEventListener('wheel',e=>{ /* the page still scrolls under the tools */
  if(DESK){e.preventDefault();LINK.wheel(e.wheelDeltaY,-e.wheelDeltaX);snap(500);return}
  if(e.ctrlKey||e.metaKey)return;const k=e.deltaMode===1?33:e.deltaMode===2?innerHeight:1,dx=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*k,dy=(e.shiftKey&&!e.deltaX?0:e.deltaY)*k,s=scrollerAt(e.clientX,e.clientY,dx,dy);
  if(s){e.preventDefault();s.scrollBy({left:dx,top:dy,behavior:'instant'})}
},{passive:false});
const inUI=e=>e.composedPath().includes(ui);
addEventListener('pointermove',e=>{
  if(!open)return;
  if(DESK){mouse.x=e.clientX;mouse.y=e.clientY;if(!e.buttons)share()}
  if(touches.has(e.pointerId)){touches.set(e.pointerId,[e.clientX,e.clientY]);if(pan){const n=spread();scrollPage(n[0],n[1],pan[0]-n[0],pan[1]-n[1]);pan=n;return}}
  if(tool==='point'&&!inUI(e))follow(e);
  if(grab){if(grab.move)grab.move(at(e),e)}
  else if(tool==='select'&&e.composedPath()[0]===cap){const p=at(e),k=handleAt(p);cap.style.cursor=k?k.c:pick(p)?'move':'default'}
},true);
addEventListener('pointerdown',e=>{if(open&&through()&&!inUI(e)&&!e.button&&!e.composedPath().includes(curtain)){follow(e);down=true;tap()}},true);
['pointerup','pointercancel'].forEach(n=>addEventListener(n,e=>{
  if(!open)return;touches.delete(e.pointerId);if(pan){pan=touches.size?spread():null;return}
  if(down){down=false;wake()}const g=grab;grab=null;if(g&&g.up)g.up(at(e),e);
},true));
addEventListener('pointerover',e=>{if(mouseCSS)air.style.opacity=e.target.tagName==='IFRAME'?0:''},true); /* over a video or another page inside this one, the normal mouse comes back */
let placeT=0;
addEventListener('scroll',()=>{if(!open)return;if(inner&&!placeT)placeT=requestAnimationFrame(()=>{placeT=0;place()});paint();snap(220)},true);
addEventListener('resize',()=>{if(!open)return;if(inner)place();fitArea();placeBar();if(tool==='point')drawPointer();snap(300)});
['pointerdown','pointerup','pointermove','mousedown','mouseup','mousemove','click','dblclick','contextmenu','wheel','touchstart','touchmove','touchend','input','change','beforeinput','copy','cut','paste','focusin','focusout','keyup','keypress'].forEach(n=>host.addEventListener(n,e=>e.stopPropagation(),{passive:true})); /* the page doesn't hear what happens in the tools */

/* ---------- The options: only what the tool in hand needs ---------- */
let optsKey='',symbols=false;
const SYMBOLS='ɪ e æ ɒ ʌ ʊ ə iː ɑː ɔː uː ɜː eɪ aɪ ɔɪ əʊ aʊ ɪə eə ʊə θ ð ʃ ʒ tʃ dʒ ŋ ˈ ˌ ● ○ ✓ ✗ → ≠ …'.split(' ');
const icon=p=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
function options(){
  if(!open)return;
  const key=tool==='point'?[P.skin,P.back,P.side,P.press,P.dk,JSON.stringify(P.skinCol)].join():'';if(key&&key===optsKey)return;optsKey=key;
  const o=$('opts'),list=chosen(),T=list.length?'sel':tool,has=f=>list.some(f);o.innerHTML='';
  const set=(name,...kids)=>{const d=document.createElement('div');d.className='set';d.setAttribute('role','group');d.setAttribute('aria-label',name);kids.flat().forEach(k=>d.appendChild(k));o.appendChild(d)};
  const btn=(txt,fn,on,title)=>{const b=document.createElement('button');b.innerHTML=txt;if(on!==undefined&&on!==null)b.setAttribute('aria-pressed',!!on);if(title){b.title=title;b.setAttribute('aria-label',title)}b.onclick=fn;return b};
  const dot=(c,name,on,fn)=>{const b=btn('',fn,on,name);b.className='dot';b.style.setProperty('--c',c);return b};
  const hint=t=>{const s=document.createElement('span');s.className='hint';s.textContent=t;o.appendChild(s)};
  const cap1=s=>s[0].toUpperCase()+s.slice(1),pal=PAL[dkNow?1:0],same=(k,d)=>list.length?(list.every(i=>i[k]===list[0][k])?list[0][k]:null):d,now=k=>{const i=editing&&(editing.text||byId.get(editing.id));return i?i[k]:undefined};
  const pickd=(k,v,prop)=>()=>{P[k]=v;keep();setProp({[prop]:v});cursor();options()};
  const colours=()=>{set('Colour',INKS.map(c=>dot(pal[c],cap1(c),(now('c')||same('c',P.color))===c,pickd('color',c,'c'))));if(DESK&&!editing&&!list.length)light()};
  const light=()=>set('Background',btn('On dark',()=>{P.dk=!P.dk;keep();look(0,0);options()},P.dk,'Light inks, for writing on a dark screen'));
  const marks=()=>set('Highlighter colour',MARKS.map(c=>dot(MARK[c],cap1(c),same('c',P.mark)===c,pickd('mark',c,'mark'))));
  const widths=(ws,k,cur)=>set('Thickness',ws.map((w,i)=>{const b=btn('<i style="height:'+[2,4,8][i]+'px"></i>',pickd(k,w,'w'),cur===w,['Thin','Medium','Thick'][i]);b.className='wid';return b}));
  const sizes=()=>{const c=now('s')||same('s',P.s),f=now('f')||same('f',P.f);
    set('Size',[['S',20],['M',28],['L',36],['XL',56]].map(([n,s])=>btn(n,pickd('s',s,'s'),c===s,'Size '+n)));
    set('Letters',[['Hand','hand'],['Book','serif'],['Plain','sans']].map(([n,v])=>{const b=btn(n,pickd('f',v,'f'),f===v);b.style.fontFamily=FONTS[v];return b}))};
  const paper=()=>{const v=now('card')!==undefined?now('card'):list.length?has(i=>i.card):P.card;set('Paper',btn('Paper',pickd('card',!v,'card'),v,'A slip of paper behind the words'))};
  const toggles=(...w)=>set('Style',w.map(k=>{const v=k==='heads'?(list.length?has(i=>i.heads>1):P.heads>1):list.length?has(i=>i[k]):P[k];return btn({heads:'Both ends',fill:'Fill',dash:'Dashes'}[k],pickd(k,k==='heads'?(v?1:2):!v,k),v)}));
  const symB=()=>set('Symbols',btn('Symbols',()=>{symbols=!symbols;options()},symbols));
  if(editing){
    if(editing.up===undefined)colours();if(editing.text){sizes();paper()}symB();
    if(symbols){const g=document.createElement('div');g.className='sym';SYMBOLS.forEach(c=>g.appendChild(btn(c,()=>{const t=ed.firstChild;if(!t)return;t.setRangeText(c,t.selectionStart,t.selectionEnd,'end');placeEdit();t.focus()})));o.appendChild(g)}
  }else if(T==='sel'){
    if(has(i=>i.t!=='hl'&&i.t!=='fix'))colours();else if(has(i=>i.t==='hl'))marks();
    if(has(i=>i.t!=='hl'&&i.t!=='fix'&&i.t!=='text'))widths([2.6,4,8],'w',same('sw')||same('w'));
    if(list.every(i=>i.f))sizes();if(list.every(i=>i.t==='text'))paper();
    if(has(i=>i.t==='box'||i.t==='oval'))toggles('fill','dash');else if(has(i=>i.t==='line'))toggles('dash',...(has(i=>i.heads)?['heads']:[]));
    set('Change',btn('Copy',duplicate,null,'Make a copy (Ctrl+D)'),btn('Delete',erase,null,'Delete (Del)'));
  }else if(tool==='point'){
    set('Pointer',Object.keys(SKINS).map((k,i)=>{const b=btn('',()=>chooseSkin(k),P.skin===k,SKINS[k].name+' ('+(i+1)+')');b.className='skin';skinPic(k,b);return b}));
    set('Colour',Object.keys(SKINCOL).map(n=>dot(SKINCOL[n],n,P.skinCol[P.skin]===SKINCOL[n],()=>{P.skinCol[P.skin]=SKINCOL[n];keep();options();drawPointer()})));
    const slider=(min,max,v,title,fn)=>{const r=document.createElement('input');r.type='range';r.min=min;r.max=max;r.value=v;r.title=title;r.setAttribute('aria-label',title);r.oninput=()=>fn(+r.value);return r};
    set('Size',slider(60,180,P.psize*100,'Size of the pointer',v=>{P.psize=v/100;keep();drawPointer()}));
    set('Stick',btn(P.side<0?'Stick on the right':'Stick on the left',()=>{P.side=-P.side;keep();options();drawPointer()},null,'Move the stick to the other side'),...(isHand()?[btn('Turn',turn,null,'Show the other side of the hand (Shift+H)')]:[]));
    if(isHand()){
      set('Press',btn(DESK?'Press things':'Press links',()=>{P.press=!P.press;letGo();keep();grips();options()},P.press,DESK?'On: the hand presses what is under it, in any program. Off: it only points.':'On: the hand presses the links and buttons of the page. Off: it only points.'));
      const on=()=>P.sound&&P.vol>0,face=()=>icon('<path d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4z"/>'+(on()?'<path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')); /* the speaker turns the click off and on; moving the slider turns it on */
      const b=btn(face(),()=>{if(P.vol)P.sound=!P.sound;else{P.vol=70;P.sound=true;v.value=70}keep();b.innerHTML=face();toc()},null,'Click sound on or off'),v=slider(0,100,P.vol,'Volume of the click',x=>{P.vol=x;P.sound=true;keep();b.innerHTML=face()});
      b.style.cssText='padding:0 5px;display:grid;place-items:center';v.onchange=()=>{if(on())toc()};set('Sound',b,v);
    }
  }
  else if(tool==='select')hint('Click one of your marks, or drag around several. Double-click to write.');
  else if(tool==='pen'){colours();widths([2.6,4,8],'w',P.w);hint('Hold still at the end and a rough shape turns neat.')}
  else if(tool==='marker'){marks();widths([14,22,36],'mw',P.mw);hint('Hold Shift for a straight line.')}
  else if(tool==='eraser')hint('Drag over your marks to rub them out.');
  else if(tool==='text'){colours();sizes();paper()}
  else if(tool==='fix'){if(DESK){set('Size',[['S',16],['M',21],['L',28],['XL',38]].map(([n,s])=>btn(n,pickd('fs',s,'fs'),P.fs===s,'Size '+n)));light()}hint('Drag across a mistake and type the correction. Click between two words to add a missing one.')}
  else if(tool==='box'||tool==='oval'){colours();widths([2.6,4,8],'w',P.w);toggles('fill','dash')}
  else if(tool==='arrow'||tool==='line'){colours();widths([2.6,4,8],'w',P.w);toggles('dash',...(tool==='arrow'?['heads']:[]))}
  o.hidden=!o.firstChild;placeBar();
}

/* ---------- The bar: it can be dragged anywhere ---------- */
function placeBar(){ /* P.bar: the middle of the bar, as a part of the window, and the distance to the top or bottom */
  const q=P.bar||{x:.5,top:false,d:14},w=bar.offsetWidth;
  bar.classList.toggle('top',q.top);bar.style.left=Math.max(8,Math.min(innerWidth-w-8,q.x*innerWidth-w/2))+'px';
  const d=Math.max(8,Math.min(innerHeight-bar.offsetHeight-8,q.d))+'px';bar.style.top=q.top?d:'auto';bar.style.bottom=q.top?'auto':d;
}
function dragging(e,fn,end){ /* drags something of the bar with the mouse */
  e.preventDefault();const t=e.currentTarget,mv=v=>fn(v);t.setPointerCapture(e.pointerId);t.addEventListener('pointermove',mv);
  const stop=()=>{t.removeEventListener('pointermove',mv);t.removeEventListener('pointerup',stop);t.removeEventListener('pointercancel',stop);if(end)end();if(DESK)share()};t.addEventListener('pointerup',stop);t.addEventListener('pointercancel',stop);
}
let toastT;
function toast(msg,act,fn){
  const t=$('toast');t.innerHTML='<span></span>';t.firstChild.textContent=msg;
  if(act){const b=document.createElement('button');b.textContent=act;b.onclick=()=>{t.hidden=true;placeBar();fn()};t.appendChild(b)}
  t.hidden=false;placeBar();clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true;placeBar()},act?7000:4000);
}
function theme(){ui.dataset.theme=P.theme==='dark'?'dark':'light';$('theme').title=P.theme==='dark'?'Light buttons':'Dark buttons'}
(()=>{
  const r=$('rail'),add=(id,title,ic,fn)=>{const b=document.createElement('button');b.innerHTML=icon(ic);b.title=title;b.setAttribute('aria-label',title);if(fn)b.onclick=fn;if(id)b.id=id;r.appendChild(b);return b},bit=()=>r.appendChild(document.createElement('i'));
  add('grip','Drag to move the bar','<path d="M9 6h.1M9 12h.1M9 18h.1M15 6h.1M15 12h.1M15 18h.1" stroke-width="2.6"/>').onpointerdown=e=>{
    const b=r.getBoundingClientRect(),ox=e.clientX-b.left-b.width/2,oy=e.clientY-b.top;
    dragging(e,v=>{const y=v.clientY-oy,top=y+b.height/2<innerHeight/2;P.bar={x:(v.clientX-ox)/innerWidth,top,d:top?y:innerHeight-y-b.height};placeBar()},keep)};
  Object.keys(TOOLS).forEach(k=>{const T=TOOLS[k];add('',T.name+' ('+T.key+')',T.icon,()=>setTool(k)).dataset.tool=k;if(k==='point'||k==='select')bit()});
  add('undo','Undo (Ctrl+Z)','<path d="M8.5 5L4.5 9l4 4M4.5 9h9.5a5.3 5.3 0 0 1 0 10.6h-3.5"/>',undo);
  add('redo','Redo (Ctrl+Y)','<path d="M15.5 5l4 4-4 4M19.5 9H10a5.3 5.3 0 0 0 0 10.6h3.5"/>',redo);
  add('wipe','Remove all your marks','<path d="M4.5 6.8h15M9.5 6.5V4.3h5v2.2M6.5 7l.9 12.7h9.2L17.5 7M10.2 10.5v5.7M13.8 10.5v5.7"/>',clearAll);bit();
  add('cur','Curtain (C)','<path d="M4 4.5h16M5 4.5v9.8c0 1.4 1.2 2.2 2.3 1.4 1.1.9 2.3.9 3.2 0 .9.9 2.1.9 3 0 .9.9 2.2.9 3.2 0 1.1.8 2.3 0 2.3-1.4V4.5M9 7.5v5M12 7.5v5M15 7.5v5"/>',toggleCurtain);
  add('tim','Timer','<circle cx="12" cy="12.5" r="7.8"/><path d="M12 8v4.7l3 1.8M9.5 2.5h5"/>',()=>{$('clock').hidden=!$('clock').hidden});
  if(DESK)add('','Working area: the part of the screen you share','<path d="M4 8V4.5h3.5M16.5 4.5H20V8M20 16v3.5h-3.5M7.5 19.5H4V16M9 9h6v6H9z"/>',askArea);
  add('theme','Dark buttons','<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>',()=>{P.theme=P.theme==='dark'?'light':'dark';theme();keep()});
  add('','Close','<path d="M6 6l12 12M18 6L6 18"/>',()=>toggle(false));
  ui.addEventListener('mousedown',e=>{if(e.target.type!=='range')e.preventDefault()}); /* the buttons don't take you out of the text you are writing */
})();

/* ---------- In class: curtain and timer ---------- */
function drawCurtain(y){const q=area();y=Math.max(q.y,Math.min(q.y+q.h-26,y));curtain.style.left=q.x+'px';curtain.style.width=q.w+'px';curtain.style.top=y+'px';curtain.style.height=q.y+q.h-y+'px'}
function toggleCurtain(){curtain.hidden=!curtain.hidden;if(!curtain.hidden)drawCurtain(area().y+Math.round(area().h*.35));$('cur').setAttribute('aria-pressed',!curtain.hidden)}
curtain.addEventListener('pointerdown',e=>{if(e.button)return;if(tool==='point'){down=true;tap()}const y=e.clientY-curtain.offsetTop;dragging(e,v=>drawCurtain(v.clientY-y))});
$('time').onpointerdown=e=>{const c=$('clock'),b=c.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  dragging(e,v=>{c.style.right='auto';c.style.left=Math.max(4,Math.min(innerWidth-b.width-4,v.clientX-x))+'px';c.style.top=Math.max(4,Math.min(innerHeight-b.height-4,v.clientY-y))+'px'})};
const clock={left:180,run:0,
  show(){const s=Math.max(0,Math.ceil(this.left));$('time').textContent=Math.floor(s/60)+':'+('0'+s%60).slice(-2);$('tgo').textContent=this.run?'Pause':'Start'},
  set(d){this.left=Math.max(0,Math.min(5940,(this.run?Math.ceil(this.left):this.left)+d));this.end=performance.now()+this.left*1000;$('clock').classList.remove('end');this.show()},
  go(){if(this.run){clearInterval(this.run);this.run=0;this.show();return}if(this.left<=0)this.left=180;$('clock').classList.remove('end');this.end=performance.now()+this.left*1000;
    this.run=setInterval(()=>{this.left=(this.end-performance.now())/1000;if(this.left<=0){this.left=0;clearInterval(this.run);this.run=0;$('clock').classList.add('end');for(let i=0;i<6;i++)toc(.001+i*.22+(i>2?.3:0),1.25,.8)}this.show()},200);this.show()}
};
$('tless').onclick=()=>clock.set(clock.left>60?-60:-10);$('tmore').onclick=()=>clock.set(clock.left<60?10:60);$('tgo').onclick=()=>clock.go();$('tx').onclick=()=>{$('clock').hidden=true;if(clock.run)clock.go()};

/* ---------- The keyboard: with the normal mouse, every key belongs to the page ---------- */
const typing=()=>{let f=document.activeElement;while(f&&f.shadowRoot&&f.shadowRoot.activeElement)f=f.shadowRoot.activeElement;return !!f&&(f.isContentEditable||/^(TEXTAREA|SELECT)$/.test(f.tagName)||(f.tagName==='INPUT'&&!/^(button|checkbox|radio|submit|reset|range|image|file)$/.test(f.type)))};
addEventListener('keydown',e=>{
  if(!open)return;if(!zone.hidden){if(e.key==='Escape')endArea();return}const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey,mineNow=()=>{e.preventDefault();e.stopImmediatePropagation()};
  if(editing){
    if(k==='escape'||(k==='enter'&&c))mineNow(),finishEdit();else e.stopImmediatePropagation();
    return;
  }
  if(tool==='mouse'||e.isComposing||(typing()&&!e.composedPath().includes(host)))return;
  if(c){
    if(e.altKey)return;
    if(k==='z'){mineNow();e.shiftKey?redo():undo()}else if(k==='y'){mineNow();redo()}else if(k==='d'&&sel.size){mineNow();duplicate()}
    else if(k==='a'&&tool==='select'){mineNow();sel=new Set(items.map(i=>i.id));render();options()}
    return;
  }
  if(e.altKey)return;
  if(k==='escape'){mineNow();if(sel.size){sel.clear();render();options()}else setTool('mouse');return}
  if((k==='delete'||k==='backspace')&&sel.size){mineNow();erase();return}
  if(k.startsWith('arrow')&&sel.size&&e.composedPath()[0].type!=='range'){mineNow();const d=e.shiftKey?20:2,m={arrowleft:[-d,0],arrowright:[d,0],arrowup:[0,-d],arrowdown:[0,d]}[k];change(items.map(i=>sel.has(i.id)?moved(i,m[0],m[1]):i));return}
  const one=sel.size===1&&chosen()[0];
  if(k==='enter'&&one&&writable(one)&&!e.composedPath().includes(ui)){mineNow();editItem(one);return}
  if(k==='h'){mineNow();if(e.repeat)return;if(e.shiftKey)turn();else if(tool!=='point'){const t=tool;borrowed=t;hAt=performance.now();setTool('point')}return}
  if(!e.shiftKey)for(const t in TOOLS)if(TOOLS[t].key.toLowerCase()===k){mineNow();if(!e.repeat)setTool(t);return}
  if(k==='c'){mineNow();if(!e.repeat)toggleCurtain()}
  else if(tool==='point'&&/^[1-4]$/.test(k)){mineNow();chooseSkin(Object.keys(SKINS)[k-1])}
},true);
addEventListener('keyup',e=>{if(e.key.toLowerCase()==='h'&&borrowed){const b=borrowed;borrowed=null;if(performance.now()-hAt>300)setTool(b);else keep()}},true);
addEventListener('blur',()=>{if(!open||!borrowed)return;const b=borrowed;borrowed=null;if(DESK&&through())keep();else setTool(b)}); /* in another window, nobody tells us that H was let go */

/* ---------- Opening and closing: the marks stay until the page is closed or reloaded ---------- */
function toggle(on){
  on=on===undefined?!open:on;if(on===open)return;
  if(!on){finishEdit();if(grab&&grab.cancel)grab.cancel();grab=pan=null;touches.clear();down=false;if(clock.run)clock.go();const t=borrowed||tool;borrowed=null;setTool('mouse');P.tool=t;keep();open=false;if(!zone.hidden)endArea();grips();under.remove();host.remove();if(DESK)LINK.state(false);return}
  open=true;root.appendChild(under);root.appendChild(host);place();if(DESK){LINK.state(true);fitArea()}
  const t=TOOLS[P.tool]&&P.tool!=='mouse'?P.tool:'point';tool='';setTool(t);placeBar();
}
let waiting=[]; /* what was asked before the choices were ready */
const after=fn=>{if(waiting)waiting.push(fn);else fn()};
(async()=>{
  const old=LINK.load?await LINK.load().catch(()=>null):null;if(old)Object.assign(P,old,{skinCol:Object.assign(P.skinCol,old.skinCol)});
  if(!SKINS[P.skin])P.skin='blue';theme();const w=waiting;waiting=null;if(DESK)LINK.ready();else toggle(true);w.forEach(fn=>fn());
  try{await Promise.allSettled((LINK.fonts?LINK.fonts():[]).map(f=>f.load().then(()=>document.fonts.add(f))));laid=new WeakMap();els.forEach(e=>e.it=null);render();placeEdit();placeBar()}catch(e){}
})();
globalThis.Handee={toggle(on){if(!waiting||DESK)after(()=>toggle(on))},take(t){after(()=>{toggle(true);setTool(t)})},askArea(){after(()=>{toggle(true);askArea()})}}; /* on a web page the tools open by themselves, so a second click while they load does nothing */
})();
