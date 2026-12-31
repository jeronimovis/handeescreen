/* A click on the icon (or Alt+Shift+H) puts the tools on the page, or takes them away */
chrome.action.onClicked.addListener(async tab=>{
  const target={tabId:tab.id};
  try{
    const [r]=await chrome.scripting.executeScript({target,func:()=>globalThis.Handee?(Handee.toggle(),true):false});
    if(!r.result)await chrome.scripting.executeScript({target,files:['link.js','handee.js']});
    chrome.action.setBadgeText({tabId:tab.id,text:''});chrome.action.setTitle({tabId:tab.id,title:'HandeeScreen'}); /* takes away the ✕ of an earlier try */
  }catch(e){ /* the browser's own pages don't allow it */
    chrome.action.setBadgeText({tabId:tab.id,text:'✕'});
    chrome.action.setTitle({tabId:tab.id,title:'HandeeScreen can’t work on this page: '+e.message});
  }
});
/* The picture of the page for the magnifying glass. It goes to the page and is never kept */
chrome.runtime.onMessage.addListener((msg,sender,answer)=>{
  if(msg!=='shot'||!sender.tab)return;
  (async()=>{
    try{const t=await chrome.tabs.get(sender.tab.id);answer(t.active?await chrome.tabs.captureVisibleTab(t.windowId,{format:'png'}):null)}catch(e){answer(null)}
  })();
  return true;
});
