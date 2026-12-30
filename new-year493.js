(function(){
'use strict';
function createGreetingController({actor,ready,read,write,later,show,acknowledge}){
  const memory=new Map(),busy=new Set();
  let pending=null,showing='',timer=false,attempts=0;
  function status(id){
    if(memory.has(id))return memory.get(id);
    try{return read(id)}catch(_){return null}
  }
  function save(id,value){
    memory.set(id,value);try{write(id,value)}catch(_){}
  }
  function ack(id){
    if(busy.has(id)||actor()!==id)return;
    busy.add(id);
    Promise.resolve().then(()=>{
      if(actor()!==id)throw Error('account changed');
      return acknowledge();
    }).then(()=>save(id,'confirmed')).catch(()=>{}).finally(()=>busy.delete(id));
  }
  function retry(){
    if(timer||attempts++>=120){if(attempts>=120)pending=null;return}
    timer=true;later(()=>{timer=false;pump()});
  }
  function pump(){
    if(!pending)return;
    const job=pending;
    if(actor()!==job.owner){pending=null;return}
    if(status(job.owner)==='confirmed'||showing===job.owner){pending=null;return}
    if(!ready()){retry();return}
    pending=null;showing=job.owner;
    try{
      show(job.message,()=>{
        if(showing!==job.owner)return;
        showing='';save(job.owner,'pending');ack(job.owner);
      });
    }catch(_){showing='';pending=job;retry()}
  }
  function offer(message){
    if(message?.id!=='new-year-2027'||typeof message.title!=='string'||typeof message.body!=='string')return;
    const owner=actor();if(!/^\d+$/.test(owner)||showing===owner)return;
    const saved=status(owner);
    if(saved==='pending'){ack(owner);return}
    if(saved==='confirmed')return;
    if(pending?.owner===owner&&timer)return;
    pending={owner,message};attempts=0;pump();
  }
  return {offer};
}
if(typeof module==='object'&&module.exports){module.exports=createGreetingController;return}

function showGreeting(message,dismiss){
  let style=document.getElementById('newYear493Styles');
  if(!style){
    style=document.createElement('style');style.id='newYear493Styles';
    style.textContent=`
#newYear493{box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;width:min(92vw,480px);max-width:480px;max-height:min(86vh,700px);max-height:min(86dvh,700px);border:1px solid #e8c47e80;border-radius:26px;background:#101b32;color:#f5f7ff;box-shadow:0 24px 80px #020617b0;font-family:inherit;text-align:left;overflow:hidden}
#newYear493[open]{display:flex;flex-direction:column}
#newYear493::backdrop{background:#020611bd;backdrop-filter:blur(4px)}
#newYear493.ny493-fallback{z-index:2147483647;box-shadow:0 0 0 100vmax #020611bd}
#newYear493 *{box-sizing:border-box}
#newYear493 .ny493-hero{position:relative;flex:none;padding:26px 24px 20px;text-align:center;background:radial-gradient(ellipse at 50% 0%,#304973 0%,#142540 52%,#111d33 100%);border-bottom:1px solid #e8c47e30;overflow:hidden}
#newYear493 .ny493-hero:before{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 8% 18%,#fff 0 1px,transparent 2px),radial-gradient(circle at 82% 25%,#eac97e 0 1px,transparent 2px),radial-gradient(circle at 19% 73%,#eac97e 0 1px,transparent 2px),radial-gradient(circle at 92% 70%,#fff 0 1px,transparent 2px),radial-gradient(circle at 68% 12%,#fff 0 1px,transparent 2px),radial-gradient(circle at 33% 10%,#fff 0 1px,transparent 2px)}
#newYear493 .ny493-rocket{display:grid;place-items:center;width:68px;height:68px;margin:0 auto 13px;border-radius:50%;background:#e8c47e18;border:1px solid #e8c47e90;box-shadow:0 0 32px #e8c47e38;font-size:38px;line-height:1;animation:ny493-rise 2.8s ease-in-out infinite}
#newYear493 h2{position:relative;margin:0;color:#ffe5ad;font-size:clamp(23px,6.1vw,30px);line-height:1.13;font-weight:800;letter-spacing:-.035em;text-wrap:balance}
#newYear493 .ny493-message{min-height:0;overflow:auto;overscroll-behavior:contain;padding:22px 24px 8px;font-size:15px;line-height:1.59;color:#e9edf7}
#newYear493 .ny493-message p{margin:0 0 14px;white-space:pre-line}
#newYear493 .ny493-message p:last-child{font-weight:750;color:#ffe5ad;margin-bottom:8px}
#newYear493 .ny493-footer{flex:none;padding:14px 24px 22px;background:#101b32;border-top:1px solid #e8c47e22}
#newYear493 .ny493-button{display:block;width:100%;margin:0;min-height:50px;padding:12px 14px;border:none;border-radius:14px;background:linear-gradient(110deg,#f6d88c,#e9b75d);color:#15213a;font:inherit;font-size:16px;font-weight:800;cursor:pointer}
#newYear493 .ny493-button:focus-visible{outline:2px solid #fff;outline-offset:3px}
@keyframes ny493-rise{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@media(max-height:560px){#newYear493 .ny493-hero{padding:14px 18px 12px}#newYear493 .ny493-rocket{width:44px;height:44px;font-size:25px;margin-bottom:8px}#newYear493 .ny493-message{padding:14px 18px 4px}#newYear493 .ny493-footer{padding:10px 18px 14px}}
@media(prefers-reduced-motion:reduce){#newYear493 .ny493-rocket{animation:none}}
`;
    document.head.append(style);
  }
  const dialog=document.createElement('dialog');dialog.id='newYear493';dialog.setAttribute('aria-labelledby','newYear493Title');
  dialog.innerHTML='<header class="ny493-hero"><div class="ny493-rocket" aria-hidden="true">🚀</div><h2 id="newYear493Title"></h2></header><div class="ny493-message"></div><footer class="ny493-footer"><button class="ny493-button" type="button">Вперёд к новым рангам! 🚀</button></footer>';
  dialog.querySelector('h2').textContent=message.title;
  const body=dialog.querySelector('.ny493-message');
  for(const part of message.body.split(/\n\s*\n/)){
    const p=document.createElement('p');p.textContent=part;body.append(p);
  }
  let closed=false;
  const close=()=>{
    if(closed)return;closed=true;
    if(typeof dialog.close==='function'&&dialog.open)dialog.close();
    dialog.remove();dismiss();
  };
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.querySelector('button').addEventListener('click',close);
  document.body.append(dialog);
  if(typeof dialog.showModal==='function'){
    try{dialog.showModal()}catch(_){dialog.remove();throw Error('dialog unavailable')}
  }else{
    dialog.setAttribute('open','');dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.classList.add('ny493-fallback');
  }
  // Focus the heading instead of scrolling the message to the button on opening.
  const title=dialog.querySelector('h2');title.tabIndex=-1;title.focus({preventScroll:true});
}

window.newYear493=createGreetingController({
  actor:()=>String(getCurrentTgActor().id||''),
  ready:()=>Boolean(lastSuccessfulDataSync_&&!document.hidden&&!service471.paused&&!window.ops47?.preview&&document.getElementById('splashScreen')?.classList.contains('hidden')&&!document.querySelector('dialog[open]')),
  read:id=>local482.getItem('rakety_ny2027_'+id),
  write:(id,value)=>local482.setItem('rakety_ny2027_'+id,value),
  later:fn=>setTimeout(fn,250),
  show:showGreeting,
  acknowledge:()=>postAppAction_('ack_new_year493',{})
});
})();
