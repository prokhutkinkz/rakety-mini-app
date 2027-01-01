
(()=>{
 const chat=document.getElementById('coachChat'),orb=document.getElementById('mentorOrb');
 if(!orb)return;
 const ctx=orb.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!ctx)return;
 const {sin,cos,sqrt}=Math;
 const points=[];
 for(let i=-49;i<=49;i++)for(let j=-49;j<=49;j++){
  const x=i/49,y=j/49,r=x*x+y*y;
  if(r<=1)points.push([((i+50)*100+j+50)*4,y,x,sqrt(1-r)]);
 }
 const frame=ctx.createImageData(100,100),pixels=frame.data;
 let raf=0,last=0,t=0;
 function render(now){
  const talking=!!chat.querySelector('.typing53');
  t+=Math.min(90,now-last)*(talking?.002:.00072);last=now;
  const a=cos(t*.57),b=sin(t*.57),k=sin(t*.8);
  for(const [index,x,y,z] of points){
   const u=a*x+b*z,v=a*z-b*x;
   const wave=sin(3.6*u+2*v+t)+.46*sin(6*v-4*y-t);
   const swirl=y+.34*wave+.15*sin(5*x+3*y-t*.7)+.13*k*x;
   const f=sin(6*swirl+1.3*sin(3*v+t)+t);
   const light=1/(1+38*f*f),mist=.5+.5*cos(4*swirl+t*.8);
   const shine=1/(1+55*((x+.38)**2+(y+.62)**2));
   const rim=(1-z)**3,blue=.5+.5*sin(u*3+2*y+t*.6);
   const fire=light*(.48+.52*mist)+.14*mist+.6*shine;
   pixels[index]=16+95*blue*mist+158*fire+145*rim;
   pixels[index+1]=24+112*(1-blue)*mist+205*fire+200*rim;
   pixels[index+2]=92+105*mist+131*fire+155*rim;
   pixels[index+3]=255;
  }
  ctx.putImageData(frame,0,0);
  ctx.fillStyle='white';
  for(let i=1;i<=38;i++){
   const h=i*2.4+t*.12,r=46*sqrt(i/39);
   ctx.globalAlpha=.5+.45*sin(i*7+t*2);
   ctx.beginPath();ctx.arc(50+r*cos(h),50+r*sin(h),i%7===0?1.55:.78,0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
 }
 function tick(now){
  if(now-last>48)render(now);
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(raf);
  if(!chat.open||document.hidden)return;
  render(performance.now());
  if(!reduce.matches)raf=requestAnimationFrame(tick);
 }
 new MutationObserver(sync).observe(chat,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener?.('change',sync);sync();
})();

window.guide47=(()=>{
const $=id=>document.getElementById(id),s=window.speechSynthesis,d=$('tour47'),status=$('voiceStatus54');
let epoch=0,timer,watch,idx=0,started=false,muted=false,back,steps=[],pending=false;
const key=k=>'rocket47_'+getCurrentTgActor().id+'_'+k;
function read(k){try{return local482.getItem(key(k))}catch{}}
function save(k,v){try{local482.setItem(key(k),v)}catch{}}
function stop(){
 epoch++;clearTimeout(timer);clearTimeout(watch);cut();s?.cancel();
 $('mentorOrb').classList.remove('speaking47');
}
let ctx,worker,model,queueAt=0;
const playing=new Set(),packs=new Map();
const profile=()=>read('voice')==='m'?'denis':'irina';
const label=name=>name==='denis'?'Денис':'Ирина';
const enabled=name=>read('neural465_'+name)==='yes';
function cut(){
 if(worker)worker.postMessage({id:epoch,cancel:true});
 for(const node of playing){node.onended=null;try{node.stop()}catch{}}
 playing.clear();queueAt=0;
}
function context(){
 if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)();
 if(ctx.state!=='running')ctx.resume().catch(()=>{});
 return ctx;
}
function play(buffer,id,done,fail,last=true){
 if(id!==epoch)return;
 if(ctx.state!=='running'){fail();return}
 clearTimeout(watch);
 const source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
 const start=Math.max(queueAt,ctx.currentTime);
 queueAt=start+buffer.duration;
 source.onended=()=>{
  playing.delete(source);
  if(id!==epoch||!last)return;
  $('mentorOrb').classList.remove('speaking47');
  if(done){
   if(ctx.currentTime-start<buffer.duration-.15||document.hidden){fail();return}
   timer=setTimeout(()=>{if(id===epoch&&d.open&&!document.hidden)done()},800);
  }
 };
 playing.add(source);source.start(start);$('mentorOrb').classList.add('speaking47');
}
async function clip(name,i,id,out,done,fail){
 try{
  context();
  watch=setTimeout(fail,15000);
  if(!packs.has(name))packs.set(name,fetch('voice465-'+name+'.json').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{packs.delete(name);throw e}));
  const pack=await packs.get(name);
  if(epoch!==id)return;
  const bytes=Uint8Array.from(atob(pack[i]),c=>c.charCodeAt(0));
  const buf=await ctx.decodeAudioData(bytes.buffer);
  if(epoch!==id)return;
  if(buf.duration<1.5||done&&buf.duration<3.5)throw Error();
  out.textContent=done?'':label(name);
  play(buf,id,done,fail);
 }catch{fail()}
}
function unload(){worker?.terminate();worker=null;model=null}
function neural(name,text,id,out){
 const fail=()=>{
  if(id!==epoch)return;
  unload();stop();save('neural465_'+name,'no');prefs();
  out.textContent='Не удалось запустить голос. Проверь интернет и свободную память, затем повтори загрузку в меню «Звук».';
 };
 try{
  context();
  if(model!==name){unload();worker=new Worker('voice465-worker.js');model=name}
  out.textContent=text?'Готовлю голосовой ответ…':'Загружаю голос для чата…';
  watch=setTimeout(fail,120000);
  worker.onerror=fail;
  worker.onmessage=({data})=>{
   if(id!==epoch||data.id!==id)return;
   if(data.error)return fail();
   if(data.ready){clearTimeout(watch);save('neural465_'+name,'yes');prefs();out.textContent=label(name)+' · голос для чата готов';return}
   try{
    out.textContent='';
    const b=ctx.createBuffer(1,data.pcm.length,22050);
    b.copyToChannel(data.pcm,0);
    play(b,id,null,fail,data.last);
   }catch{fail()}
  };
  worker.postMessage({name,text,id});
 }catch{fail()}
}
function selected(){
 const male=profile()==='denis';
 const re=male?/yuri|юрий|павел|pavel|dmitr|дмитр|maxim|максим|александр|alexander|мужск|\bmale\b|artem|артём|nikolai|николай/i:/milena|милена|irina|ирина|svetlana|светлана|tatyana|татьяна|maria|мария|katya|катя|yandex jane|alena|алёна|female|женск|ksenia|ксения|elena|елена|dariya|дарья/i;
 const quality=v=>/premium|natural|neural|премиум|нейро/i.test(v.name)?3:/enhanced|улучш|online|wavenet/i.test(v.name)?2:1;
 const seen=new Set(),list=(s?.getVoices()||[]).filter(v=>/^ru(?:[-_]|$)/i.test(v.lang)&&re.test(v.name)).sort((a,b)=>quality(b)-quality(a)).filter(v=>{
  const k=v.name.toLowerCase().replace(/милена/g,'milena').replace(/\(.*?\)|premium|natural|enhanced|[\s-]/g,'');
  if(seen.has(k))return false;
  seen.add(k);return true;
 });
 const saved=read(male?'male464':'female464');
 const manual=list.find(v=>(v.voiceURI||v.name)===saved);
 return {v:manual||list[0],male,list,manual};
}
function spoken464(text){
 return String(text).replace(/https?:\/\/\S+/gi,'ссылка в чате')
 .replace(/\\[nrt]\b/g,' ').replace(/\bback(?:\s*slash)?\b|бэксл[еэ]ш/gi,' ')
 .replace(/\s*[→›|•]+\s*/g,', ').replace(/[\\/»]+/g,' ').replace(/[«“”„"*_#`]+/g,'')
 .replace(/\bCRM\b/g,'си эр эм').replace(/MWR Life/g,'эм дабл ю ар лайф')
 .replace(/\s+([.,!?])/g,'$1').replace(/([!?])\./g,'$1').replace(/\s+/g,' ').trim();
}
function talk(text,out,done,preview=false){
 stop();const token=epoch;
 if(!isGlobalSoundEnabled_()){out.textContent='Звук выключен в меню «Звук».';return}
 const failed=()=>{if(token===epoch){stop();if(d.open){muted=true;$('pause47').textContent='Озвучить'}out.textContent=d.open?'Нажми «Озвучить» или продолжай по тексту.':'Озвучка недоступна. Проверь голоса устройства.'}};
 const name=profile(),line=spoken464(text);
 if(!line)return;
 const track=done?(steps[idx][0]==='report'&&$('coachOpen').hidden?6:tour.findIndex(t=>t[0]===steps[idx][0])):preview?7:line==='Озвучка ответов включена.'?8:line.startsWith('Что хочешь найти в Ракетах')?9:-1;
 if(track>=0){out.textContent='Загружаю запись…';return clip(name,track,token,out,done,failed)}
 if(enabled(name))return neural(name,line,token,out);
 const {v,male}=selected();
 if(!v||!s||!window.SpeechSynthesisUtterance){out.textContent='Для ответов голосом '+label(name)+' открой «Меню → Звук» и загрузи голос для чата.';return}
 try{
 const u=new SpeechSynthesisUtterance(line);
 u.lang='ru-RU';if(v)u.voice=v;
 u.rate=male?.94:.97;u.pitch=male?.94:.98;
 out.textContent='';
 u.onstart=()=>{if(token!==epoch)return;clearTimeout(watch);$('mentorOrb').classList.add('speaking47')};
 u.onerror=failed;
 u.onend=()=>{if(token!==epoch)return;clearTimeout(watch);$('mentorOrb').classList.remove('speaking47')};
 watch=setTimeout(failed,4500);s.speak(u);
 }catch{failed()}
}
const tour=[
 ['report','Отчёт','Отмечай действия за день и отправляй отчёт. Здесь же можно открыть чат с наставником.'],
 ['rating','Рейтинг','Следи за своими баллами и результатами команды.'],
 ['quests','Задания','Выбирай задания, крути колесо фортуны и помогай команде победить босса.'],
 ['team','Команда','Здесь ты найдёшь расписание встреч и записи презентаций.'],
 ['profile','Кабинет','Здесь твоя статистика, достижения, расчёт ранга и личная CRM.'],
 ['gym','Тренажёры','Тренируй приглашения и ответы на возражения. Здесь же находятся библиотека и экзамены.']
];
function place(){
 if(!d.open)return;
 const r=$('nav-'+steps[idx][0]).getBoundingClientRect();
 const ring=$('ring47'),card=$('step47');
 Object.assign(ring.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
 card.style.bottom=Math.max(10,innerHeight-r.top+16)+'px';
 card.style.maxHeight='max(80px,calc('+Math.floor(r.top-26)+'px - var(--top-safe-offset)))';
}
function finish(){
 stop();d.close();switchTab(back==='admin'&&!shield46.unlocked?'report':back);
}
function advance(){if(!d.open)return;if(idx===steps.length-1)finish();else show(++idx)}
function speakStep(){
 const [,title,body]=steps[idx];
 talk((idx===0?'Добро пожаловать в команду Ракеты! Начнём с раздела Отчёт. ':title+'. ')+body,$('hint47'),advance);
}
function show(i){
 stop();const [tab,title,text]=steps[i];
 if(!d.open)d.showModal();
 $('num47').textContent='РАКЕТЫ   /   '+(i+1)+' ИЗ '+steps.length;
 $('title47').textContent=i?title:'Добро пожаловать в «Ракеты»!';
 $('text47').textContent=i?text:'Начнём с раздела «Отчёт». '+text;
 $('hint47').textContent='';$('next47').textContent=i===steps.length-1?'Готово':'Далее';
 $('pause47').textContent=muted?'Озвучить':'Без звука';
 place();requestAnimationFrame(place);
 if(!muted)speakStep();
}
function launch(){
 if(!shield46.info||d.open)return;
 steps=tour.filter(([tab])=>$('nav-'+tab)?.getBoundingClientRect().width);
 if(!steps.length)return;
 back=document.querySelector('.nav-btn.active')?.id.slice(4)||'report';
 if($('coachOpen').hidden)steps[0]=[steps[0][0],steps[0][1],'Отмечай действия за день и отправляй отчёт.'];
 started=true;muted=!isGlobalSoundEnabled_();idx=0;
 show(0);
 save('seen','1');
 if(!shield46.info.tourDone)postAppAction_('tour_done47',{}).catch(()=>{});
}
function ready(){
 if(started||pending||!shield46.info||shield46.info.tourDone||!getCurrentTgActor().id||read('seen')||$('coach45').hidden)return;
 pending=true;
 let attempts=0;
 function wait(){
 if(started||++attempts>100){pending=false;return}
 if(document.hidden||!$('splashScreen').classList.contains('hidden')||document.querySelector('dialog[open],.modal-backdrop.open,#headerMenuDropdown.open')||!$('nav-report').getBoundingClientRect().width){setTimeout(wait,500);return}
 pending=false;launch();
 }
 setTimeout(wait,650);
}
function prefs(){
 const name=profile();
 $('voice47').value=name==='denis'?'m':'f';
 const {list,manual,v}=selected(),menu=$('variant464');
 menu.replaceChildren(...list.map(x=>new Option(x.name,x.voiceURI||x.name)));
 if(manual)menu.value=manual.voiceURI||manual.name;
 $('system465').hidden=list.length<2||enabled(name);
 $('install465').textContent=enabled(name)?'Отключить голос для чата':'Загрузить голос для чата · ≈90 МБ';
 $('sample47').textContent='Экскурсия — '+label(name)+'. Чат — '+(enabled(name)?label(name):v?.name||'текст, пока голос не загружен')+'.';
}
$('install465').onclick=()=>{
 stop();const name=profile();
 if(enabled(name)){unload();save('neural465_'+name,'no');prefs();return}
 neural(name,'',epoch,$('sample47'));
};
$('variant464').onchange=e=>{stop();save(read('voice')==='m'?'male464':'female464',e.target.value);prefs()};
$('voice47').onchange=e=>{stop();unload();save('voice',e.target.value);prefs()};
$('try47').onclick=()=>talk('Привет! Я твой наставник в команде Ракеты. Давай вместе выберем цель на сегодня.',$('sample47'),null,true);
$('repeat47').onclick=()=>{closeSoundControlModal();launch()};
$('next47').onclick=advance;$('skip47').onclick=finish;
$('pause47').onclick=()=>{if(!isGlobalSoundEnabled_()){$('hint47').textContent='Включи звук в меню приложения.';return}
 if(!muted){stop();muted=true;$('pause47').textContent='Озвучить';$('hint47').textContent=''}
 else{muted=false;$('pause47').textContent='Без звука';speakStep()}};
d.oncancel=e=>{e.preventDefault();finish()};
window.addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(d.open){muted=true;$('pause47').textContent='Озвучить'}}});
s?.addEventListener?.('voiceschanged',prefs);
return {ready,stop,prefs,read,save,reply:text=>{if($('coachChat').open&&text)talk(text,status)}};
})();

window.ops47=(()=>{
const $=id=>document.getElementById(id);
function el(root,tag,title,cls){
 const n=document.createElement(tag);if(title!=null)n.textContent=title;if(cls)n.className=cls;root.append(n);return n
}
function btn(root,title,fn,cls){
 const n=el(root,'button',title,cls);n.type='button';n.onclick=fn;return n
}
const keys={report:'Отчёты',rating:'Рейтинг',quests:'Задания',team:'Команда',profile:'Кабинет',gym:'Тренажёры',coach:'ИИ-наставник',library:'Библиотека MWR Life',academy:'Материалы и психология',practice:'Тренажёр диалогов',exam:'Экзамен по маркетингу',crm:'CRM',recordings:'Записи презентаций',schedule:'Расписание',wheel:'Колесо фортуны',bosses:'Боссы',tasks:'Задания команды',mwr:'Мой бизнес',medals:'Награды',records:'Рекорды',achievements:'Достижения',hall:'Зал славы',breakdown:'Детализация по действиям', 'average-comparison':'Сравнение',seasons:'История по месяцам',rank:'Расчёт ранга'};
const main=Object.keys(keys).slice(0,6);
const selectors={coach:'#coach45,#mentor54,#coachOpen',library:'#libCard47,[onclick*="gym54.library"]',academy:'#learnCard466',practice:'#dialogTrainer,#coachPractice',exam:'#examCard47,[onclick*="gym54.start"]',recordings:'#teamRecordingsCard',schedule:'#teamScheduleCard',wheel:'[data-quest-sec=qsec-wheel]',bosses:'[data-quest-sec=qsec-bosses],[data-quest-sec=qsec-defeated]',tasks:'#customQuestsCard'};
const kinds={quests:'Задания',events:'Встречи',recordings:'Записи презентаций',catalog:'Вкладки и видео',sections:'Доступность разделов',menu:'Порядок меню',file:'Файл библиотеки'};
const names={admin_reset_capsule482:'Управление капсулой',admin_service471:'Пауза приложения',admin_restore47:'Восстановление',admin_undo47:'Отмена изменения',admin_cancel_notice47:'Отмена уведомления',admin_scan47:'Проверка ссылок',admin_save_notification:'Публикация уведомления',admin_security46:'Щит',admin_join46:'Заявки',admin_bio46:'Биометрия',library54:'Библиотека',admin_set_partner_permissions:'Права администратора',admin_save_boss_settings:'Настройки босса'};
if(typeof ADMIN_PERMISSION_OPTIONS!=='undefined')for(const p of ADMIN_PERMISSION_OPTIONS)for(const a of p.actions||[])names[a]??=p.label;
const iso=t=>new Date(Number(t)+18000000).toISOString(),date=teamDate474;
let preview=false,hidden=[],version='',month=iso(Date.now()).slice(0,7),serial=0,busy=false;
function restricted(k){return hidden.includes(k)||hidden.includes('gym')&&['academy','practice','library','exam'].includes(k)}
function guard(){
 for(const [k,id] of [['library','library54'],['coach','coachChat'],['exam','exam54'],['academy','learn55']]){
  const modal=$(id);if(!modal||modal.dataset.guarded47)continue;
  const open=modal.showModal.bind(modal);modal.dataset.guarded47='1';
  modal.showModal=()=>restricted(k)?showToast('Раздел временно закрыт'):open()
 }
}
window.addEventListener('load',guard);
const style=el(document.head,'style'),d=el(document.body,'dialog');d.id='ops47';d.setAttribute('aria-label','Управление');
const h=el(d,'header','Управление');btn(h,'Закрыть',()=>d.close());
const panel=el(d,'section'),tabs=el(panel,'div','','tabs47'),body=el(panel,'div'),msg=el(panel,'output');
msg.setAttribute('aria-live','polite');
const exit=btn(document.body,'Вид участника · Выйти',()=>{preview=false;exit.hidden=true;syncAdminVisibility();switchTab('admin')});exit.id='exit47';exit.hidden=true;document.querySelector('.header').after(exit);
const route=t=>hidden.includes(t)||preview&&t==='admin'?main.find(k=>!hidden.includes(k)):t;
function apply(){
 const info=shield46.info||{};
 $('opsStart47').hidden=$('manage482').hidden=!isOwnerAdminUser();
 $('timing47').hidden=!info.ops47;
 const v=JSON.stringify([info.hidden47,preview]);
 if(version===v)return;
 guard();version=v;
 hidden=(info.hidden47||[]).filter(k=>Object.hasOwn(keys,k));
 style.textContent=hidden.map(k=>(main.includes(k)?'#nav-'+k+',#screen-'+k:selectors[k]||'#profile-block-'+k)+'{display:none!important}').join('')+(preview?'#nav-admin,#settingsBtn,.hot46{display:none!important}':'');
 for(const [k,id] of [['library','library54'],['coach','coachChat'],['exam','exam54'],['academy','learn55']])if(restricted(k)&&$(id)?.open)$(id).close();
 if(hidden.some(k=>main.includes(k)&&$('screen-'+k)?.classList.contains('active')))switchTab(route('report'));
}
function blocked(q){
 return preview&&!/^get_|^(main_data|join_status46|startup_settings_v32|report_status_v31)$/.test(q.action)&&!(q.action==='library54'&&['list','text','read','report58'].includes(q.op))
}
const fetch47=window.fetch.bind(window);
window.fetch=(url,opt)=>{
 if(preview&&opt?.body&&String(url)===state.apiUrl){
  let q={};try{q=JSON.parse(opt.body)}catch{}
  if(blocked(q))return Promise.resolve(new Response(JSON.stringify({ok:false,error:'Только просмотр'})))
 }
 return fetch47(url,opt)
};
document.addEventListener('click',e=>{
 const t=e.target.closest('button,a,[onclick]');if(!t)return;
 const off=hidden.some(k=>selectors[k]&&t.matches(selectors[k]));
 if(off||preview&&(t.matches('#submitBtn,#wheelSpinBtn,#submitQuestReviewBtn')||t.closest('#profile-block-crm')&&/сохран|удал|добав/i.test(t.innerText))){
 e.preventDefault();e.stopImmediatePropagation();showToast(off?'Раздел временно закрыт':'Только просмотр')
 }
},true);
function fill(q){$('publish47').value=q?.publishAt>Date.now()?iso(q.publishAt).slice(0,16):''}
function card(a,b){
 const item=el(body,'article');el(item,'b',a);el(item,'small',b);return item
}
const note=t=>el(body,'small',t);
async function run(action,args,after,question){
 if(busy||!isOwnerAdminUser()||!shield46.unlocked)return;
 if(question&&!confirm(question))return;
 const seq=serial;busy=true;msg.dataset.write=action.startsWith('get_')?'0':'1';msg.textContent='Загрузка…';
 try{
  const result=await callAdminAction('admin_'+action+'47',args);
  if(!result?.ok)throw Error('Доступ закрыт');
  if(seq===serial){msg.textContent='';busy=false;after(result)}
 }catch(e){if(serial===seq)msg.textContent=e.message||'Не удалось загрузить данные'}
 finally{if(seq===serial)busy=false}
}
function calendar(){
 const bar=el(body,'div','','month47');
 function shift(n){const dt=new Date(month+'-01T00:00:00Z');dt.setUTCMonth(dt.getUTCMonth()+n);month=dt.toISOString().slice(0,7);show('Календарь')}
 btn(bar,'‹',()=>shift(-1));const m=el(bar,'input');m.type='month';m.value=month;m.setAttribute('aria-label','Месяц');
 m.onchange=()=>{if(/^20\d\d-(0[1-9]|1[0-2])$/.test(m.value)){month=m.value;show('Календарь')}};
 btn(bar,'›',()=>shift(1));note('Уральск · UTC+5. Задания и уведомления планируются в своих разделах.');
 run('get_calendar',{month},x=>{
  if(!x.rows.length)note('В этом месяце событий нет.');
  let day='';
  for(const r of x.rows){
   const dt=date(r.at);
   if(day!==dt.slice(0,10)){day=dt.slice(0,10);el(body,'h3',day)}
   const c=card(dt.slice(-5)+' · '+r.type,r.title);
   if(r.type==='Уведомление'&&r.at>Date.now())btn(c,'Отменить публикацию',()=>run('cancel_notice',{item:r.ref},()=>show('Календарь'),'Отменить публикацию «'+r.title+'»?'))
  }
 })
}
function history(){
 const search=el(body,'input');search.type='search';search.placeholder='Имя или ID администратора';
 const filter=()=>{for(const n of body.querySelectorAll('[data-who]'))n.hidden=!n.dataset.who.includes(search.value.trim().toLowerCase())};search.oninput=filter;
 note('Время Уральска. Поиск по загруженным действиям.');
 function page(end,more){run('get_history',{end},x=>{
  more?.remove();
  if(!end&&x.last){
   const r=x.last,c=card('Последнее доступное изменение',kinds[r.k]+' · '+r.who+' · '+date(r.at));
   btn(c,'Отменить изменение',()=>run('undo',{entry:r.id,row:r.row},()=>location.reload(),'Вернуть предыдущую версию раздела «'+kinds[r.k]+'»?'),'yes47')
  }
  if(!x.rows.length)note('Записей пока нет.');
  for(const r of x.rows){
   const c=card((r.undone?'Отменено · ':r.ok?'':'Ошибка · ')+(names[r.action]||kinds[r.k]||r.action),r.who+' · '+date(r.at)+(r.removed?' · удалено '+r.removed:''));
   c.dataset.who=(r.who+' '+r.actor).toLowerCase();el(c,'small',r.action+(r.op?' / '+r.op:''))
  }
  filter();const last=x.rows.at(-1)?.row;
  if(last>2){const next=btn(body,'Показать ещё',()=>page(last-1,next),'yes47')}
 })}
 page()
}
function recycle(){
 note('Здесь появятся удалённые после обновления задания, встречи, записи, видео и файлы.');
 run('get_recycle',{},x=>{
  if(!x.items.length)note('Корзина пуста.');
  for(const r of x.items)btn(card(r.title,kinds[r.k]+' · '+date(r.at)),'Восстановить',()=>run('restore',{item:r.id,kind:r.k,entry:r.entry,row:r.row,tab:r.tab},()=>location.reload(),'Восстановить «'+r.title+'»?'))
 })
}
function links(scan=false){
 note('Видео библиотеки, записи, встречи и маркетинг-план. За один проход проверяется до 12 адресов. Внешние сайты вне списка проверяются вручную.');
 run(scan?'scan':'get_links',{},x=>{
  card('Проверено '+x.checked+' из '+x.total,x.auto?'Автопроверка каждые два часа':'Автопроверка выключена');
  btn(body,x.auto?'Проверить следующую группу':'Включить и проверить',()=>{body.replaceChildren();links(true)},'yes47');
  if(x.last)note('Последний проход · '+date(x.last));
  if(x.checked&&!x.issues.length)note('Среди проверенных проблем не найдено.');
  for(const r of x.issues){
   const c=card(r.status,r.title+' · '+date(r.at));
   if(/^https?:\/\//i.test(r.url)){const a=el(c,'a',r.url);a.href=r.url;a.target='_blank';a.rel='noopener noreferrer'}
  }
 })
}
function sections(){
 note('Галочка показывает раздел в интерфейсе команды. Скрытие сохраняет данные и права администраторов.');
 for(const [k,name] of Object.entries(keys)){
  if(main[0]===k||k==='coach'||k==='crm')el(body,'h3',k==='report'?'Основное меню':k==='coach'?'Обучение':'Команда и кабинет');
  const label=el(body,'label'),cb=el(label,'input');cb.type='checkbox';cb.value=k;cb.checked=!hidden.includes(k);label.append(name)
 }
 btn(body,'Сохранить разделы',()=>run('sections',{hidden:[...body.querySelectorAll('input:not(:checked)')].map(n=>n.value)},x=>{
 shield46.info.hidden47=x.hidden;apply();msg.textContent='Сохранено для команды'
 },'Применить видимость разделов для всей команды?'),'yes47')
}
function view(){
 d.close();preview=true;exit.hidden=false;syncAdminVisibility();switchTab(route('report'));window.scrollTo(0,0)
}
const pages={'Календарь':calendar,'История':history,'Корзина':recycle,'Ссылки':links,'Разделы':sections,'Вид участника':view};
function show(title){
 if(!shield46.unlocked||!isOwnerAdminUser()||busy&&msg.dataset.write==='1')return;busy=false;
 serial++;body.replaceChildren();msg.textContent='';d.scrollTop=0;
 for(const n of tabs.children)n.setAttribute('aria-pressed',String(n.textContent===title));
 if(!shield46.info.ops47&&title!=='Вид участника')return note('Обнови приложение после публикации серверной версии.');
 pages[title]()
}
for(const k of Object.keys(pages))btn(tabs,k,()=>show(k));
d.onclose=()=>{serial++;busy=false;body.replaceChildren()};
setInterval(()=>{if(d.open&&(!shield46.unlocked||!isOwnerAdminUser()))d.close();apply()},1200);
return {route,apply,blocked,fill,date,get preview(){return preview},open(page='Календарь'){if(!isOwnerAdminUser()||!shield46.unlocked)return;d.showModal();show(Object.hasOwn(pages,page)?page:'Календарь')}};
})();

shield46.init();
picker466.value=scheduleColor466();
