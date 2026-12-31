{
const root=document.documentElement,get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},all=q=>[...document.querySelectorAll(q)];

/* light and dark */
const themeB=document.getElementById('theme'),theme=t=>{root.dataset.theme=t;themeB.setAttribute('aria-label',t==='dark'?'Use the light colours':'Use the dark colours');themeB.title=themeB.getAttribute('aria-label')};
theme(get('hs-theme')==='dark'?'dark':'light');
themeB.onclick=()=>{theme(root.dataset.theme==='dark'?'light':'dark');put('hs-theme',root.dataset.theme)};

/* fade in on scroll, as in jeronimov.org. Each heading rises word by word */
all('[data-split]').forEach(h=>{let n=0;[...h.childNodes].forEach(c=>{if(c.nodeType!==3)return;const f=document.createDocumentFragment();c.data.split(/(\s+)/).forEach(t=>{if(!t.trim()){f.append(t);return}const o=document.createElement('span'),i=document.createElement('span');o.className='w';i.textContent=t;i.style.setProperty('--n',n++);o.append(i);f.append(o)});c.replaceWith(f)})});
const show=e=>{e.classList.add('in-view');if('reveal' in e.dataset)setTimeout(()=>e.removeAttribute('data-reveal'),(parseFloat(e.style.getPropertyValue('--d'))||0)+1700)};
if('IntersectionObserver' in window){const io=new IntersectionObserver(l=>l.forEach(n=>{if(n.isIntersecting){io.unobserve(n.target);show(n.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});all('[data-reveal],[data-split]').forEach(e=>io.observe(e))}
else all('[data-reveal],[data-split]').forEach(show);

/* The tools on this page. handee.js is the same file that the extension and the Windows program use */
let first='point',asked=false,tool='mouse';
window.HandeeLink={
  load:async()=>{let old={};try{old=JSON.parse(get('hs-tools'))||{}}catch(e){}return Object.assign({press:true,psize:1.15},old,{tool:first,theme:root.dataset.theme})},
  keep:p=>{tool=p.tool;put('hs-tools',JSON.stringify(p))},
  fonts:()=>[new FontFace('HandeeKalam','url(assets/fonts/kalam.woff2)'),new FontFace('HandeeKalam','url(assets/fonts/phonetic.woff2)',{unicodeRange:'U+14B,U+250-2B0,U+2B2,U+2B7,U+2C8,U+2CC,U+2D0-2D1,U+303,U+325,U+329,U+3B2,U+3B8,U+3C7,U+2190,U+2192,U+2260,U+2713'}),new FontFace('HandeeNews','url(assets/fonts/newsreader.woff2)',{weight:'200 800'})]
};
const say=t=>{const s=document.getElementById('state');if(s)s.textContent=t};
function take(t){
  if(window.Handee)return Handee.take(t);
  first=t;if(asked)return;asked=true;
  const s=document.createElement('script');s.src='assets/handee.js';s.onerror=()=>{asked=false;say('The tools couldn’t load. Check your connection and try again.')};document.body.appendChild(s);
}
const on=()=>!!document.getElementById('handeescreen'),main=document.querySelector('.btn.main[data-take]'),mainText=main.textContent,state=document.getElementById('state'),hello=state?state.textContent:'';
all('[data-take]').forEach(b=>b.addEventListener('click',()=>{if(b===main&&on())Handee.toggle();else take(b.dataset.take)}));
new MutationObserver(()=>{const o=on();document.body.classList.toggle('tools',o);main.textContent=o?'Put the tools away':mainText;if(!over)say(o?'The tools are in the bar at the bottom. Esc brings back the normal mouse, and × closes them.':hello)}).observe(root,{childList:true});

/* The page knows when a task is done: it looks at where the mark starts, where it ends and what is under it */
let over=false,line=null;
const box=q=>{const e=typeof q==='string'?document.querySelector(q):q;return e&&e.offsetParent!==null||e&&e.ownerSVGElement?e.getBoundingClientRect():null},
near=(p,r,m)=>r&&r.width&&p[0]>r.left-m&&p[0]<r.right+m&&p[1]>r.top-m&&p[1]<r.bottom+m,tasks=all('[data-task]');
function finish(t){
  if(t.classList.contains('done'))return;t.classList.add('done');
  const n=tasks.filter(x=>x.classList.contains('done')).length;all('[data-count]').forEach(c=>c.textContent=n+' of '+tasks.length+' done');
  if(n===tasks.length){over=true;say('All done. That’s how it works on a call, too.')}
}
const covers=(r,xs,y)=>r&&y>r.top-14&&y<r.bottom+14&&Math.min(...xs)<r.left+r.width*.25&&Math.max(...xs)>r.right-r.width*.25;
const WITH={mark:/marker/,fix:/fix/,arrow:/arrow/,circle:/box|oval|pen/}; /* the tools that count for each task */
function check(l){
  const xs=l.map(p=>p[0]),ys=l.map(p=>p[1]),y=ys.reduce((a,b)=>a+b)/ys.length,a=l[0],z=l[l.length-1];
  for(const t of tasks){if(t.classList.contains('done')||t.closest('[hidden]'))continue;const k=t.dataset.task,g=t.dataset.goal;if(!WITH[k].test(tool))continue;
    if(k==='mark'&&covers(box(g),xs,y))finish(t);
    else if(k==='fix')t.crossed=covers(box(g),xs,y);
    else if(k==='arrow'){const f=box(t.dataset.from),o=box(g);if(near(a,f,34)&&near(z,o,34)||near(z,f,34)&&near(a,o,34))finish(t)}
    else if(k==='circle'){const r=box(g);if(r){const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),cx=r.left+r.width/2,cy=r.top+r.height/2;if(Math.min(...xs)<cx&&Math.max(...xs)>cx&&Math.min(...ys)<cy&&Math.max(...ys)>cy&&w>r.width*.55&&w<r.width*2.6+60&&h>r.height*.4)finish(t)}}
  }
}
addEventListener('pointerdown',e=>{
  if(!on()||e.button||e.composedPath().some(n=>n.id==='ui'||n.id==='curtain'))return;
  if(e.target.closest&&e.target.closest('#handeescreen')&&e.composedPath()[0].id==='cap'){ /* with the pen in hand, the buttons that give you another tool can still be pressed */
    const b=document.elementsFromPoint(e.clientX,e.clientY).map(n=>n.closest('[data-take],#theme')).find(Boolean);
    if(b){e.preventDefault();e.stopImmediatePropagation();b.click();return}
  }
  line=/point|mouse|select|eraser/.test(tool)?null:[[e.clientX,e.clientY]];
},true);
addEventListener('pointermove',e=>{if(line)line.push([e.clientX,e.clientY])},true);
addEventListener('pointerup',e=>{if(line){const l=line;line=null;l.push([e.clientX,e.clientY]);if(Math.hypot(l[0][0]-e.clientX,l[0][1]-e.clientY)>4||l.length>3)check(l)}},true);
addEventListener('pointercancel',()=>{line=null},true);
addEventListener('input',e=>{const f=e.composedPath()[0];if(f&&f.tagName==='TEXTAREA'&&tool==='fix')tasks.forEach(t=>{if(t.dataset.task==='fix'&&t.crossed&&new RegExp('\\b'+t.dataset.word+'\\b','i').test(f.value))finish(t)})},true);
window.HS={take,on,wipe(){const h=document.getElementById('handeescreen'),b=h&&h.shadowRoot.getElementById('wipe');if(b&&!b.disabled){b.click();h.shadowRoot.getElementById('toast').hidden=true}}};
}
