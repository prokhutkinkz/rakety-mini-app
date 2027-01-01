
// Some WebViews expose Storage but throw even on reads. Keep changes in memory in that case.
function storage482(kind){
 let native=null,limited=false;
 const shadow=new Map();
 try{native=window[kind];native.getItem('rakety_probe482')}catch{native=null;limited=true}
 const api={
   get temporary(){return limited},
   getItem(key){
     key=String(key);
     if(shadow.has(key))return shadow.get(key);
     try{return native?.getItem(key)??null}catch{limited=true;return null}
   },
   setItem(key,value){
     key=String(key);value=String(value);
     if(native)try{native.setItem(key,value);shadow.delete(key);return}catch{limited=true}
     shadow.set(key,value);
   },
   removeItem(key){
     key=String(key);
     if(native)try{native.removeItem(key);shadow.delete(key);return}catch{limited=true}
     shadow.set(key,null);
   },
   keys(){
     const keys=new Set();
     try{if(native)Object.keys(native).forEach(k=>keys.add(k))}catch{limited=true}
     for(const [k,v] of shadow)if(v===null)keys.delete(k);else keys.add(k);
     return [...keys];
   }
 };
 return api;
}
const local482=storage482('localStorage'),session482=storage482('sessionStorage');
function plural482(n,one,few,many){
 const v=Math.abs(Number(n));if(!Number.isInteger(v))return few;
 if(v%100>=11&&v%100<=14)return many;
 return v%10===1?one:v%10>=2&&v%10<=4?few:many;
}
function points482(n){return n+' '+plural482(n,'балл','балла','баллов')}

window.recovery475=(()=>{
 'use strict';
 const $=id=>document.getElementById(id), start=performance.now();
 const keys=['rakety_theme_v404','rocketIntro472','rakety_quests_blocks_order_v1','rakety_profile_blocks_order_v1'];
 function read(k,session=false){try{return (session?session482:local482).getItem(k)}catch{return null}}
 function put(k,v,session=false){try{const s=session?session482:local482;v===null?s.removeItem(k):s.setItem(k,v);return true}catch{return false}}
 const parse=s=>{try{return JSON.parse(s)}catch{return null}};
 const safe=read('restart475',true)==='safe';
 put('restart475',null,true);
 const valid=(v,i)=>v===null||typeof v==='string'&&(i===0?['classic','light','dark','gold','black','sky','ruby','winter','christmas'].includes(v):i===1?['classic','movie'].includes(v):v.length<5000&&Array.isArray(parse(v))&&parse(v).every(s=>typeof s==='string'&&/^[\w-]+$/.test(s)));
 const config=()=>keys.map(k=>read(k));
 function saved(k){
   const a=parse(read(k));return Array.isArray(a)&&a.length===keys.length&&a.every(valid)?a:null;
 }
 const previous=saved('good475');
 let phase='Запуск',done=false,ready=false,seen=false,serverTime=0,loaded=0,failed=new Set();
 const readLog=()=>{const a=parse(read('journal475'));return Array.isArray(a)?a.slice(-10).filter(s=>typeof s==='string'):[]};
 function log(msg){
   const a=readLog();if(a.at(-1)?.slice(17)===msg)return;
   put('journal475',JSON.stringify([...a,new Date().toISOString().slice(5,19).replace('T',' ')+'Z  '+msg].slice(-10)));
 }
 // Recover only malformed display preferences, never user or team records.
 if(previous)config().forEach((v,i)=>{
   if(!valid(v,i)&&put(keys[i],previous[i]))log('Восстановлено · '+['тема','заставка','порядок заданий','порядок кабинета'][i]);
 });
 function details(ev,reason){
   const msg=typeof ev?.message==='string'?ev.message:'';
   const inferred=msg.match(/^(?:Uncaught(?: \(in promise\))? )?(TypeError|ReferenceError|SyntaxError|RangeError|SecurityError|AbortError|NotAllowedError|NotSupportedError|NetworkError|Error)\b/)?.[1];
   const type=reason?.name||inferred||'unknown';
   const masked=/^Script error\.?$/i.test(msg)&&!ev?.filename&&!ev?.lineno;
   const stack=typeof reason?.stack==='string'?reason.stack:'';
   const frame=stack.match(/(https?:\/\/[^\s()]+?):(\d+):(\d+)(?:\s|\)|$)/);
   let file='',origin='unknown';
   const src=ev?.filename||frame?.[1];
   if(src)try{
     const u=new URL(src,location.href);
     origin=/^(data:|blob:)$/.test(u.protocol)?'inline':u.origin===location.origin?'same-origin':'external';
     const base=u.pathname.split('/').pop()||'index.html';
     if(/^(?:index\.html|(?:shield46|rakety53|gym54|library57|admin56|pilot45|languages49|telegram-web-app)\.js)$/.test(base))file=base;
   }catch{}
   const line=Number(ev?.lineno||frame?.[2]),col=Number(ev?.colno||frame?.[3]);
   return {type,origin,masked,site:masked?'Браузер скрыл детали':(file||src&&origin||'')+(line>0?':'+line+(col>0?':'+col:''):'')};
 }
 function context(){
   if($('art47Dialog')?.open)return 'Боссы · портрет';
   if($('screen-admin')?.classList.contains('active')&&$('adminQuestsHubCard')?.classList.contains('is-expanded')&&$('book48')?.open)return 'База боссов';
   if($('screen-quests')?.classList.contains('active'))return 'Задания';
   return done?'Приложение':phase;
 }
 function error(label,e,ev){
   const info=details(ev,e);
   const type=/^(Type|Reference|Syntax|Range|URI|Eval|Abort|Network|Security|NotSupported|NotAllowed)?Error$/.test(info.type)?info.type:'Ошибка';
   log(label+' · '+type+' '+info.site);failed.add(label);
   show();
 }
 addEventListener('error',ev=>{
   if(ev.target?.tagName==='SCRIPT')log('Модуль недоступен · '+ev.target.src.split('/').pop().split('?')[0].replace(/[^\w.-]/g,'').slice(0,40));
   else if(ev.target===window)error(context(),ev.error,ev);
 },true);
 addEventListener('unhandledrejection',ev=>error(context(),ev.reason,ev));
 function run(label,fn){
   try{return fn()}catch(e){
     const first=!failed.has(label);
     error(label,e);
     if(first)try{clientErrorV28_('script',{error:e})}catch{}
     return undefined
   }
 }
 function remember(){
   const a=config();
   if(safe||failed.size||!a.every(valid))return;
   if(previous&&JSON.stringify(previous)!==JSON.stringify(a))put('prior475',JSON.stringify(previous));
   put('good475',JSON.stringify(a));
 }
 function inTechnicalPanel(){
   return !!(window.shield46?.unlocked && $('screen-admin')?.classList.contains('active') && hasAdminPermission('technical'));
 }
 function restore(){
   if(!inTechnicalPanel())return;
   const a=saved('good475'),b=JSON.stringify(a)===JSON.stringify(config())?saved('prior475'):a;
   if(!b)return alert('Пока нет другой рабочей копии. Попробуй резервный запуск.');
   if(!confirm('Вернуть сохранённые тему, заставку и порядок блоков на этом устройстве? Приложение перезапустится. Несохранённые изменения формы будут потеряны.'))return;
   const old=config();
   if(!keys.every((k,i)=>put(k,b[i]))){keys.forEach((k,i)=>put(k,old[i]));return alert('Хранилище недоступно. Настройки не удалось восстановить.')}
   log('Возврат настроек интерфейса');location.reload();
 }
 function restart(){
   if(!inTechnicalPanel())return;
   if(ready&&!confirm('Перезапустить приложение? Сохрани изменения в открытых формах перед перезапуском.'))return;
   if(!safe&&!put('restart475','safe',true))return alert('Для резервного режима нужно доступное хранилище. Повтори обычный запуск.');
   location.reload();
 }
 function panel(){
   if(done||window.service471?.paused)return;
   log('Задержка · '+phase);
   const el=$('splashStatusText');
   if(el)el.textContent=navigator.onLine===false?'Нет сети. Проверь подключение.':'Загрузка занимает больше времени, чем обычно…';
 }
 const timer=setTimeout(panel,15000);
 function show(){
   const el=$('health475');
   if(el)el.textContent=(safe?'Резервный режим':'Обычный режим')+' · '+phase+
    (serverTime?'\nОтвет сервера через '+serverTime+' с':'')+(loaded?' · открытие за '+loaded+' с':'')+
    (failed.size?'\nПроверь разделы · '+[...failed].join(', '):'')+'\n'+readLog().reverse().join('\n');
 }
 function check(){
   const missing=['screen-report','screen-quests','screen-rating','screen-profile','screen-gym','screen-team','nav-report','splashScreen','partnerSelect'].filter(id=>!$(id));
   for(const name of ['shield46','gym54','ops47'])if(!window[name])missing.push(name);
   if(typeof rakety53==='undefined')missing.push('rakety53');
   if(missing.length){log('Не загружены · '+missing.join(', '));failed.add('Компоненты')}
   const t=$('test475');if(t)t.textContent=missing.length?'Недоступны · '+missing.join(', '):'Экраны и основные модули загружены';
   show();
 }
 function finish(){
   if(done)return;
   done=true;clearTimeout(timer);
   loaded=((performance.now()-start)/1000).toFixed(1);
   if(ready){phase='Приложение открыто';check();remember()}
   if(ready&&failed.size)try{showToast('Часть функций недоступна · '+[...failed].slice(0,2).join(', '))}catch{}
   log(phase+' · '+loaded+' с'+(safe?' · резервный режим':''));show();
 }
 function complete(member){
   if(done)return;
   ready=member;phase=member?'Открытие экранов':'Проверка доступа';
   if(!member||window.service471?.paused)return finish();
   const poll=setInterval(()=>{
     const s=$('splashScreen');
     if(!s||s.classList.contains('hidden')){clearInterval(poll);finish()}
   },160);
   setTimeout(()=>{
     clearInterval(poll);
     if(!done){log('Заставка остановлена после получения данных');$('splashScreen')?.classList.add('hidden');finish()}
   },5200);
 }
 function response(){if(!seen){seen=true;serverTime=((performance.now()-start)/1000).toFixed(1);phase='Подготовка экранов'}}
 function validate(action,x){
   const str=v=>typeof v==='string'&&!!v.trim();
   function list(a,ok,min=0){
     if(!Array.isArray(a)||a.length<min)throw Error('Проверь количество записей');
     const ids=new Set();
     a.forEach((v,i)=>{if(!v||!v.id||ids.has(String(v.id))||!ok(v))throw Error('Проверь запись № '+(i+1)+' · данные неполные или повторяются');ids.add(String(v.id))});
   }
   if(action==='admin_save_custom_quests')list(x.quests,q=>Array.isArray(q.steps)&&q.steps.length&&q.steps.every(str)&&Number.isFinite(+q.points)&&+q.points>0&&
    (q.publishAt==null||Number.isFinite(new Date(+q.publishAt).getTime()))&&
    (q.films==null||Array.isArray(q.films)&&(!q.films.length||/^\d{4}-\d{2}-\d{2}$/.test(q.firstFriday)&&new Date(q.firstFriday).getUTCDay()===5&&new Date(q.firstFriday).toISOString().slice(0,10)===q.firstFriday&&q.films.every(s=>str(s)&&s.length<=160))));
   if(action==='admin_save_wheel_sectors')list(x.sectors,s=>str(s.task)&&str(s.reward),2);
   if(action==='admin_save_boss_store')for(const k of ['monthBosses','weekBosses'])list(x.bossStore[k],b=>str(b.name)&&Number.isFinite(+b.hp)&&+b.hp>0);
 }
 addEventListener('DOMContentLoaded',()=>{
   const r=$('restart475');if(r)r.textContent=safe?'Вернуться к обычному запуску':'Резервный запуск';
   check();
 });
 return {safe,run,check,validate,restart,restore,response,complete,error,details,request(){if(!done)phase='Связь с сервером'}};
})();
