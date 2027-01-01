(()=>{
 const $=id=>document.getElementById(id+'482'),d=$('panel'),box=$('box'),exit=$('exit');
 let timer,seq=0,busy=false;
 function reset(){
  clearInterval(timer);box.replaceChildren();d.scrollTop=0;exit.disabled=busy=false;return ++seq
 }
 function node(tag,text,parent=box){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
 }
 function button(label,fn,parent){
  const b=node('button',label,parent);b.type='button';b.onclick=fn;return b
 }
 function failure(e){
  reset();node('p',e?.message||'Проверь соединение и обнови список.');button('Обновить список',()=>list())
 }
 async function list(note=''){
  const n=reset();node('p',note||'Проверяем отправки…');
  try{
   const r=await callAdminAction('admin_get_capsules482',{});
   if(n!==seq||!d.open)return;
   reset();
   if(note)node('p',note);
   const link=node('a',r.folder?'Открыть папку с видео ↗':'Найти архивы на Google Диске ↗');link.href=r.folder?'https://drive.google.com/drive/folders/'+encodeURIComponent(r.folder):'https://drive.google.com/drive/search?q=Orbit-';link.target='_blank';link.rel='noopener noreferrer';
   const search=node('input','');search.placeholder='Имя или фамилия';search.type='search';
   const items=node('div','');
   function render(){
    items.replaceChildren();
    for(const row of r.rows.filter(x=>x.name.toLowerCase().includes(search.value.trim().toLowerCase())).sort((a,b)=>Number(!!b.version)-Number(!!a.version)||a.name.localeCompare(b.name,'ru'))){
     const line=node('section','',items);node('strong',row.name,line);
     if(row.version){
      node('small',row.sentAt?'Отправлено '+new Date(row.sentAt).toLocaleString('ru-RU'):'Отправлено',line);
      button('Отменить отправку',()=>prepare(row),line)
     }else node('small','Нет отправленной капсулы',line)
    }
    if(!items.childElementCount)node('p','Нет совпадений',items)
   }
   search.oninput=render;render()
  }catch(e){if(n===seq)failure(e)}
 }
 async function prepare(row){
  const n=reset(),payload={target:row.id,name:row.name,version:row.version};
  node('h3',row.name);node('p','Отменить отправку капсулы? Видео останется на Google Диске. Участник потеряет доступ к этой записи в приложении и сможет отправить новую капсулу на год.');
  const no=button('Назад без изменений',()=>list()),yes=button('Проверяем запись…',async()=>{
   if(yes.disabled||busy||n!==seq||performance.now()<until)return;
   busy=true;exit.disabled=no.disabled=yes.disabled=true;yes.textContent='Отменяем…';
   try{
    const r=await callAdminAction('admin_reset_capsule482',{...payload,op:'confirm',ticket,confirm:true});
    if(!r?.ok)throw Error('Проверь статус капсулы');
    if(n===seq)list('Отправка отменена. Видео сохранено. Участник может записать новое послание.')
   }catch(e){if(n===seq)failure(e)}
  });
  let ticket,until;yes.disabled=true;yes.className='warn482';no.focus();
  try{
   const r=await callAdminAction('admin_reset_capsule482',{...payload,op:'prepare'});
   if(n!==seq||!d.open)return;
   ticket=r.ticket;if(!ticket)throw Error('Не удалось подготовить подтверждение');
   until=performance.now()+10000;
   function tick(){
    const sec=Math.ceil((until-performance.now())/1000);
    if(sec>0)yes.textContent='Подтвердить через '+sec+' с';
    else{clearInterval(timer);yes.textContent='Да, отменить отправку';yes.disabled=false}
   }
   timer=setInterval(tick,120);tick()
  }catch(e){if(n===seq)failure(e)}
 }
 $('manage').onclick=()=>{if(isOwnerAdminUser()){d.showModal();list()}};
 exit.onclick=()=>{if(!busy)d.close()};d.oncancel=e=>{if(busy)e.preventDefault()};d.onclose=reset;
})();
