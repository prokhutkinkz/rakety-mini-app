const assert=require('node:assert/strict');
const create=require('../new-year493.js');
const fs=require('node:fs');
async function run(){
 const greeting={id:'new-year-2027',title:'С Новым 2027 годом!',body:'К новым рангам!'};
 let actor='111',ready=false,reject=false,opened=[],ack=[],tasks=[];
 const state=new Map();
 const dependencies={actor:()=>actor,ready:()=>ready,read:id=>state.get(id),write:(id,v)=>state.set(id,v),later:fn=>{tasks.push(fn)},show:(msg,dismiss)=>opened.push({msg,dismiss}),acknowledge:async()=>{ack.push(actor);if(reject)throw Error('offline')}};
 const controller=create(dependencies);
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 controller.offer(null);controller.offer({...greeting,id:'other'});assert.equal(opened.length,0);
 controller.offer(greeting);controller.offer(greeting);assert.equal(opened.length,0);assert.equal(tasks.length,1);
 ready=true;tasks.shift()();assert.equal(opened.length,1);
 controller.offer(greeting);assert.equal(opened.length,1);
 reject=true;opened[0].dismiss();await flush();
 assert.equal(state.get('111'),'pending');assert.deepEqual(ack,['111']);
 controller.offer(greeting);await flush();assert.equal(opened.length,1);assert.deepEqual(ack,['111','111']);
 reject=false;controller.offer(greeting);await flush();assert.equal(state.get('111'),'confirmed');
 const reload=create(dependencies);reload.offer(greeting);assert.equal(opened.length,1);
 actor='222';reload.offer(greeting);assert.equal(opened.length,2);
 opened[1].dismiss();await flush();assert.equal(state.get('222'),'confirmed');
 actor='333';ready=false;reload.offer(greeting);actor='444';ready=true;tasks.shift()();assert.equal(opened.length,2);
 // A failed read or write to local storage must not block opening/dismissing.
 const memory=create({...dependencies,read:()=>{throw Error('disabled')},write:()=>{throw Error('disabled')}});
 memory.offer(greeting);assert.equal(opened.length,3);opened[2].dismiss();await flush();memory.offer(greeting);assert.equal(opened.length,3);
 const html=fs.readFileSync('index.html','utf8');
 assert(html.includes('new-year493.js?v=493'));
 assert(html.includes('full.newYearGreeting493=j.newYearGreeting493'));
 assert(html.includes('window.newYear493?.offer(json.newYearGreeting493)'));
 assert(html.includes('window.newYear493?.offer(r.newYearGreeting493)'));
 console.log('PASS 493 popup waits for readiness, per-account dismissal, offline recovery and isolated integration');
}
run().catch(e=>{console.error(e);process.exitCode=1});
