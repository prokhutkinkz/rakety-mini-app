window.dawn472=(()=>{
 let classic=false;
 try{classic=local482.getItem('rocketIntro472')==='classic'}catch{}
 if(recovery475.safe)classic=false;
 const still=recovery475.safe||matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData;
 const controller=new AbortController();
 const clip=classic||still?null:fetch('orbital472.b64?v=472',{signal:controller.signal,cache:'force-cache'}).then(async r=>{
   if(!r.ok)throw Error();
   const s=await r.text();
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(s):Uint8Array.from(atob(s),c=>c.charCodeAt(0));
   return new Blob([bytes],{type:'video/mp4'})
 }).catch(()=>null);
 return {classic,still,clip,controller}
})();
