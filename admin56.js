/* При значимых обновлениях добавляем один черновик с новинками в releases56_ сервера. Мелкие правки пропускаем. */
window.releases56=(()=>{
 const box=document.createElement('section');
 box.className='g54';
 box.style.cssText='padding:14px;border:1px solid #87978b66;border-radius:16px;margin-bottom:16px';
 box.hidden=true;
 document.querySelector('#adminNotificationsCard .admin-card-body').prepend(box);
 let busy=false;
 function add(parent,tag,text){
   const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
 }
 function button(parent,title,fn){
   const b=add(parent,'button',title);b.type='button';b.onclick=fn;return b;
 }
 function render(items){
   box.replaceChildren();
   add(box,'b','Готовы к отправке · '+items.length);
   if(!items.length)add(box,'p','Пока нет новых черновиков.');
   for(const item of items){
     const card=add(box,'article','');
     add(card,'small',item.date+' · Всем партнёрам в приложении');
     add(card,'b',item.title);
     const body=add(card,'p',item.body);body.style.whiteSpace='pre-wrap';
     const actions=add(card,'div','');actions.className='pair54';
     button(actions,'Удалить',()=>change(item,'delete'));
     button(actions,'Отправить',()=>change(item,'send')).className='main54';
   }
   button(box,'Обновить список',load);
 }
 async function run(action,payload){
   if(busy||!isOwnerAdminUser())return;
   busy=true;box.hidden=false;
   for(const b of box.querySelectorAll('button'))b.disabled=true;
   const status=add(box,'small','Загрузка…');status.setAttribute('role','status');
   try{
     const r=await callAdminAction(action,payload);
     if(!r?.ok||!Array.isArray(r.items))throw Error('Не удалось получить очередь');
     render(r.items);
     if(payload.operation)showToast(payload.operation==='send'?'Уведомление опубликовано':'Черновик удалён');
   }catch(e){
     box.replaceChildren();add(box,'b','Готовы к отправке');
     add(box,'p',e.message||'Обнови список для проверки статуса');
     button(box,'Обновить список',load);
   }finally{busy=false}
 }
 function load(){return run('admin_get_releases56',{})}
 function change(item,operation){
   const send=operation==='send';
   openAdminConfirm({
     title:send?'Отправить всем партнёрам сейчас?':'Удалить черновик без отправки?',
     text:escapeHtml(item.title),confirmLabel:send?'Отправить всем':'Удалить',danger:!send,
     onConfirm:()=>run('admin_release56',{releaseId:item.id,operation,preview:item.title+'\n'+item.body})
   });
 }
 return {load};
})();
