window.library57=(()=>{
 const $=id=>document.getElementById(id);
 const styles=document.createElement('style');
 styles.textContent=`
 .rec60{padding:9px 0;border-bottom:1px solid var(--border);min-width:0}
 .rec60 .row60{display:flex;align-items:center;gap:11px;padding:7px 3px;color:inherit;text-decoration:none;line-height:1.35;overflow-wrap:anywhere}
 .rec60 a.row60:hover strong{text-decoration:underline}
 .rec60 .tile60{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;background:var(--action,var(--accent));color:var(--on-action,#fff)}
 .rec60 small{display:block;opacity:.76;margin-top:3px;font-size:12px}
 .rec60 .sub60{font-size:13px;color:var(--accent)}
 .rec60 .sub60 .tile60{background:transparent;color:inherit;border:1px solid var(--border)}
 .rec60 .arrow60{margin-left:auto;color:var(--accent)}
 #library54{box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain}
 #library54 .top57{position:sticky;top:-16px;z-index:2;background:var(--paper,#fff);padding:10px 0 7px}
 #tabs57{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-height:36dvh;overflow-y:auto}
 #tabs57 button{margin:0;width:auto;padding:8px 7px;min-height:38px;font-size:12px;border-radius:20px;overflow-wrap:anywhere;max-width:100%}
 #library54 .card57{display:flex;gap:12px;align-items:center;text-decoration:none;padding:13px 5px;border-bottom:1px solid #87978b55;line-height:1.35}
 #library54 .play57{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;color:var(--on-action);background:var(--action);font-size:13px}
 #library54 .card57 small{margin:4px 0 0}
 #manager57 .tools57{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
 #manager57 .tools57 button{width:auto;padding:7px 10px;min-width:40px;flex:0 1 auto}
 #manager57 .tools57 button:disabled{opacity:.42}
 #manager57 .record57{padding:10px 0;border-bottom:1px solid #8885}
 #manager57 select{box-sizing:border-box}
 #manager57 fieldset{margin:0;padding:0;min-width:0;border:none}
 #manager57 .footer57{position:sticky;top:8px;background:var(--paper,#fff);border-radius:14px;padding:5px;z-index:1}
 #edit57{box-sizing:border-box} #edit57 input,#edit57 select{box-sizing:border-box;min-width:0;width:100%;max-width:100%}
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
 const academy=node(plan,'a','','card57');academy.href='https://mwracademy.com/marketing/';academy.target='_blank';academy.rel='noopener noreferrer';
 node(academy,'span','↗','play57');const academyTitle466=node(academy,'div');node(academyTitle466,'strong','Маркетинг MWR Academy');node(academyTitle466,'small','Полный маркетинг-план на сайте академии');
 node(plan,'p','После ответа в тесте можно открыть нужную страницу русской версии PDF.');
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
 function shelves483(cat){
   if(cat.schema483)return cat;
   const tabs=cat.tabs.slice();
   if(!tabs.some(t=>t.type==='books'))tabs.push({type:'books',name:'Литература',books:[]});
   if(!tabs.some(t=>t.type==='video'&&t.name.trim().toLowerCase()==='полезные видео'))tabs.push({type:'video',name:'Полезные видео',videos:[]});
   return {...cat,tabs,schema483:true};
 }
 let saved=shelves483(defaultCatalog);
 function current(){
   const remote=state.data?.catalog57;
   if(remote?.schema58&&remote.version>=saved.version)saved=shelves483(remote);
   return saved;
 }
 const url=id=>'https://www.youtube.com/watch?v='+id;
 const norm=s=>s.toLowerCase().replace(/ё/g,'е').trim();
 function recording(r){
   const item=document.createElement('article');item.className='rec60';
   function row(href,title,path,main=false){
     const u=safeScheduleUrl_(href);
     if(!u&&!main)return;
     const a=node(item,u?'a':'div','',main?'row60':'row60 sub60');
     if(u){a.href=u;a.target='_blank';a.rel='noopener noreferrer'}
     const tile=node(a,'span','','tile60');tile.setAttribute('aria-hidden','true');
     tile.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="'+(main?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+path+'"/></svg>';
     const label=node(a,'div');node(label,'strong',title);
     if(main)node(label,'small',[r.date,r.time].filter(Boolean).join(' · '));
     if(u)node(a,'span','↗','arrow60').setAttribute('aria-hidden','true');
   }
   row(r.url,r.title||'Без названия','M7 4L20 12 7 20Z',true);
   row(r.presentationUrl,r.presentationLabel||'Презентация','M3 4H21V16H3ZM12 16V21M8 21H16M7 12L11 8 14 11 18 7');
   row(r.materialsUrl,r.materialsLabel||'Материалы','M5 3H15L20 8V21H5ZM14 3V9H20M8 13H17M8 17H15');
   item.insertAdjacentHTML('beforeend',rakety53.posterButton(r));
   return item.outerHTML;
 }
 function createCards59(){
   const pane=node(modal,'div');pane.id='recognition59';pane.hidden=true;
   styles.textContent+=`
   #tabs57 .mwr59{text-decoration:none;display:flex;align-items:center;justify-content:center;text-align:center;padding:5px;border:1px solid #87978b66;border-radius:13px;font-size:12px;font-weight:650}
   #recognition59 canvas,#recognition59 img{display:block;width:100%;height:auto;max-width:min(100%,46dvh);margin:8px auto;border-radius:14px}
   #recognition59 canvas.drag59{touch-action:none;cursor:grab}
   #recognition59 input,#recognition59 select{box-sizing:border-box;min-width:0;margin:3px 0}
   #recognition59 .pair54>*{min-width:0;flex:1}
   #recognition59 .pair54 button{font-size:13px;padding:8px 4px}
   #recognition59 input[type=range]{appearance:auto;min-height:28px;accent-color:var(--action);border:0;padding:0}
   #recognition59 small{margin:4px 0 7px}
   #recognition59 button:disabled{opacity:.5}
   #recognition59 button{margin:3px 0}
   #recognition59 .error59{color:#fff;background:#a32742;padding:8px;border-radius:10px}
   #recognition59 .out59{margin:10px 0;text-align:center}
   #recognition59 .out59 a{display:block;font-weight:700;padding:10px}
   #library54.making59 #tabs57{display:none}
   #library54.making59 .top57{padding-bottom:0}
   #library54.making59 .top57 b{display:none}
   #library54.making59 .top57 button{width:auto;font-size:13px;padding:6px 9px}
   `;
   const back=button(top,'‹ Библиотека',()=>show(0));top.prepend(back);back.hidden=true;
   const ranks=['Новый участник','Silver','Gold','Platinum','Titanium','Jade','Pearl','Emerald','Ruby','Sapphire','Diamond','Double Diamond','Triple Diamond','Blue Diamond','Black Diamond','Royal','Double Royal','Triple Royal','Blue Royal','Black Royal'];
   const ids=[13608,7670,7656,7662,14688,7658,7660,7654,7666,7668,7646,7650,7674,7642,7638,7664,7652,7676,7644,7640];
   const rank=node(pane,'select');rank.id='rank59';rank.setAttribute('aria-label','Ранг или приветствие');
   ranks.forEach((v,i)=>rank.add(new Option(i?'Ранг · '+v:'Новый участник · Welcome',String(i))));rank.value='1';
   const partner=node(pane,'select');partner.id='partner60';partner.setAttribute('aria-label','Партнёр');
   let roster=[],selected='';
   function populate(){
     roster=(state.data?.participants||[]).filter(p=>p.name?.trim()).slice().sort((a,b)=>a.name.localeCompare(b.name,'ru'));
     partner.replaceChildren(new Option('Выбрать партнёра…',''));
     roster.forEach((p,i)=>partner.add(new Option(p.name,String(i))));
   }
   const fields=node(pane,'div','','pair54');
   function nameField(title,kind){
     const f=node(fields,'input');f.placeholder=title;f.maxLength=50;f.autocomplete=kind;f.setAttribute('aria-label',title);return f;
   }
   const first=nameField('Имя','off'),last=nameField('Фамилия','off');
   const cv=node(pane,'canvas');cv.width=cv.height=880;
   cv.setAttribute('aria-label','Предпросмотр открытки. После загрузки перемещай фотографию пальцем или стрелками.');cv.tabIndex=0;
   const status=node(pane,'small');status.setAttribute('role','status');
   const retry=button(pane,'Загрузить шаблон ещё раз',()=>loadFrame());retry.hidden=true;
   const picker=node(pane,'input');picker.type='file';picker.accept='image/jpeg,image/png,image/webp,image/heic,image/heif';picker.hidden=true;
   const pick=button(pane,'Выбрать фотографию',()=>picker.click(),'main54');
   const controls=node(pane,'div');controls.hidden=true;
   const zlabel=node(controls,'label','Масштаб · 100%');zlabel.htmlFor='zoom59';
   const slider=node(controls,'input');slider.id='zoom59';slider.type='range';slider.min=100;slider.max=450;slider.value=100;
   const changes=node(controls,'div','','pair54');
   button(changes,'Повернуть ↻',()=>{angle=(angle+1)%4;reset(false)});
   button(changes,'По центру',()=>reset(false));
   const saveRow=node(pane,'div','','pair54');saveRow.style.cssText='position:sticky;bottom:-16px;background:var(--paper,#fff);padding:4px 0 10px';
   const save=button(saveRow,'Сохранить PNG',()=>output(false),'main54');
   const share=button(saveRow,'Поделиться',()=>output(true));
   share.hidden=typeof navigator.share!=='function'||typeof File!=='function';
   const inTelegram=()=>!!window.Telegram?.WebApp?.initData;
   const bot=button(pane,'Получить PNG в Telegram',()=>output(false,true));bot.hidden=!inTelegram();
   const result=node(pane,'div','','out59');
   node(pane,'small','2000 × 2000 · Исходное фото обрабатывается на устройстве. Бот получит PNG только с твоего согласия.');
   const src=node(pane,'a','Шаблоны MWR Academy ↗');src.target='_blank';src.rel='noopener noreferrer';
   let img=null,frame=null,angle=0,zoom=1,x=0,y=0,frameKey=0,photoKey=0,revision=0,fileUrl='',pending=false;
   const pointers=new Map();
   const welcome=()=>rank.value==='0';
   function geometry(){return welcome()?[1523,1116,401]:[997,507,375]}
   function dimensions(){
     const [cx,cy,r]=geometry(),w=angle%2?img.height:img.width,h=angle%2?img.width:img.height;
     const scale=2*r*zoom/Math.min(w,h);
     return {cx,cy,r,scale,mx:w*scale/2-r,my:h*scale/2-r};
   }
   const clamp=(n,m)=>Math.max(-m,Math.min(m,n));
   function draw(canvas){
     const c=canvas.getContext('2d'),[cx,cy,r]=geometry();
     c.save();c.scale(canvas.width/2000,canvas.width/2000);
     c.fillStyle='#192e43';c.fillRect(0,0,2000,2000);
     if(!frame){c.restore();return}
     c.save();c.beginPath();c.arc(cx,cy,r,0,Math.PI*2);c.clip();
     if(img){
       const {scale,mx,my}=dimensions();
       x=clamp(x,mx);y=clamp(y,my);
       c.translate(cx+x,cy+y);c.rotate(angle*Math.PI/2);
       c.imageSmoothingQuality='high';
       c.drawImage(img,-img.width*scale/2,-img.height*scale/2,img.width*scale,img.height*scale);
     }else{
       const glow=c.createLinearGradient(cx,cy-r,cx,cy+r);
       glow.addColorStop(0,'#506682');glow.addColorStop(1,'#15273e');c.fillStyle=glow;c.fillRect(cx-r,cy-r,r*2,r*2);
       c.fillStyle='#edf6ffbb';c.beginPath();c.arc(cx,cy-r*.23,r*.32,0,Math.PI*2);c.fill();
       c.beginPath();c.ellipse(cx,cy+r*.8,r*.68,r*.59,0,0,Math.PI*2);c.fill();
     }
     c.restore();c.drawImage(frame,0,0,2000,2000);
     const [head,...tail]=selected.split(/\s+/);
     const one=selected?head:first.value.trim(),two=selected?tail.join(' '):last.value.trim();
     const labels=one||two?[one,two]:['Имя','Фамилия'];
     c.textAlign='center';c.textBaseline='middle';
     function line(str,bx,by,maxSize,maxWidth,color){
       let sz=maxSize;c.font='bold '+sz+'px Arial, sans-serif';
       sz=Math.min(sz,sz*maxWidth/Math.max(1,c.measureText(str).width));
       c.font='bold '+sz+'px Arial, sans-serif';c.fillStyle=color;c.fillText(str,bx,by,maxWidth);
     }
     if(welcome()){
       line(labels[0],565,1023,145,980,'#253861');
       line(labels[1],565,1190,145,980,'#253861');
     }else{
       const fade=c.createLinearGradient(0,1192,0,1438);fade.addColorStop(0,'#0000');fade.addColorStop(.5,'#0009');fade.addColorStop(1,'#0000');
       c.fillStyle=fade;c.fillRect(0,1192,2000,246);
       c.shadowColor='#000';c.shadowBlur=10;c.shadowOffsetY=4;
       line(labels.filter(Boolean).join(' '),1000,1312,124,1700,'#fff');
     }
     c.restore();
   }
   function discard(){
     revision++;result.replaceChildren();
     if(fileUrl)URL.revokeObjectURL(fileUrl);fileUrl='';
   }
   function preview(){
     discard();draw(cv);
     slider.value=String(zoom*100);zlabel.textContent='Масштаб · '+Math.round(zoom*100)+'%';
     bot.disabled=save.disabled=share.disabled=!frame||!img||pending||(!selected&&(!first.value.trim()||!last.value.trim()));
     pick.textContent=img?'Заменить фотографию':'Выбрать фотографию';
     pick.classList.toggle('main54',!img);
     controls.hidden=!img;cv.classList.toggle('drag59',!!img);
     if(!retry.hidden||!frame||pending)return;
     status.className='';
     status.textContent=img?(save.disabled?'Заполни имя и фамилию. ':'')+'Перетащи фото в круге. Масштаб можно менять двумя пальцами.':'Выбери фото из галереи или нажми на открытку.';
   }
   function reset(all=true){zoom=1;x=y=0;if(all)angle=0;pointers.clear();preview()}
   function loadFrame(){
     const key=++frameKey;
     frame=null;retry.hidden=true;status.className='';status.textContent='Загружаю шаблон…';cv.hidden=true;
     src.href='https://mwracademy.com/'+(welcome()?'new-lifestyle-ambassadors/':'ru/rank-recognition-cards/');
     preview();
     const picture=new Image();
     picture.onload=()=>{if(key!==frameKey)return;frame=picture;cv.hidden=false;preview()};
     picture.onerror=()=>{if(key!==frameKey)return;status.textContent='Шаблон не загрузился. Проверь соединение.';retry.hidden=false};
     picture.src='cards59web/'+ids[+rank.value]+'.webp';
   }
   first.oninput=last.oninput=preview;
   rank.onchange=()=>{pointers.clear();loadFrame()};
   partner.onchange=async()=>{
     const p=roster[partner.value],key=++photoKey;
     selected=p?.name.trim()||'';fields.hidden=!!selected;img=null;pending=!!p;reset();
     if(!p)return;
     status.textContent='Загружаю фото профиля…';
     const sources=getAvatarCandidates(p);
     if(inTelegram()&&getBoundTgUsernameOnly(p))sources.splice(Math.min(1,sources.length),0,null);
     for(let url of sources){
       if(key!==photoKey)return;
       try{
         if(url===null)url=(await postAppAction_('card60_photo',{name:p.name})).photo;
         if(!url||key!==photoKey)continue;
         const photo=new Image();photo.crossOrigin='anonymous';photo.src=url;
         let timer;
         try{await Promise.race([photo.decode(),new Promise((_,fail)=>timer=setTimeout(fail,5000))])}finally{clearTimeout(timer)}
         if(key!==photoKey)return;
         if(photo.naturalWidth<2)continue;
         img=photo;pending=false;reset();return;
       }catch{}
     }
     if(key===photoKey){pending=false;preview();status.textContent='Фото профиля недоступно. Выбери фотографию из галереи.'}
   };
   picker.onchange=async()=>{
     const f=picker.files[0];picker.value='';if(!f)return;
     const key=++photoKey;pending=true;preview();status.textContent='Открываю фото…';
     const blobUrl=URL.createObjectURL(f);
     try{
       const picture=new Image();picture.src=blobUrl;await picture.decode();
       if(key!==photoKey)return;
       const s=Math.min(1,4096/Math.max(picture.naturalWidth,picture.naturalHeight));
       const local=document.createElement('canvas');
       local.width=Math.max(1,Math.round(picture.naturalWidth*s));local.height=Math.max(1,Math.round(picture.naturalHeight*s));
       local.getContext('2d').drawImage(picture,0,0,local.width,local.height);img=local;pending=false;reset();
     }catch(e){
       if(key!==photoKey)return;
       pending=false;preview();status.className='error59';status.textContent='Фото не открылось. Попробуй JPG или PNG.';
     }finally{URL.revokeObjectURL(blobUrl)}
   };
   slider.oninput=()=>{zoom=Number(slider.value)/100;preview()};
   cv.onkeydown=e=>{
     if(!img)return;
     const step={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
     if(step){e.preventDefault();x+=step[0];y+=step[1];preview()}
   };
   function point(e){
     const b=cv.getBoundingClientRect();return [(e.clientX-b.left)*2000/b.width,(e.clientY-b.top)*2000/b.height];
   }
   cv.onclick=()=>{if(!img)picker.click()};
   cv.onpointerdown=e=>{
     if(!img||pointers.size>=2)return;
     cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,point(e));
   };
   function gesture(){
     const [a,b]=pointers.values();
     return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[a[0],a[1],1];
   }
   cv.onpointermove=e=>{
     if(!pointers.has(e.pointerId))return;
     const [ax,ay,d]=gesture();pointers.set(e.pointerId,point(e));
     const [bx,by,D]=gesture(),[cx,cy]=geometry();
     const next=Math.max(1,Math.min(4.5,zoom*D/d));
     x=bx-cx+(x+cx-ax)*next/zoom;y=by-cy+(y+cy-ay)*next/zoom;zoom=next;
     preview();
   };
   cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>pointers.delete(e.pointerId);
   let sending=false;
   async function output(send,toBot=false){
     if(save.disabled||sending)return;
     discard();
     const rev=revision,full=document.createElement('canvas');
     full.width=full.height=2000;
     try{
       draw(full);
       const name='MWR-'+(welcome()?'Welcome':ranks[+rank.value].replaceAll(' ','-'))+'.png';
       const png=full.toDataURL('image/png').split(',')[1];
       full.width=full.height=1;
       const raw=atob(png),bytes=new Uint8Array(raw.length);
       for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
       const file=new File([bytes],name,{type:'image/png'}),data={files:[file]};
       const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
       if(!toBot&&(send||mobile||inTelegram())&&navigator.share&&navigator.canShare?.(data)){
         status.textContent='В меню устройства выбери «Сохранить изображение» или «Сохранить в Файлы».';
         try{await navigator.share(data);return}catch(e){if(e.name==='AbortError'||send)throw e}
       }
       if(send){status.textContent='Передача файлов недоступна. Нажми «Сохранить PNG».';return}
       if(inTelegram()){
         node(result,'strong','Получить PNG в личном чате с ботом?');
         node(result,'small','Бот получит готовую открытку и отправит файл только тебе. Сохрани его из чата без потери качества.');
         const actions=node(result,'div','','pair54');
         button(actions,'Отмена',()=>result.replaceChildren());
         button(actions,'Отправить мне',async()=>{
           if(rev!==revision||sending)return;
           sending=true;result.replaceChildren();status.textContent='Отправляю PNG…';
           try{
             await postAppAction_('card60_self',{png,confirmed:true});
             if(rev===revision)status.textContent='PNG отправлен в личный чат с ботом.';
           }catch(e){if(rev===revision)status.textContent='Не удалось отправить PNG. Открой чат с ботом, нажми «Старт» и повтори.'}
           finally{sending=false}
         },'main54');
         result.scrollIntoView({block:'end'});return;
       }
       fileUrl=URL.createObjectURL(file);
       const a=node(result,'a');a.href=fileUrl;a.download=name;a.hidden=true;
       a.click();a.remove();
       status.textContent='Проверь папку загрузок · '+name;
     }catch(e){if(rev===revision)status.textContent=e.name==='AbortError'?'Действие отменено.':'Не удалось сохранить файл. Попробуй другую фотографию.'}
     finally{full.width=full.height=1}
   }
   modal.addEventListener('close',()=>{
     partner.value=selected='';fields.hidden=false;frameKey++;photoKey++;frame=img=null;pending=false;first.value=last.value='';picker.value='';reset();rank.value='1';
   });
   return active=>{
     pane.hidden=back.hidden=!active;modal.classList.toggle('making59',active);
     if(active&&!frame){if(!selected)populate();loadFrame()}
   };
 }
 const cards59=createCards59();
 const online60=[["Английский", "English", "english-presentation"], ["Французский", "Français", "presentation-en-francais"], ["Итальянский", "Italiano", "presentazione-italiana"], ["Румынский", "Română", "romanian-presentation"], ["Русский", "Русский", "russian-presentation"], ["Испанский", "Español", "spanish-presentation"], ["Португальский", "Português", "apresentacao-em-portugues"], ["Турецкий", "Türkçe", "turkiye-presentation"], ["Японский", "日本語", "japan-presentation"], ["Корейский", "한국어", "korea-presentation"], ["Албанский", "Shqip", "albanian"], ["Немецкий", "Deutsch", "deutch-presentation"], ["Нидерландский", "Nederlands", "dutch-presentation"], ["Украинский", "Українська", "ukrainian-presentation"], ["Литовский", "Lietuvių", "lithuanian-presentation"], ["Казахский", "Қазақша", "kazakhstan-presentation"], ["Армянский", "Հայերեն", "armenian-presentation"], ["Кыргызский", "Кыргызча", "kyrgyz-presentation"]];

 function bookURL(raw){
   try{
     const u=new URL(raw);
     if(u.protocol==='https:'&&!u.username&&!u.password&&u.href.length<=2048)return u.href;
   }catch{}
   return '';
 }
 function bookLabel(b){
   if(b.title||b.author)return b.title||b.author;
   const href=bookURL(b.href);
   if(!href)return 'Книга';
   const u=new URL(href);
   return u.hostname+u.pathname.replace(/\/$/,'');
 }
 function bookList(books){
   const q=node(videos,'input');q.type='search';q.placeholder='Название книги или автор';q.setAttribute('aria-label',q.placeholder);
   const count=node(videos,'small'),list=node(videos,'div');count.setAttribute('role','status');
   function render(){
     list.replaceChildren();
     const found=books.filter(b=>norm(bookLabel(b)+' '+b.author+' '+b.href).includes(norm(q.value)));
     count.textContent=found.length?'Книг · '+found.length:books.length?'Совпадений нет. Измени запрос.':'Здесь пока нет книг.';
     for(const book of found){
       const href=bookURL(book.href);
       const a=node(list,href?'a':'div','','card57');if(href){a.href=href;a.target='_blank';a.rel='noopener noreferrer'}
       const icon=node(a,'span','','play57');icon.setAttribute('aria-hidden','true');
       icon.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></svg>';
       const label=node(a,'div');label.style.minWidth='0';node(label,'strong',bookLabel(book));
       if(book.title&&book.author)node(label,'small',book.author);
       if(href)node(a,'span','↗','arrow60').style.marginLeft='auto';
     }
   }
   q.oninput=render;render();
 }
 function show(i=0){
   const tabs=[...current().tabs,{type:'cards',name:'Карты признания ранга'}],t=tabs[i]||tabs[0];
   nav.replaceChildren();
   tabs.forEach((v,j)=>{
     const b=button(nav,v.name,()=>{show(j);if(v.type!=='cards')nav.children[j].focus({preventScroll:true})},v===t?'main54':'');
     b.setAttribute('aria-pressed',String(v===t));
   });

   const gallery=node(nav,'a','Фото с мероприятий ↗','mwr59');gallery.href='https://mwrevents.com/gallery/';gallery.target='_blank';gallery.rel='noopener noreferrer';gallery.style.gridColumn='1/-1';
   cards59(t.type==='cards');
   files.hidden=t.type!=='files';plan.hidden=t.type!=='plan';videos.hidden=t.type!=='video';
   if(files.hidden)$('view54').querySelector('video')?.pause();
   videos.replaceChildren();modal.scrollTop=0;
   if(t.type==='books'){videos.hidden=false;bookList(t.books);return}
   if(t.type==='legal'){videos.hidden=false;legal();return}
   if(t.type!=='video')return;
   const q=node(videos,'input');q.type='search';q.placeholder='Спикер, язык или видео';q.setAttribute('aria-label',q.placeholder);
   const count=node(videos,'small'),list=node(videos,'div');
   function render(){
     list.replaceChildren();
     const found=t.videos.filter(v=>norm(v.title+(v.group==="course"?" Александр Перевезенцев":"")).includes(norm(q.value)));
     const online=t.videos.some(v=>v.group==='languages')||t.name==='Презентации компании'?online60.filter(([ru,native])=>norm(ru+' '+native+' MWR Life Online').includes(norm(q.value))):[];
     count.textContent=found.length+online.length?'Материалов · '+(found.length+online.length):t.videos.length?'Совпадений нет. Измени запрос.':'В этой теме пока нет видео.';
     const groups={};
     for(const [key,title] of [['languages','🌍 Презентации на разных языках'],['course','Маркетинг MWR Life · Александр Перевезенцев']]){
       const count=found.filter(v=>v.group===key).length+(key==='languages'?online.length:0);
       if(!count)continue;
       const section=groups[key]=fold(list,title+' · '+count);
       section.open=!!q.value.trim();
       if(key==='languages'&&online.length){
         const web=fold(section,'MWR Life Online · '+online.length);web.open=section.open;
         for(const [ru,native,slug] of online){
           const a=node(web,'a','','card57');a.href='https://mwrlife.online/'+slug+'/';a.target='_blank';a.rel='noopener noreferrer';
           node(a,'span','↗','play57');const label=node(a,'div');node(label,'strong',ru);if(ru!==native)node(label,'small',native);
         }
       }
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
 if(!root)return {show,removed,recording};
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
   const section=video?node(node(editor,'label','Раздел библиотеки'),'select'):null;
   if(section){
     draft.tabs.forEach((tab,i)=>{
       if(tab.type==='video')section.add(new Option(tab.name,String(i)));
     });
     section.value=String(index);
   }
   const name=field('Название',value,video?180:60);
   const address=video?field('Ссылка на YouTube',video.id?url(video.id):'',2048):null;
   const group=video?node(node(editor,'label','Список внутри раздела'),'select'):null;
   if(group){
     for(const [id,title] of [['','Основной'],['languages','Презентации на разных языках'],['course','Маркетинг MWR Life']])group.add(new Option(title,id));
     group.value=video.group||'';
     section.onchange=()=>{
       group.value=Number(section.value)===index?video.group||'':'';
     };
   }
   const error=node(editor,'p');error.setAttribute('role','alert');
   const row=node(editor,'div','','pair54');
   button(row,'Отмена',()=>editor.close());
   button(row,'Применить',()=>{
     const title=name.value.trim(),id=address&&parse(address.value);
     if(!title)return error.textContent='Укажи название';
     if(address&&!id)return error.textContent='Вставь ссылку на отдельное видео YouTube';
     const problem=onSave(title,id,group?.value,section?.value);
     if(problem)return error.textContent=problem;
     editor.close();changed();
   },'main54');
   editor.showModal();
 }
 function editBook(list,old){
   editor.replaceChildren();node(editor,'h2',old?'Изменить книгу':'Добавить книгу');
   function field(label,key,max){
     const f=node(node(editor,'label',label),'input');f.maxLength=max;f.value=old?.[key]||'';return f;
   }
   node(editor,'small',tr48('Достаточно заполнить одно поле.','Fill in at least one field.','Бір өрісті толтырсаңыз жеткілікті.'));
   const name=field(tr48('Название (необязательно)','Title (optional)','Атауы (міндетті емес)'),'title',180),by=field('Автор (необязательно)','author',120),link=field(tr48('Ссылка на книгу или PDF (необязательно)','Book or PDF link (optional)','Кітапқа немесе PDF файлына сілтеме (міндетті емес)'),'href',2048);
   link.type='url';link.placeholder='https://';
   const error=node(editor,'p');error.setAttribute('role','alert');
   const row=node(editor,'div','','pair54');button(row,'Отмена',()=>editor.close());
   button(row,'Применить',()=>{
     const title=name.value.trim(),author=by.value.trim(),href=bookURL(link.value.trim());
     if(!title&&!author&&!link.value.trim())return error.textContent=tr48('Заполни хотя бы одно поле','Fill in at least one field','Кемінде бір өрісті толтырыңыз');
     if(link.value.trim()&&!href)return error.textContent='Вставь ссылку, начинающуюся с https://';
     if(href&&list.some(x=>x!==old&&bookURL(x.href)===href))return error.textContent='Такая ссылка уже есть';
     if(old)Object.assign(old,{title,author,href});else list.push({title,author,href});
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
     b.setAttribute('aria-label',(step<0?'Выше':'Ниже')+' · '+(arr[i].title||arr[i].name||bookLabel(arr[i])));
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
     saved=shelves483(r.catalog);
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
   button(box,'＋ Новая вкладка',()=>topic()).disabled=arr.length>=34;
   if(t.type==='books'){
     const list=t.books;
     button(box,'＋ Добавить книгу',()=>editBook(list),'main54');
     node(box,'small','Книг · '+list.length);
     list.forEach((v,i)=>{
       const href=bookURL(v.href),row=node(box,'div','','record57'),link=node(row,href?'a':'strong',(i+1)+'. '+bookLabel(v));
       if(href){link.href=href;link.target='_blank';link.rel='noopener noreferrer'}
       if(v.title&&v.author)node(row,'small',v.author);
       const tools=node(row,'div','','tools57');arrows(tools,list,i);
       button(tools,'Изменить',()=>editBook(list,v));
       button(tools,'Удалить',()=>{if(confirm('Убрать «'+bookLabel(v)+'» из списка?')){list.splice(i,1);changed()}});
     });
   }else if(t.type==='video'){
     const list=t.videos;
     function movie(v){
       edit(v?'Изменить видео':'Добавить видео',v?.title||'',(title,id,group,section)=>{
         const target=arr[Number(section)];
         if(target?.type!=='video')return 'Выбери раздел для видео';
         if(target.videos.some(x=>x!==v&&x.id===id))return 'Этот ролик уже есть в выбранном разделе';
         if(v&&target===t){
           Object.assign(v,{title,id,group});
         }else{
           if(v)list.splice(list.indexOf(v),1);
           target.videos.push({title,id,group});
         }
         index=Number(section);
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
 return {show,removed,recording};
})();
