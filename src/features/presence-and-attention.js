
(function(){
  'use strict';
  const by=id=>document.getElementById(id);
  const el=by('partnerPresence487');
  const root=by('attention487');
  const list=by('attentionList487');
  const summary=by('attentionSummary487');
  const note=by('attentionNote487');
  let statuses=null,clockOffset=0,presenceBusy=false,lastPulse=0,lastRoster=0;
  let attentionBusy=false,lastAttention=0,attentionScope='',attentionGeneration=0;
  const activeTab=tab=>by('screen-'+tab)?.classList.contains('active');
  const foreground=()=>!document.hidden&&tg?.isActive!==false&&!service471.paused;
  const ready=()=>!!state.data&&!!tg?.initData&&!!(shield46.info?.member||shield46.info?.owner)&&!shield46.info?.paused&&!shield46.info?.frozen;
  const lang=()=>document.documentElement.lang==='en'?'en':/^k/.test(document.documentElement.lang)?'kk':'ru';
  function formatStatus(status,now,offset,language){
    const t=(ru,en,kk)=>({ru,en,kk})[language]||ru;
    if(!status)return {online:false,text:t('Статус уточняется…','Checking status…','Күйі тексерілуде…')};
    if(status.activeAt>0&&now-status.activeAt>=0&&now-status.activeAt<120000)
      return {online:true,text:t('Онлайн','Online','Желіде')};
    if(!status.lastAt)return {online:false,text:t('Ещё не заходил в приложение','Has not opened the app yet','Қолданбаға әлі кірмеген')};
    const local=ms=>new Date(ms+offset*3600000);
    const date=local(status.lastAt),today=local(now);
    const day=value=>value.toISOString().slice(0,10);
    const time=new Intl.DateTimeFormat(language,{timeZone:'UTC',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
    const yesterday=local(now-86400000);
    const prefix=t('Был в сети ','Last seen ','Соңғы рет желіде ');
    const at=t(' в ',' at ',' сағат ');
    if(day(date)===day(today))return {online:false,text:prefix+t('сегодня','today','бүгін')+at+time};
    if(day(date)===day(yesterday))return {online:false,text:prefix+t('вчера','yesterday','кеше')+at+time};
    const label=new Intl.DateTimeFormat(language,{timeZone:'UTC',day:'numeric',month:'long',...(date.getUTCFullYear()!==today.getUTCFullYear()?{year:'numeric'}:{})}).format(date);
    return {online:false,text:prefix+label+at+time};
  }
  function renderPresence(){
    const name=by('profileSelect')?.value;
    if(!el)return;
    const value=formatStatus(statuses?.get(name),Date.now()+clockOffset,Number(userTzOffset_)||0,lang());
    el.dataset.online=String(value.online);
    el.querySelector('span:last-child').textContent=value.text;
  }
  async function pulse(forceRoster=false){
    if(!foreground()||!ready()||presenceBusy)return;
    const now=Date.now(),roster=activeTab('profile');
    if(now-lastPulse<60000&&!(roster&&(forceRoster||now-lastRoster>=60000)))return;
    if(window.ops47?.preview&&!roster)return;
    presenceBusy=true;
    lastPulse=now;
    if(roster)lastRoster=now;
    try{
      const answer=await turboFetch29_({action:'get_presence487',initData:tg.initData,foreground:!window.ops47?.preview,roster,background:true},true);
      if(!answer?.ok)return;
      if(roster&&Array.isArray(answer.statuses)){
        statuses=new Map(answer.statuses.map(item=>[item.name,item]));
        clockOffset=Number(answer.now)-Date.now();
        renderPresence();
      }
    }catch(e){/* Retain the last confirmed activity and let the green status expire. */}
    finally{presenceBusy=false;}
  }
  function adminScope(){
    if(!ready()||!foreground()||!activeTab('admin')||!shield46.unlocked||!isAdminUser()||window.ops47?.preview)return '';
    return JSON.stringify([isOwnerAdminUser(),getEffectiveAdminPermissions().sort()]);
  }
  function clearAttention(){
    lastAttention=0;
    attentionGeneration++;
    list.replaceChildren();
    summary.textContent='…';
    note.textContent='Загрузка проверок…';
  }
  function openSection(section){
    if(!adminScope())return;
    if(section==='links'){
      window.ops47?.open('Ссылки');
      return;
    }
    const card=[...by('screen-admin').querySelectorAll('.admin-card[data-admin-sec]')].find(x=>x.dataset.adminSec===section);
    if(!card||card.style.display==='none')return;
    by('screen-admin').querySelector('[data-group="all"]')?.click();
    if(by('acSearch'))by('acSearch').value='';
    shield46.draw();
    if(!card.classList.contains('is-expanded'))toggleAdminSection(section);
    card.scrollIntoView({block:'start',behavior:'smooth'});
  }
  function renderAttention(answer){
    list.replaceChildren();
    const items=answer.items||[];
    summary.textContent=String(items.reduce((sum,item)=>sum+item.count,0));
    root.dataset.alert=String(items.length>0);
    note.textContent=items.length?'Нажми на строку, чтобы открыть нужный раздел.':'В проверенных разделах всё в порядке.';
    for(const item of items){
      const button=document.createElement('button');
      button.type='button';
      button.className='attention-row487';
      const text=document.createElement('span');
      const title=document.createElement('b');title.textContent=item.title;
      const detail=document.createElement('small');detail.textContent=item.detail;
      text.append(title,detail);
      const count=document.createElement('span');count.className='attention-count487';count.textContent=String(item.count);
      const arrow=document.createElement('span');arrow.textContent='›';arrow.setAttribute('aria-hidden','true');
      button.append(text,count,arrow);
      button.onclick=()=>openSection(item.section);
      list.append(button);
    }
    const timestamp=new Date(answer.checkedAt+Number(userTzOffset_||0)*3600000);
    by('attentionTime487').textContent='Проверено '+timestamp.toISOString().slice(11,16);
  }
  async function refreshAttention(force=false){
    const scope=adminScope();
    if(scope!==attentionScope){
      attentionScope=scope;
      clearAttention();
    }
    root.hidden=!scope;
    if(!scope||attentionBusy||(!force&&Date.now()-lastAttention<60000))return;
    attentionBusy=true;
    lastAttention=Date.now();
    const generation=attentionGeneration;
    by('refreshAttention487').disabled=true;
    try{
      const answer=await callAdminAction('admin_get_attention487',{});
      if(!answer?.ok||!Array.isArray(answer.items))throw Error('Проверки недоступны');
      if(generation===attentionGeneration&&scope===adminScope())renderAttention(answer);
    }catch(e){
      if(generation===attentionGeneration&&scope===adminScope()){
        summary.textContent='!';
        note.textContent='Не удалось обновить проверки. Попробуй ещё раз.';
      }
    }finally{
      attentionBusy=false;by('refreshAttention487').disabled=false;
    }
  }
  function tick(){
    renderPresence();
    if(!foreground())return;
    pulse();
    refreshAttention();
  }
  const enter=tab=>{
    if(tab==='profile'){renderPresence();pulse(true);}
    if(tab==='admin')refreshAttention(true);
    else refreshAttention();
  };
  window.presence487={render:renderPresence,enter,refreshAttention,formatStatus};
  by('refreshAttention487').onclick=()=>refreshAttention(true);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){lastPulse=0;lastAttention=0;tick();}
  });
  try{tg?.onEvent?.('activated',()=>{lastPulse=0;lastAttention=0;tick();});}catch(e){}
  setInterval(tick,5000);
  tick();
})();

