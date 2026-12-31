/* The link between HandeeScreen and the Windows program: letters, choices, pictures of the screen, and the mouse */
(()=>{
const d=globalThis.HandeeDesk;let solid=null;
globalThis.HandeeLink={
  desk:true,
  load:d.load,ready:d.ready,
  keep(set){clearTimeout(this.t);this.t=setTimeout(()=>d.keep(JSON.parse(JSON.stringify(set))),250)},
  async shot(){const b=await d.shot();return b?new Blob([b],{type:'image/jpeg'}):null},
  state(on){solid=null;d.state(on)},
  solid(on){if(on!==solid){solid=on;d.solid(on)}}, /* true: the tools get the mouse */
  rest:d.rest,
  wheel:d.wheel,
  pressed:fn=>d.on('pressed',fn),
  at:fn=>d.on('at',fn), /* where the mouse is when it is over another program */
  fonts:()=>[['HandeeKalam','400','KALAM_FONT'],['HandeeKalam','400','PHONETIC_FONT','PHONETIC_RANGE'],['HandeeNews','200 800','NEWS_FONT']].map(([name,weight,data,unicodeRange='U+0-10FFFF'])=>new FontFace(name,Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{weight,unicodeRange}))
};
d.on('toggle',()=>Handee.toggle());d.on('area',()=>Handee.askArea());
})();
