/* The link between HandeeScreen and the browser: letters, choices, and pictures of the page for the magnifying glass */
{
const bytes=b64=>{const s=atob(b64),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
globalThis.HandeeLink={
  load:async()=>(await chrome.storage.local.get('set')).set,
  keep(set){clearTimeout(this.t);this.t=setTimeout(()=>chrome.storage.local.set({set}).catch(()=>{}),250)},
  async shot(){
    const url=await chrome.runtime.sendMessage('shot');if(!url)return null;
    return new Blob([bytes(url.slice(url.indexOf(',')+1))],{type:'image/png'});
  },
  fonts:()=>[['HandeeKalam','400','KALAM_FONT'],['HandeeKalam','400','PHONETIC_FONT','PHONETIC_RANGE'],['HandeeNews','200 800','NEWS_FONT']].map(([name,weight,data,unicodeRange='U+0-10FFFF'])=>new FontFace(name,bytes(data),{weight,unicodeRange}))
};
}
