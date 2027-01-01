
    const DEFAULT_API_URL = 'https://script.google.com/macros/s/AKfycbwiu4pC-3g19SQeBlngVwteCXcQ5M5D7K-L_xrzFPaKiHDpNCdYcrAtS3iX4I-5JO1f7A/exec';

    const TASKS = [
      { key: 'Обучение', label: 'Обучение', points: 2, maxPerDay: 3 },
      { key: 'Контент', label: 'Контент', points: 1, maxPerDay: 3 },
      { key: 'Касание', label: 'Касание', points: 0.5, maxPerDay: 200 },
      { key: 'Предложения', label: 'Предложения', points: 1, maxPerDay: 200 },
      { key: 'Встреча / Зум', label: 'Встреча / Зум', points: 8, maxPerDay: 49 },
      { key: 'Вывел на трёшку', label: 'Вывел на трёшку', points: 10, maxPerDay: 49 },
      { key: 'Провёл трёшку', label: 'Провёл трёшку', points: 5, maxPerDay: 49 },
      { key: 'Регистрация', label: 'Регистрация', points: 100, maxPerDay: 8 }
    ];

    const DRAFT_STORAGE_KEY = 'rakety_report_draft_v1:'+String(window.Telegram?.WebApp?.initDataUnsafe?.user?.id||'guest');

function tr48(ru,en,kk){const l=document.documentElement.lang;return l==='en'?en:/^k/.test(l)?kk:ru}
function reportDay48(){return String(state.data?.todayDate||'').split('.').reverse().join('-')}
function pending48(){return 'rakety_pending_report_v22:'+getCurrentTgActor().id+':'+state.apiUrl}
const drafts48=DRAFT_STORAGE_KEY+':history';
let activeDay48='',checking48=false,issue48='',draftError48=false;
const read48=k=>{const raw=local482.getItem(k);try{
 const v=JSON.parse(raw||'null');if(!v||typeof v!=='object'||Array.isArray(v))return null;
 if(k===drafts48)return Object.fromEntries(Object.entries(v).filter(([,d])=>d?.counts&&typeof d.counts==='object'));
 return v
}catch{draftError48=true;return null}};
const seen48=new Set();
new MutationObserver(()=>{if(activeDay48){draw48();updateWheelUiState()}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
function migrate48(){
 document.getElementById('control48').hidden=!isOwnerAdminUser();
 const day=reportDay48();if(reportSendInFlight_)return;
 if(!/^\d{4}-\d\d-\d\d$/.test(day))return;
 const key=pending48(),p=read48(key);
 if(p&&p.day!==day){
  local482.setItem(key+':'+p.id,JSON.stringify(p));local482.removeItem(key);
 }
 if(activeDay48!==day){
  const d=read48(DRAFT_STORAGE_KEY);
  if(d?.counts){
   const old=d.reportDay||(Number.isFinite(d.savedAt)?new Date(d.savedAt+userTzOffset_*3600000).toISOString().slice(0,10):'?');
   if(old!==day||d.partner&&getMyParticipantName()&&d.partner!==getMyParticipantName()){
    const history=read48(drafts48)||{};
    history[old]={...d,reportDay:old};
    local482.setItem(drafts48,JSON.stringify(history));local482.removeItem(DRAFT_STORAGE_KEY);
   }
  }
  if(activeDay48)closeConfirmReport();
  activeDay48=day;state.counts=loadSavedDraft();renderTasks();
 }
 draw48();check48();
}
function fingerprint48(p,d){
 if(!d)return false;
 const [name,items]=JSON.parse(p.fingerprint);
 return (!d.partner||d.partner===name)&&(!d.reportDay||d.reportDay===p.day)&&JSON.stringify(d.counts)===JSON.stringify(items);
}
function pendingList48(){
 const k=pending48();
 return [k,...local482.keys().filter(x=>x.startsWith(k+':'))].map(key=>[key,read48(key)]).filter(x=>x[1]?.id);
}
async function check48(entry){
 if(checking48||reportSendInFlight_)return;
 const entries=entry?[entry]:pendingList48().filter(([,p])=>!seen48.has(p.id));
 if(!entries.length)return;
 checking48=true;draw48();
 let refresh=false;
 try{
 for(const [key,p] of entries){
  seen48.add(p.id);let status='offline';
  try{status=(await postAppAction_('report_status_v31',{reportRequestId:p.id})).status}catch{}
  if(reportSendInFlight_||read48(key)?.id!==p.id)continue;
  if(['confirmed','rejected'].includes(status)){
   if(status==='confirmed'){
    const hist=read48(drafts48)||{};
    if(fingerprint48(p,hist[p.day])){delete hist[p.day];local482.setItem(drafts48,JSON.stringify(hist))}
    if(p.day===activeDay48&&fingerprint48(p,read48(DRAFT_STORAGE_KEY)))clearReportDraft(false);
    refresh=true;
   }
   local482.removeItem(key);
   issue48=status==='confirmed'?tr48('Отчёт принят','Report accepted','Есеп қабылданды'):tr48('Отчёт отклонён. Проверь черновик','Report rejected. Check your draft','Есеп қабылданбады. Жобаны тексеріңіз');
  }else local482.setItem(key,JSON.stringify({...p,status,checked48:true}));
 }
 }finally{checking48=false;draw48();if(refresh)loadData(false,{silent:true})}
}
window.addEventListener('online',()=>{if(activeDay48&&!checking48&&!reportSendInFlight_){seen48.clear();check48()}});
function action48(box,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){showToast(e.message)}finally{b.disabled=false}};box.append(b);
}
function line48(box,text){const div=document.createElement('div');div.textContent=text;box.append(div);return div}
function draw48(){
 const el=document.getElementById('report48');if(!el)return;
 el.replaceChildren();
 if(local482.temporary)line48(el,tr48('Хранилище недоступно. Черновики и настройки могут исчезнуть после закрытия приложения.','Storage unavailable. Drafts and settings may be lost when you close the app.','Сақтау орны қолжетімсіз. Қолданбаны жапқанда жобалар мен баптаулар жоғалуы мүмкін.'));
 if(issue48)line48(el,issue48);
 if(draftError48)line48(el,tr48('Не удалось сохранить черновик','Draft could not be saved','Жоба сақталмады'));
 else if(!local482.temporary&&local482.getItem(DRAFT_STORAGE_KEY))line48(el,tr48('Черновик сохранён','Draft saved','Жоба сақталды')+' · '+activeDay48);
 const pending=pendingList48();
 for(const [key,p] of pending){
  const title=checking48?tr48('Проверяем отправку…','Checking delivery…','Тексерілуде…'):p.status==='pending'?tr48('В обработке. При задержке передай номер администратору','Processing. If delayed, send the ID to an admin','Өңделуде. Кешіксе, нөмірді әкімшіге жіберіңіз'):p.status==='unknown'?tr48('Отчёт не найден на сервере','Report not found on server','Есеп серверде табылмады'):tr48('Отправка не подтверждена','Delivery unconfirmed','Жіберу расталмады');
  line48(el,title+' · '+p.day+' · '+p.id);
  if(checking48||reportSendInFlight_)continue;
  action48(el,tr48('Проверить','Check','Тексеру'),()=>check48([key,p]));
  if(p.status==='unknown'){
   action48(el,tr48('Отменить отправку','Cancel submission','Жіберуден бас тарту'),async()=>{
    if(!confirm(tr48('Отменить эту отправку и оставить черновик?','Cancel submission and keep draft?','Жіберуден бас тартып, жобаны сақтайсыз ба?')))return;
    await postAppAction_('cancel_unknown48',{reportRequestId:p.id});
    if(read48(key)?.id===p.id)local482.removeItem(key);draw48();
   });
   if(p.day===activeDay48)action48(el,tr48('Вернуть данные','Restore entries','Деректерді қайтару'),()=>{
    const [name,items]=JSON.parse(p.fingerprint);
    if(name!==getMyParticipantName()||!confirm(tr48('Заменить текущий черновик?','Replace current draft?','Ағымдағы жобаны ауыстырасыз ба?')))return;
    state.counts=items;saveReportDraft();renderTasks();
   });
  }
 }
 for(const [day,d] of Object.entries(read48(drafts48)||{})){
  const details=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent=tr48('Черновик','Draft','Жоба')+' · '+day+' · '+(d.partner||'');details.append(summary);el.append(details);
  for(const [key,v] of Object.entries(d.counts))line48(details,key+' × '+v);
  if(checking48||reportSendInFlight_||pending.some(([,p])=>p.day===day))continue;
  if(!d.partner||d.partner===getMyParticipantName())action48(details,tr48('Перенести','Transfer','Көшіру'),()=>{
   if(!confirm(tr48('Заменить сегодняшний черновик этими действиями?','Replace today’s draft with these entries?','Бүгінгі жобаны осы әрекеттермен ауыстырасыз ба?')))return;
   state.counts=loadSavedDraft(JSON.stringify(d));saveReportDraft();renderTasks();
   if(!draftError48)remove48(day);
  });
  action48(details,tr48('Удалить','Delete','Жою'),()=>{if(confirm(tr48('Удалить черновик?','Delete draft?','Жобаны жою керек пе?')))remove48(day)});
 }
}
function remove48(day){const h=read48(drafts48)||{};delete h[day];local482.setItem(drafts48,JSON.stringify(h));draw48()}
async function monitor48(end=0){
 const box=document.getElementById('monitor48');
 if(!isOwnerAdminUser())return;
 box.textContent='…';
 try{
 const r=await callAdminAction('admin_get_monitor48',{end});
 box.replaceChildren();
 const kb=n=>Math.ceil(n/1024);
 line48(box,(r.stats.bytes>=409600?'⚠ ':'')+tr48('Свойства сервера','Server properties','Сервер сипаттары')+' ≈ '+kb(r.stats.bytes)+' / 500 KB · '+tr48('Квитанции','Receipts','Түбіртектер')+' '+r.stats.receipts);
 if(r.trend.length)line48(box,r.trend.map(x=>x.day.slice(5)+' · '+kb(x.bytes)+' KB').join(' → '));
 const filter=document.createElement('input');filter.type='search';filter.placeholder=tr48('Имя или дата на странице','Name or date on page','Беттегі аты немесе күні');box.append(filter);
 const list=document.createElement('div');box.append(list);
 filter.oninput=()=>{
 list.replaceChildren();
 for(const [time,name,actor,reason,points] of r.rows){
 if(![time,name].join(' ').toLowerCase().includes(filter.value.toLowerCase()))continue;
 line48(list,[time,name,points,reason,actor].join(' · ')).style.padding='8px 0';
 }
 if(!list.children.length)line48(list,tr48('Нет записей','No entries','Жазбалар жоқ'));
 };
 filter.oninput();
 if(r.next)action48(box,tr48('Ранее','Older','Бұрынғы'),()=>monitor48(r.next));
 }catch(e){box.textContent=e.message}
}

    function loadSavedDraft(raw=local482.getItem(DRAFT_STORAGE_KEY)) {
      try {
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.counts) return {};
    const validKeys = new Set(TASKS.map(t => t.key));
    const cleanCounts = {};
    Object.keys(parsed.counts).forEach(k => {
          const val = Number(parsed.counts[k]);
          const taskObj = TASKS.find(t => t.key === k);
          const cap = (taskObj && Number(taskObj.maxPerDay) > 0) ? Number(taskObj.maxPerDay) : Infinity;
          if (validKeys.has(k) && !isNaN(val) && val > 0) {
            cleanCounts[k] = Math.min(cap, Math.floor(val));
          }
        });
    return cleanCounts;
      } catch (e) {
    return {};
      }
    }

    function saveReportDraft() {
      if(!activeDay48||activeDay48!==reportDay48())return;
      issue48='';draftError48=false;
      try {
    const hasAny = Object.values(state.counts || {}).some(v => Number(v) > 0);
    if (!hasAny) {
          local482.removeItem(DRAFT_STORAGE_KEY);
          return;
        }
    local482.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
          counts: state.counts,
          partner: state.selectedPartner || '',
          savedAt: Date.now(),reportDay:activeDay48
        }));
      } catch (e) {draftError48=true}finally{try{draw48()}catch{}}
    }

    function clearReportDraft(notify) {
      if(notify&&reportSendInFlight_)return;
      state.counts = {};
      try {
    local482.removeItem(DRAFT_STORAGE_KEY);
      } catch (e) {}
      renderTasks();try{draw48()}catch{}
      if (notify) {
    showToast('🧹 Черновик отчёта очищен');
      }
    }

    const BOSS_STORE_KEY = 'rakety_bosses_v1';
    let bossStoreWrite494_=false,bossStoreEpoch494_=0,bossStoreConfirmed494_=null;
    function loadLocalBosses() {
      try {const data=JSON.parse(local482.getItem(BOSS_STORE_KEY)||'null');return data&&['month','week'].includes(data.viewType)?data:null;}catch(_){return null}
    }
    function saveLocalBosses(store) {
      // Local storage remembers the view only. It never writes or merges a roster.
      try {local482.setItem(BOSS_STORE_KEY,JSON.stringify({viewType:store?.viewType==='week'?'week':'month'}));}catch(_){}
    }
    function validBossStore494_(store){
      return !!store&&store.schema===494&&typeof store.rev==='string'&&['monthBosses','weekBosses','history'].every(k=>Array.isArray(store[k])&&store[k].every(b=>b&&typeof b==='object'&&typeof b.id==='string'&&Number(b.hp)>0));
    }
    function bossRolloverNotices494_(previous,next){
      if(!validBossStore494_(previous)||!Array.isArray(state.data?.bossDamageReports))return;
      for(const kind of ['month','week']){
        const key=kind+'Key',listKey=kind+'Bosses',awaitingKey=kind==='month'?'awaitingMonth':'awaitingWeek';
        if(!previous[key]||previous[key]>=next[key]||previous[awaitingKey])continue;
        const old=previous[listKey].find(b=>!b.defeatedAt);if(!old)continue;
        const end=kind==='month'?new Date(Date.UTC(+previous.monthKey.slice(0,4),+previous.monthKey.slice(5,7),0)):new Date(Date.parse(previous.weekKey)+6*86400000);
        if(!Number.isFinite(+end))continue;
        const cutoff=end.toISOString().slice(0,10),damage=getBossInflictedDamage_({...old,defeatedAt:cutoff},kind,0);
        if(damage>=old.hp)continue;
        const upcoming=next[listKey][0],name=bossBook48.card(old,kind).name;
        queueBossFailedNotice_({key:kind+'_failed_'+previous[key],title:kind==='month'?'🗓️ Месячный этап завершён!':'⏰ Время недельного босса вышло!',message:'Босс «'+name+'» не был побеждён ('+damage+' из '+old.hp+' б.). '+(upcoming?'Начался новый бой!':'Новый босс ещё не появился.'),damage,hp:old.hp,nextBossName:upcoming?bossBook48.card(upcoming,kind).name:'Ожидаем назначения'});
      }
    }
    function acceptBossStore494_(store){
      if(!validBossStore494_(store))throw Error('Не удалось получить актуальный список боссов');
      const view=state.bossStore?.viewType||loadLocalBosses()?.viewType||'month';
      // A read-only receipt retains the previous confirmed period for expiry notices.
      // It is never used to create, merge or save bosses on the server.
      try{const previous=bossStoreConfirmed494_||JSON.parse(local482.getItem('rakety_boss_confirmed494')||'null');bossRolloverNotices494_(previous,store)}catch(_){}
      bossStoreConfirmed494_=JSON.parse(JSON.stringify(store));
      try{local482.setItem('rakety_boss_confirmed494',JSON.stringify(bossStoreConfirmed494_))}catch(_){}
      state.bossStore={...JSON.parse(JSON.stringify(store)),viewType:view};
      state.badBoss475=false;if(state.data)state.data.bossStore=state.bossStore;
      saveLocalBosses(state.bossStore);
      return state.bossStore;
    }
    async function commitBossStore494_(candidate){
      if(state.badBoss475||!validBossStore494_(candidate)||bossStoreWrite494_)throw Error('Обнови список боссов и повтори');
      bossStoreWrite494_=true;bossStoreEpoch494_++;
      try{
        const reply=await callAdminAction('admin_save_boss_store', {bossStore: candidate});
        if(!reply?.ok||!validBossStore494_(reply.bossStore))throw Error('Сервер не подтвердил сохранение');
        return acceptBossStore494_(reply.bossStore);
      }finally{bossStoreWrite494_=false;bossStoreEpoch494_++}
    }
    function syncBossVictories494_(){
      if(bossStoreWrite494_||state.badBoss475||!shield46.unlocked||!hasAdminPermission('quests_hub')||!validBossStore494_(state.bossStore)||!bossStoreConfirmed494_)return;
      const candidate=JSON.parse(JSON.stringify(state.bossStore));
      const changed=['monthBosses','weekBosses'].some(k=>candidate[k].some(b=>b.defeatedAt&&!bossStoreConfirmed494_[k].find(x=>x.id===b.id)?.defeatedAt));
      if(changed)commitBossStore494_(candidate).catch(()=>{/* A fresh server snapshot will confirm the next attempt. */});
    }
    function bossRememberWin494_(store,boss,type){
      if(!boss?.defeatedAt)return;
      const record={...boss,type};
      store.history=[...(store.history||[]).filter(b=>b.id!==record.id||b.type!==type),record].slice(-20);
    }

    let state = {
      apiUrl: local482.getItem('rakety_api_url') || DEFAULT_API_URL,
      selectedPartner: local482.getItem('rakety_selected_partner') || '',
      counts: {},
      data: null,
      bossStore: null
    };

    const tg = window.Telegram && window.Telegram.WebApp;
window.service471=(()=>{
 const $=id=>document.getElementById(id),native=window.fetch.bind(window);
 const d=document.createElement('dialog');d.id='service471';d.lang='ru';d.translate=false;d.setAttribute('aria-labelledby','title471');
 d.innerHTML='<h2 id="title471"></h2><p id="detail471"></p><button hidden id="restore471" class="slider471" role="switch" aria-checked="true" type="button">Пауза приложения<i></i></button><input hidden id="pin471" aria-label="PIN администратора" type="password" maxlength="6" inputmode="numeric" autocomplete="off" placeholder="PIN администратора"><output id="message471" aria-live="polite"></output><button type="button" hidden id="agree471"></button><button type="button" hidden id="cancel471">Отмена</button>';
 document.body.append(d);
 const title=$('title471'),detail=$('detail471'),back=$('cancel471'),agree=$('agree471'),pin=$('pin471'),restore=$('restore471'),message=$('message471');
 let paused=false,creator=false,checking=false,sequence=0,clock,busy=false,editing=false;
 const present=()=>{if(!d.open)d.showModal()};
 function reset(){
  sequence++;back.textContent="Отмена";clearInterval(clock);busy=false;editing=false;pin.value='';message.textContent='';
  for(const node of [back,agree,pin,restore]){node.hidden=true;node.disabled=false}
 }
 function idle(){
  reset();
  if(!paused){d.close();return}
  title.textContent='Нет связи с сервером';
  detail.textContent=creator?'Пауза включена. Выключи её, чтобы восстановить доступ для всей команды.':'Подключение восстановится автоматически.';
  restore.hidden=!creator;present()
 }
 function suspend(owner){
  if(paused){if(owner&&!creator){creator=true;if(!editing)idle()}return}
  paused=true;creator=!!owner;
  try{session482.setItem('paused471','1')}catch{}
  document.documentElement.classList.add('paused471');
  for(const other of document.querySelectorAll('dialog[open]'))if(other!==d)other.close();
  document.querySelectorAll('video,audio').forEach(n=>n.pause());
  try{window.speechSynthesis?.cancel();window.guide47?.stop();window.gym54?.reset();stopSplashRocketSpaceSound_()}catch{}
  const show=HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal=function(){if(this===d)return show.call(this)};
  idle();if(!creator)probe()
 }
 function resume(){
  try{session482.removeItem('paused471')}catch{}
  location.reload()
 }
 async function request(action,data={}){
  const initData=window.Telegram?.WebApp?.initData;
  if(!initData||state.apiUrl!==DEFAULT_API_URL)throw Error('Открой приложение через Telegram с основным адресом сервера.');
  const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),25000);
  try{
   const r=await native(DEFAULT_API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action,initData,...data}),signal:ctrl.signal});
   if(!r.ok)throw Error();
   return await r.json()
  }catch{throw Error('Сервер не ответил. Проверь соединение и повтори попытку.')}
  finally{clearTimeout(timeout)}
 }
 async function probe(){
  if(!paused||checking||document.hidden)return;
  checking=true;
  try{
   const x=await request('service_status471').catch(()=>({}));
   if(!x.ok){
    const status=await (await native(DEFAULT_API_URL+'?action=app_version',{cache:'no-store'})).json();
    if(status.ok&&status.version)return resume();
   }
   if(x.ok&&x.offline471===false)return resume();
   if(x.ok&&x.offline471===true)suspend(x.creator471)
  }catch{}finally{checking=false}
 }
 window.fetch=async(url,opt)=>{
  const api=String(url).split('?')[0]===DEFAULT_API_URL;
  if(!api)return native(url,opt);
  if(paused)return new Response(JSON.stringify({ok:false,offline471:true,error:'Нет связи с сервером'}));
  const result=await native(url,opt);
  if(result.ok){
   const parse=result.json.bind(result);
   result.json=async()=>{const x=await parse();if(x?.offline471===true)suspend(x.creator471);return x}
  }
  return result
 };
 async function start(enable){
  if(busy||enable===paused||!(paused?creator:shield46.info?.creator471&&isOwnerAdminUser()))return;
  const code=pin.value;
  reset();const token=sequence;editing=true;back.hidden=false;
  title.textContent=enable?'Остановить приложение?':'Возобновить работу?';
  detail.textContent=enable?'Команда увидит «Нет связи с сервером». Приложение и фоновые задания остановятся до твоего подтверждения возврата.':'Все участники снова смогут пользоваться приложением. Фоновые задания продолжатся по расписанию.';
  present();message.textContent='Проверяю доступ…';
  let applying=false;
  const fail=e=>{
   if(token!==sequence)return;
   busy=false;back.disabled=false;agree.hidden=true;message.textContent=e.message||'Не удалось изменить режим';back.textContent='Вернуться';
   if(applying)probe()
  };
  try{
   const x=await request('service_prepare471',{enable,proof46:shield46.proof,pin:code});
   if(token!==sequence)return;
   if(x.pin46==='enter'){
    message.textContent='Введи PIN администратора';pin.hidden=false;pin.focus();
    agree.hidden=false;agree.textContent='Продолжить';agree.onclick=()=>{if(/^\d{6}$/.test(pin.value))start(enable);else message.textContent='Введи 6 цифр'};return
   }
   if(!x.ok||!x.ticket)throw Error(x.error||'Нет подтверждения сервера.');
   message.textContent='';agree.hidden=false;agree.disabled=true;agree.classList.toggle('stop471',enable);
   const unlock=performance.now()+5000,word=enable?'Включить паузу':'Выключить паузу';
   const tick=()=>{
    const left=Math.ceil((unlock-performance.now())/1000);
    agree.textContent=word+(left>0?' · '+left+' с':'');
    if(left<=0){clearInterval(clock);agree.disabled=false}
   };
   tick();clock=setInterval(tick,100);
   agree.onclick=async()=>{
    if(token!==sequence||busy||performance.now()<unlock)return;
    busy=applying=back.disabled=agree.disabled=true;message.textContent='Сохраняю…';
    try{
     const y=await request('service_apply471',{enable,ticket:x.ticket});
     if(!y.ok||y.offline471!==enable)throw Error(y.error||'Проверь состояние приложения.');
     if(enable){closeSettings();suspend(true)}else resume()
    }catch(e){fail(e)}
   }
  }catch(e){fail(e)}
 }
 back.onclick=idle;restore.onclick=()=>start(false);$('pause471').onclick=()=>start(true);
 d.oncancel=e=>{e.preventDefault();if(!busy)idle()};
 d.addEventListener('close',()=>{if(paused&&!d.open)idle()});
 document.addEventListener('visibilitychange',probe);setInterval(probe,15000);
 try{if(session482.getItem('paused471')==='1'&&state.apiUrl===DEFAULT_API_URL)suspend(false)}catch{}
 return {suspend,get paused(){return paused},settings(){$('serviceRow471').hidden=!(shield46.info?.creator471&&isOwnerAdminUser()&&state.apiUrl===DEFAULT_API_URL)}}
})();


    function syncTelegramTopOffset_() {
      const root=document.documentElement;
      const v=window.visualViewport;
      const px=n=>Math.max(0,Math.ceil(Number(n)||0))+'px';
      const native=tg?.safeAreaInset,content=tg?.contentSafeAreaInset;
      for(const side of ['top','right','bottom','left']){
        root.style.setProperty('--native473-'+side,px(native?.[side]));
        root.style.setProperty('--chrome473-'+side,px(content?.[side]));
      }
      root.style.setProperty('--bar473',tg?.isFullscreen?'48px':'0px');
      root.style.setProperty('--min473',tg?.isFullscreen?'94px':'12px');
      root.style.setProperty('--view473',px(v?.height||innerHeight));
      root.style.setProperty('--pan473',px(v?.offsetTop||0));
    }
    syncTelegramTopOffset_();
    window.addEventListener('resize',syncTelegramTopOffset_);
    window.addEventListener('orientationchange',syncTelegramTopOffset_);
    window.visualViewport?.addEventListener('resize',syncTelegramTopOffset_);
    window.visualViewport?.addEventListener('scroll',syncTelegramTopOffset_);

    if (tg) {
      tg.ready();
      tg.expand();
      syncTelegramTopOffset_();
      if (typeof tg.onEvent === 'function') {
    tg.onEvent('safeAreaChanged', syncTelegramTopOffset_);
    tg.onEvent('contentSafeAreaChanged', syncTelegramTopOffset_);
    tg.onEvent('fullscreenChanged', syncTelegramTopOffset_);
    tg.onEvent('viewportChanged', syncTelegramTopOffset_);
      }
    }


    function toggleSupportPopover(event) {
      if (event) event.stopPropagation();
      const pop = document.getElementById('supportPopover');
      if (!pop) return;
      pop.classList.toggle('open');
    }

    function closeSupportPopover() {
      const pop = document.getElementById('supportPopover');
      if (pop) pop.classList.remove('open');
    }

    function openAdminDirectChat() {
      const adminUsername = (typeof ADMIN_TG_USERNAME !== 'undefined' && ADMIN_TG_USERNAME)
        ? String(ADMIN_TG_USERNAME).replace(/^@+/, '').trim()
        : 'ivan_travel';
      const prefillText = 'Здравствуйте! Пишу по поводу приложения "Ракеты"! ';
      const url = `https://t.me/${encodeURIComponent(adminUsername)}?text=${encodeURIComponent(prefillText)}`;
      closeSupportPopover();
      if (tg && typeof tg.openTelegramLink === 'function') {
    tg.openTelegramLink(url);
      } else {
    window.open(url, '_blank', 'noopener,noreferrer');
      }
    }

    document.addEventListener('click', function(e) {
      const pop = document.getElementById('supportPopover');
      const btn = document.getElementById('supportBtn');
      if (!pop || !pop.classList.contains('open')) return;
      if (pop.contains(e.target) || (btn && btn.contains(e.target))) return;
      pop.classList.remove('open');
    });

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => { el.style.display = 'none'; }, 3500);
    }

    function getTodayDdMmYyyy() {
      if (state.data && state.data.todayDate) return state.data.todayDate;
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      return `${dd}.${mm}.${yyyy}`;
    }

    function getCurrentTgActor() {
      const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
      if (!u) return { username: '', id: '', display: '' };
      const username = String(u.username || '').trim().replace(/^@+/, '').toLowerCase();
      const id = u.id ? String(u.id).trim() : '';
      const display = username ? `@${username}` : (id ? `id:${id}` : (u.first_name || ''));
      return { username, id, display };
    }

    function normalizeTgHandle(val) {
      return String(val || '').trim().replace(/^@+/, '').toLowerCase();
    }

    function getBoundTg(participant) {
      if(shield46.info&&participant){
        const actor=getCurrentTgActor();
        if(participant.name===shield46.info.member)return actor.id;
        if([actor.id,actor.username].includes(normalizeTgHandle(participant.tgUsername)))return '';
      }
      if (!participant) return '';
      return normalizeTgHandle(participant.tgUsername || participant.telegram || participant.tg || '');
    }

    function canSubmitForParticipant(participant) {
      if (!participant) return false;
      const bound = getBoundTg(participant);
      const actor = getCurrentTgActor();
      const allParticipants = (state.data && state.data.participants) || [];

      if (actor.username || actor.id) {
    const myBoundProfiles = allParticipants.filter(p => {
          const b = getBoundTg(p);
          if (!b) return false;
          return (actor.username && b === actor.username) || (actor.id && b === actor.id);
        });
    if (myBoundProfiles.length > 0) {
          return myBoundProfiles.some(p => p.name === participant.name);
        }
      }

      if (!bound) return true;
      if (!actor.username && !actor.id) return false;
      if (actor.username && actor.username === bound) return true;
      if (actor.id && actor.id === bound) return true;
      return false;
    }

    function isSubmittedToday(participant) {
      if (!participant) return false;
      if (typeof participant.submittedToday === 'boolean') return participant.submittedToday;
      return String(participant.lastDate || '').trim() === getTodayDdMmYyyy();
    }

    function renderTasks() {
      const container = document.getElementById('taskList');
      container.innerHTML = TASKS.map(t => {
    const val = state.counts[t.key] || 0;
    const atZero = val <= 0;
    const atLimit = Boolean(t.maxPerDay && val >= t.maxPerDay);
    return `
          <div class="task-item ${val > 0 ? 'has-val' : ''}" id="row-${t.key}">
            <div class="task-info">
              <div class="task-name">${t.label}</div>
              <div class="task-pts">+${t.points} б. за действие</div>
            </div>
            <div class="stepper">
              <button class="step-btn minus ${atZero ? 'is-zero-reached' : ''}" id="minus-${t.key}" ${atZero ? 'disabled aria-disabled="true"' : ''} onclick="changeCount('${t.key}', -1)">−</button>
              <div class="step-val" id="cnt-${t.key}">${val}</div>
              <button class="step-btn plus ${atLimit ? 'is-limit-reached' : ''}" id="plus-${t.key}" ${atLimit ? 'disabled aria-disabled="true"' : ''} onclick="changeCount('${t.key}', 1)">+</button>
            </div>
          </div>
        `;
      }).join('');
      updatePreviewPoints();
    }

    function changeCount(key, delta) {
      if(reportSendInFlight_||!activeDay48){showToast('Дождись синхронизации');return}
      const taskObj = TASKS.find(t => t.key === key);
      const maxCap = (taskObj && Number(taskObj.maxPerDay) > 0) ? Number(taskObj.maxPerDay) : Infinity;
      const cur = state.counts[key] || 0;

      if (delta < 0 && cur <= 0) {
    return;
      }
      if (delta > 0 && cur >= maxCap) {
    return;
      }

      const next = Math.max(0, Math.min(maxCap, cur + delta));
      if (next > 0) {
    state.counts[key] = next;
      } else {
    delete state.counts[key];
      }
      const el = document.getElementById('cnt-' + key);
      if (el) el.textContent = next;
      const minusBtn = document.getElementById('minus-' + key);
      if (minusBtn) {
    const isZero = next <= 0;
    minusBtn.disabled = isZero;
    minusBtn.setAttribute('aria-disabled', isZero ? 'true' : 'false');
    minusBtn.classList.toggle('is-zero-reached', isZero);
      }
      const plusBtn = document.getElementById('plus-' + key);
      if (plusBtn) {
    const reached = next >= maxCap;
    plusBtn.disabled = reached;
    plusBtn.setAttribute('aria-disabled', reached ? 'true' : 'false');
    plusBtn.classList.toggle('is-limit-reached', reached);
      }
      const row = document.getElementById('row-' + key);
      if (row) row.classList.toggle('has-val', next > 0);
      saveReportDraft();
      updatePreviewPoints();
    }

    function updatePreviewPoints() {
      let sum = 0;
      let hasAny = false;
      TASKS.forEach(t => {
    const cnt = state.counts[t.key] || 0;
    if (cnt > 0) hasAny = true;
    sum += cnt * t.points;
      });
      document.getElementById('previewPoints').textContent = `+${Number(sum.toFixed(1))} б.`;
      const clearBtn = document.getElementById('clearDraftBtn');
      const draftNotice = document.getElementById('draftNotice');
      if (clearBtn) clearBtn.style.display = hasAny ? 'inline-block' : 'none';
      if (draftNotice) draftNotice.style.display = hasAny ? 'block' : 'none';
    }


