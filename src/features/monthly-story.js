
/* Monthly stories. Read the selected profile, never write points, awards or CRM. */
(()=>{
'use strict';
const by=id=>document.getElementById(id+'480'),dialog=by('story'),canvas=by('scene'),ctx=canvas.getContext('2d');
const T=(ru,en,kk)=>({en,kk})[document.documentElement.lang]||ru;
const title=()=>T('Итоги месяца','Monthly recap','Ай қорытындысы');
const locale=()=>({en:'en-GB',kk:'kk-KZ'})[document.documentElement.lang]||'ru-RU';
const num=v=>v==null||v===''||!Number.isFinite(+v)?null:+v;
const fmt=v=>v==null?'—':v.toLocaleString(locale(),{maximumFractionDigits:1});
const norm=s=>String(s||'').trim().toLowerCase().replace(/ё/g,'е');
const monthLabel=k=>new Date(k+'-01T12:00Z').toLocaleDateString(locale(),{month:'long',year:'numeric',timeZone:'UTC'}).replace(/\s*г\.$/,'');
const dayLabel=d=>new Date(d+'T12:00Z').toLocaleDateString(locale(),{day:'numeric',month:'long',timeZone:'UTC'});
const monthAgo=k=>{const d=new Date(k+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()-1);return d.toISOString().slice(0,7)};
function today(){
 const s=state.data?.calendar53?.today;
 if(/^\d{4}-\d\d-\d\d$/.test(s||''))return s;
 const key=getBossReportDateKey_(state.data?.todayDate);
 return key?key.replace(/^(....)(..)(..)$/, '$1-$2-$3'):new Date(Date.now()+18000000).toISOString().slice(0,10)
}
const lastDay=()=>today().slice(0,7)!==new Date(Date.parse(today())+86400000).toISOString().slice(0,7);
const palette=()=>({sky:'#89ddff',black:'#edca88',classic:'#a5ef9e',light:'#6ff3ca',dark:'#a0e9a1',gold:'#ffd36d',ruby:'#ff91a9',winter:'#b2e8ff',christmas:'#ffbc84'})[document.documentElement.dataset.rocketTheme]||'#7ff3d8';
function refresh(){
 const p=getCurrentProfileParticipant(),me=shield46.info?.member;
 document.getElementById('launch481').hidden=!me||p?.name!==me||!!window.ops47?.preview;by('open').textContent=title();
 by('open').disabled=!p;
 const show=!!p&&p.name===me&&lastDay()&&!loadHiddenProfileSections().includes('seasons');
 by('ready').hidden=!show;
 if(show)by('ready').textContent=T('Твои итоги месяца готовы  →','Your recap is ready  →','Ай қорытындың дайын  →');
 if(dialog.open&&p?.name!==partner?.name)dialog.close();
}
const actions=()=>[
 T('Обучение','Training','Оқу'),T('Контент','Content','Контент'),T('Касания','Contacts','Байланыс'),T('Предложения','Invitations','Ұсыныстар'),
 T('Встречи и Zoom','Meetings & Zoom','Кездесулер мен Zoom'),T('Выходы на трёшку','Three-way calls joined','Үшжақты кездесуге қатысу'),
 T('Проведено трёшек','Three-way calls led','Үшжақты кездесулер өткізу'),T('Регистрации','Registrations','Тіркелу')];
function collect(p,h,rows){
 const key=h.monthKey, prefix=key.replace('-',''), points=num(h.points),prev=num(rows.find(x=>x.monthKey===monthAgo(key))?.points);
 const delta=points!=null&&prev!=null?+(points-prev).toFixed(1):null;
 const old=rows.filter(x=>x.monthKey<key).map(x=>num(x.points)).filter(n=>n!=null);
 const record=old.length>0&&points!=null&&points>Math.max(...old);
 const counts=Object.assign({},h.actions,h.categoryCounts);
 const totals=TASKS.map(t=>Math.max(0,getActionValue(counts,t.key)||0));
 const days=new Date(Date.UTC(+key.slice(0,4),+key.slice(5),0)).getUTCDate();
 const daily=Array(days).fill(null),seen=new Set(),fromReports=TASKS.map(()=>0);
 for(const r of state.data.bossDamageReports||[]){
  if(!r||norm(r.name)!==norm(p.name)||!/засчит/i.test(r.status)||/отмен|не\s*засчит/i.test(r.status))continue;
  const date=getBossReportDateKey_(r.date||r.timestamp),i=+date.slice(6)-1;
  if(!date.startsWith(prefix)||i<0||i>=days||date>today().replaceAll('-',''))continue;
  const vals=TASKS.map(t=>Math.max(0,getActionValue(r.actions,t.key)));
  const id=[date,r.timestamp||r.date,...vals].join('|');
  if(seen.has(id))continue;
  seen.add(id);
  daily[i]=(daily[i]||0)+vals.reduce((s,n,j)=>{fromReports[j]+=n;return s+n*TASKS[j].points},0);
 }
 const peak=Math.max(0,...daily),best=peak>0?key+'-'+String(daily.indexOf(peak)+1).padStart(2,'0'):null;
 const haveCounts=Object.keys(counts).length>0;
 const values=haveCounts?totals:fromReports;
 const top=values.map((n,i)=>({n,label:actions()[i],score:n*TASKS[i].points})).filter(x=>x.n>0).sort((a,b)=>b.score-a.score);
 const meetings=haveCounts||seen.size?values[4]:null;
 const wins=new Set(),store=state.bossStore||{};
 for(const kind of ['week','month'])for(const b of store[kind+'Bosses']||[]){
  if(!b?.defeatedAt||!getBossReportDateKey_(b.defeatedAt).startsWith(prefix))continue;
  if(getPartnerBossDamage_(b,kind,p)>0)wins.add(kind+'/'+b.id)
 }
 const ledger=loadPartnerAwardsLedger()[p.name.trim().toLowerCase()]||[],removed=loadRemovedAwardsMap_()[p.name.trim().toLowerCase()]||[];
 const medal=Array.isArray(ledger)&&ledger.find(a=>a?.monthKey===key&&a.title&&!removed.includes(a.instanceId)&&a.isDestroyer);
 const rank=points>0&&num(h.rank)>0?+h.rank:null;
 const award=record?T('Личный рекорд по баллам','Personal points record','Жеке ұпай рекорды'):rank===1?T('Первое место в команде','First in the team','Командада бірінші орын'):medal&&document.documentElement.lang==='ru'?String(medal.title):rank&&rank<=3?T('В тройке лидеров','Top three','Үздік үштікте'):top.length?T('Главное действие · ','Top activity · ','Негізгі әрекет · ')+top[0].label:null;
 return {key,points,rank,meetings,delta,prev,award,top,daily,peak,best,wins:wins.size,live:h.isLiveCurrentMonth,days:daily.filter(n=>n>0).length};
}
let partner,history=[],data,slides=[],index=0,elapsed=0,paused=false,raf=0,stamp=0,dirty=true,accent;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),sky=new Image();
const pts=(v=data.points)=>T(({one:'балл',few:'балла',other:'балла'})[new Intl.PluralRules('ru').select(v)]||'баллов',Math.abs(v)===1?'point':'points','ұпай'),place=()=>T('Место в команде','Team rank','Командадағы орын');
const meeting=()=>T('Встречи и Zoom','Meetings & Zoom','Кездесулер мен Zoom');
const boss=()=>T('Победы над боссами','Boss victories','Босстарды жеңу');
const change=()=>T('К прошлому месяцу','vs. previous month','Өткен аймен салыстыру');
const deltaText=()=> (data.delta>0?'+':'')+fmt(data.delta);
const vs=()=>data.prev>0?deltaText()+' '+T('б.','pts','ұп.')+'  /  '+(data.delta>0?'+':'')+fmt(data.delta/data.prev*100)+'%':deltaText()+' '+pts(data.delta);
const nameLines=s=>{
 let result=[''];ctx.font='700 36px Arial,sans-serif';
 for(const word of s.split(/\s+/)){const i=result.length-1,add=(result[i]+' '+word).trim();if(i===0&&result[i]&&ctx.measureText(add).width>449)result.push(word);else result[i]=add}
 return result;
};
function draw(k=1){
 const d=data,kind=slides[index],final=kind==='card',white='#f6faff',muted='#c4d2e3',a=accent;
 const text=(s,y,size,color=white,weight=700,x=38,width=464,align='left')=>{
  ctx.font=weight+' '+size+'px Arial,sans-serif';
  const w=ctx.measureText(String(s)).width;
  if(w>width)ctx.font=weight+' '+size*width/w+'px Arial,sans-serif';
  ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(String(s),x,y)
 };
 const line=(x,y,w,c,h=1)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const value=n=>fmt(n==null?null:Math.round(n*k*10)/10);
 const detail=(label,v,y)=>{line(38,y-41,464,'#bedcff44');text(label,y,22,muted,500,38,260);text(v,y,26,white,700,501,191,'right')};
 ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#030a18';ctx.fillRect(0,0,540,960);
 if(sky.naturalWidth)ctx.drawImage(sky,0,0,540,960);
 const g=ctx.createRadialGradient(420,215,5,390,236,415);g.addColorStop(0,a+'45');g.addColorStop(1,a+'00');ctx.fillStyle=g;ctx.fillRect(0,0,540,960);
 const fade=ctx.createLinearGradient(0,490,0,960);fade.addColorStop(0,'#03091300');fade.addColorStop(.24,'#041127bb');fade.addColorStop(.52,'#06101fee');fade.addColorStop(1,'#030a17');ctx.fillStyle=fade;ctx.fillRect(0,490,540,470);
 ctx.save();ctx.translate(411,225);ctx.rotate(-.53);
 for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(0,0,205+i*36,99+i*21,0,0,2*Math.PI);ctx.strokeStyle=a+(i===0?'88':'38');ctx.lineWidth=1;ctx.stroke()}
 const theta=2.2+(1-k)*1.6+index*.17;
 ctx.beginPath();ctx.arc(241*Math.cos(theta),120*Math.sin(theta),6,0,Math.PI*2);ctx.shadowBlur=23;ctx.shadowColor=a;ctx.fillStyle=a;ctx.fill();ctx.restore();
 text('Р А К Е Т Ы',67,20,a,800,38,135);
 text(monthLabel(d.key).toUpperCase(),67,17,white,600,502,287,'right');
 line(38,91,464,'#edfaff48');
 const nm=nameLines(partner.name);
 const big=(v,label)=>{text(v,370,145,white,800);text(label,414,26,a,600)};
 const heading=(s)=>text(s,170,34,white,700);
 const note=(s)=>text(s,899,17,muted,500);
 if(kind==='start'||final){
  nm.forEach((s,i)=>text(s,158+i*41,36));
  big(value(d.points),pts());
  if(final){
   const lines=[];
   if(d.rank)lines.push([place(),'№ '+d.rank]);
   if(d.meetings!=null)lines.push([meeting(),fmt(d.meetings)]);
   if(d.delta!=null)lines.push([change(),vs()]);
   if(d.wins)lines.push([boss(),fmt(d.wins)]);
   else if(d.best)lines.push([T('Лучший день','Best day','Үздік күн'),dayLabel(d.best)]);
   lines.forEach(([l,v],i)=>detail(l,v,638+i*62));
   if(d.award)text(d.award,865,23,a);
  }else{
   text(d.rank?'№ '+d.rank:'—',697,96);
   text(place(),744,30,a,600);
   if(d.award)text(d.award,829,26);
  }
  note(d.live?T('На ','As of ','Күні · ')+today().split('-').reverse().join('.'):title());
 }else if(kind==='actions'){
  heading(T('Месяц в действиях','Your activity','Айдағы әрекеттер'));
  big(value(d.meetings),meeting());
  text(T('Больше всего баллов принесли','Top points by activity','Ең көп ұпай әкелген әрекеттер'),615,24);
  d.top.slice(0,3).forEach((item,i)=>{
   const y=670+i*78;text(item.label,y,22,white,600,38,310);text(fmt(item.score),y,23,a,700,502,135,'right');
   line(38,y+16,464,'#ffffff25',7);line(38,y+16,464*k*item.score/d.top[0].score,a,7)
  });
  note(T('Баллы за действия без бонусов','Activity points without bonuses','Бонустарсыз әрекет ұпайлары'));
 }else if(kind==='day'){
  heading(T('Лучший день','Best day','Үздік күн'));
  big(value(d.peak),dayLabel(d.best));
  text(T('Баллы за действия по дням','Activity points by day','Күнделікті әрекет ұпайлары'),618,24);
  const step=464/d.daily.length;
  d.daily.forEach((n,i)=>{const h=n>0?Math.max(3,k*152*n/d.peak):1;line(38+step*i,806-h,step-4,n===d.peak?a:n?'#b8cce1':'#ffffff46',h)});
  text('01',840,18,muted);text(d.daily.length,840,18,muted,600,501,50,'right');
  note(T('По зачтённым отчётам · активных дней: ','Active days in accepted reports · ','Есептердегі белсенді күндер · ')+d.days);
 }else if(kind==='growth'){
  heading(T('Баллы за два месяца','Two months in points','Екі айдағы ұпайлар'));
  big((d.delta>0?'+':'')+value(d.delta),change());
  [d.prev,d.points].forEach((n,i)=>{
   const y=661+108*i;text(monthLabel(i?d.key:monthAgo(d.key)),y,25);text(fmt(n),y,26,a,700,502,172,'right');
   line(38,y+19,464,'#FFFFFF25',12);line(38,y+19,464*k*Math.max(0,n)/Math.max(1,n,d.prev,d.points),i?a:muted,12)
  });
  note(d.live?T('Текущий месяц ещё идёт','This month is still in progress','Бұл ай әлі аяқталған жоқ'):title());
 }else if(kind==='wins'){
  heading(T('Командные победы','Team victories','Командалық жеңістер'));
  big(d.wins,boss());
  text(T('Твой вклад в победу','Your contribution','Жеңіске қосқан үлесің'),665,32);
  text(T('Учтены бои с твоим уроном','Battles with your damage','Сен қатысқан шайқастар'),718,23,muted,500);
  if(d.award)text(d.award,826,27,a);
  note(T('По сохранённой истории боёв','Based on saved battles','Сақталған шайқастар бойынша'));
 }
}
const duration=6000;
function controls(){
 const end=index===slides.length-1;
 by('pause').disabled=end;by('pause').textContent=paused?'▶':'Ⅱ';
 by('pause').setAttribute('aria-label',paused?T('Продолжить','Play','Жалғастыру'):T('Пауза','Pause','Кідірту'));
 by('back').disabled=index===0;
 by('next').textContent=end?'↻':'→';
 by('next').setAttribute('aria-label',end?T('Сначала','Replay','Қайталау'):T('Далее','Next','Келесі'));
 by('save').textContent=end?T('Сохранить PNG','Save PNG','PNG сақтау'):T('К карточке','View card','Карточка');
 by('share').hidden=!end||!navigator.share;
 by('share').textContent=T('Поделиться','Share','Бөлісу');
}
function tick(t){
 if(!dialog.open)return;
 if(stamp&&!paused&&!document.hidden)elapsed+=Math.min(120,t-stamp);
 stamp=t;
 if(elapsed>=duration&&index<slides.length-1){go(index+1);return}
 const k=paused||reduce.matches?1:1-Math.pow(1-Math.min(elapsed/780,1),3);
 if(dirty||k<1){draw(k);dirty=k<1}
 by('meter').children[index].firstChild.style.transform='scaleX('+(index===slides.length-1?1:elapsed/duration)+')';
 if(!paused)raf=requestAnimationFrame(tick)
}
function go(i){
 by('still').hidden=true;canvas.hidden=false;
 cancelAnimationFrame(raf);index=Math.max(0,Math.min(i,slides.length-1));elapsed=stamp=0;dirty=true;
 if(index===slides.length-1)paused=true;
 by('meter').replaceChildren(...slides.map((_,j)=>{const slot=document.createElement('span'),fill=document.createElement('i');fill.style.transform='scaleX('+(j<i?1:0)+')';slot.append(fill);return slot}));
 by('message').textContent='';
 canvas.setAttribute('aria-label',[partner.name,monthLabel(data.key),index+1+' / '+slides.length,[
  fmt(data.points)+' '+pts()+', '+place()+' '+fmt(data.rank),meeting()+' '+fmt(data.meetings),data.best&&dayLabel(data.best)+' '+fmt(data.peak),vs(),boss()+' '+data.wins,title()
 ][['start','actions','day','growth','wins','card'].indexOf(slides[index])]].join(' · '));
 if(!reduce.matches&&canvas.animate)canvas.animate([{opacity:.42,transform:'translateX(7px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
 controls();tick(performance.now())
}
function choose(){
 const h=history.find(x=>x.monthKey===by('month').value);if(!h)return;
 data=collect(partner,h,history);
 slides=['start',data.top.length?'actions':null,data.best?'day':null,data.delta!==null?'growth':null,data.wins?'wins':null,'card'].filter(Boolean);
 paused=reduce.matches;go(0)
}
function open(){
 partner=getCurrentProfileParticipant();if(!partner)return;
 history=getPartnerSeasonHistory(partner.name).filter(h=>/^\d{4}-(0[1-9]|1[012])$/.test(h.monthKey)&&h.monthKey<=today().slice(0,7)&&num(h.points)!=null).reverse();
 if(!history.length)return showToast(T('Пока нет данных за месяц','No monthly data yet','Айлық деректер жоқ'));
 by('month').replaceChildren(...history.map(h=>new Option(monthLabel(h.monthKey),h.monthKey)));
 accent=palette();dialog.style.setProperty('--tone480',accent);
 by('back').setAttribute('aria-label',T('Назад','Back','Артқа'));
 by('close').setAttribute('aria-label',T('Закрыть','Close','Жабу'));
 by('month').setAttribute('aria-label',title());dialog.setAttribute('aria-label',title());
 if(!sky.src)sky.src='orbit480.webp';
 dialog.showModal();choose()
}
function pause(){
 if(index===slides.length-1)return;
 paused=!paused;stamp=0;dirty=true;cancelAnimationFrame(raf);controls();tick(performance.now())
}
function next(){if(index===slides.length-1){paused=reduce.matches;go(0)}else go(index+1)}
function save(share){
 if(index!==slides.length-1){go(slides.length-1);return}
 const name='Rakety_'+data.key+'.png',status=by('message');
 try{
  draw(1);
  const bytes=Uint8Array.from(atob(canvas.toDataURL('image/png').split(',')[1]),ch=>ch.charCodeAt(0));
  const blob=new Blob([bytes],{type:'image/png'});
  if((share||/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)&&navigator.share&&window.File){
   const files=[new File([blob],name,{type:'image/png'})];
   if(!navigator.canShare||navigator.canShare({files})){
    navigator.share({files,title:title()}).catch(e=>{if(e.name!=='AbortError')fallback()});return
   }
  }
  const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(blob);dialog.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  if(share)status.textContent=T('Карточка скачана для отправки','Card downloaded for sharing','Карточка жүктелді');
 }catch{fallback()}
 function fallback(){
  status.textContent=T('Удерживай картинку для сохранения','Hold image to save','Сақтау үшін суретті басып тұр');
  by('still').src=canvas.toDataURL();by('still').hidden=false;canvas.hidden=true;
 }
}
sky.onload=()=>{if(dialog.open){dirty=true;if(paused)draw(1)}};
by('open').onclick=by('ready').onclick=open;
by('month').onchange=choose;by('pause').onclick=pause;by('close').onclick=()=>dialog.close();
by('next').onclick=next;by('back').onclick=()=>go(index-1);
by('save').onclick=()=>save(false);by('share').onclick=()=>save(true);
let touch;
canvas.ontouchstart=e=>{touch=e.touches[0]?.clientX};
canvas.ontouchend=e=>{const dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>42){e.preventDefault();if(dx<0)next();else go(index-1)}};
canvas.onclick=e=>{if(e.offsetX<canvas.clientWidth*.3)go(index-1);else if(e.offsetX>canvas.clientWidth*.7)next();else pause()};
dialog.onkeydown=e=>{if(e.target===by('month'))return;if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')go(index-1)};
dialog.onclose=()=>{if(dialog.open)return;cancelAnimationFrame(raf);history=[];partner=data=null;ctx.clearRect(0,0,540,960);by('still').removeAttribute('src');canvas.removeAttribute('aria-label')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open&&!paused)pause()});
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.recap480={refresh};
refresh();
})();
