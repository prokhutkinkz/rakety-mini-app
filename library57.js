window.library57=(()=>{
 const $=id=>document.getElementById(id);
 const styles=document.createElement('style');
 styles.textContent=`
 #library54{box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain}
 #library54 .top57{position:sticky;top:-16px;z-index:2;background:var(--paper,#fff);padding:10px 0 7px}
 #tabs57{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-height:24dvh;overflow-y:auto}
 #tabs57 button{margin:0;width:auto;padding:8px 7px;min-height:38px;font-size:12px;border-radius:20px;overflow-wrap:anywhere;max-width:100%}
 #library54 a.card57{display:flex;gap:12px;align-items:center;text-decoration:none;padding:13px 5px;border-bottom:1px solid #87978b55;line-height:1.35}
 #library54 .play57{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;color:var(--on-action);background:var(--action);font-size:13px}
 #library54 .card57 small{margin:4px 0 0}
 #manager57 .tools57{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
 #manager57 .tools57 button{width:auto;padding:7px 10px;min-width:40px;flex:0 1 auto}
 #manager57 .tools57 button:disabled{opacity:.42}
 #manager57 .record57{padding:10px 0;border-bottom:1px solid #8885}
 #manager57 select{box-sizing:border-box}
 #manager57 fieldset{margin:0;padding:0;min-width:0;border:none}
 #manager57 .footer57{position:sticky;top:8px;background:var(--paper,#fff);border-radius:14px;padding:5px;z-index:1}
 #edit57{box-sizing:border-box} #edit57 input{box-sizing:border-box}
 `;
 document.head.append(styles);
 function node(parent,tag,text='',cls=''){
   const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
 }
 function button(parent,title,fn,cls=''){
   const b=node(parent,'button',title,cls);b.type='button';b.onclick=fn;return b;
 }
 const modal=$('library54'),top=modal.firstElementChild,link=modal.querySelector('a');
 const heading=document.createElement('div');heading.className='top57';modal.prepend(heading);heading.append(top);
 const nav=node(heading,'div');nav.id='tabs57';nav.setAttribute('role','group');nav.setAttribute('aria-label','Темы библиотеки');
 const plan=node(modal,'div'),files=node(modal,'div'),videos=node(modal,'div');
 const original=[...modal.children].filter(x=>![heading,plan,files,videos,link].includes(x));
 files.append(...original);plan.append(link);link.className='card57';link.textContent='';
 node(link,'span','PDF','play57');const doc=node(link,'div');node(doc,'strong','Компенсационный план MWR Life');node(doc,'small','На русском языке · 26.2 · 15 страниц ↗');
 node(plan,'p','В экзамене после ответа можно перейти к нужной странице этого документа.');
 button(plan,'Начать тест',()=>{modal.close();gym54.start()},'main54');
 const removed=new Set();
 const head=document.querySelector('.notifications-panel-head');
 head.style.flexWrap='wrap';head.firstElementChild.style.width='100%';
 const ask=node(document.body,'dialog','','pop53 g54');ask.id='ask58';
 ask.setAttribute('aria-label','Очистить все уведомления?');
 ask.onclick=e=>e.stopPropagation();
 node(ask,'h2','Очистить все уведомления?');
 const info=node(ask,'p');
 const actions=node(ask,'div','','pair54');
 button(actions,'Отмена',()=>ask.close());
 let ids=[],clearing=false;
 const clear=button(head,'Очистить всё',()=>{
   if(clearing||!currentNotifications_.length)return;
   ids=currentNotifications_.map(n=>String(n.id));
   info.textContent='Из твоего списка исчезнут все текущие уведомления ('+ids.length+'). У других партнёров они останутся. Новые сообщения будут приходить как обычно.';
   ask.showModal();
 },'notifications-mark-btn');
 clear.id='clear58';
 function updateClear(){clear.disabled=clearing||!currentNotifications_.length}
 new MutationObserver(updateClear).observe($('notificationsList'),{childList:true});
 updateClear();
 const yes=button(actions,'Очистить',async()=>{
   if(clearing)return;
   clearing=true;updateClear();ask.close();
   try{
     const r=await postAppAction_('clear_notifications58',{ids});
     if(!r?.ok)throw Error('Не удалось очистить список');
     ids.forEach(id=>removed.add(id));
     currentNotifications_=currentNotifications_.filter(n=>!removed.has(String(n.id)));
     renderNotifications_();
     $('notificationUnreadDot').style.display=currentNotifications_.some(x=>!x.read)?'':'none';
     showToast('Список уведомлений очищен');
   }catch(e){showToast(e.message)}
   finally{clearing=false;updateClear()}
 });
 yes.style.cssText='background:#b12441;color:white';
 styles.textContent+=`
 #tabs57{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 #tabs57 button{border-radius:13px;font-size:12px;line-height:1.2;padding:6px;min-height:43px}
 #clear58:disabled{opacity:.45}
 #library54 .fold58{border:1px solid #80968c55;border-radius:14px;padding:0 12px;margin:8px 0}
 #library54 .fold58 summary{font-size:14px;padding:12px 0;margin:0}
 #library54 .fold58 a{display:block;padding:9px 0;overflow-wrap:anywhere}
 #library54 .fold58 p{margin:4px 0 12px}
 #library54 .fold58 .card57{display:flex;padding:7px 0}
 #library54 .fold58 .play57{height:28px;width:28px;border-radius:9px}
 #ask58{box-sizing:border-box}
 `;
 function fold(parent,label){
   const el=node(parent,'details','','fold58');
   node(el,'summary',label);return el;
 }
 function external(parent,label,href){
   const a=node(parent,'a',label+' ↗');a.href=href;a.target='_blank';a.rel='noopener noreferrer';
 }
 let reportUrl;
 modal.addEventListener('close',()=>{if(reportUrl){URL.revokeObjectURL(reportUrl);reportUrl=null}});
 function legal(){
   node(videos,'small','MWR Life и Travel Advantage · 17.12.2026');
   const reg=fold(videos,'Регистрация компаний');
   function ref(parent,label,href,description){
     external(parent,label,href);node(parent,'p',description);
   }
   ref(reg,'США · MWR Life, LLC','https://search.sunbiz.org/Inquiry/CorporationSearch/ConvertTiffToPDF?documentNumber=M16000006432&storagePath=COR%5C2025%5C0204%5C43866700.tif','Компания из Делавэра. Во Флориде зарегистрирована 11.08.2016 под № M16000006432. 03.02.2025 подано заявление о прекращении этой регистрации в штате.');
   ref(reg,'Франция · MWR Life, LLC','https://annuaire-entreprises.data.gouv.fr/entreprise/mwr-life-llc-825322126','SIREN 825 322 126 · APE 46.19B. Дата регистрации в RCS — 02.03.2017.');
   ref(reg,'Франция · Travel Advantage SAS','https://annuaire-entreprises.data.gouv.fr/entreprise/travel-advantage-sas-849497789','SIREN 849 497 789 · NAF 79.11Z. Туристическое агентство с 05.03.2019. Адрес в реестре — 46 B avenue Maine, 75015 Paris.');
   ref(reg,'Великобритания · MWR Life Limited','https://find-and-update.company-information.service.gov.uk/company/10573892','№ 10573892. Зарегистрирована 19.01.2017, ликвидирована 17.03.2026. Статус относится к этому британскому юрлицу.');
   const licenses=fold(videos,'Туристические реестры и номера');
   ref(licenses,'Atout France · список операторов, стр. 3','https://registre-operateurs-de-voyages.atout-france.fr/c/document_library/get_file?uuid=dac114cd-28f9-48b7-a284-ff0e3273b481&groupId=10157#page=3','Запись IM099230001 указывает Travel Advantage с адресом в Матозиньюше, Португалия.');
   ref(licenses,'Travel Advantage · Seller of Travel','https://traveladvantage.com/','Компания указывает номера Florida ST41125, California 2135175-50 и Iowa 1479. Актуальность проверяй в реестрах штатов.');
   node(licenses,'small','Для конкретной брони проверь договор, условия возврата и страховой полис.');
   const org=fold(videos,'Отраслевые организации');
   external(org,'IATA · система идентификации TIDS (PDF)','https://www.iata.org/contentassets/bfacf03f8e914960898e262df2777352/tids.pdf');
   external(org,'Atout France · о французском агентстве','https://www.france.fr/ru/article/21555/');
   external(org,'ETOA · Европейская туристическая ассоциация','https://www.etoa.org/about-us/');
   node(org,'small','Здесь можно узнать об организациях. Членство конкретной компании проверяется отдельно.');
   const reviews=fold(videos,'Отзывы и публикации');
   external(reviews,'Trustpilot · отзывы о Travel Advantage','https://www.trustpilot.com/review/www.traveladvantage.com');
   external(reviews,'Business For Home · профиль MWR Life','https://ru.businessforhome.org/companies/mwr-life/');
   const doc=fold(videos,'Аналитический отчёт · PDF');
   node(doc,'p','Авторский обзор @pointsgrowth от 12.06.2026 · 4 страницы. Выводы автора сверяй с актуальными реестрами.');
   const area=node(doc,'div');
   const load=button(area,'Показать отчёт',async()=>{
     load.disabled=true;load.textContent='Загружаю…';
     try{
       if(!reportUrl){
         const r=await postAppAction_('library54',{op:'report58'});
         if(!modal.open||!area.isConnected)return;
         reportUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob(r.data),x=>x.charCodeAt(0))],{type:'application/pdf'}));
       }
       area.replaceChildren();
       const a=node(area,'a','Скачать PDF');a.href=reportUrl;a.download='Аналитический отчёт.pdf';
       const frame=node(area,'iframe');frame.title='Аналитический отчёт';frame.src=reportUrl;frame.style.cssText='border:0;width:100%;height:43vh';
     }catch(e){load.disabled=false;load.textContent='Попробовать ещё раз';showToast(e.message)}
   });
 }

 const defaultCatalog={"version":0,"tabs":[{"type":"video","name":"Презентации компании","videos":[{"id":"-vswydEHom4","title":"Николай Стомер | Презентация MWR и Travel Advantage"},{"id":"uqhzzHL5EnQ","title":"Вадим Фурдей | Новая презентация MWR и Travel Advantage"},{"id":"6iD7pJOUOE8","title":"Александр Перевезенцев | Презентация MWR и Travel Advantage"},{"id":"KPG7zaLafrw","title":"Артемий Медани | Презентация MWR и Travel Advantage"},{"id":"34NYHY2Wp7Q","title":"Илья Татару | Презентация MWR и Travel Advantage"},{"id":"nYETtI8hxzY","title":"Нурлан Ахметов | Презентация MWR и Travel Advantage"},{"id":"54gXikSvZSk","title":"Григорий Елисеев | Презентация MWR и Travel Advantage"},{"id":"0OYClWAwZAM","title":"Тимур Акимжанов | Презентация MWR и Travel Advantage"},{"id":"Jq0Iz9GJenY","title":"Гульнара Сейфулина | Презентация MWR и Travel Advantage"},{"id":"UyFouc_SRL8","title":"Роман Мишук | Презентация MWR и Travel Advantage"},{"id":"gJ3zsMxf7Wc","title":"Алексей Мишин | Презентация MWR и Travel Advantage"},{"id":"FnVkPkYNoTI","title":"Фариза Бекмаханбет | Презентация MWR и Travel Advantage"},{"id":"oEXLHzyoA4k","title":"Игорь Чермашенцев | Презентация MWR и Travel Advantage"},{"id":"h4OMEpDTiWY","title":"Елена Соловьева | Презентация MWR и Travel Advantage"},{"id":"nmLF637SrSE","title":"Максима Маркисеев | Презентация MWR и Travel Advantage"},{"id":"nD-rlFkNPlg","title":"Виктор Высоцкий | Презентация MWR и Travel Advantage"},{"id":"cbJcoIyjR4g","title":"Ренат Искаков | Презентация MWR и Travel Advantage"},{"id":"eEtyUhMu9xg","title":"Нуржамал Акматалиева | Презентация MWR и Travel Advantage"},{"id":"6MsNnEjE3eg","title":"Евгений Нагиев | Презентация MWR и Travel Advantage"},{"id":"hRBKNWXUaKU","title":"Светлана Немцова | Презентация MWR и Travel Advantage"},{"id":"jKmCrNXf4ts","title":"Дмитрий Тишанский | Презентация MWR Life"},{"id":"QxcmnaEOByE","title":"Малайзия","group":"languages"},{"id":"ZbJUoFAvwZ4","title":"Испанский","group":"languages"},{"id":"kT1hSaaXFSY","title":"Индия","group":"languages"},{"id":"zJ15Ae8k1nc","title":"Арабский","group":"languages"},{"id":"bZQgKF-9eLA","title":"Японский","group":"languages"},{"id":"Kn6eg39bBbQ","title":"Корейский","group":"languages"},{"id":"13HD4KcbzDQ","title":"Английский","group":"languages"},{"id":"AR5cA0bAZkk","title":"Индонезийский","group":"languages"},{"id":"whOPiWgyMUw","title":"Китайский · кантонский","group":"languages"},{"id":"0rfpJbYSg64","title":"Польский","group":"languages"},{"id":"HyBTJIV7K1c","title":"Китайский · мандарин","group":"languages"},{"id":"SGxHTOMJw0w","title":"Румынский","group":"languages"},{"id":"JZNG8wbmlA4","title":"Итальянский","group":"languages"},{"id":"s6DgcPxFT80","title":"Португальский","group":"languages"},{"id":"mL7V_Mv8KeY","title":"Вьетнамский","group":"languages"},{"id":"nGFbA4Esal8","title":"Немецкий","group":"languages"},{"id":"e6pax2I1cM8","title":"Русский","group":"languages"},{"id":"QFAd9sDn-bA","title":"Филиппинский","group":"languages"},{"id":"lBAyGUObzhU","title":"Греческий","group":"languages"},{"id":"r8xVUm1OV_k","title":"Шведский","group":"languages"},{"id":"GTQb2ola2iU","title":"Тайский","group":"languages"},{"id":"fFQ6aruk_Qw","title":"Турецкий","group":"languages"},{"id":"QFfLzbrDUWE","title":"Маркетинг MWR · Серия 1 из 7","group":"course"},{"id":"3-zj-LLBxM8","title":"Маркетинг MWR · Серия 2 из 7","group":"course"},{"id":"ZzeXO08Dbw0","title":"Маркетинг MWR · Серия 3 из 7","group":"course"},{"id":"jgH9YvBgxlk","title":"Маркетинг MWR · Серия 4 из 7","group":"course"},{"id":"HrxwyjLlNCw","title":"Маркетинг MWR · Серия 5 из 7","group":"course"},{"id":"vpvapre0SjI","title":"Маркетинг MWR · Серия 6 из 7","group":"course"},{"id":"KmkRGySSVZ4","title":"Маркетинг MWR · Серия 7 из 7","group":"course"}]},{"type":"plan","name":"Маркетинг-план"},{"type":"files","name":"Материалы команды"},{"type":"legal","name":"Правовая часть компании"}],"schema58":true}
;
 let saved=defaultCatalog;
 function current(){
   const remote=state.data?.catalog57;
   if(remote?.schema58&&remote.version>=saved.version)saved=remote;
   return saved;
 }
 const url=id=>'https://www.youtube.com/watch?v='+id;
 const norm=s=>s.toLowerCase().replace(/ё/g,'е').trim();
 function show(i=0){
   const tabs=current().tabs,t=tabs[i]||tabs[0];
   nav.replaceChildren();
   tabs.forEach((v,j)=>{
     const b=button(nav,v.name,()=>{show(j);nav.children[j].focus({preventScroll:true})},v===t?'main54':'');
     b.setAttribute('aria-pressed',String(v===t));
   });
   files.hidden=t.type!=='files';plan.hidden=t.type!=='plan';videos.hidden=t.type!=='video';
   if(files.hidden)$('view54').querySelector('video')?.pause();
   videos.replaceChildren();modal.scrollTop=0;
   if(t.type==='legal'){videos.hidden=false;legal();return}
   if(t.type!=='video')return;
   const q=node(videos,'input');q.type='search';q.placeholder='Спикер, язык или видео';q.setAttribute('aria-label',q.placeholder);
   const count=node(videos,'small'),list=node(videos,'div');
   function render(){
     list.replaceChildren();
     const found=t.videos.filter(v=>norm(v.title+(v.group==="course"?" Александр Перевезенцев":"")).includes(norm(q.value)));
     count.textContent=found.length?'Видео на YouTube · '+found.length:t.videos.length?'Совпадений нет. Измени запрос.':'В этой теме пока нет видео.';
     const groups={};
     for(const [key,title] of [['languages','🌍 Презентации на разных языках'],['course','Маркетинг MWR Life · Александр Перевезенцев']]){
       const count=found.filter(v=>v.group===key).length;
       if(!count)continue;
       const section=groups[key]=fold(list,title+' · '+count);
       section.open=!!q.value.trim();
       if(key==='course')external(section,'Смотреть весь курс на YouTube','https://www.youtube.com/playlist?list=PLWu3NKvBo6x46LpKjmilDIs1tHRpGAM3T');
     }
     for(const v of found){
       const a=node(groups[v.group]||list,'a','','card57');a.href=url(v.id);a.target='_blank';a.rel='noopener noreferrer';
       const play=node(a,'span','','play57');play.setAttribute('aria-hidden','true');play.innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="M5 2L16 9 5 16Z"/></svg>';
       const label=node(a,'div'),[name,...desc]=v.title.split(' | ');
       node(label,'strong',name);if(desc.length)node(label,'small',desc.join(' | '));
       a.setAttribute('aria-label',v.title);
     }
   }
   q.oninput=render;render();
 }
 const root=$('manager57');
 if(!root)return {show,removed};
 const editor=node(document.body,'dialog','','pop53 g54');editor.id='edit57';
 let draft,index=0,busy=false,dirty=false;
 function parse(input){
   let u;
   try{u=new URL(input.trim().replace(/^(?!(?:https?:\/\/))/i,'https://'))}catch{return ''}
   const host=u.hostname.replace(/^(www\.|m\.|music\.)/,'');
   const parts=u.pathname.split('/');
   let id=host==='youtu.be'?parts[1]:host==='youtube.com'?parts[1]==='watch'?u.searchParams.get('v'):['live','shorts','embed'].includes(parts[1])?parts[2]:'':'';
   return /^[\w-]{11}$/.test(id||'')?id:'';
 }
 function edit(title,value,onSave,video){
   editor.replaceChildren();node(editor,'h2',title);
   function field(label,initial,max){
     const l=node(editor,'label',label),f=node(l,'input');f.value=initial;f.maxLength=max;return f;
   }
   const name=field('Название',value,video?180:60);
   const address=video?field('Ссылка на YouTube',video.id?url(video.id):'',2048):null;
   const group=video?node(node(editor,'label','Список'),'select'):null;
   if(group){
     for(const [id,title] of [['','Основной'],['languages','Презентации на разных языках'],['course','Маркетинг MWR Life']])group.add(new Option(title,id));
     group.value=video.group||'';
   }
   const error=node(editor,'p');error.setAttribute('role','alert');
   const row=node(editor,'div','','pair54');
   button(row,'Отмена',()=>editor.close());
   button(row,'Применить',()=>{
     const title=name.value.trim(),id=address&&parse(address.value);
     if(!title)return error.textContent='Укажи название';
     if(address&&!id)return error.textContent='Вставь ссылку на отдельное видео YouTube';
     const problem=onSave(title,id,group?.value);
     if(problem)return error.textContent=problem;
     editor.close();changed();
   },'main54');
   editor.showModal();
 }
 function move(arr,i,delta){
   const j=i+delta;
   [arr[i],arr[j]]=[arr[j],arr[i]];
   if(arr===draft.tabs)index=j;
   changed();
   if(arr!==draft.tabs)root.querySelectorAll('.record57')[j]?.scrollIntoView({block:'nearest'});
 }
 function arrows(bar,arr,i){
   for(const step of [-1,1]){
     const b=button(bar,step<0?'↑':'↓',()=>move(arr,i,step));
     b.setAttribute('aria-label',(step<0?'Выше':'Ниже')+' · '+(arr[i].title||arr[i].name));
     b.disabled=!arr[i+step];
   }
 }
 function changed(){dirty=true;renderAdmin()}
 async function sync(save=false){
   if(busy||!hasAdminPermission('library57'))return;
   if(!save&&dirty&&!confirm('Отменить несохранённые правки?'))return;
   if(save&&(!dirty||!confirm('Опубликовать изменения библиотеки для всей команды?')))return;
   busy=true;
   root.querySelector('fieldset').disabled=true;
   const status=node(root,'p',save?'Сохраняю…':'Загружаю…');
   try{
     const r=await callAdminAction(save?'admin_save_catalog57':'admin_get_catalog57',save?draft:{});
     if(!r?.catalog)throw Error('Не удалось получить библиотеку');
     saved=r.catalog;
     if(state.data)state.data.catalog57=saved;
     draft=JSON.parse(JSON.stringify(saved));
     dirty=false;index=Math.min(index,draft.tabs.length-1);
     renderAdmin();if(save)showToast('Библиотека обновлена');
   }catch(e){status.textContent=e.message;showToast(e.message)}
   finally{root.querySelector('fieldset').disabled=false;busy=false}
 }
 function renderAdmin(){
   root.replaceChildren();
   const box=node(root,'fieldset');
   if(!draft){button(box,'Управление вкладками и видео',()=>sync(),'main54');return}
   const arr=draft.tabs,t=arr[index];
   node(box,'small','Первая вкладка открывается по умолчанию. Стрелки меняют порядок.');
   const select=node(box,'select');select.setAttribute('aria-label','Вкладка библиотеки');
   arr.forEach((v,i)=>select.add(new Option((i+1)+'. '+v.name,i)));select.value=index;
   select.onchange=()=>{index=+select.value;renderAdmin()};
   const bar=node(box,'div','','tools57');arrows(bar,arr,index);
   function topic(old){
     edit(old?'Название вкладки':'Новая тема с видео',old?.name||'',name=>{
       if(arr.some(x=>x!==old&&norm(x.name)===norm(name)))return 'Такая вкладка уже есть';
       if(old)old.name=name;else{arr.push({name,type:'video',videos:[]});index=arr.length-1}
     });
   }
   button(bar,'Переименовать',()=>topic(t));
   if(t.type==='video')button(bar,'Удалить тему',()=>{
     if(confirm('Удалить «'+t.name+'» со всеми ссылками из библиотеки?')){
       arr.splice(index,1);index=Math.max(0,index-1);changed();
     }
   });
   button(box,'＋ Новая вкладка',()=>topic()).disabled=arr.length>=30;
   if(t.type==='video'){
     const list=t.videos;
     function movie(v){
       edit(v?'Изменить видео':'Добавить видео',v?.title||'',(title,id,group)=>{
         if(list.some(x=>x!==v&&x.id===id))return 'Этот ролик уже есть в теме';
         if(v)Object.assign(v,{title,id,group});else list.push({title,id,group});
       },v||{});
     }
     button(box,'＋ Добавить видео',()=>movie(),'main54');
     node(box,'small','Роликов · '+list.length);
     list.forEach((v,i)=>{
       const row=node(box,'div','','record57');
       const link=node(row,'a',(i+1)+'. '+v.title);link.href=url(v.id);link.target='_blank';link.rel='noopener noreferrer';
       if(v.group)node(row,'small',v.group==='course'?'Курс по маркетингу':'Языковые версии');const tools=node(row,'div','','tools57');arrows(tools,list,i);
       button(tools,'Заменить',()=>movie(v));
       if(arr.some(a=>a!==t&&a.type==='video'))button(tools,'Перенести',()=>{
         editor.replaceChildren();node(editor,'h2','Перенести видео');node(editor,'p',v.title);
         const target=node(editor,'select');target.setAttribute('aria-label','Новая тема');
         arr.forEach((a,i)=>{if(a!==t&&a.type==='video')target.add(new Option(a.name,i))});
         button(editor,'Перенести',()=>{
           const dest=arr[+target.value];
           if(dest.videos.some(x=>x.id===v.id))return showToast('Этот ролик уже есть в теме');
           dest.videos.push(...list.splice(i,1));editor.close();changed();showToast('Перенесено в «'+dest.name+'»');
         },'main54');
         button(editor,'Отмена',()=>editor.close());editor.showModal();
       });
       button(tools,'Удалить',()=>{if(confirm('Убрать «'+v.title+'» из списка?')){list.splice(i,1);changed()}});
     });
   }else node(box,'small',t.type==='legal'?'Реестры и материалы о компании.':t.type==='plan'?'Здесь открывается официальный план на русском языке.':'Файлы загружает владелец через библиотеку.');
   const footer=node(box,'div','','pair54 footer57');
   box.prepend(footer);
   button(footer,dirty?'Отменить':'Обновить',()=>sync());
   button(footer,'Сохранить',()=>sync(true),'main54').disabled=!dirty;
 }
 renderAdmin();
 return {show,removed};
})();
