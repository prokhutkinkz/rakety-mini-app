'use strict';
const hashes={
 'ort.wasm.min.js':'kFM6P9cAbff4l8DWPEaJltpcjkMOOZZNkuvlhsSZZhQ=',
 'ort-wasm-simd.wasm':'9TO18heQVj11VsYRw4NaxlhI7jJtomiarFTtfZzIxqQ=',
 'piper_phonemize.js':'/vDC/EQtJP3vXHx8w31dojFEB2QP4Rqxv+NHxyPf8Zs=',
 'piper_phonemize.data':'KfECXrI6W1wZLNFKbvvORQlAL/JlQFBy7m99Ggm3j4w=',
 'piper_phonemize.wasm':'t3fNEHqR0rzGoepG8sJqZip0BzlP6EWJGYrqqD3XqdY=',
 denis:'h5vDZcsU0TgOP17WBEFizPVMmfYWGHFWm3+DCuw86EE=',
 irina:'S3KMt4LlNcMELfNafynAinIOcs6zrWgdW8eG20AR+t0='
};
async function asset(k){
 const url=k.includes('.')?'https://cdn.jsdelivr.net/npm/'+(k.startsWith('ort')?'onnxruntime-web@1.18.0/dist/':'@diffusionstudio/piper-wasm@1.0.0/build/')+k:
 'https://huggingface.co/rhasspy/piper-voices/resolve/main/ru/ru_RU/'+k+'/medium/ru_RU-'+k+'-medium.onnx';
 let cache,res;
 try{cache=await caches.open('voice465');res=await cache.match(url)}catch{}
 const data=await (res||await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer'})).arrayBuffer();
 if(btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',data))))!==hashes[k])throw Error(k);
 if(!res&&cache)try{await cache.put(url,new Response(data))}catch{}
 return data;
}
let engine,work=Promise.resolve(),latest;
async function setup(name){
 const files=await Promise.all([...Object.keys(hashes).slice(0,5),name].map(asset));
 const blobs=files.slice(0,5).map((b,i)=>URL.createObjectURL(new Blob([b],{type:['text/javascript','application/wasm','text/javascript','application/octet-stream','application/wasm'][i]})));
 importScripts(blobs[0],blobs[2]);
 ort.env.wasm.numThreads=1;
 ort.env.wasm.wasmPaths={'ort-wasm-simd.wasm':blobs[1]};
 const session=await ort.InferenceSession.create(new Uint8Array(files[5]),{executionProviders:['wasm']});
 return {session,blobs};
}
async function run({id,name,text}){
 const {session,blobs}=await (engine??=setup(name));
 if(!text)return postMessage({id,ready:true});
 const parts=text.match(/[^.!?…]{1,165}(?:[.!?…]+|\s+|$)|[^.!?…]{1,165}/gu)||[];
 if(!parts.length)throw Error();
 for(let i=0;i<parts.length;i++){
  if(latest!==id)return;
  let ids;
  const m=await createPiperPhonemize({print:str=>{ids=JSON.parse(str).phoneme_ids},printErr:()=>{},locateFile:f=>f.endsWith('.data')?blobs[3]:blobs[4]});
  m.callMain(['-l','ru','--input',JSON.stringify([{text:parts[i]}]),'--espeak_data','/espeak-ng-data']);
  const result=await session.run({input:new ort.Tensor('int64',ids,[1,ids.length]),input_lengths:new ort.Tensor('int64',[ids.length]),scales:new ort.Tensor('float32',[.5,1.04,.333])});
  const pcm=result.output.data.slice();
  postMessage({id,pcm,last:i===parts.length-1},[pcm.buffer]);
 }
}
onmessage=({data})=>{latest=data.id;if(data.cancel)return;work=work.then(()=>run(data)).catch(e=>postMessage({id:data.id,error:String(e)}))};
