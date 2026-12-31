const {contextBridge,ipcRenderer:ipc}=require('electron');
contextBridge.exposeInMainWorld('HandeeDesk',{
  load:()=>ipc.invoke('load'),shot:()=>ipc.invoke('shot'),
  keep:set=>ipc.send('keep',set),state:on=>ipc.send('state',on),solid:on=>ipc.send('solid',on),rest:()=>ipc.send('rest'),ready:()=>ipc.send('ready'),wheel:d=>ipc.send('wheel',d),
  on:(name,fn)=>{if(['toggle','area','pressed','at'].includes(name))ipc.on(name,(e,x,y)=>fn(x,y))}
});
