window.pilot45=(()=>{
'use strict';
const $=id=>document.getElementById(id),day=86400000,iso=t=>new Date(t).toISOString().slice(0,10),today=()=>iso(Date.now()+userTzOffset_*3600000);
const names=['Касание','Предложения','Встреча / Зум','Регистрация'],labels=['Касания','Предложения','Встречи','Регистрации'];
const members=()=>state.data?.participants||[];
let cfg={},busy=false;
function el(parent,tag,value='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=value;parent.append(e);return e;
}
const note=(p,t)=>el(p,'small',t),line=(p,t)=>el(p,'p',t);
function btn(p,t,f,main=false){const b=el(p,'button',t,main?'primary-btn':'secondary-btn');b.type='button';b.onclick=f;return b}
function fold(p,t,open=false){const d=el(p,'details');el(d,'summary',t);d.open=open;return d}
function box(p){return el(p,'div','','ap45')}
function link(p,t,url){const a=el(p,'a',t+' ↗');a.href=url;a.rel='noopener noreferrer';a.target='_blank'}
function input(p,label,type='text',v=''){
 const l=el(p,'label',label),f=el(l,type==='select'?'select':'input');if(type!=='select')f.type=type;
 if(type==='checkbox'){f.checked=!!v;l.className='apSwitch';l.prepend(f)}else f.value=v;
 return f;
}
el(document.head,'style',`
.ap45{font:14px/1.45 system-ui;min-width:0;overflow-wrap:anywhere;white-space:normal;margin:9px 0}
.ap45 *{box-sizing:border-box;min-width:0;max-width:100%}
.ap45 details,.ap45 .apCall{padding:10px 12px;border:1px solid var(--border,#8885);border-radius:16px;margin:7px 0;background:color-mix(in srgb,var(--accent,#129870) 4%,transparent)}
.ap45 details details{background:none;padding:7px 9px;border-radius:12px}
.ap45 summary{cursor:pointer;font-weight:720;line-height:1.45;padding:3px 0}
.ap45 small,.ap45 label,.ap45 a{display:block;font:inherit;font-size:13px;margin:7px 0}
.ap45 p{font:inherit;margin:7px 0;white-space:pre-line}
.ap45 label.apSwitch{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid var(--border,#8884)}
.ap45 input,.ap45 textarea,.ap45 select{display:block;width:100%;padding:8px;font-size:15px;margin-top:3px;border:1px solid var(--border,#8886);background:var(--paper,#fff);color:inherit;border-radius:10px}
.ap45 textarea{min-height:110px}
.ap45 .apSwitch input[type=checkbox]{appearance:auto;width:20px!important;height:20px;min-height:0;flex:none;margin:0;accent-color:var(--accent)}
.ap45 button,.ap45 button.secondary-btn,.ap45 button.primary-btn{width:auto;min-height:36px;margin:4px 5px 4px 0;padding:7px 11px;font-size:13px;white-space:normal;border-radius:11px}
.ap45 .apTiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:9px 0}
.ap45 .apTiles div{padding:10px;border-radius:14px;border:1px solid var(--border,#8884);background:color-mix(in srgb,var(--accent,#129870) 8%,transparent);font-size:12px}
.ap45 .apTiles strong{display:block;font-size:21px;line-height:1.25;color:var(--accent)}
.ap45 progress{width:100%;accent-color:var(--accent);height:9px}
.ap45 [hidden]{display:none!important}
`);
function tiles(p,pairs){const t=el(p,'div','','apTiles');for(const [label,v] of pairs){const a=el(t,'div');el(a,'strong',v);a.append(label)}}
function reports(date){
 const seen=new Set(),rows=[];
 for(const r of state.data?.bossDamageReports||[]){
  if(!/засчит/i.test(r.status)||/отмен|не\s*засчит/i.test(r.status)||!r.name)continue;
  const key=getBossReportDateKey_(r.date||r.timestamp),id=[r.name,key,r.timestamp||r.date,JSON.stringify(r.actions)].join('|');
  if(!key||seen.has(id))continue;
  seen.add(id);
  const d=key.slice(0,4)+'-'+key.slice(4,6)+'-'+key.slice(6),age=(Date.parse(date)-Date.parse(d))/day;
  if(age>=0)rows.push({name:r.name.trim(),age,d,v:names.map(k=>Math.max(0,getActionValue(r.actions,k)))});
 }
 return rows;
}
function stats(rows){
 const sum=a=>names.map((_,i)=>a.reduce((n,r)=>n+r.v[i],0));
 const week=rows.filter(r=>r.age<7),before=rows.filter(r=>r.age>=7&&r.age<14);
 const a=sum(week),b=sum(before),days=new Set(week.map(r=>r.d)).size;
 const last=rows.length?Math.min(...rows.map(r=>r.age)):null;
 return {a,b,days,last,sum,drop:b[0]>=4&&a[0]*2<=b[0]};
}
const advice=v=>!v[0]&&!v[1]&&!v[2]?'Начни с короткого диалога. Спроси, куда человеку хотелось бы поехать и почему.':!v[1]&&!v[2]?'Предложи встречу тем, кто проявил интерес. Объясни, что речь о партнёрской программе клуба.':!v[2]?'Уточни, интересно ли узнать о клубе. Если да, предложи два времени встречи.':!v[3]?'После встречи узнай, какие вопросы остались о подписке и её стоимости. Уважай отказ.':'Предложи новому партнёру вместе пройти первое задание и согласуйте следующий контакт.';
function summary(s){return labels.map((x,i)=>x+' · '+s.a[i]+' (ранее '+s.b[i]+')').join('\n')}
function analytics(p,s){
 tiles(p,labels.map((l,i)=>[l,s.a[i]]));
 note(p,'Предыдущие 7 дней в том же порядке · '+s.b.join(' / '));
 line(p,'Дней с отчётом · '+s.days+' из 7'+(s.drop?'\nКасаний стало как минимум вдвое меньше. Уточни, нужна ли помощь.':''));
 const bar=el(p,'progress');bar.max=7;bar.value=s.days;
 const [a,b,c,d]=s.a,rate=(x,y)=>y?+(100*x/y).toFixed(1)+'%':'—';
 line(p,'Предложения / касания · '+rate(b,a)+'\nВстречи / предложения · '+rate(c,b)+'\nРегистрации / встречи · '+rate(d,c)+(d?'\nВстреч на регистрацию · '+(c/d).toFixed(1):''));
 note(p,'Считаем действия в засчитанных отчётах. Участники разных этапов могут отличаться, поэтому доля бывает выше 100%.');
}
const journey='Открой кабинет и проверь профиль|Познакомься с наставником и согласуй цель|Посмотри презентацию клуба|Запиши три вопроса о подписке|Попробуй приглашение в тренажёре|Внеси в CRM первый контакт с его согласия|Обсуди первую неделю с наставником|Пройди урок об открытых вопросах|Запиши голосовое приглашение и прослушай|Предложи удобное время встречи|Изучи материалы о Travel Advantage|Объясни стоимость и условия подписки своими словами|Потренируй ответ на «Я подумаю»|Сравни две недели в отчётах|Посмотри запись обучения|Изучи компенсационный план|Пройди тест по маркетингу|Разбери ошибку с наставником|Проведи тренировочную презентацию|Назначь следующее касание в CRM|Проверь, все ли договорённости выполнены|Расскажи о клубе без обещаний дохода|Пройди тест по общению|Отрепетируй спокойный ответ на отказ|Проверь расчёт ранга|Посмотри, на каком этапе нужна помощь|Собери частые вопросы о клубе|Обсуди результаты с наставником|Выбери цель на следующий месяц|Подведи итоги и составь новый план'.split('|');
function mentor(me,add,mode){
 const root=$('apCoach')||box($('coachWhy').parentElement.parentElement);root.id='apCoach';
 const open=root.querySelector('details')?.open;root.replaceChildren();
 const date=cfg.date||me.date,n=(Date.parse(date)-Date.parse(cfg.start))/day;
 if(cfg.team&&journey[n])add('route'+n,'День '+(n+1)+' из 30 · '+journey[n]);
 if(!cfg.coach&&!cfg.analytics)return;
 const s=stats(reports(date).filter(r=>r.name===me.p.name));
 const d=fold(root,'Моя неделя · '+s.days+' из 7 дней с отчётом',open);
 if(cfg.analytics)analytics(d,s);
 if(cfg.coach){
   line(d,advice(s.a));
   if(mode.chat)btn(d,s.a[2]?'Разговор о клубе':'Тренировать приглашение',()=>{$('coachOpen').click();document.querySelector('#coachModes [data-scene="'+(s.a[2]?'explain':'invite')+'"]').click()},true);
   note(d,'В справке напиши «Найди в библиотеке Silver», чтобы увидеть материалы и источники.');btn(d,'Найти ответ в библиотеке',()=>{switchTab('gym');gym54.library();[...$('tabs57').children].find(e=>e.textContent==='Материалы команды')?.click()});
 }
}
function answer(q,me){
 if(!me||!cfg.coach)return '';
 if(/автопилот|центр автоматизации/i.test(q))return 'Главный администратор открывает «Система» → «Автопилот». Здесь настраиваются проверки, помощь новичкам и очередь уведомлений. В личной CRM открой «На сегодня».';
 if(!/мо[яиюй].*(недел|конверси|динамик|воронк)|что улучшить|над чем работать|слабое место/i.test(q))return '';
 const s=stats(reports(cfg.date||me.date).filter(r=>r.name===me.p.name));
 return (cfg.analytics?'За 7 дней по сравнению с предыдущими\n'+summary(s)+'\n':'')+advice(s.a);
}
function forecast(d,rank,m){
 if(!cfg.analytics)return '';
 const goal=Math.max(0,rank[1]-m.reg),bin=Math.max(0,rank[2]-m.bin);
 if(!goal&&!bin)return '';
 const actor=getCurrentTgActor(),me=members().find(p=>[actor.id,actor.username].filter(Boolean).includes(getBoundTg(p)));
 if(!me)return '';
 const rows=reports(cfg.date||today()).filter(r=>r.name===me.name&&r.age<28),regs=rows.reduce((n,r)=>n+r.v[3],0);
 if(!regs||new Set(rows.map(r=>r.d)).size<3)return 'Для оценки темпа нужны регистрации и хотя бы три дня с отчётами за 28 дней. ';
 const count=Math.ceil(Math.max(goal,bin)/6);
 return 'Оптимистичный сценарий · от '+count+' регистраций, около '+Math.ceil(count*28/regs)+' дн. при темпе '+regs+' за 28 дней, если каждая даст 6 баллов в нужных ветках. Без срока удержания ранга. ';
}
function receipt(name){
 const actor=getCurrentTgActor(),me=members().find(p=>p.name===name);
 if(!me||![actor.id,actor.username].filter(Boolean).includes(getBoundTg(me)))return;
 if(!cfg.coach||control40Live.coach46?.enabled===false)return;
 const v=names.map(k=>state.counts[k]||0);
 if(!v.some(Boolean))return;
 const root=$('apReceipt')||box($('screen-rating'));root.id='apReceipt';root.parentElement.prepend(root);
 root.replaceChildren();const d=el(root,'div','','apCall');el(d,'strong','После отчёта · план на завтра');line(d,advice(v));btn(d,'Понятно',()=>root.remove());
}
const closed=x=>/отказ|не (писать|звонить|интерес)|не беспокоить|стоп|партн[её]р|клиент|отпис|нет интереса|закрыт/i.test(x.status||'');
const contacts=x=>Array.from({length:7},(_,i)=>({date:x['touchDate'+(i+1)],text:x['touch'+(i+1)]})).filter(t=>t.date&&t.text).sort((a,b)=>b.date.localeCompare(a.date));
function suggestion(x){
 if(closed(x))return ['Активных напоминаний нет',''];
 const last=contacts(x)[0],text=[x.status,last?.text].join(' ').toLowerCase();
 const intro=(x.name||'').trim().split(' ')[0];
 const msg=/отказ|не пиши|не звон|не беспок|не хочет|не интерес/.test(text)?['Уважай отказ. Не планируй новое обращение.','']:
 /цен|стоим|дорог|подписк/.test(text)?['Уточни вопрос о расходах','Хочешь, я покажу условия подписки и поясню, какие платежи предусмотрены?']:
 /подума|думает|позже/.test(text)?['Уважай паузу','Удобно вернуться к нашему разговору о клубе или пока отложим?']:
 /проведена|встретил|показал|посмотр/.test(text)?['Уточни впечатления','Что запомнилось из нашего разговора о клубе? Есть вопросы, которые стоит разобрать вместе?']:
 /назнач|договорил/.test(text)?['Подтверди договорённость','Наша встреча в силе? Если планы изменились, давай подберём другое время.']:
 ['Предложи короткое знакомство','Я участвую в закрытом клубе путешественников с партнёрской программой. Интересно узнать, как это устроено? Можем обсудить за кофе.'];
 return [msg[0],msg[1]?(intro?intro+', привет! ':'Привет! ')+msg[1]:''];
}
function message(p,x){
 const [step,text]=suggestion(x);line(p,step);if(!text)return;
 const t=el(p,'textarea');t.value=text;t.setAttribute('aria-label','Черновик сообщения');
 btn(p,'Скопировать',async()=>{if(!crm43Valid())return;try{await navigator.clipboard.writeText(t.value);showToast('Скопировано')}catch{t.focus();t.select()}});
}
function crm(){
 $('apCrm')?.remove();if(!cfg.crm||!crm43Valid())return;
 const root=box(c43('body'));root.id='apCrm';c43('stats').after(root);
 const date=today(),due=[],past=[];
 for(const x of crm43Data.rows){
   if(closed(x)||!suggestion(x)[1])continue;
   const last=contacts(x)[0]?.date;
   if(x.next&&x.next<=date)due.push([x.next,x]);
   else if(!x.next&&last&&Date.parse(date)-Date.parse(last)>=cfg.stale*day)past.push([last,x]);
 }
 const d=fold(root,'На сегодня · '+due.length+'   /   Без следующей даты · '+past.length);
 note(d,'Личная CRM не меняет отчёты, рейтинг и баллы. Сообщения отправляешь самостоятельно.');
 for(const [list,title] of [[due,'Срок наступил'],[past,'Пауза от '+cfg.stale+' дн.']]){
  if(!list.length)continue;
  el(d,'strong',title);
  for(const [dt,x] of list.sort((a,b)=>a[0].localeCompare(b[0]))){
    const row=fold(d,x.name+' · '+dt);
    row.ontoggle=()=>{if(!row.open||row.children.length>1||!crm43Valid())return;message(row,x);btn(row,'Открыть контакт',()=>crm43Edit(x),true)};
  }
 }
 if(!due.length&&!past.length)line(d,'На сегодня всё. Укажи дату следующего касания в карточке контакта.');
}
function editor(ed,x,fields,plus){
 editorAbort.abort();editorAbort=new AbortController();
 if(!cfg.crm||!crm43Valid())return;
 const root=box(ed);ed.firstElementChild.after(root);
 const d=fold(root,'Подсказка и быстрая заметка');
 const tips=el(d,'div');
 const update=()=>{tips.replaceChildren();if(crm43Valid())message(tips,Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])))};
 d.ontoggle=()=>{if(d.open)update()};
 ed.addEventListener('change',e=>{if(root.isConnected&&d.open&&!root.contains(e.target))update()},{signal:editorAbort.signal});
 const t=el(d,'textarea');t.placeholder='Например, встретились, договорились созвониться в пятницу';
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(SR)btn(d,'Продиктовать',()=>{
   if(!crm43Valid()||!confirm('Браузер может передать речь сервису распознавания. Начать диктовку?'))return;
   const r=new SR();r.lang='ru-RU';r.onresult=e=>{if(root.isConnected&&crm43Valid())t.value=e.results[0][0].transcript};
   r.onerror=()=>showToast('Введи текст вручную или используй диктовку клавиатуры');try{r.start()}catch{t.focus()}
 });
 const info=note(d,'Проверь предложенные данные перед сохранением. Можно использовать микрофон клавиатуры.');
 btn(d,'Внести в карточку',()=>{
   const v=t.value.trim();if(!v||!crm43Valid())return;
   let i=1;while(i<=7&&(fields['touch'+i]?.value||fields['touchDate'+i]?.value))i++;
   if(i>7){info.textContent='Все семь касаний заполнены.';return}
   if(!fields['touch'+i])plus.click();
   fields['touch'+i].value=v;fields['touchDate'+i].value=today();
   const w=['воскрес','понедель','вторник','сред','четвер','пятниц','суббот'].findIndex(a=>v.toLowerCase().includes(a));
   const dt=Date.parse(today()),n=/послезавтра/i.test(v)?2:/завтра/i.test(v)?1:w>=0?(w-new Date(dt).getUTCDay()+7)%7||7:0;
   const stop=/отказ|не хочет|не пиши|не беспок/i.test(v);
   if(!stop&&!closed({status:fields.status.value})&&n&&fields.next.value<=today())fields.next.value=iso(dt+n*day);
   if(!fields.status.value)fields.status.value=stop?'Отказ':/встретил|пров[её]л.*встреч/i.test(v)?'Проведена встреча':/думает|подума/i.test(v)?'Думает':'';
   t.value='';info.textContent='Касание '+i+' добавлено в форму. Проверь статус и дату, затем нажми «Сохранить».';update();
 },true);
}
let editorAbort=new AbortController();
const hash=s=>[...s].reduce((a,c)=>Math.imul(a^c.codePointAt(0),16777619)>>>0,2166136261).toString(36);
function poster(title,body,person){
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
 const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,1080,1350);
 g.addColorStop(0,'#07213c');g.addColorStop(.52,'#10564f');g.addColorStop(1,'#081833');c.fillStyle=g;c.fillRect(0,0,1080,1350);
 c.strokeStyle='#7edcca44';c.lineWidth=2;
 for(let i=0;i<10;i++){c.beginPath();c.ellipse(884,70,260+i*26,410+i*27,.63,0,7);c.stroke()}
 for(let i=0;i<135;i++){c.fillStyle='#ffedb077';c.beginPath();c.arc(i*977%1080,i*537%1350,1+i%3,0,7);c.fill()}
 c.fillStyle='#f9dd95';c.font='bold 34px Arial';c.fillText('РАКЕТЫ   /   MWR LIFE',80,134);
 c.font='bold 72px Arial';c.fillStyle='#fff';c.fillText(title,80,330,920);
 c.font='bold 56px Arial';c.fillStyle='#8ff5d3';if(person)c.fillText(person,80,465,920);
 let y=person?605:500;c.font='44px Arial';c.fillStyle='#fff';
 for(const part of body.split('\n')){
  let row='';
  for(const word of part.split(' ')){if(row&&c.measureText(row+word).width>910){c.fillText(row,80,y,920);y+=66;row=''}row+=word+' '}
  c.fillText(row,80,y,920);y+=86;
 }
 if(y>1310)return showToast('Сократи текст для открытки');
 c.fillStyle='#f9dd95';c.fillRect(80,1240,160,6);
 cv.toBlob(async blob=>{
  if(!blob)return;
  const file=new File([blob],'Rakety.png',{type:'image/png'});
  try{
   if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file]});return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }catch(e){if(e.name!=='AbortError')showToast('Сохранение недоступно')}
 },'image/png');
}
function card(name,rank){
 switchTab('gym');gym54.library();
 [...$('tabs57').children].find(x=>x.textContent==='Карты признания ранга')?.click();
 for(const [id,title] of [['partner60',name],['rank59','Ранг · '+rank]]){
  const field=$(id),opt=[...field.options].find(x=>x.text===title);
  if(!opt)continue;field.value=opt.value;field.dispatchEvent(new Event('change'));
 }
}
function team(p,data,rows){
 const {settings:c,day:date,people,done}=data;
 const roster=members().map(m=>{const name=m.name.trim(),r=rows.filter(x=>x.name===name),s=stats(r),[,start,birth,rank]=people.find(x=>x[0]===name)||[];
 return {name,s,start,birth,rank,age:start?(Date.parse(date)-Date.parse(start))/day:null}});
 const total=stats(rows),month=rows.filter(x=>x.d.slice(0,7)===date.slice(0,7)),v=total.sum(month),count=roster.filter(x=>x.s.days).length;
 const elapsed=+date.slice(-2),days=new Date(Date.UTC(+date.slice(0,4),+date.slice(5,7),0)).getUTCDate();
 tiles(p,[['Активны за 7 дней',count+' / '+roster.length],['Регистрации за месяц',v[3]+' / '+c.goal]]);
 if(c.analytics){
  const a=fold(p,'Сводка и прогноз команды');
  analytics(a,total);
  line(a,elapsed<3?'Для прогноза нужны три дня месяца.':'При текущем темпе к концу месяца ≈ '+Math.round(v[3]*days/elapsed)+' регистраций. До цели осталось '+Math.max(0,c.goal-v[3])+'.');
  note(a,'Линейная оценка по отчётам с начала месяца. Дни без записей считаются нулевыми.');
  const choose=input(a,'Отчёты партнёра','select');choose.add(new Option('Выбери партнёра',''));
  roster.forEach((m,i)=>choose.add(new Option(m.name,String(i))));
  const detail=el(a,'div');choose.onchange=()=>{detail.replaceChildren();if(choose.value){const s=roster[choose.value].s;analytics(detail,s);line(detail,advice(s.a))}};
 }
 if(!c.team)return;
 const watch=fold(p,'Кому предложить помощь'),queue=fold(p,'Готовы к отправке');
 note(queue,'Только уведомления внутри приложения. Проверяй текст и получателя. Открытки сохраняются отдельно.');
 let drafts=0;
 function draft(name,id,title,body,rank){
  const key=id+'_'+hash(name);if(done.includes(key))return;
  drafts++;
  const item=fold(queue,(name||'Вся команда')+' · '+title);
  const t=input(item,'Заголовок','text',title);t.maxLength=120;
  const b=el(item,'textarea');b.value=body;b.maxLength=1200;b.setAttribute('aria-label','Текст уведомления');
  if(rank)btn(item,'Открытка · '+rank,()=>card(name,rank));
  else if(!name||id.startsWith('birth'))btn(item,'Открытка PNG',()=>poster(t.value,b.value,name));
  for(const [op,label] of [['send','Отправить'],['dismiss','Убрать']])btn(item,label,()=>{
    if(confirm((op==='send'?'Отправить уведомление · '+(name||'вся команда'):'Убрать из очереди')+'?\n'+t.value+'\n'+b.value))load('admin_draft_pilot45',{op,key,name,title:t.value,body:b.value});
  },op==='send');
 }
 for(const {name,s,start,age,birth,rank} of roster){
   const gap=s.last??age;
   if(gap==null)note(watch,name+' · нет отчётов и даты старта');
   else if(gap>=c.delay||s.drop){
     const stage=gap>=c.delay*7?'Лично связаться':gap>=Math.ceil(c.delay*3.5)?'Помощь наставника':gap>=c.delay*2?'Предложить помощь':'Проверить планы';
     line(watch,name+' · '+gap+' дн. без отчёта · '+stage+(s.drop?' · спад касаний':''));
     if(gap>=c.delay)draft(name,'pause_'+iso(Date.parse(date)-gap*day)+'_'+hash(stage),'Как идут дела?',gap>=c.delay*2?'Как ты? Если что-то мешает двигаться дальше, можем вместе разобрать один вопрос. Когда тебе удобно?':'Если сегодня были действия, отметь их в отчёте. Если нужна помощь, напиши наставнику.');
   }
   if(start&&journey[age])draft(name,'start_'+date,'День '+(age+1)+' из 30',journey[age]+'. Если появятся вопросы, обратись к наставнику.');
   if(birth===date.slice(5))draft(name,'birth_'+date,'С днём рождения!','Пусть впереди будет больше путешествий, тёплых встреч и поводов гордиться собой. С любовью, команда «Ракеты»!');
   if(rank)draft(name,'rank_'+hash(rank),'Поздравляем с рангом '+rank+'!','За этим достижением стоят твои усилия и поддержка команды. Желаем новых открытий и ярких путешествий!',rank);
 }
 if(watch.children.length===1)note(watch,'Сейчас нет сигналов.');
 for(const [title,period,key] of [['Команда за 7 дней',rows.filter(r=>r.age<7),iso(Date.parse(date)-((new Date(date).getUTCDay()+6)%7)*day)],['Итоги с начала месяца',month,date.slice(0,7)]]){
  if(!period.length)continue;
  const scores=total.sum(period);
  const leaders=roster.map(m=>[m.name,new Set(period.filter(r=>r.name===m.name).map(r=>r.d)).size]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
  draft('','period_'+key,title,'На '+date.split('-').reverse().join('.')+'\n'+labels.map((l,i)=>l+' · '+scores[i]).join('\n')+'\nБольше всего дней с отчётами — '+leaders.filter(x=>x[1]===leaders[0][1]).slice(0,3).map(x=>x[0]).join(', ')+'. Спасибо за работу!');
 }
 queue.firstChild.textContent+=' · '+drafts;
}
async function load(action='admin_get_pilot45',payload={}){
 const root=$('pilotAdmin');if(!isOwnerAdminUser()){root.replaceChildren();return}
 if(busy)return;
 busy=true;const status=el(root,'p','Обновляю…');root.prepend(status);root.inert=true;
 try{
  const data=await callAdminAction(action,payload);if(!isOwnerAdminUser()||!data?.ok)throw Error('Нет доступа');
  renderAdmin(data);
  if(action==='admin_save_pilot45'){
   const {coach,analytics,team,crm,stale}=data.settings;
   receive({...cfg,coach,analytics,team,crm,stale});
   dailyCoach.refresh();if(crm43Valid())window.pilot45.crm();
  }
  if(action!=='admin_get_pilot45')showToast(action==='admin_save_pilot45'?'Настройки сохранены':action==='admin_run_pilot45'?'Проверка завершена · смотри журнал':payload.op==='send'?'Уведомление опубликовано':'Убрано из очереди');
 }catch(e){status.textContent='Не удалось обновить · '+e.message;btn(status,'Повторить чтение',()=>load())}
 finally{busy=false;root.inert=false}
}
function renderAdmin(data){
 const outer=$('pilotAdmin'),root=box(document.createDocumentFragment()),c=data.settings;
 const header=el(root,'div','','apCall');
 el(header,'strong',data.active?'Расписание работает':'Расписание не запущено');
 note(header,data.tz+' · '+data.day+' · '+(data.log.length?'Последний запуск '+new Date(data.log.at(-1).at).toLocaleString('ru'):'В журнале пока нет запусков'));
 btn(header,'Обновить',()=>load());btn(header,'Запустить проверку',()=>load('admin_run_pilot45'));
 const settings=fold(root,'Настройки автоматизации',!c.rev),f={};
 for(const [key,label] of Object.entries({coach:'Разбор недели и советы наставника',crm:'Подсказки в личной CRM',analytics:'Аналитика и прогнозы',team:'Новички, внимание и поздравления',health:'Ежечасная проверка таблицы',links:'Проверка видео YouTube · 10 в день',backup:'Еженедельная копия листов таблицы'}))f[key]=input(settings,label,'checkbox',c[key]);
 note(settings,'Расписание включается после сохранения. Копии содержат все листы, включая закрытые данные CRM. Доступ не расширяется. Код и настройки сервера не копируются.');
 for(const [key,label,min,max] of [['hour','Ежедневный запуск с этого часа · '+data.tz,0,23],['weekday','День копии · 1 пн — 7 вс',1,7],['goal','Цель команды по регистрациям на месяц',1,10000],['delay','Дней без отчёта до напоминания',1,14],['stale','Пауза в CRM, дней',3,90]]){
   const e=f[key]=input(settings,label,'number',c[key]);e.min=min;e.max=max;e.required=true;
 }
 const person=fold(settings,'Старт, день рождения и ранг');
 note(person,'После первого сохранения новые имена получают маршрут на 30 дней при проверке команды. Для текущих участников укажи дату старта. Ранг выбирай после подтверждения.');
 const select=input(person,'Партнёр','select');select.add(new Option('Без изменений',''));
 members().forEach(x=>select.add(new Option(x.name,x.name.trim())));
 const start=input(person,'Начало маршрута','date'),birth=input(person,'День рождения · месяц-день'),rank=input(person,'Подтверждённый ранг','select');
 birth.placeholder='12-31';rank.add(new Option('Без поздравления',''));mwrRanks.forEach(([r])=>rank.add(new Option(r,r)));
 select.onchange=()=>{const info=data.people.find(x=>x[0]===select.value)||[];[start,birth,rank].forEach((e,i)=>{e.value=info[i+1]||'';e.disabled=!select.value})};select.onchange();
 btn(settings,'Сохранить настройки',()=>{
   const next={rev:c.rev};
   for(const [key,e] of Object.entries(f)){if(!e.reportValidity())return;next[key]=e.type==='checkbox'?e.checked:Number(e.value)}
   if(select.value&&birth.value&&!/^\d\d-\d\d$/.test(birth.value))return showToast('Укажи месяц и день, например 12-31');
   load('admin_save_pilot45',{settings:next,person:select.value?{name:select.value,start:start.value,birthday:birth.value,rank:rank.value}:null});
 },true);
 team(root,data,reports(data.day));
 const history=fold(root,'Технический журнал · '+data.log.length);
 if(data.copy)link(history,'Копия таблицы · '+data.backup,data.copy);
 if(data.perf.length)line(history,'Последние запросы · '+data.perf.length+'\nСреднее время · '+Math.round(data.perf.reduce((n,r)=>n+Number(r.ms||0),0)/data.perf.length)+' мс\nОшибки · '+data.perf.filter(r=>r.ok===false).length);
 if(data.bad.length)note(history,'Не удалось получить сведения. Проверь доступность вручную.');
 for(const id of data.bad)link(history,'YouTube · '+id,'https://youtu.be/'+id);
 for(const r of [...data.log].reverse())line(history,new Date(r.at).toLocaleString('ru')+'\n'+r.items.join('\n'));
 if(!data.log.length)note(history,'Нажми «Запустить проверку», чтобы проверить систему сейчас.');
 outer.replaceChildren(root);
}
function receive(data){cfg=data||{};if(!cfg.crm){$('apCrm')?.remove();c43('editor')?.querySelector('.ap45')?.remove()}}
function lookup(q){
 if(!cfg.coach)return false;
 const match=q.match(/^(?:найди в библиотеке|по материалам|в библиотеке)\s+(.+)/i);
 if(!match)return false;
 $('coachChat').close();switchTab('gym');gym54.library();
 const files=[...$('tabs57').children].find(x=>x.textContent==='Материалы команды');
 if(files)files.click();
 else window.library57.show(Math.max(0,state.data.catalog57?.tabs?.findIndex(x=>x.type==='files')||0));
 $('query54').value=match[1].slice(0,185);$('ai54').checked=false;
 $('search54').click();return true;
}
function reader(action,read){
 if(!read||!['main_data','get_notifications','get_my_timezone','get_my_personal_schedule','get_menu_order','admin_get_pilot45'].includes(action))return;
 return async(url,opt)=>{
   try{const r=await fetch(url,opt);if(![502,503,504].includes(r.status))return r}
   catch(e){if(e.name!=='TypeError'||!navigator.onLine)throw e}
   await new Promise(resolve=>setTimeout(resolve,750));
   return fetch(url,opt);
 };
}
btn($('pilotAdmin'),'Открыть Автопилот',()=>load());
return {reader,lookup,receive,load,mentor,crm,editor,receipt,forecast,answer};
})();
