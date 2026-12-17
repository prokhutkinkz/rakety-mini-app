window.shield46=(()=>{
'use strict';
const $=id=>document.getElementById(id);
function make(p,tag,value='',cl=''){const e=document.createElement(tag);e.className=cl;e.textContent=value;p.append(e);return e}
function button(p,text,fn,primary=false){const e=make(p,'button',text,primary?'primary-btn':'secondary-btn');e.type='button';e.onclick=fn;return e}
const note=(p,t)=>make(p,'p',t);
function field(p,label,v='',kind='text'){
 const l=make(p,'label',label),f=make(l,kind==='select'?'select':'input');if(kind!=='select')f.type=kind;f.value=v;f.maxLength=40;f.autocomplete='off';return f;
}
function fold(p,t,open=false){const d=make(p,'details');make(d,'summary',t);d.open=open;return d}
make(document.head,'style',`
html:not(.joined46) .screen,html:not(.joined46) .nav-btn{visibility:hidden!important}
#nav-admin{position:relative;overflow:visible}
#nav-admin[data-inbox]::after{content:attr(data-inbox);position:absolute;top:-3px;right:4%;z-index:5;min-width:19px;border-radius:20px;background:#d62343;color:white;font:800 12px/19px system-ui;box-shadow:0 0 0 2px var(--paper,#fff);padding:0 4px;box-sizing:border-box}
.s46{font:14px/1.45 system-ui;color:var(--text);overflow-wrap:anywhere;min-width:0}
.s46 *{box-sizing:border-box;min-width:0;max-width:100%}
@keyframes spin464{to{transform:rotate(360deg)}}
.busy464{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none;z-index:2147483647;background:#06182c44}
.busy464::before{content:"";width:40px;height:40px;box-sizing:border-box;border-radius:50%;border:4px solid #ffffff47;border-top-color:#a6ffec;border-right-color:#59dae7;background:#092637;box-shadow:0 0 0 10px #092637,0 6px 32px 12px #01203260;animation:spin464 .78s linear infinite}
dialog.busy464[open]{margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;pointer-events:auto}
dialog.busy464::backdrop{background:#04122644}
dialog.s46{position:fixed;inset:0;margin:auto;box-sizing:border-box;overflow:auto;overscroll-behavior:contain;width:min(92vw,410px);max-height:90dvh;border:1px solid var(--border,#85989666);border-radius:24px;padding:22px;background:var(--paper,#fbfffc);color:var(--text,#12382f);box-shadow:0 24px 90px #001c2966}
dialog.s46.pin46{inset:var(--y,50%) auto auto var(--x,50%);transform:translate(-50%,-50%);margin:0;width:min(410px,calc(var(--w,100vw) - 28px));max-height:calc(var(--h,100dvh) - 28px);padding:clamp(14px,5vw,22px)}
dialog.s46.pin46 h2{color:inherit;text-align:left;font:750 22px/1.2 system-ui;outline:0}
dialog.s46::backdrop{background:radial-gradient(ellipse at 30% 14%,#19645e,#061925 75%)}
.s46 small{display:block;color:var(--accent);font-weight:700;font-size:12px;letter-spacing:.03em}
.s46 p{margin:8px 0;white-space:pre-line}
.s46 h2{font-size:23px;margin:12px 0 6px;line-height:1.16}
.s46 label{display:block;margin:10px 0;font-size:13px;font-weight:650}
.s46 input,.s46 select{display:block;width:100%;margin-top:5px;border:1px solid var(--border,#80998865);background:var(--paper,#fff);border-radius:12px;color:inherit;padding:10px;font-size:16px}
.s46 button,.s46 button.secondary-btn,.s46 button.primary-btn{width:auto;min-height:39px;border-radius:12px;white-space:normal;margin:5px 5px 4px 0;font-size:13px;padding:8px 12px}
dialog.s46 button.primary-btn{width:100%;margin:12px 0 6px;min-height:45px}
.s46 details,.s46 .info46{border:1px solid var(--border,#789a9355);border-radius:15px;margin:10px 0;padding:11px;background:color-mix(in srgb,var(--accent,#198b70) 5%,transparent)}
.s46 summary{cursor:pointer;font-weight:730}
.s46 .err46{font-weight:650;color:#fff;background:#9c2c45;border-radius:12px;padding:9px}
.s46 .err46:empty{display:none}
.s46 .alert46{display:block;color:white;background:#ad2941;border-radius:13px;padding:9px 14px;font-weight:700}
.s46 .line46{border-bottom:1px solid var(--border,#aaa6);padding:7px 0}
#screen-admin .ac-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
#screen-admin .ac-grid button{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;gap:4px;padding:12px;border:1px solid var(--border,#8c979860);border-radius:16px;background:var(--paper);color:inherit;min-width:0;height:auto;white-space:normal;overflow-wrap:anywhere}
#screen-admin .ac-grid button b{font:720 14px/1.2 system-ui}
#screen-admin .ac-grid button small{font:12px/1.25 system-ui;opacity:.82;color:inherit}
#screen-admin .ac-grid button[aria-pressed=true]{background:var(--action,#086d56)!important;color:var(--on-action,#fff)!important;box-shadow:inset 0 0 0 2px var(--accent)}
#screen-admin .ac-grid button[hidden],#screen-admin .ac-filtered,#screen-admin #acEmpty[hidden]{display:none!important}
#screen-admin .admin-card-header{cursor:pointer;overflow-wrap:anywhere}
#screen-admin .ac-grid .hot46{grid-column:1/-1;background:#a72242;color:white}
#frozen46{background:#952744;color:white;padding:8px;text-align:center;font:700 13px system-ui}
@media(min-width:650px){#screen-admin .ac-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
`);
const gate=make(document.body,'dialog','','s46'),root=$('screen-admin'),nav=$('nav-admin');
gate.oncancel=e=>e.preventDefault();
const banner=make(document.body,'div');banner.id='frozen46';banner.hidden=true;
const app=$('screen-report');app.before(banner);
let info=null,last=null,proof='',unlocking=null,checking=false,deadline=0,active=false,selected='home',draw=()=>{},refreshing=false;
function user(){return window.Telegram?.WebApp?.initData||''}
let loader464;
async function loginRequest(q){
 const pin=q.action==='unlock46';
 const el=make(document.body,pin?'dialog':'div','','busy464');
 el.setAttribute('role','status');el.setAttribute('aria-label',pin?'Открываем админ-панель':'Проверяем доступ');
 const ctrl=new AbortController();
 if(pin){el.oncancel=ev=>{ev.preventDefault();ctrl.abort()};el.showModal()}
 else{loader464?.abort();loader464=ctrl}
 const remove=()=>{if(el.open)el.close();el.remove()};
 ctrl.signal.addEventListener('abort',remove);
 const timeout=setTimeout(()=>ctrl.abort(),30000);
 try{return await raw(q,ctrl.signal)}
 catch(e){if(ctrl.signal.aborted)throw Error('Проверка прервана. Попробуй ещё раз.');throw e}
 finally{clearTimeout(timeout);remove();if(loader464===ctrl)loader464=null}
}
async function raw(q,signal){
 const res=await fetch(state.apiUrl,{signal,method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...q,proof46:proof,initData:user()})});
 if(!res.ok)throw Error('Сеть недоступна');return res.json();
}
function head(d,title,sub){
 d.replaceChildren();make(d,'small','РАКЕТЫ   /   '+sub);make(d,'h2',title);
}
function display(x,edit=false){
 if(!edit&&gate.open&&gate.querySelector('input:focus')&&last?.rev===x.rev&&last?.access===x.access)return;
 last=x;
 document.documentElement.classList.remove('joined46');active=false;
 for(const d of document.querySelectorAll('dialog[open]'))if(d!==gate)d.close();
 if(!gate.open)gate.showModal();
 if(x.access==='new'||edit){
   head(gate,edit?'Исправить данные':'Заявка на вступление','КОМАНДА');
   note(gate,'Укажи имя и фамилию, по которым тебя узнает администратор. Если у тебя уже есть профиль, мы предложим сохранить его историю.');
   const first=field(gate,'Имя',x.first),lastName=field(gate,'Фамилия',x.last);
   const team=field(gate,'Команда','','select');team.add(new Option('Ракеты','rakety'));team.disabled=true;
   note(gate,edit?'Это единственное исправление. Проверь оба поля.':'После отправки данные можно исправить один раз.');
   const err=make(gate,'p','','err46');
   const submit=button(gate,edit?'Сохранить исправление':'Отправить заявку',async()=>{
    if(!first.value.trim()||!lastName.value.trim()){err.textContent='Заполни оба поля';return}
    if(edit&&!confirm('Сохранить изменения? Повторно исправить заявку не получится.'))return;
    submit.disabled=true;
    try{
     const r=await raw({action:'join_apply46',first:first.value.trim(),last:lastName.value.trim(),rev:x.rev||0,team:'rakety'});
     if(!r.ok)throw Error(r.error);first.blur();lastName.blur();if(r.access==='member')location.reload();else display(r);
    }catch(e){err.textContent=e.message;submit.disabled=false}
   },true);
   if(edit)button(gate,'Отмена',()=>display(x));
 }else if(x.access==='pending'){
   head(gate,'Заявка получена','СТАТУС');
   make(gate,'div',x.first+' '+x.last+' · Ракеты','info46');
   note(gate,'Доступ пока не открыт. После одобрения приложение откроется автоматически. Если долго нет ответа, свяжись с наставником.');
   if(!x.edited)button(gate,'Исправить данные один раз',()=>display(x,true));
   button(gate,'Проверить статус',()=>poll(true),true);
 }else{
   head(gate,'Доступ ограничен','ЩИТ');note(gate,x.error||'Перезапусти приложение через Telegram.');
   button(gate,'Проверить доступ',()=>poll(true),true);
 }
}
function receive(x){
 if(!x)return;
 const old=info;info=x;
 if(x.count>0&&x.review)nav.dataset.inbox=String(x.count);else delete nav.dataset.inbox;
 nav.setAttribute('aria-label',x.review&&x.count?'Админ · заявок '+x.count:'Админ');
 banner.hidden=!x.frozen;banner.textContent=x.frozen?'Щит включён · только просмотр':'';
 if(old&&state.data&&(old.paused!==x.paused||old.review!==x.review||old.owner!==x.owner||old.member!==x.member)){location.reload();return}
 draw();
}
function inspect(j){
 if(j.access&&j.access!=='member'){
   if(active){proof='';state.data=null;location.reload();return false}
   display(j);return false;
 }
 if(j.shield46){
   receive(j.shield46);active=true;gate.close();last=null;document.documentElement.classList.add('joined46');
 }
 return true;
}
async function poll(manual=false){
 if(checking||document.hidden||!user()||(!manual&&!active&&last?.access!=='pending'))return;
 if(!manual&&gate.open&&gate.querySelector('input'))return;
 checking=true;
 try{
  const x=await raw({action:'join_status46'});
  if(x.access==='member'&&!active){location.reload();return}
  if(!x.ok&&!x.access){if(/Telegram/.test(x.error||''))display({access:'blocked',error:x.error});throw Error(x.error)}
  if(!active&&last?.rev===x.rev&&!manual&&x.access===last?.access)return;
  inspect(x);
 }catch(e){if(manual){gate.querySelector('.err46')?.remove();make(gate,'p',e.message,'err46')}}
 finally{checking=false}
}
function requirePin(kind,change=false){
 if(unlocking)return unlocking;
 unlocking=new Promise(resolve=>{
  const d=make(document.body,'dialog','','s46'),setup=kind==='setup';
  head(d,setup?'Создай PIN администратора':change?'Изменить PIN':'Вход в управление','ЩИТ');
  note(d,'6 цифр. Не используй код входа в Telegram. Панель блокируется через 10 минут бездействия.');
  const pin=t=>{const f=field(d,t,'','password');f.maxLength=6;f.inputMode='numeric';return f};
  const old=setup?null:pin('Текущий PIN'),next=setup||change?pin('Новый PIN'):null,again=next?pin('Повтори PIN'):null;
  const err=make(d,'p','','err46');
  d.classList.add('pin46');
  const title=d.querySelector('h2'),v=window.visualViewport;
  title.tabIndex=-1;title.autofocus=true;title.id='pinTitle46';d.setAttribute('aria-labelledby',title.id);
  function fit(){
   const w=v?.width||innerWidth,h=v?.height||innerHeight;
   for(const [k,n] of Object.entries({w,h,x:(v?.offsetLeft||0)+w/2,y:(v?.offsetTop||0)+h/2}))d.style.setProperty('--'+k,n+'px');
  }
  fit();
  v?.addEventListener('resize',fit);v?.addEventListener('scroll',fit);
  d.onclose=()=>{v?.removeEventListener('resize',fit);v?.removeEventListener('scroll',fit);d.remove();resolve(false)};
  function finish(ok){d.close();d.remove();resolve(ok)}
  d.oncancel=e=>{e.preventDefault();finish(false)};
  const send=button(d,setup||change?'Сохранить PIN':'Продолжить',async()=>{
    if(next&&next.value!==again.value){err.textContent='Коды не совпали';return}
    if(!/^\d{6}$/.test((old||next).value)){err.textContent='Введи шесть цифр';return}
    send.disabled=true;
    try{
     const r=await loginRequest({action:'unlock46',pin:old?.value,nextPin:next?.value});
     if(!r.ok)throw Error(r.error);
     if(!d.open)return;proof=r.proof;deadline=Date.now()+600000;finish(true);
    }catch(e){err.textContent=e.message;send.disabled=false}
  },true);
  const bio=window.Telegram?.WebApp?.BiometricManager;
  if(!setup&&!change&&bio?.isInited&&bio.isBiometricAvailable&&bio.isAccessGranted&&bio.isBiometricTokenSaved){
    button(d,'Войти по биометрии',()=>bio.authenticate({reason:'Вход в управление Ракетами'},async(ok,token)=>{
      if(!ok||!token||!d.open)return;
      try{const r=await loginRequest({action:'unlock46',bio:token});if(!r.ok||!d.open)throw Error();proof=r.proof;deadline=Date.now()+600000;finish(true)}catch{err.textContent='Используй PIN'}
    }));
  }
  button(d,'Отмена',()=>finish(false));
  d.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send.click()}};
  d.showModal();title.focus({preventScroll:true});d.scrollTop=0;
 }).finally(()=>unlocking=null);
 return unlocking;
}
let entryId=0;
function cancelEntry(){entryId++;loader464?.abort()}
async function adminEntry(){
 if(loader464||unlocking)return;
 const id=++entryId;
 if(!active||!isAdminUser())return;
 try{
  let res=await loginRequest({action:'admin_get_unlock46'});
  if(id!==entryId||!active||!isAdminUser()||document.hidden)return;
  if(res.pin46){if(!await requirePin(res.pin46))return}
  else if(!res.ok)throw Error(res.error);
  if(id!==entryId||!active||!isAdminUser())return;
  deadline=Date.now()+600000;switchTab('admin');draw();$('screen-admin').scrollIntoView({block:'start'});
 }catch(e){if(id===entryId)showToast(e.message)}
}
async function request(fn,body,read){
 const sent=proof;
 const j=await fn(sent?{...body,proof46:sent}:body,read);
 // A background response must never open the admin dialog.
 if(j?.pin46&&sent&&proof===sent&&root.classList.contains('active'))lock();
 if(j?.access==='blocked')inspect(j);
 return j;
}
function lock(){
 proof='';deadline=0;
 if(root.classList.contains('active'))switchTab('report');
 $('review46')?.replaceChildren();$('shieldPanel46')?.replaceChildren();
}
for(const type of ['pointerdown','keydown','input'])root.addEventListener(type,()=>{if(proof&&deadline>Date.now())deadline=Date.now()+600000},true);
setInterval(()=>{if(proof&&Date.now()>=deadline)lock()},5000);
setInterval(()=>poll(),45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(proof&&Date.now()>=deadline)lock();poll()}});
const clean=s=>String(s||'').trim().toLowerCase().replace(/ё/g,'е').split(/\s+/).sort().join(' ');
let rejected=false;
async function review(){
 const pane=$('review46');if(!info?.review||refreshing)return;
 refreshing=true;pane.replaceChildren();note(pane,'Загружаю заявки…');
 try{
  const {records}=await callAdminAction('admin_join46',{op:'list'});
  const n=records.filter(x=>x.state==='pending').length;
  receive({...info,count:n});pane.replaceChildren();
  for(const [mode,label] of [[false,'В работе · '+n],[true,'Отклонены · '+(records.length-n)]]){
    button(pane,label,()=>{rejected=mode;review()},rejected===mode);
  }
  button(pane,'Обновить',()=>review());
  const current=records.filter(x=>(x.state==='rejected')===rejected);
  if(!current.length)note(pane,'Список пуст.');
  for(const x of current){
   const initial=x.first+' '+x.last;
   const d=fold(pane,initial,current.length===1);
   make(d,'small','Ракеты · '+new Date(x.created).toLocaleDateString('ru')+(x.edited?' · исправлена':''));
   note(d,(x.handle!==x.id?'@'+x.handle+' · ':'')+'Telegram ID '+x.id);
   const a=field(d,'Имя',x.first),b=field(d,'Фамилия',x.last);
   const msg=make(d,'div','','info46'),select=field(d,'Существующий профиль','','select');
   select.add(new Option('Создать новый профиль',''));
   x.available.forEach(n=>select.add(new Option(n,n)));
   const err=make(d,'p','','err46');
   async function act(op){
    const first=a.value.trim(),last=b.value.trim(),merge=select.value;
    if(op==='approve'&&(!first||!last)){err.textContent='Укажи имя и фамилию';return}
    const ask=op==='restore'?'Вернуть заявку в работу?':op==='reject'?'Отклонить заявку? Доступ останется закрытым.':merge?'Подтверждаешь, что это один человек? Связать Telegram ID '+x.id+' с профилем «'+merge+'»? Имя в таблице и история сохранятся.':'Создать профиль «'+first+' '+last+'» и открыть доступ для ID '+x.id+'?';
    if(!confirm(ask))return;
    d.inert=true;
    try{
     const r=await callAdminAction('admin_join46',{op,requestId:x.id,rev:x.rev,first,last,merge});
     receive({...info,count:r.count});await review();
     if(op==='approve'){showToast(merge?'Профиль связан':'Участник добавлен');loadData(false)}
    }catch(e){err.textContent=e.message;d.inert=false}
   }
   const approve=button(d,'Одобрить',()=>act('approve'),true);
   button(d,rejected?'Вернуть в работу':'Отклонить',()=>act(rejected?'restore':'reject'));
   function check(){
    const match=(state.data?.participants||[]).find(p=>clean(p.name)===clean(a.value+' '+b.value));
    msg.replaceChildren();
    approve.disabled=!!match&&!select.value;
    approve.textContent=select.value?'Объединить и одобрить':'Добавить и одобрить';
    if(select.value){note(msg,'Сохранятся имя «'+select.value+'», история, баллы и достижения. Проверь личность заявителя до объединения.')}
    else if(match){
      make(msg,'strong','Такой профиль уже есть · '+match.name);
      if(x.available.includes(match.name))button(msg,'Объединить с заявкой?',()=>{select.value=match.name;check()});
      else note(msg,'Профиль уже привязан или защищён правами. Обратись к владельцу.');
    }else note(msg,'Проверь, нет ли профиля с другим написанием имени. Можно выбрать его ниже.');
   }
   a.oninput=b.oninput=()=>{select.value='';check()};select.onchange=check;check();
  }
 }catch(e){pane.replaceChildren();note(pane,e.message);button(pane,'Повторить',()=>review())}
 finally{refreshing=false}
}
async function security(){
 if(!info?.owner)return;
 const pane=$('shieldPanel46');pane.replaceChildren();note(pane,'Проверяю доступ…');
 try{
  const data=await callAdminAction('admin_security46',{op:'list'});pane.replaceChildren();
  async function act(op,text,target){
    if(!confirm(text))return;
    pane.inert=true;
    try{
      const result=await callAdminAction('admin_security46',{op,target});
      if(result.warning)alert(result.warning);await security();await poll();
    }catch(e){showToast(e.message)}finally{pane.inert=false}
  }
  const top=make(pane,'div','','info46');
  make(top,'strong',data.locked?'Щит · только просмотр':'Щит · обычный режим');
  note(top,'Экстренный режим останавливает изменения, начисления и фоновые задачи приложения. Владелец сохраняет управление.');
  button(top,data.locked?'Вернуть обычный режим':'Включить экстренную защиту',()=>data.locked?act('resume','Разрешить изменения и возобновить задачи?'):act('freeze','Перевести приложение в режим просмотра и запустить аварийную копию таблицы?')).className='alert46';
  if(data.backup){const a=make(top,'a','Последняя аварийная копия ↗');a.href=data.backup;a.target='_blank';a.rel='noopener noreferrer'}
  const pass=fold(pane,'PIN и права администраторов');
  button(pass,'Сменить мой PIN',()=>requirePin('enter',true));
  button(pass,data.paused?'Вернуть делегированные права':'Приостановить делегированные права',()=>act(data.paused?'enable':'pause','Изменить доступ всех делегированных администраторов?'));
  button(pass,'Заблокировать мою панель',lock);
  const crm=fold(pane,'Хранение CRM');
  note(crm,data.crm?'Данные CRM перенесены в отдельную таблицу и зашифрованы.':'При первом обращении CRM переносится в закрытую таблицу. Старая копия будет зашифрована после сверки.');
  if(!data.crm)button(crm,'Проверить и перенести',()=>act('vault','Перенести CRM и зашифровать исходные записи после проверки?'));
  const users=fold(pane,'Доступ партнёров · '+data.people.length);
  note(users,'Указано время последней проверки доступа, а не текущий онлайн.');
  for(const x of data.people){
    const d=fold(users,x.name+(x.blocked?' · заблокирован':''));
    note(d,x.id?'ID '+x.id+' · '+(x.seen?new Date(+x.seen).toLocaleString('ru'):'нет недавних входов'):'Нет подтверждённой привязки');
    if(!x.id||x.id===data.me)continue;
    button(d,x.blocked?'Разблокировать':'Заблокировать',()=>act(x.blocked?'allow':'block','Изменить доступ · '+x.name+'?',x.id));
    button(d,'Завершить сеансы',()=>act('revoke','Потребовать повторное открытие Telegram Mini App · '+x.name+'?',x.id));
    button(d,'Сбросить PIN',()=>act('pinReset','Сбросить PIN и завершить сеансы · '+x.name+'?',x.id));
  }
  const log=fold(pane,'Журнал безопасности · '+data.events.length);
  for(const row of data.events){
    const tag={approve:'Одобрено',reject:'Отклонено',restore:'Возвращено',block:'Блокировка',allow:'Разблокировка',pinReset:'Сброс PIN',revoke:'Завершение сеансов',freeze:'Защита включена',resume:'Защита выключена',pause:'Права приостановлены',enable:'Права возвращены'}[row.kind]||row.kind;
    const item=make(log,'div','','line46');make(item,'strong',tag+' · '+row.detail);make(item,'small',new Date(row.at).toLocaleString('ru')+' · ID '+row.id);
  }
  button(pane,'Обновить',security);
 }catch(e){pane.replaceChildren();note(pane,e.message);button(pane,'Повторить',security)}
}
function biometrics(){
 const api=window.Telegram?.WebApp;
 if(!api?.isVersionAtLeast?.('7.2')||!api.BiometricManager)return;
 const m=api.BiometricManager;
 m.init(()=>{
  if(!m.isBiometricAvailable)return;
  const slot=make(root,'div','','s46');$('acSearch').after(slot);
  const control=button(slot,'Биометрия',async()=>{
   if(!shield46.unlocked)return;
   const update=async off=>{
    try{
     const r=await callAdminAction('admin_bio46',{off});
     m.updateBiometricToken(r.token||'',ok=>showToast(!ok?'Сохранение недоступно':off?'Биометрия отключена':'Биометрия включена'));
    }catch(e){showToast(e.message)}
   };
   if(m.isBiometricTokenSaved){if(confirm('Отключить биометрический вход?'))update(true);return}
   if(!confirm('Сохранить ключ быстрого входа в защищённом хранилище Telegram на этом устройстве?'))return;
   if(m.isAccessGranted)update(false);
   else m.requestAccess({reason:'Защита панели управления'},ok=>{if(ok)update(false);else showToast('Разреши биометрию в Telegram')});
  });
 });
}
function init(){
 try{biometrics()}catch{}
 const grid=$('acGrid'),search=$('acSearch');
 const shield=make(root,'div','','card admin-card');shield.dataset.adminSec='shield46';shield.style.display='none';
 const title=make(shield,'div','','card-title admin-card-header');make(title,'span','Щит · безопасность');make(title,'span','▼','admin-collapse-toggle');
 const body=make(shield,'div','','admin-card-body s46');body.id='shieldPanel46';
 title.onclick=()=>toggleAdminSection('shield46');
 const section=root.querySelector('[data-admin-sec="admin-sec-2"]');
 section.querySelector('.admin-card-header span').textContent='Заявки и регистрация';
 const add=section.querySelector('.admin-card-body'),manual=document.createElement('details');
 make(manual,'summary','Добавить вручную');manual.append(...add.childNodes);
 const reviewBox=make(add,'div','','s46');reviewBox.id='review46';add.append(manual);
 const groups=[
 ['home','Главное','Заявки и быстрый доступ',['admin-sec-2','pilot45','shield46']],
 ['people','Команда','Профили и права',['admin-sec-2','admin-sec-1','admin-sec-badges']],
 ['work','События','Расписание и записи',['admin-sec-schedule','admin-sec-recordings','admin-sec-library57']],
 ['notify','Общение','Уведомления и бот',['admin-sec-notifications','admin-sec-bot-messages']],
 ['game','Мотивация','Задания, боссы и цели',['admin-sec-quests-hub','admin-sec-5']],
 ['style','Оформление','Меню, тексты и ИИ',['control40','admin-sec-menu-order','admin-sec-profile-order','admin-sec-texts']],
 ['system','Система','Щит и обслуживание',['shield46','pilot45','admin-sec-technical','admin-sec-0']],
 ['all','Все разделы','Полный список',[]]];
 const cards=[...root.querySelectorAll(':scope > .admin-card[data-admin-sec]')];
 const by=id=>cards.find(x=>x.dataset.adminSec===id);
 for(const id of new Set(groups.flatMap(g=>g[3])))if(by(id))root.append(by(id));
 const tiles=[];
 for(const [id,t,sub,ids] of groups){
   const b=button(grid,'',()=>{selected=id;search.value='';draw()});b.dataset.group=id;make(b,'b',t);make(b,'small',sub);
   tiles.push({id,b,ids});
 }
 const hot=button(grid,'',()=>{selected='people';search.value='';draw();if(!section.classList.contains('is-expanded'))toggleAdminSection('admin-sec-2');else review();section.scrollIntoView({block:'start'})});hot.className='hot46';grid.prepend(hot);
 const aliases={'admin-sec-2':'регистрация анкеты одобрить объединить','admin-sec-1':'права доступ разрешения администраторы','admin-sec-quests-hub':'колесо фортуны боссы фильмы','control40':'темы ии наставник настройки','shield46':'защита вход pin блокировка журнал crm'};
 draw=()=>{
   const q=search.value.trim().toLowerCase(),visible=id=>by(id)&&by(id).style.display!=='none';
   for(const t of tiles)t.b.hidden=t.id!=='all'&&!t.ids.some(visible);
   if(tiles.find(t=>t.id===selected)?.b.hidden)selected=tiles.find(t=>!t.b.hidden)?.id||'all';
   const current=tiles.find(t=>t.id===selected);
   for(const t of tiles)t.b.setAttribute('aria-pressed',String(!q&&current===t));
   hot.hidden=!info?.review||!info.count;hot.textContent='Новые заявки · '+(info?.count||0)+'  →';
   let shown=0;
   for(const c of cards){
     const id=c.dataset.adminSec;
     const text=[c.querySelector('.admin-card-header')?.textContent,aliases[id],...groups.filter(g=>g[3].includes(id)).map(g=>g[1]+' '+g[2])].join(' ').toLowerCase();
     const on=visible(id)&&(q?text.includes(q):selected==='all'||current.ids.includes(id));
     c.classList.toggle('ac-filtered',!on);if(on)shown++;
   }
   $('acEmpty').hidden=!!shown;
 };
 search.addEventListener('input',draw);draw();
 new MutationObserver(draw).observe(root,{attributes:true,attributeFilter:['style'],subtree:true});
}
function section(id,open){
 if(!open)return;
 if(id==='admin-sec-2')review();
 if(id==='shield46')security();
}
return {init,receive,inspect,request,get proof(){return proof},section,adminEntry,cancelEntry,lock,gate,display,draw,get info(){return info},get unlocked(){return !!proof&&Date.now()<deadline}};
})();
