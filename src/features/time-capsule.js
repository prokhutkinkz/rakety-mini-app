
(()=>{
'use strict';
const el=k=>document.getElementById(k+'481'),d=el('orbit'),v=el('film'),a=el('act'),x=el('exit'),back=el('cancel'),clock=el('clock'),launch=el('launch'),shell=el('shell');
let stream,rec,url,timer,uid,draft,serial=0,busy=false;
const call=(op,q={})=>postAppAction_('capsule481',{op,...q});
function disk(mode,val){
 const key=uid;
 return new Promise((ok,no)=>{
  const db=indexedDB.open('raketyOrbit2027',1);
  db.onupgradeneeded=()=>db.result.createObjectStore('take');
  db.onerror=()=>no(db.error);
  db.onsuccess=()=>{
   const conn=db.result,t=conn.transaction('take',mode==='get'?'readonly':'readwrite'),s=t.objectStore('take'),req=mode==='put'?s.put(val,key):s[mode](key);
   t.oncomplete=()=>{conn.close();ok(req.result)};
   t.onabort=()=>{conn.close();no(t.error)};
  };
 })
}
function show(msg,label,fn,lock=false){
 busy=lock;x.disabled=lock;a.disabled=false;shell.hidden=false;el('head').textContent='Капсула времени';el('msg').textContent=msg;
 d.classList.remove('review481');el('redo').hidden=true;back.hidden=true;a.hidden=!label;a.textContent=label||'';a.onclick=fn||null;
}
function clear(){
 clearInterval(timer);clock.hidden=true;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 v.pause();v.srcObject=null;v.removeAttribute('src');v.load();v.hidden=true;
 if(url)URL.revokeObjectURL(url);url=null;
 v.classList.remove('live481');shell.classList.remove('fly481');
}
function video(blob){
 clear();url=URL.createObjectURL(blob);v.src=url;v.muted=false;v.controls=true;v.hidden=false;
}
function preview(note=''){
 video(draft);
 show(note||'Посмотри видео или запиши новый дубль.','Отправить во Вселенную',()=>{
  v.pause();show('Вы точно хотите отправить именно это видео в капсулу времени?\nПосле отправки самостоятельно отменить её или заменить видео нельзя. Ты сможешь посмотреть видео ровно через год после отправки. Видео сохранится на Google Диске приложения в папке «Капсулы времени — Ракеты». Владелец Диска имеет к нему доступ.','Да, отправить',seal);
  shell.hidden=true;el('head').textContent='Отправить видео?';back.hidden=false;back.onclick=()=>preview();back.focus();d.scrollTop=0;
  a.disabled=true;setTimeout(()=>{if(a.onclick===seal)a.disabled=false},1100);
 });
 d.classList.add('review481');el('redo').hidden=false;d.scrollTop=0;
 el('redo').onclick=()=>{clear();camera()};
}
function cameraError(msg){
 clear();
 if(draft)return preview(msg+' Предыдущая запись сохранена.');
 show(msg,'Повторить',camera)
}
async function seal(){
 if(busy||!draft||uid!==getCurrentTgActor().id)return;
 const token=serial;
 show('Отправляем послание. Не закрывай приложение…',null,null,true);clear();
 let video;
 try{
  video=await new Promise((ok,no)=>{
   const reader=new FileReader();
   reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=reader.onabort=no;reader.readAsDataURL(draft);
  });
 }catch{return preview('Не удалось прочитать запись. Проверь, воспроизводится ли видео.')}
 if(token!==serial||!d.open)return;
 const mime=draft.type.toLowerCase().split(';')[0];
 try{
  const r=await call('seal',{video,mime,confirm:true});
  if(token!==serial||!d.open)return;
  if(r.phase!=='sealed'&&r.phase!=='returned')throw Error();
  await status(r,true);
 }catch(e){
  if(token!==serial||!d.open)return;
  if(e.capsuleRejected)return preview('Сервер отклонил отправку. '+e.message+' Видео осталось в приложении.');
  await verify484(token);
 }
}
async function verify484(token){
 if(token!==serial||!d.open)return;
 show('Проверяем, сохранилось ли видео. Повторно его не отправляем.',null,null,true);
 let empty=false;
 for(const pause of [1000,3500,7000]){
  await new Promise(resolve=>setTimeout(resolve,pause));
  if(token!==serial||!d.open)return;
  try{
   const r=await call('status');
   if(token!==serial||!d.open)return;
   if(['sealed','returned'].includes(r.phase))return await status(r,true);
   empty=r.phase==='empty';
  }catch(e){
   empty=false;
   if(e.capsuleRejected)break;
  }
 }
 if(token!==serial||!d.open)return;
 if(empty&&draft)return preview('Сервер пока не нашёл капсулу. Можно снова отправить эту запись без перезаписи.');
 show('Статус пока неизвестен. Проверь связь и повтори проверку. Видео остаётся в приложении.','Проверить отправку',()=>verify484(token));
}
async function status(r,fresh=false){
 if(r.phase==='empty'){
  if(!draft)draft=await disk('get');if(!d.open)return;
  if(draft)return preview();
  show('Загадай желание. Запиши его на видео, отправь во Вселенную и жди, когда оно сбудется. Через год ты увидишь себя в этот момент и узнаешь, как далеко тебя привела мечта.\nДо 30 секунд · Можно перезаписать','Включить камеру',camera);return
 }
 if(!['sealed','returned'].includes(r.phase)||!Number.isFinite(r.unlock)||!Number.isFinite(r.now)||!Number.isFinite(new Date(r.unlock).getTime())||(r.phase==='sealed'&&r.unlock<=r.now))throw Error();
 draft=null;await disk('delete').catch(()=>{});
 if(!d.open)return;
 clear();
 if(r.phase==='sealed'){
  if(fresh)shell.classList.add('fly481');
  const when=new Date(r.unlock).toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  el('date').textContent='КАПСУЛА НА ОРБИТЕ';
  show('Твоё желание отправлено во Вселенную.\nВозвращение '+when+' по времени устройства.','В кабинет',close);
  const target=performance.now()+r.unlock-r.now;
  const update=()=>{
   const n=Math.ceil((target-performance.now())/1000);
   if(n<=0){clearInterval(timer);open();return}
   clock.hidden=false;clock.textContent=Math.floor(n/86400)+' дн. '+[Math.floor(n/3600)%24,Math.floor(n/60)%60,n%60].map(i=>String(i).padStart(2,'0')).join(':')
  };
  timer=setInterval(update,1000);update()
 }else if(r.phase==='returned'){
  el('date').textContent='КАПСУЛА ВЕРНУЛАСЬ';show('Прошёл год. Помнишь, какое желание ты загадал? Пора узнать, что сбылось.','Открыть послание',play)
 }
}
async function play(){
 const token=serial;show('Получаем видео…');
 try{
  const r=await call('play');if(token!==serial)return;
  video(new Blob([Uint8Array.from(atob(r.video),c=>c.charCodeAt(0))],{type:r.mime}));
  show('Твоё послание из прошлого','Сохранить видео',()=>{const l=document.createElement('a');l.href=url;l.download='Rakety-2027.'+r.mime.split('/')[1];d.append(l);l.click();l.remove()});
 }catch{if(token===serial)show('Не удалось загрузить послание.','Повторить',play)}
}
async function open(){
 if(window.ops47?.preview)return showToast('Выйди из режима просмотра');
 const token=++serial;
 if(!d.open)d.showModal();
 clear();el('date').textContent='ПОЛЁТ ДЛИНОЙ В ГОД';show('Проверяем капсулу…');
 try{
  const id=getCurrentTgActor().id;if(!id)throw Error();
  if(id!==uid)draft=null;uid=id;
  const r=await call('status');if(token===serial)await status(r)
 }catch(e){if(token===serial)show(e.capsuleRejected?e.message:'Не удалось проверить капсулу. Проверь подключение и доступ к хранилищу Telegram.','Повторить',open)}
}
async function camera(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return cameraError('Запись недоступна. Обнови Telegram.');
 const token=serial;show('Разреши доступ к камере и микрофону.');
 try{
  const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:/iPad|iPhone|Android/i.test(navigator.userAgent)?{exact:'user'}:{ideal:'user'},width:{ideal:480},height:{ideal:640},frameRate:{ideal:24,max:30}},audio:true});
  if(token!==serial||document.hidden){s.getTracks().forEach(t=>t.stop());if(token===serial)open();return}
  stream=s;
  if(s.getVideoTracks()[0].getSettings?.().facingMode==='environment'||!s.getAudioTracks().length)throw Error();
  v.hidden=false;v.classList.add('live481');v.controls=false;v.muted=true;v.srcObject=stream;await v.play();
  if(token===serial){
   show(draft?'Новый дубль заменит предыдущий после успешной записи.':'Проверь кадр. Когда будешь готов, нажми «Записать».','Записать · 30 сек',record);
   if(draft){back.hidden=false;back.onclick=()=>preview()}
  }
 }catch{if(token===serial){cameraError('Проверь разрешения Telegram на камеру и микрофон.')}}
}
function record(){
 const parts=[];let size=0,failed=false;
 try{
  const mimeType=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  if(!mimeType||!stream.getTracks().every(t=>t.readyState==='live'))throw Error();
  rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:900000,audioBitsPerSecond:64000});
  rec.ondataavailable=e=>{if(e.data.size){parts.push(e.data);size+=e.data.size;if(size>6700000)stop()}};
  rec.onerror=()=>{failed=true;stop()};
  rec.onstop=async()=>{
   clear();rec=null;show('Готовим видео…',null,null,true);
   if(failed||size<400||size>8388608)return cameraError('Запись прервалась или превышает 8 МБ.');
   const take=new Blob(parts,{type:mimeType.split(';')[0]});
   try{await disk('put',take)}catch{
    if(draft)return preview('Новый дубль не сохранился. Проверь свободное место. Показываем предыдущую запись.');
    draft=take;return preview('Видео доступно только до закрытия приложения. Проверь его и отправь сейчас.')
   }
   draft=take;preview()
  };
  rec.start(500);
  show('Идёт запись. Говори прямо в камеру.','Остановить запись',stop,true);
  const start=performance.now();clock.hidden=false;clock.textContent='● 00:30';
  timer=setInterval(()=>{const n=Math.ceil(30-(performance.now()-start)/1000);if(n<=0)stop();else clock.textContent='● 00:'+String(n).padStart(2,'0')},150)
 }catch{rec=null;cameraError('Не удалось начать запись. Проверь камеру и микрофон.')}
}
function stop(){if(rec?.state==='recording'){clearInterval(timer);rec.stop();show('Сохраняем дубль…',null,null,true)}}
function close(){if(!busy){++serial;clear();d.close()}}
d.oncancel=e=>{e.preventDefault();close()};
d.onclose=()=>{if(!d.open){++serial;stop();clear()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open){v.pause();if(rec){if(draft)rec.onerror();else stop()}else if(stream)close()}});
launch.onclick=open;x.onclick=close;
})();
