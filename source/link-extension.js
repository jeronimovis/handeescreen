/* The link between HandeeScreen and the browser: letters, choices, and pictures of the page for the magnifying glass */
globalThis.HandeeLink={
  load:async()=>(await chrome.storage.local.get('set')).set,
  keep(set){clearTimeout(this.t);this.t=setTimeout(()=>chrome.storage.local.set({set}).catch(()=>{}),250)},
  async shot(){
    const url=await chrome.runtime.sendMessage('shot');if(!url)return null;
    return new Blob([Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))],{type:'image/png'});
  },
  fonts:()=>[['HandeeKalam','400','KALAM_FONT'],['HandeeKalam','400','PHONETIC_FONT','PHONETIC_RANGE'],['HandeeNews','200 800','NEWS_FONT']].map(([name,weight,data,unicodeRange='U+0-10FFFF'])=>new FontFace(name,Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{weight,unicodeRange}))
};
