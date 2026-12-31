/* Two things that only Windows itself can do: knowing that the mouse was pressed over another program
   (for the click of the hand) and passing the wheel on. If this part fails, all the rest still works. */
module.exports={ready:false,wheel(){},press(){}};
if(process.platform==='win32')try{
  const user32=require('koffi').load('user32.dll');
  const keyState=user32.func('int16 __stdcall GetAsyncKeyState(int key)'),mouseEvent=user32.func('void __stdcall mouse_event(uint32 flags,uint32 dx,uint32 dy,int32 data,uintptr extra)');
  let timer=0;
  module.exports={ready:true,
    wheel(y,x){if(y)mouseEvent(0x0800,0,0,Math.round(y),0);if(x)mouseEvent(0x1000,0,0,Math.round(x),0)}, /* 120 is one step of the wheel. The second one is sideways */
    press(fn){clearInterval(timer);let was=true;if(fn)timer=setInterval(()=>{const now=(keyState(1)&0x8000)!==0;if(now&&!was)fn();was=now},15)} /* without fn it stops looking */
  };
}catch(e){console.log('win32: '+e.message)}
