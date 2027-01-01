    // ==================== РАСПИСАНИЕ И ЧАСОВЫЕ ПОЯСА ====================
    const DEFAULT_TZ_OFFSET_ = 5;
    const TZ_OPTIONS_ = Array.from({length:27}, (_,i) => i-12);
    const savedTzOffset_ = local482.getItem('rakety_tz_offset');
    let userTzOffset_ = savedTzOffset_ === null ? DEFAULT_TZ_OFFSET_ : Number(savedTzOffset_);
    if (!Number.isFinite(userTzOffset_) || userTzOffset_ < -12 || userTzOffset_ > 14) userTzOffset_ = DEFAULT_TZ_OFFSET_;
    let personalScheduleItems_ = [];
    let personalScheduleBulkEdit_ = false;
    let personalScheduleBulkOriginal_ = [];
    let teamScheduleView_ = 'shared';
    const TZ_CITY_LABELS_ = {
      '-12':'Бейкер-Айленд', '-11':'Паго-Паго', '-10':'Гонолулу', '-9':'Анкоридж', '-8':'Лос-Анджелес, Ванкувер',
      '-7':'Денвер, Финикс', '-6':'Чикаго, Мехико', '-5':'Нью-Йорк, Торонто', '-4':'Сантьяго, Каракас',
      '-3':'Буэнос-Айрес, Сан-Паулу', '-2':'Южная Георгия', '-1':'Азорские острова', '0':'Лондон, Лиссабон, Рейкьявик',
      '1':'Париж, Берлин, Рим, Мадрид', '2':'Афины, Каир, Хельсинки', '3':'Москва, Стамбул, Минск, Эр-Рияд',
      '4':'Самара, Дубай, Баку, Тбилиси', '5':'Астана, Алматы, Пермь, Екатеринбург, Ташкент', '6':'Дакка',
      '7':'Бангкок, Джакарта', '8':'Пекин, Сингапур, Гонконг', '9':'Токио, Сеул', '10':'Сидней, Мельбурн',
      '11':'Нумеа', '12':'Окленд, Фиджи', '13':'Тонга', '14':'Кирибати'
    };
    function tzLabel_(n) { return 'GMT' + (n >= 0 ? '+' : '') + n; }
    function tzCityLabel_(n) { return (TZ_CITY_LABELS_[String(n)] || ''); }
    function fillTimezoneSelect_(el, selected) {
      if (!el) return;
      el.innerHTML = TZ_OPTIONS_.map(n => `<option value="${n}">${tzLabel_(n)} — ${tzCityLabel_(n)}</option>`).join('');
      el.value = String(selected);
    }
    function openTimezonePicker() {
      closeHeaderMenu();
      fillTimezoneSelect_(document.getElementById('userTimezoneSelect'), userTzOffset_);
      const m=document.getElementById('timezoneModal'); if(m) m.classList.add('open');
    }
    function closeTimezonePicker() { const m=document.getElementById('timezoneModal'); if(m) m.classList.remove('open'); }
    function onTimezoneModalBackdropClick(e) { if(e && e.target && e.target.id==='timezoneModal') closeTimezonePicker(); }
    let savingZone481=false,zoneRevision481=0;
    async function saveUserTimezone() {
      const field=document.getElementById('userTimezoneSelect'),v=Number(field.value);
      if(savingZone481||!Number.isInteger(v)||v < -12||v>14)return;
      savingZone481=true;field.disabled=true;zoneRevision481++;
      try{
        const r=await postAppAction_('save_user_timezone',{timezoneOffset:v});
        if(Number(r.timezoneOffset)!==v)throw Error('Проверь часовой пояс');
        userTzOffset_=v;try{local482.setItem('rakety_tz_offset',String(v))}catch{}
        const lab=document.getElementById('menuTimezoneLabel');
        if(lab)lab.textContent=tzLabel_(v)+' · '+tzCityLabel_(v);
        personalScheduleLastApplied_=null;
        closeTimezonePicker();renderTeamSchedule();renderPersonalSchedule();
        showToast(tr48('Часовой пояс сохранён','Time zone saved','Уақыт белдеуі сақталды')+' · '+tzLabel_(v));
      }catch(e){
        field.value=String(userTzOffset_);
        showToast(tr48('Не удалось подтвердить смену часового пояса','Time zone change unconfirmed','Уақыт белдеуінің өзгеруі расталмады'));
        return;
      }finally{field.disabled=false;savingZone481=false;zoneRevision481++}
      await loadData(false);
    }
    const turbo29_={pending:new Map(),samples:[],dedup:0,kept:0,changed:0,server:null};
    const core30_={active:0,queue:[],fail:new Map(),timeouts:0,blocked:0,peak:0,history:[]};
    function coreDrain30_(){while(core30_.queue.length && core30_.active<(turboSlow29_()?1:3)){const task=core30_.queue.shift();core30_.active++;core30_.peak=Math.max(core30_.peak,core30_.active);Promise.resolve().then(task.run).then(task.resolve,task.reject).finally(()=>{core30_.active--;coreDrain30_();});}}
    function coreRead30_(run){return new Promise((resolve,reject)=>{if(core30_.queue.length>=20){reject(new Error('Очередь чтения занята'));return;}core30_.queue.push({run,resolve,reject});coreDrain30_();});}
    function turboFetch29_(body,read){return shield46.request(send46_,body,read)}
    function send46_(body,read){
      if(window.ops47?.blocked(body))return Promise.reject(Error('В режиме просмотра изменения недоступны'));
      const key=read?JSON.stringify([state.apiUrl,body]):null;
      if(read&&turbo29_.pending.has(key)){turbo29_.dedup++;return turbo29_.pending.get(key);}
      const url=state.apiUrl, action=String(body.action||'unknown'), background=!!body.background;
      const run=async()=>{const start=performance.now();let bytes=0,ok=false,timer,controller;
    const f=core30_.fail.get(action);if(read&&background&&f&&f.until>Date.now()){core30_.blocked++;throw new Error('Фоновое обновление временно отложено');}
    try{if((read||action==='capsule481')&&typeof AbortController!=='undefined'){controller=new AbortController();timer=setTimeout(()=>{core30_.timeouts++;controller.abort();},action==='capsule481'&&body.op!=='status'?120000:25000);}
          const r=await (window.pilot45?.reader(action,read)||fetch)(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),...(controller?{signal:controller.signal}:{})});const raw=await r.text();bytes=new Blob([raw]).size;if(!r.ok)throw new Error('HTTP '+r.status);const j=JSON.parse(raw);if(j.offline471===true)service471.suspend(j.creator471);ok=!!j.ok;if(read&&ok)core30_.fail.delete(action);return j;
        }catch(e){if(read){const n=(core30_.fail.get(action)?.n||0)+1;core30_.fail.set(action,{n,until:n>=3?Date.now()+60000:0});}throw e;}
    finally{clearTimeout(timer);const sample={action,ms:Math.round(performance.now()-start),bytes,ok};turbo29_.samples.push(sample);if(turbo29_.samples.length>60)turbo29_.samples.shift();}
      };
      const job=(read&&background?coreRead30_(run):run()).finally(()=>{if(read)turbo29_.pending.delete(key);});if(read)turbo29_.pending.set(key,job);return job;
    }
    function nextStats37_(){
      const groups=new Map();for(const x of turbo29_.samples){if(!groups.has(x.action))groups.set(x.action,[]);groups.get(x.action).push(x);}
      return Array.from(groups,([action,a])=>{const t=a.map(x=>x.ms).sort((a,b)=>a-b);return {action,count:a.length,errors:a.filter(x=>!x.ok).length,p95:t[Math.ceil(t.length*.95)-1],bytes:a.reduce((n,x)=>n+x.bytes,0)};}).sort((a,b)=>b.p95-a.p95);
    }
    function nextReport37_(){const el=document.getElementById('nextResult37'),a=nextStats37_();el.textContent=a.length?a.map(x=>`${x.action}: P95 ${x.p95} мс · ${x.count} запросов · ошибок ${x.errors}`).join('\n\n'):'Нет замеров';}
    async function nextExport37_(){const el=document.getElementById('nextResult37');const raw=JSON.stringify({version:CLIENT_BUILD479,generated:new Date().toISOString(),operations:nextStats37_()},null,2);try{await navigator.clipboard.writeText(raw);el.textContent='Замеры скопированы';}catch(_){el.textContent=raw;}}
    async function nextReceipt37_(){const el=document.getElementById('nextResult37'),id=prompt('ID операции отчёта');if(!id)return;if(!/^[a-zA-Z0-9-]{16,80}$/.test(id)){el.textContent='Некорректный ID';return;}try{const r=await postAppAction_('report_status_v31',{reportRequestId:id});el.textContent=({confirmed:'Подтверждён',rejected:'Отклонён',pending:'Ожидает подтверждения',unknown:'Статус неизвестен — не отправляйте повторно без проверки'})[r.status]||'Статус неизвестен';}catch(e){el.textContent='Не удалось проверить статус';}}
    function coreHistory31_(){
      const a=turbo29_.samples;if(!a.length)return [];
      const sorted=a.map(x=>x.ms).sort((a,b)=>a-b), row={version:CLIENT_BUILD479,day:new Date().toISOString().slice(0,10),platform:String(tg&&tg.platform||'unknown').slice(0,24),count:a.length,ok:a.filter(x=>x.ok).length,p95:sorted[Math.ceil(sorted.length*.95)-1]};
      try{let rows=JSON.parse(local482.getItem('rakety_core_history31')||'[]');if(!Array.isArray(rows))rows=[];rows=rows.filter(x=>x&&!(x.day===row.day&&x.version===row.version&&x.platform===row.platform));rows.push(row);rows=rows.slice(-60);local482.setItem('rakety_core_history31',JSON.stringify(rows));return rows;}catch(_){return [row];}
    }
    function coreReport31_(){const rows=coreHistory31_(),el=document.getElementById('coreResult30');if(!el)return;el.textContent=rows.length?rows.map(x=>`${x.day} · v${x.version} · ${x.platform} · ${x.ok}/${x.count} OK · P95 ${x.p95} мс`).join('\n'):'Нет замеров';}
    function coreSelfTest31_(){const el=document.getElementById('coreResult30');if(!el)return;const checks=[['JSON',()=>JSON.parse(JSON.stringify({x:1})).x===1],['Очередь',()=>core30_.active>=0&&core30_.queue.length<=20],['Кэш',()=>turbo29_.pending instanceof Map],['Заставка и панель',()=>!!document.querySelector('.tech-version')],['Хранилище',()=>{const k='rakety_test31';local482.setItem(k,'1');const ok=local482.getItem(k)==='1';local482.removeItem(k);return ok;}]];el.textContent=checks.map(([n,f])=>{try{return n+': '+(f()?'OK':'Ошибка');}catch(_){return n+': недоступно';}}).join('\n');}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)coreHistory31_();});
    function corePanel30_(){const el=document.getElementById('coreResult30');if(!el)return;const a=turbo29_.samples, sorted=a.map(x=>x.ms).sort((a,b)=>a-b), slow=[...a].sort((a,b)=>b.ms-a.ms)[0];el.textContent=['Версия v'+CLIENT_RELEASE_VERSION+' · замеры текущего сеанса','Запросов: '+a.length,'Успешных: '+a.filter(x=>x.ok).length,'P95: '+(sorted.length?sorted[Math.ceil(sorted.length*.95)-1]+' мс':'нет данных'),'Самый медленный: '+(slow?slow.action+' · '+slow.ms+' мс':'нет данных'),'Тайм-ауты чтения: '+core30_.timeouts,'Отложено фоновых запросов: '+core30_.blocked,'Очередь фонового чтения: '+core30_.queue.length,'Активно: '+core30_.active,'Пик параллельного фонового чтения: '+core30_.peak,'Повторы устранены: '+turbo29_.dedup,'Платформа Telegram: '+(tg&&tg.platform||'неизвестна')].join('\n');}
    function turboSlow29_(){const c=navigator.connection;return !!(c&&(c.saveData||['slow-2g','2g','3g'].includes(c.effectiveType)));}
    function turboProfile29_(){const el=document.getElementById('turboResult29');if(!el)return;const a=turbo29_.samples;el.textContent=['Сервер main_data: '+(turbo29_.server?JSON.stringify(turbo29_.server,null,2):'нет замера'),'Запросов в выборке: '+a.length,'Объединено повторов: '+turbo29_.dedup,'Карточек сохранено: '+turbo29_.kept,'Карточек обновлено: '+turbo29_.changed,'Экономия трафика: '+(turboSlow29_()?'да':'нет'),...a.slice(-12).map(x=>x.action+' · '+x.ms+' мс · '+x.bytes+' Б · '+(x.ok?'OK':'ошибка'))].join('\n');}
    let startupBatchV32_ = null;
    const startupUsedV32_ = new Set();
    function startupReadV32_(action) {
      if (!startupBatchV32_) startupBatchV32_ = turboFetch29_({action:'startup_settings_v32',settingsOnly:true,initData:tg&&tg.initData?tg.initData:''},true);
      return startupBatchV32_.then(r=>{const x=r.ok&&r.results&&r.results[action];if(!x)throw new Error('Пакет недоступен');return x;});
    }
    function postAppAction_(action, extra) {
      if (['get_menu_order','get_quest_sections_state'].includes(action) && !startupUsedV32_.has(action) && !Object.keys(extra||{}).length) {
    startupUsedV32_.add(action);
    return startupReadV32_(action).catch(()=>postAppAction_(action,extra)).then(j=>{if(!j.ok)throw new Error(j.error||'Ошибка запроса');return j;});
      }

      const actor=getCurrentTgActor();
      return turboFetch29_(Object.assign({action,tgUsername:actor.username,tgId:actor.id,adminTgUsername:actor.username,adminTgId:actor.id,initData:tg&&tg.initData?tg.initData:''},extra||{}),['get_notifications','get_my_timezone','get_my_personal_schedule','get_menu_order','report_status_v31'].includes(action)).then(j=>{if(!j.ok) throw Object.assign(new Error(j.error||'Ошибка запроса'),{capsuleRejected:action==='capsule481'&&j.ok===false}); return j;});
    }
    function offsetDateTime_(date,time,offset) {
      const a=String(date||'').split('-').map(Number), b=String(time||'00:00').split(':').map(Number);
      if(a.length!==3||!a[0]||!b[0]&&b[0]!==0) return null;
      return new Date(Date.UTC(a[0],a[1]-1,a[2],b[0]||0,b[1]||0)-Number(offset||0)*60*60000);
    }
    function formatAtOffset_(utcDate,offset,withDate) {
      const d=new Date(utcDate.getTime()+Number(offset||0)*60*60000);
      const date=d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
      const time=String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0');
      return withDate?{date,time}:time;
    }
    function eventInstant_(ev) { return offsetDateTime_(ev.date,ev.time,Number(ev.timezoneOffset==null?5:ev.timezoneOffset)); }
    function teamScheduleDateKeys_() {
      const now=new Date();
      const localNow=new Date(now.getTime()+userTzOffset_*60*60000);
      const base=new Date(Date.UTC(localNow.getUTCFullYear(),localNow.getUTCMonth(),localNow.getUTCDate()));
      const fmt=d=>d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0');
      const keys=Array.from({length:7},(_,i)=>{const d=new Date(base);d.setUTCDate(d.getUTCDate()+i);return fmt(d);});
      return {today:keys[0],tomorrow:keys[1],week:keys};
    }
    function shortDayLabel_(dateKey,index) {
      const p=String(dateKey).split('-').map(Number); const d=new Date(Date.UTC(p[0],p[1]-1,p[2]));
      const days=['вс','пн','вт','ср','чт','пт','сб'];
      const dd=String(p[2]).padStart(2,'0')+'.'+String(p[1]).padStart(2,'0');
      return (index===0?'Сегодня':index===1?'Завтра':days[d.getUTCDay()])+` · ${dd}`;
    }
    function safeScheduleUrl_(value) {
      const raw=String(value||'').trim(); if(!raw) return '';
      try { const u=new URL(raw); return ['http:','https:','tg:'].includes(u.protocol)?u.href:''; } catch(e){return '';}
    }
    function renderScheduleEventList_(events,emptyText) {
      if(!events.length) return `<div class="admin-note" style="padding:8px 0;">${emptyText}</div>`;
      return events.slice().sort((a,b)=>String(a.localTime||a.time||'').localeCompare(String(b.localTime||b.time||''))).map(ev=>{
    const time=escapeHtml(ev.localTime||ev.time||''); const title=escapeHtml(ev.title||''); const url=safeScheduleUrl_(ev.url);
    const titleHtml=url?`<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent);text-decoration:underline;font-weight:700;">${title} ↗</a>`:`<strong>${title}</strong>`;
    return `<div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-bottom:1px solid var(--border);"><div style="min-width:58px;font-weight:800;font-variant-numeric:tabular-nums;">${time}</div><div style="flex:1;min-width:0;">${titleHtml}</div></div>`;
      }).join('');
    }
    function renderTeamSchedule() {
      const events=Array.isArray(state.data&&state.data.scheduleEvents)?state.data.scheduleEvents:[];
      const dates=teamScheduleDateKeys_();
      const buckets={}; dates.week.forEach(d=>buckets[d]=[]);
      events.forEach(ev=>{const instant=eventInstant_(ev); if(!instant)return; const local=formatAtOffset_(instant,userTzOffset_,true); if(buckets[local.date]) buckets[local.date].push(Object.assign({},ev,{localDate:local.date,localTime:local.time}));});
      const container=document.getElementById('teamScheduleWeek');
      if(container) container.innerHTML=dates.week.map((date,i)=>`<section style="margin:0 0 14px;"><div class="boss-section-label"><span>${shortDayLabel_(date,i)}</span></div>${renderScheduleEventList_(buckets[date],'Мероприятий нет.')}</section>`).join('');
      renderTeamRecordings_();renderAdminRecordings_();
    }
    let teamRecordingPage_ = 1;
    const TEAM_RECORDINGS_PAGE_SIZE_ = 30;
    function teamRecordings_(){return Array.isArray(state.data&&state.data.teamRecordings)?state.data.teamRecordings.slice().sort((a,b)=>(String(b.date)+String(b.time)).localeCompare(String(a.date)+String(a.time))):[];}
    function toggleTeamSection_(which){
      const schedule=which==='schedule', body=document.getElementById(schedule?'teamScheduleBody':'teamRecordingsBody'), chev=document.getElementById(schedule?'teamScheduleChevron':'teamRecordingsChevron');
      if(!body)return;const open=body.style.display==='none';body.style.display=open?'':'none';if(chev)chev.textContent=open?'▼':'▶';
    }
    function renderTeamRecordings_(){
      const items=teamRecordings_(), list=document.getElementById('teamRecordingsList'), more=document.getElementById('teamRecordingsMoreBtn');if(!list)return;
      if(!items.length){list.innerHTML='<div class="admin-note">Записей пока нет.</div>';if(more)more.style.display='none';return;}
      list.innerHTML=items.slice(0,6).map(renderRecordingItem_).join('');if(more)more.style.display=items.length>6?'':'none';
    }
    function renderRecordingItem_(r){return window.library57?.recording(r)||''}
    function openAllRecordings_(){teamRecordingPage_=1;renderAllRecordingsPage_();const o=document.getElementById('recordingsModalOverlay');if(o)o.style.display='flex';}
    function closeAllRecordings_(){const o=document.getElementById('recordingsModalOverlay');if(o)o.style.display='none';}
    function renderAllRecordingsPage_(){const items=teamRecordings_(),totalPages=Math.max(1,Math.ceil(items.length/TEAM_RECORDINGS_PAGE_SIZE_));teamRecordingPage_=Math.min(Math.max(1,teamRecordingPage_),totalPages);const list=document.getElementById('allRecordingsList'),nav=document.getElementById('recordingsPagination');if(list)list.innerHTML=items.slice((teamRecordingPage_-1)*TEAM_RECORDINGS_PAGE_SIZE_,teamRecordingPage_*TEAM_RECORDINGS_PAGE_SIZE_).map(renderRecordingItem_).join('')||'<div class="admin-note">Записей пока нет.</div>';if(nav)nav.innerHTML=totalPages>1?Array.from({length:totalPages},(_,i)=>`<button type="button" class="${i+1===teamRecordingPage_?'primary-btn':'secondary-btn'}" style="min-width:34px;padding:6px 9px;margin:0;" onclick="teamRecordingPage_=${i+1};renderAllRecordingsPage_()">${i+1}</button>`).join(''):'';}
    function renderAdminRecordings_(){const list=document.getElementById('adminRecordingsList');if(!list)return;const items=teamRecordings_();if(!items.length){list.innerHTML='<div class="admin-note">Записей пока нет.</div>';return;}list.innerHTML=items.map(r=>`<div style="padding:9px 0;border-bottom:1px solid var(--border);"><strong>${escapeHtml(r.date)} · ${escapeHtml(r.time)} — ${escapeHtml(r.title)}</strong><div class="admin-list-actions"><button type="button" class="secondary-btn admin-compact-action" onclick="adminEditRecording_('${escapeHtml(r.id)}')">✏️ Изменить</button><button type="button" class="danger-btn admin-compact-action" onclick="adminDeleteRecording_('${escapeHtml(r.id)}')">🗑️ Удалить</button></div></div>`).join('');}
    function adminResetRecordingForm_(){rakety53.resetPoster();['adminRecordingId','adminRecordingTitle','adminRecordingUrl','adminRecordingPresentationLabel','adminRecordingPresentationUrl','adminRecordingMaterialsLabel','adminRecordingMaterialsUrl'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});const now=getPersonalScheduleNow_();const d=document.getElementById('adminRecordingDate'),t=document.getElementById('adminRecordingTime');if(d)d.value=now.date;if(t)t.value=now.time;}
    function adminEditRecording_(id){const r=teamRecordings_().find(x=>String(x.id)===String(id));if(!r)return;rakety53.resetPoster(r.poster);document.getElementById('adminRecordingId').value=r.id;document.getElementById('adminRecordingDate').value=r.date;document.getElementById('adminRecordingTime').value=r.time;document.getElementById('adminRecordingTitle').value=r.title;document.getElementById('adminRecordingUrl').value=r.url||'';document.getElementById('adminRecordingPresentationLabel').value=r.presentationLabel||'';document.getElementById('adminRecordingPresentationUrl').value=r.presentationUrl||'';document.getElementById('adminRecordingMaterialsLabel').value=r.materialsLabel||'';document.getElementById('adminRecordingMaterialsUrl').value=r.materialsUrl||'';document.getElementById('adminRecordingDate').scrollIntoView({behavior:'smooth',block:'center'});}
    async function adminSaveRecording_(){
      const save=document.querySelector('[onclick="adminSaveRecording_()"]');
      if(save.disabled)return;
      const id=document.getElementById('adminRecordingId').value||('rec_'+Date.now()),r={id,date:document.getElementById('adminRecordingDate').value,time:document.getElementById('adminRecordingTime').value,title:document.getElementById('adminRecordingTitle').value.trim(),url:document.getElementById('adminRecordingUrl').value.trim(),presentationLabel:document.getElementById('adminRecordingPresentationLabel').value.trim(),presentationUrl:document.getElementById('adminRecordingPresentationUrl').value.trim(),materialsLabel:document.getElementById('adminRecordingMaterialsLabel').value.trim(),materialsUrl:document.getElementById('adminRecordingMaterialsUrl').value.trim()};if(!r.date||!r.time||!r.title||!r.url){showToast('Заполни дату, время, название и ссылку на видео');return;}if(!safeScheduleUrl_(r.url)){showToast('Укажи корректную ссылку на видео, начинающуюся с https:// или http://');return;}if((r.presentationUrl&&!safeScheduleUrl_(r.presentationUrl))||(r.materialsUrl&&!safeScheduleUrl_(r.materialsUrl))){showToast('Проверь ссылки на презентацию и материалы: они должны начинаться с https:// или http://');return;}if(r.presentationUrl&&!r.presentationLabel)r.presentationLabel='📊 Презентация';if(r.materialsUrl&&!r.materialsLabel)r.materialsLabel='📚 Материалы встречи';if((r.presentationLabel&&!r.presentationUrl)||(r.materialsLabel&&!r.materialsUrl)){showToast('Для каждой надписи добавь соответствующую ссылку');return;}try{save.disabled=true;const posterUpload=await rakety53.upload(id);await callAdminAction('admin_save_team_recordings',{posterUpload,recordings:teamRecordings_().filter(x=>String(x.id)!==String(id)).concat(r)});const verify=await callAdminAction('admin_get_team_recordings',{});state.data.teamRecordings=verify.teamRecordings||[];const saved=state.data.teamRecordings.find(x=>String(x.id)===String(id));if(!saved||(posterUpload&&(posterUpload.remove?!!saved.poster:!saved.poster))||(r.presentationUrl&&saved.presentationUrl!==r.presentationUrl)||(r.materialsUrl&&saved.materialsUrl!==r.materialsUrl))throw new Error('Сервер не подтвердил сохранение ссылки на презентацию/материалы. Запись оставлена в форме — попробуй ещё раз.');renderTeamRecordings_();renderAdminRecordings_();adminResetRecordingForm_();showToast('Запись и ссылки сохранены');}catch(e){showToast(e.message||'Не удалось сохранить запись');}finally{save.disabled=false;}}
    async function adminDeleteRecording_(id){if(!confirm('Удалить эту запись?'))return;try{await callAdminAction('admin_save_team_recordings',{recordings:teamRecordings_().filter(x=>String(x.id)!==String(id))});const verify=await callAdminAction('admin_get_team_recordings',{});state.data.teamRecordings=verify.teamRecordings||[];renderTeamRecordings_();renderAdminRecordings_();showToast('Запись удалена');}catch(e){showToast(e.message||'Не удалось удалить запись');}}

    function setTeamScheduleView(view) {
      teamScheduleView_ = view === 'personal' ? 'personal' : 'shared';
      const shared = document.getElementById('teamScheduleSharedPane');
      const personal = document.getElementById('teamSchedulePersonalPane');
      const sharedTab = document.getElementById('teamScheduleTabShared');
      const personalTab = document.getElementById('teamScheduleTabPersonal');
      if (shared) shared.style.display = teamScheduleView_ === 'shared' ? '' : 'none';
      if (personal) personal.style.display = teamScheduleView_ === 'personal' ? '' : 'none';
      if (sharedTab) sharedTab.classList.toggle('active', teamScheduleView_ === 'shared');
      if (personalTab) personalTab.classList.toggle('active', teamScheduleView_ === 'personal');
      if (teamScheduleView_ === 'personal') loadPersonalSchedule();
    }

    function openNativeTimePicker_(el) {
      try { if (el && typeof el.showPicker === 'function') el.showPicker(); } catch (e) {}
    }

    function scheduleColorKey466(){
      const id=getCurrentTgActor().id;
      return id?'rakety_schedule_color_'+id:null;
    }
    function scheduleColor466(){
      try{const key=scheduleColorKey466(),value=key&&local482.getItem(key);if(/^#[0-9a-f]{6}$/i.test(value))return value}catch{}
      return '#000000';
    }
    const picker466=document.getElementById('personalScheduleColor');
    picker466.addEventListener('change',()=>{
      if(document.getElementById('personalScheduleId').value)return;
      const key=scheduleColorKey466();
      try{if(!key)throw Error();local482.setItem(key,picker466.value);
        document.getElementById('scheduleNote466').textContent='Цвет сохранён для новых событий на этом устройстве.';
      }catch{showToast('Не удалось запомнить цвет на этом устройстве')}
    });
    function resetPersonalScheduleForm() {
      const id = document.getElementById('personalScheduleId');
      const time = document.getElementById('personalScheduleTime');
      const title = document.getElementById('personalScheduleTitle');
      const color = document.getElementById('personalScheduleColor');
      const date = document.getElementById('personalScheduleDate');
      if (id) id.value = '';
      if (time) time.value = '';
      if (title) title.value = '';
      if (color) color.value = scheduleColor466();
      if (date) date.value = teamScheduleDateKeys_().today;
      const btn = document.getElementById('personalScheduleSaveBtn');
      if (btn) btn.textContent = '＋ Добавить в график';
      const next = personalScheduleLastApplied_ || getPersonalScheduleNow_();
      if (date) date.value = next.date;
      if (time) time.value = next.time;
      const bold=document.getElementById('personalScheduleBold'), italic=document.getElementById('personalScheduleItalic');
      if(bold) bold.checked=false; if(italic) italic.checked=false;
    }

    async function loadPersonalSchedule() {
      const zoneRev=zoneRevision481;
      const list = document.getElementById('personalScheduleList');
      if (list) list.innerHTML = '<div class="admin-note">Загружаем личный график…</div>';
      try {
    const result = await postAppAction_('get_my_personal_schedule', {});
    personalScheduleItems_ = Array.isArray(result.items) ? result.items : [];
    if (zoneRev===zoneRevision481&&!savingZone481&&result.timezoneOffset !== undefined && result.timezoneOffset !== null && Number.isFinite(Number(result.timezoneOffset))) {
          userTzOffset_ = Number(result.timezoneOffset);
          local482.setItem('rakety_tz_offset', String(userTzOffset_));
          const label = document.getElementById('menuTimezoneLabel');
          if (label) label.textContent = tzLabel_(userTzOffset_)+' · '+tzCityLabel_(userTzOffset_);
        }
    renderPersonalSchedule();
      } catch (error) {
    if (list) list.innerHTML = '<div class="admin-note">' + escapeHtml(error.message || 'Не удалось загрузить личный график') + '</div>';
      }
    }

    function copyPersonalScheduleDay_() {
      const overlay=document.getElementById('copyPersonalScheduleOverlay');
      const picker=document.getElementById('copyPersonalScheduleDate');
      if(picker) picker.value=(document.getElementById('personalScheduleDate')||{}).value || getPersonalScheduleNow_().date;
      if(overlay) overlay.style.display='flex';
    }

    function closeCopyPersonalSchedule_(){const overlay=document.getElementById('copyPersonalScheduleOverlay');if(overlay)overlay.style.display='none';}

    async function copySelectedPersonalScheduleDay_() {
      const selectedDate=(document.getElementById('copyPersonalScheduleDate')||{}).value;
      if(!selectedDate){showToast('Выбери дату графика');return;}
      const byHour = new Map();
      (personalScheduleItems_ || []).forEach(item => {
    if (!item || item.date !== selectedDate || !item.time || !item.title) return;
    const h = Number(String(item.time).slice(0,2));
    if (h >= 8 && h <= 21) {
          const label = String(item.time).slice(0,5);
          if (!byHour.has(h)) byHour.set(h, []);
          byHour.get(h).push(label + ' — ' + item.title);
        }
      });
      const [year,month,day]=selectedDate.split('-').map(Number);
      const dateObj=new Date(Date.UTC(year,month-1,day));
      const weekday=dateObj.toLocaleDateString('ru-RU',{weekday:'long',timeZone:'UTC'});
      const monthName=dateObj.toLocaleDateString('ru-RU',{month:'long',timeZone:'UTC'});
      const heading=weekday.charAt(0).toLocaleUpperCase('ru-RU')+weekday.slice(1)+' '+day+' '+monthName+':';
      const lines = [heading];
      for (let h=8; h<=21; h++) {
    const time=String(h).padStart(2,'0')+':00';
    const entries=byHour.get(h);
        // Каждое дело выводим отдельной строкой, строго по времени.
    if (entries && entries.length) {
          entries.sort((a,b) => a.slice(0,5).localeCompare(b.slice(0,5)));
          entries.forEach(entry => lines.push(entry));
        } else {
          lines.push(time);
        }
      }
      const copiedText=lines.join('\n');
      try {
    if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(copiedText);
    else { const ta=document.createElement('textarea');ta.value=copiedText;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove(); }
    closeCopyPersonalSchedule_();
    showToast('График за выбранный день скопирован');
      } catch(e) { showToast('Не удалось скопировать график'); }
    }

    function personalConflict_(item) {
      const own = offsetDateTime_(item.date, item.time, userTzOffset_);
      if (!own) return false;
      const ownLocalDate = item.date;
      const ownHour = Number(String(item.time || '00:00').slice(0,2));
      return (state.data && state.data.scheduleEvents || []).some(function(ev) {
    const instant = eventInstant_(ev);
    if (!instant) return false;
    const local = formatAtOffset_(instant, userTzOffset_, true);
    return local.date === ownLocalDate && Number(local.time.slice(0,2)) === ownHour;
      });
    }

    function formatPersonalDate_(value) {
      const parts = String(value || '').split('-');
      if(parts.length!==3)return String(value||''); const d=new Date(Date.UTC(Number(parts[0]),Number(parts[1])-1,Number(parts[2]))); const days=['вс','пн','вт','ср','чт','пт','сб']; const today=teamScheduleDateKeys_(); return (value===today.today?'Сегодня':value===today.tomorrow?'Завтра':days[d.getUTCDay()])+' · '+parts[2]+'.'+parts[1]+'.'+parts[0];
    }

    function renderPersonalSchedule() {
      const list = document.getElementById('personalScheduleList');
      if (!list) return;
      if (!personalScheduleItems_.length) {
    list.innerHTML = '<div class="admin-note">Личный график пока пуст. Добавь первую встречу или задачу ниже.</div>';
    return;
      }
      const dates = teamScheduleDateKeys_();
      const buckets = {};
      dates.week.forEach(d => buckets[d] = []);
      personalScheduleItems_.forEach(item => {
    if (buckets[item.date]) buckets[item.date].push(item);
      });
      const dayNames = ['вс','пн','вт','ср','чт','пт','сб'];
      const sections = dates.week.map((date, index) => {
    const p = date.split('-').map(Number);
    const d = new Date(Date.UTC(p[0], p[1]-1, p[2]));
    const dateLabel = String(p[2]).padStart(2,'0') + '.' + String(p[1]).padStart(2,'0');
    const label = index === 0 ? 'Сегодня · ' + dateLabel : index === 1 ? 'Завтра · ' + dateLabel : dayNames[d.getUTCDay()] + ' · ' + dateLabel;
    const items = buckets[date].slice().sort((a,b) => String(a.time).localeCompare(String(b.time)));
    const body = items.length ? items.map(item => {
          const conflict = personalConflict_(item);
          const color = /^#[0-9a-f]{6}$/i.test(item.color||'') ? item.color : '#000000';
          const fontStyle = (item.bold ? 'font-weight:800;' : '') + (item.italic ? 'font-style:italic;' : '');
          if (personalScheduleBulkEdit_) {
            return `<div class="personal-bulk-row" data-ps-id="${escapeHtml(item.id)}" style="padding:9px 0;border-bottom:1px solid var(--border);display:grid;grid-template-columns:1fr 1fr;gap:7px;">
              <input data-ps-field="date" type="date" value="${escapeHtml(item.date)}" aria-label="Дата события">
              <input data-ps-field="time" type="time" step="60" value="${escapeHtml(item.time)}" aria-label="Время события">
              <input data-ps-field="title" type="text" maxlength="160" value="${escapeHtml(item.title)}" aria-label="Название события" style="grid-column:1 / -1;">
              <label style="display:flex;align-items:center;gap:7px;font-size:12px;">Цвет текста <input data-ps-field="color" type="color" value="${escapeHtml(/^#[0-9a-f]{6}$/i.test(item.color||'') ? item.color : '#000000')}" style="width:42px;height:30px;padding:2px;"></label><label style="display:flex;align-items:center;gap:5px;font-size:12px;"><input data-ps-field="bold" type="checkbox" ${item.bold?'checked':''}> Жирный</label><label style="display:flex;align-items:center;gap:5px;font-size:12px;"><input data-ps-field="italic" type="checkbox" ${item.italic?'checked':''}> Курсив</label>
              <button type="button" class="danger-btn" style="justify-self:end;width:auto;padding:5px 8px;font-size:11px;" onclick="removePersonalScheduleBulkRow_('${escapeHtml(item.id)}')">Удалить запись</button>
              ${conflict ? '<div style="grid-column:1/-1;color:var(--rt44-214,#e04444);font-size:12px;">● Пересечение с общим расписанием</div>' : ''}
            </div>`;
          }
          return `<div style="display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--border);">
            <div style="min-width:58px;font-weight:800;font-variant-numeric:tabular-nums;">${escapeHtml(item.time)}</div>
            <div style="flex:1;min-width:0;color:${color};${fontStyle}">${escapeHtml(item.title)}${conflict ? '<div style="color:var(--rt44-214,#e04444);font-size:12px;margin-top:5px;">● Пересечение с общим расписанием</div>' : ''}</div>
          </div>`;
        }).join('') : '<div class="admin-note" style="padding:7px 0;">Событий нет.</div>';
    return `<section style="margin:0 0 14px;"><div class="boss-section-label"><span>${label}</span></div>${body}</section>`;
      });
      list.innerHTML = sections.join('');
      const editBtn = document.getElementById('personalScheduleEditAllBtn');
      if (editBtn) editBtn.textContent = personalScheduleBulkEdit_ ? '✓ Завершить редактирование' : '✏️ Изменить график';
      const deleteBtn = document.getElementById('personalScheduleDeleteAllBtn');
      if (deleteBtn) deleteBtn.style.display = personalScheduleBulkEdit_ ? 'none' : '';
    }

    function togglePersonalScheduleBulkEdit_() {
      if (personalScheduleBulkEdit_) {
    savePersonalScheduleBulk_();
    return;
      }
      personalScheduleBulkOriginal_ = personalScheduleItems_.map(item => Object.assign({}, item));
      personalScheduleBulkEdit_ = true;
      renderPersonalSchedule();
    }

    function removePersonalScheduleBulkRow_(id) {
      personalScheduleItems_ = personalScheduleItems_.filter(item => String(item.id) !== String(id));
      renderPersonalSchedule();
    }

    async function savePersonalScheduleBulk_() {
      const rows = Array.from(document.querySelectorAll('#personalScheduleList .personal-bulk-row'));
      const updates = rows.map(row => ({
    id: row.getAttribute('data-ps-id'),
    date: row.querySelector('[data-ps-field="date"]').value,
    time: row.querySelector('[data-ps-field="time"]').value,
    title: row.querySelector('[data-ps-field="title"]').value.trim(),
    color: row.querySelector('[data-ps-field="color"]').value || '#000000',
    bold: row.querySelector('[data-ps-field="bold"]').checked,
    italic: row.querySelector('[data-ps-field="italic"]').checked
      }));
      if (updates.some(x => !x.date || !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time) || !x.title)) {
    showToast('Проверь дату, время и название каждого события');
    return;
      }
      const btn = document.getElementById('personalScheduleEditAllBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Сохраняем…'; }
      try {
    for (const item of updates) {
          await postAppAction_('save_my_personal_schedule', {item:item});
        }
        // Записи, удалённые из режима редактирования, удаляем на сервере.
    const retained = new Set(updates.map(x => String(x.id)));
    const removed = personalScheduleBulkOriginal_.filter(x => !retained.has(String(x.id)));
    for (const item of removed) await postAppAction_('delete_my_personal_schedule', {id:item.id});
    if (updates.length) personalScheduleLastApplied_ = {date:updates[updates.length-1].date,time:updates[updates.length-1].time};
    personalScheduleBulkEdit_ = false;
    personalScheduleBulkOriginal_ = [];
    await loadPersonalSchedule();
    resetPersonalScheduleForm();
    showToast('Весь личный график сохранён');
      } catch (error) {
    showToast(error.message || 'Не удалось сохранить график');
      } finally {
    if (btn) btn.disabled = false;
      }
    }

    async function deletePersonalScheduleAll_() {
      if (!personalScheduleItems_.length) { showToast('Личный график уже пуст'); return; }
      if (!confirm('Удалить все события из личного графика?')) return;
      try {
    for (const item of personalScheduleItems_) {
          await postAppAction_('delete_my_personal_schedule', {id:item.id});
        }
    personalScheduleItems_ = [];
    personalScheduleBulkEdit_ = false;
    renderPersonalSchedule();
    resetPersonalScheduleForm();
    showToast('Личный график очищен');
      } catch (error) {
    showToast(error.message || 'Не удалось очистить график');
      }
    }

    function editPersonalScheduleItem(id) {
      const item = personalScheduleItems_.find(function(x) { return String(x.id) === String(id); });
      if (!item) return;
      document.getElementById('personalScheduleId').value = item.id;
      document.getElementById('personalScheduleDate').value = item.date;
      document.getElementById('personalScheduleTime').value = item.time;
      document.getElementById('personalScheduleTitle').value = item.title;
      document.getElementById('personalScheduleColor').value = /^#[0-9a-f]{6}$/i.test(item.color||'') ? item.color : '#000000';
      document.getElementById('personalScheduleBold').checked = Boolean(item.bold);
      document.getElementById('personalScheduleItalic').checked = Boolean(item.italic);
      const btn = document.getElementById('personalScheduleSaveBtn');
      if (btn) btn.textContent = '💾 Сохранить изменения';
      document.getElementById('personalScheduleDate').scrollIntoView({behavior:'smooth', block:'center'});
    }

    function getPersonalScheduleNow_() {
      const d = new Date(Date.now() + Number(userTzOffset_ ?? 5) * 3600000);
      return {date:d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'),time:String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')};
    }
    let personalScheduleLastApplied_ = null;
    function openNativeDatePicker_(el) { if (el && typeof el.showPicker === 'function') { try { el.showPicker(); } catch(e) {} } }
    function initializePersonalScheduleForm_() {
      const dt = personalScheduleLastApplied_ || getPersonalScheduleNow_();
      const dateEl=document.getElementById('personalScheduleDate'), timeEl=document.getElementById('personalScheduleTime');
      if(dateEl && !dateEl.value) dateEl.value=dt.date;
      if(timeEl && !timeEl.value) timeEl.value=dt.time;
    }
    async function savePersonalScheduleItem() {
      const dateEl = document.getElementById('personalScheduleDate');
      const timeEl = document.getElementById('personalScheduleTime');
      const titleEl = document.getElementById('personalScheduleTitle');
      const editingId = document.getElementById('personalScheduleId').value;
      const timeValue = String(timeEl.value || '').trim();
      const item = {
    id: editingId || ('ps_' + Date.now()),
    date: String(dateEl.value || '').trim(),
    time: timeValue,
    title: String(titleEl.value || '').trim(),
    color: String(document.getElementById('personalScheduleColor').value || '#000000'),
    bold: document.getElementById('personalScheduleBold').checked,
    italic: document.getElementById('personalScheduleItalic').checked
      };
      if (!item.date || !item.time || !item.title) {
    showToast('Заполни дату, время и занятие');
    return;
      }
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)) {
    showToast('Укажи корректное время, например 09:00 или 14:30');
    return;
      }
      const hourKey = item.time.slice(0, 2);
      const sameHour = (personalScheduleItems_ || []).filter(existing =>
    String(existing.date) === item.date && String(existing.id) !== String(item.id) &&
    String(existing.time || '').slice(0, 2) === hourKey
      );
      if (sameHour.length) {
    const examples = sameHour.map(x => `${x.time} — ${x.title}`).join('\n');
        // Закрываем клавиатуру и используем нативное окно Telegram, которое не перекрывается клавиатурой iOS.
    try {
          const active = document.activeElement;
          if (active && typeof active.blur === 'function') active.blur();
          if (window.tg && typeof window.tg.MainButton?.hideProgress === 'function') window.tg.MainButton.hideProgress();
          if (window.tg && typeof window.tg.hideKeyboard === 'function') window.tg.hideKeyboard();
        } catch (e) {}
    await new Promise(resolve => setTimeout(resolve, 250));
    const message = `В этот час уже есть задание (${hourKey}:00–${hourKey}:59):\n\n${examples}\n\nТы добавляешь: ${item.time} — ${item.title}\n\nДобавить ещё одно задание?`;
    let accepted = false;
    if (window.tg && typeof window.tg.showPopup === 'function') {
          accepted = await new Promise(resolve => {
            let settled = false;
            const finish = value => { if (!settled) { settled = true; resolve(value); } };
            try {
              window.tg.showPopup({
                title: '⚠️ Совпадение по времени',
                message,
                buttons: [
                  { id: 'add_anyway', type: 'default', text: 'Добавить всё равно' },
                  { id: 'cancel', type: 'cancel', text: 'Отмена' }
                ]
              }, buttonId => finish(buttonId === 'add_anyway'));
            } catch (e) { finish(window.confirm(message)); }
          });
        } else {
          accepted = window.confirm(message);
        }
    if (!accepted) return;
      }
      const btn = document.getElementById('personalScheduleSaveBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Сохраняем…'; }
      try {
    const result = await postAppAction_('save_my_personal_schedule', {item:item});
    personalScheduleItems_ = Array.isArray(result.items) ? result.items : [];
    renderPersonalSchedule();
    personalScheduleLastApplied_ = {date:item.date,time:item.time};
    resetPersonalScheduleForm();
    document.getElementById('personalScheduleDate').value = personalScheduleLastApplied_.date;
    document.getElementById('personalScheduleTime').value = personalScheduleLastApplied_.time;
    showToast(editingId ? 'Изменения сохранены' : 'Запись добавлена');
      } catch (error) {
    showToast(error.message || 'Не удалось сохранить запись');
      } finally {
    if (btn) btn.disabled = false;
    if (btn && document.getElementById('personalScheduleId').value) btn.textContent = '💾 Сохранить изменения';
    else if (btn) btn.textContent = '＋ Добавить в график';
      }
    }

    async function deletePersonalScheduleItem(id) {
      if (!confirm('Удалить эту запись из личного графика?')) return;
      try {
    const result = await postAppAction_('delete_my_personal_schedule', {id:id});
    personalScheduleItems_ = Array.isArray(result.items) ? result.items : [];
    renderPersonalSchedule();
    if (String(document.getElementById('personalScheduleId').value) === String(id)) resetPersonalScheduleForm();
    showToast('Запись удалена');
      } catch (error) {
    showToast(error.message || 'Не удалось удалить запись');
      }
    }

    initializePersonalScheduleForm_();
    const tsb=document.getElementById('teamScheduleBody');if(tsb)tsb.style.display='';const trb=document.getElementById('teamRecordingsBody');if(trb)trb.style.display='none';
    // Secondary reads are started after the first main load.
    if(!window.__raketyNotificationRefreshStarted){window.__raketyNotificationRefreshStarted=true;window.setInterval(()=>{if(!document.hidden&&!turboSlow29_()&&!reportSendInFlight_&&!activeDataLoads_)refreshNotifications_();},60000);}
    initAdminNotificationForm_();
    document.addEventListener("DOMContentLoaded", initAdminBotMessageForm_, { once: true });
    if(!window.__teamScheduleDateRefreshStarted){window.__teamScheduleDateRefreshStarted=true;window.setInterval(()=>{const screen=document.getElementById('screen-team');if(!document.hidden&&screen&&screen.classList.contains('active')){renderTeamSchedule();renderPersonalSchedule();}},60000);}
    if(!window.__adminScheduleDateRefreshStarted){window.__adminScheduleDateRefreshStarted=true;window.setInterval(()=>{const screen=document.getElementById('screen-admin');if(!document.hidden&&screen&&screen.classList.contains('active')&&isAdminUser())renderAdminScheduleEvents();},60000);}
    function nextScheduleDateTime_(){const n=getPersonalScheduleNow_(),a=n.date.split('-').map(Number);const d=new Date(Date.UTC(a[0],a[1]-1,a[2],Number(n.time.slice(0,2))+1,0));return {date:d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0'),time:String(d.getUTCHours()).padStart(2,'0')+':00'};}
    function toggleAdminManagedList_(listId, button) {
      const list = document.getElementById(listId);
      if (!list || !button) return;
      const hidden = list.style.display !== 'none';
      list.style.display = hidden ? 'none' : '';
      button.setAttribute('aria-expanded', hidden ? 'false' : 'true');
      const label = button.querySelector('span:last-child');
      if (label) label.textContent = hidden ? '▶ Показать' : '▼ Скрыть';
    }

    function adminResetScheduleForm() {
      ['adminScheduleEventId','adminScheduleTitle','adminScheduleUrl'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
      const next=nextScheduleDateTime_();const d=document.getElementById('adminScheduleDate');if(d)d.value=next.date;
      const t=document.getElementById('adminScheduleTime');if(t)t.value=next.time;
      const tz=document.getElementById('adminScheduleTimezone');if(tz)tz.value='5';
    }
    let adminSchedulePrunePromise_ = null;
    function getVisibleAdminScheduleEvents_() {
      const events=Array.isArray(state.data&&state.data.scheduleEvents)?state.data.scheduleEvents:[];
      const today=teamScheduleDateKeys_().today;
      return events.filter(ev=>{
    const instant=eventInstant_(ev);
    if(!instant) return true; // Не удаляем запись с некорректной датой автоматически.
    const local=formatAtOffset_(instant,userTzOffset_,true);
        // Весь сегодняшний день мероприятие остаётся в админ-панели,
        // даже если время его начала уже прошло. Убираем только предыдущие даты.
    return local.date >= today;
      });
    }
    async function pruneExpiredAdminScheduleEvents_() {
      if(adminSchedulePrunePromise_) return adminSchedulePrunePromise_;
      const all=Array.isArray(state.data&&state.data.scheduleEvents)?state.data.scheduleEvents:[];
      const keep=getVisibleAdminScheduleEvents_();
      if(keep.length===all.length) return false;
      // Сразу убираем старые события из текущего состояния, чтобы они не вернулись
      // при повторном рендере до завершения сохранения на сервере.
      state.data.scheduleEvents=keep;
      adminSchedulePrunePromise_=(async()=>{
    try {
          const result=await callAdminAction('admin_save_schedule_events',{events:keep});
          if(result && Array.isArray(result.scheduleEvents)) state.data.scheduleEvents=result.scheduleEvents;
          renderTeamSchedule();
          return true;
        } catch(e) {
          console.warn('Не удалось автоматически удалить прошедшие мероприятия:',e);
          showToast('Не удалось очистить прошедшие мероприятия. Проверь подключение.');
          return false;
        } finally {
          adminSchedulePrunePromise_=null;
        }
      })();
      return adminSchedulePrunePromise_;
    }
    function renderAdminScheduleEvents() {
      const list=document.getElementById('adminScheduleEventsList');if(!list)return;
      const all=Array.isArray(state.data&&state.data.scheduleEvents)?state.data.scheduleEvents:[];
      const events=getVisibleAdminScheduleEvents_();
      if(!events.length){list.innerHTML='<div class="admin-note" style="font-size:11px;padding:5px 0;">Мероприятий пока нет.</div>';}
      else {
    list.innerHTML=events.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(ev=>{
          const id=escapeHtml(ev.id);
          const dateTime=`${escapeHtml(ev.date)} · ${escapeHtml(ev.time)} ${tzLabel_(Number(ev.timezoneOffset==null?5:ev.timezoneOffset))}`;
          const url=safeScheduleUrl_(ev.url);
          return `<div class="admin-schedule-event-item"><div class="admin-schedule-event-heading"><span class="admin-schedule-event-date">${dateTime}</span><span class="admin-schedule-event-title">${escapeHtml(ev.title)}</span></div>${url?`<div class="admin-schedule-event-url">${escapeHtml(url)}</div>`:''}<div class="admin-list-actions admin-schedule-event-actions"><button type="button" class="secondary-btn admin-compact-action" onclick="adminEditScheduleEvent('${id}')">✏️ Изменить</button><button type="button" class="danger-btn admin-compact-action" onclick="adminDeleteScheduleEvent('${id}')">🗑️ Удалить</button></div></div>`;
        }).join('');
      }
      if(events.length!==all.length) pruneExpiredAdminScheduleEvents_();
    }
    function adminEditScheduleEvent(id) {
      const ev=(state.data.scheduleEvents||[]).find(x=>String(x.id)===String(id));if(!ev)return;
      document.getElementById('adminScheduleEventId').value=ev.id;document.getElementById('adminScheduleDate').value=ev.date;document.getElementById('adminScheduleTime').value=ev.time;document.getElementById('adminScheduleTitle').value=ev.title;document.getElementById('adminScheduleUrl').value=ev.url||'';document.getElementById('adminScheduleTimezone').value=String(ev.timezoneOffset==null?5:ev.timezoneOffset);
      document.getElementById('adminScheduleDate').scrollIntoView({behavior:'smooth',block:'center'});
    }
    async function adminSaveScheduleEvent() {
      if(adminSchedulePrunePromise_) await adminSchedulePrunePromise_;
      const id=document.getElementById('adminScheduleEventId').value||('evt_'+Date.now());
      const event={id,date:document.getElementById('adminScheduleDate').value,time:document.getElementById('adminScheduleTime').value,title:document.getElementById('adminScheduleTitle').value.trim(),url:document.getElementById('adminScheduleUrl').value.trim(),timezoneOffset:Number(document.getElementById('adminScheduleTimezone').value||5)};
      if(!event.date||!event.time||!event.title){showToast('Заполни дату, время и название мероприятия');return;}
      if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)){showToast('Укажи корректное время, например 14:30');return;}
      if(event.url&&!safeScheduleUrl_(event.url)){showToast('Укажи корректную ссылку, начинающуюся с https:// или http://');return;}
      try{const result=await callAdminAction('admin_save_schedule_events',{events:(state.data.scheduleEvents||[]).filter(x=>String(x.id)!==String(id)).concat(event)});state.data.scheduleEvents=result.scheduleEvents||[];renderTeamSchedule();renderPersonalSchedule();renderAdminScheduleEvents();adminResetScheduleForm();showToast('Мероприятие сохранено');}
      catch(e){showToast(e.message||'Не удалось сохранить мероприятие');}
    }
    async function adminDeleteScheduleEvent(id) {
      if(!confirm('Удалить это мероприятие из расписания?'))return;
      if(adminSchedulePrunePromise_) await adminSchedulePrunePromise_;
      try{const events=(state.data.scheduleEvents||[]).filter(x=>String(x.id)!==String(id));const result=await callAdminAction('admin_save_schedule_events',{events});state.data.scheduleEvents=result.scheduleEvents||[];renderTeamSchedule();renderPersonalSchedule();renderAdminScheduleEvents();showToast('Мероприятие удалено');}catch(e){showToast(e.message||'Не удалось удалить мероприятие');}
    }
    adminResetRecordingForm_();
    fillTimezoneSelect_(document.getElementById('adminScheduleTimezone'),5);
    if(!document.getElementById('adminScheduleTime').value){const next=nextScheduleDateTime_();document.getElementById('adminScheduleDate').value=next.date;document.getElementById('adminScheduleTime').value=next.time;}
    const menuTz=document.getElementById('menuTimezoneLabel');if(menuTz)menuTz.textContent=tzLabel_(userTzOffset_)+' · '+tzCityLabel_(userTzOffset_);

