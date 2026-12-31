/* HandeeScreen over Windows: a see-through window, always on top, that holds handee.js.
   The mouse reaches the programs underneath except where the tools need it. */
const {app,BrowserWindow,Tray,Menu,globalShortcut,ipcMain,screen,desktopCapturer,nativeImage}=require('electron');
const fs=require('fs'),path=require('path');
const win32=require('./win32.js');

if(!app.requestSingleInstanceLock())app.quit();
else{
const KEYS=['Ctrl+Alt+H','Ctrl+Shift+H','Alt+Shift+H','Ctrl+Alt+Space','F8','F9'];
const FILE=path.join(app.getPath('userData'),'choices.json');
let my={key:KEYS[0],set:null},win=null,tray=null,shown=false,quitting=false,solid=true,passing=false,saveT=0,wheelT=0,watchT=0;
const OLD=path.join(app.getPath('appData'),'HandeePage','choices.json'); /* version 1.0 had another name. Its choices are read the first time */
try{my=Object.assign(my,JSON.parse(fs.readFileSync(fs.existsSync(FILE)?FILE:OLD,'utf8')))}catch(e){}
const write=()=>{clearTimeout(saveT);try{fs.writeFileSync(FILE,JSON.stringify(my))}catch(e){}};

/* ---------- The window ---------- */
const mouseScreen=()=>screen.getDisplayNearestPoint(screen.getCursorScreenPoint());
const cover=d=>({x:d.bounds.x,y:d.bounds.y,width:d.bounds.width,height:d.bounds.height-1}); /* one line less: with the whole height, Windows thinks that it is a full-screen video or game */
function pass(on){win.setIgnoreMouseEvents(on);win.webContents.invalidate()} /* Windows can lose the drawing when this changes, so it is drawn again */
function setSolid(on){solid=on;pass(!on)} /* solid: the tools get the mouse. If not, it goes through to the other programs */
let lastX=NaN,lastY=NaN;
function watch(){ /* while the mouse belongs to the other programs, the tools still need to know where it is */
  if(!shown||(solid&&!passing))return;const p=screen.getCursorScreenPoint();if(p.x===lastX&&p.y===lastY)return;
  tell(p);
}
function tell(p){lastX=p.x;lastY=p.y;const b=win.getBounds();win.webContents.send('at',p.x-b.x,p.y-b.y)}
function fit(d){ /* between two screens with different scales, Windows can get the size wrong the first time */
  const q=cover(d),same=()=>{const b=win.getBounds();return ['x','y','width','height'].every(k=>b[k]===q[k])};win.setBounds(q);if(!same())win.setBounds(q);
}
function makeWindow(){
  win=new BrowserWindow({...cover(mouseScreen()),title:'HandeeScreen',icon:path.join(__dirname,'icon.png'),show:false,transparent:true,frame:false,resizable:false,movable:false,minimizable:false,maximizable:false,fullscreenable:false,hasShadow:false,thickFrame:false,skipTaskbar:true,alwaysOnTop:true,
    webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,autoplayPolicy:'no-user-gesture-required',spellcheck:false}});
  win.setAlwaysOnTop(true,'screen-saver');
  win.on('session-end',write); /* Windows is turning off: there is no before-quit then */
  win.on('close',e=>{if(!quitting){e.preventDefault();if(shown)toggle()}});
  win.webContents.on('will-navigate',e=>e.preventDefault());win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.loadFile('index.html');
}
function toggle(){ /* the key combination, the icon by the clock and a second start all come here */
  if(!shown)fit(mouseScreen()); /* it opens on the screen where the mouse is */
  win.webContents.send('toggle');
}
ipcMain.on('state',(e,on)=>{
  shown=on;clearInterval(watchT);clearTimeout(wheelT);passing=false;
  if(on){win.show();win.setAlwaysOnTop(true,'screen-saver');win.focus();tell(screen.getCursorScreenPoint());watchT=setInterval(watch,16);win32.press(()=>win.webContents.send('pressed'))}
  else{win.hide();win32.press()}
  menu();
});
ipcMain.on('solid',(e,on)=>setSolid(on));
ipcMain.on('rest',()=>{if(win.isFocused())win.blur()}); /* the keyboard goes back to the other programs */
ipcMain.on('wheel',(e,y,x)=>{ /* the wheel over the tools moves what is underneath */
  if(!win32.ready||!shown)return;passing=true;pass(true);win32.wheel(y,x);
  clearTimeout(wheelT);wheelT=setTimeout(()=>{passing=false;setSolid(solid)},160);
});
ipcMain.handle('load',()=>my.set);
ipcMain.on('keep',(e,set)=>{my.set=set;clearTimeout(saveT);saveT=setTimeout(write,300)});
ipcMain.handle('shot',async()=>{ /* the picture for the magnifying glass. It is never kept */
  const d=screen.getDisplayMatching(win.getBounds()),k=d.scaleFactor;
  const all=await desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:Math.round(d.size.width*k),height:Math.round(d.size.height*k)}});
  const s=all.find(x=>x.display_id===String(d.id))||all[0];return s&&!s.thumbnail.isEmpty()?s.thumbnail.toJPEG(95):null;
});

/* ---------- The icon by the clock, and the key combination ---------- */
function shortcut(first){
  globalShortcut.unregisterAll();let ok=false;try{ok=globalShortcut.register(my.key.replace('Ctrl','Control'),toggle)}catch(e){}
  if(tray)tray.setToolTip('HandeeScreen ('+my.key+')');
  if(tray&&process.platform==='win32'&&(first||!ok))tray.displayBalloon({title:'HandeeScreen',content:ok?my.key+' turns the tools on and off.':my.key+' is taken by another program. Right-click this icon to choose another one.'});
}
function menu(){
  if(!tray)return;const login=process.platform==='win32'&&app.getLoginItemSettings().openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:(shown?'Turn off':'Turn on')+'    '+my.key,click:toggle},
    {label:'Working area…',click:()=>{if(!shown)fit(mouseScreen());win.webContents.send('area')}},
    {type:'separator'},
    {label:'Key combination',submenu:KEYS.map(k=>({label:k,type:'radio',checked:k===my.key,click:()=>{my.key=k;write();shortcut(true);menu()}}))},
    {label:'Open with Windows, turned off',type:'checkbox',checked:login,click:i=>app.setLoginItemSettings({openAtLogin:i.checked,args:['--quiet']})},
    {type:'separator'},
    {label:'Exit',click:()=>{quitting=true;write();app.quit()}}
  ]));
}
app.on('second-instance',()=>{if(!shown)toggle()});
app.on('window-all-closed',()=>{});
app.on('before-quit',()=>{quitting=true;write()});
app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);app.setAppUserModelId('org.jeronimov.handeescreen');
  makeWindow();
  tray=new Tray(nativeImage.createFromPath(path.join(__dirname,process.platform==='win32'?'icon.ico':'icon.png')));tray.on('click',toggle);
  const quiet=process.argv.includes('--quiet');ipcMain.once('ready',()=>{if(!quiet)toggle()});
  shortcut(!quiet);menu();
  screen.on('display-metrics-changed',()=>{if(shown)fit(screen.getDisplayMatching(win.getBounds()))});
});
}
