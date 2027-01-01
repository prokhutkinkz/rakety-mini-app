    const HEADER_MENU_ITEMS_ = [
      {id:'language',title:'Язык'},
      {id:'timezone',title:'🌐 Часовой пояс'},{id:'refresh',title:'🔄 Обновить страницу'},
      {id:'support',title:'🚨 Связаться с поддержкой'},{id:'sound',title:'🔊 Звук'},{id:'theme',title:'🌓 Тема оформления'},{id:'settings',title:'⚙️ Настройки'}
    ];
    let headerMenuOrder_ = HEADER_MENU_ITEMS_.map(x=>x.id);
    let currentNotifications_ = [];
    async function loadHeaderMenuOrder_(){
      try{const r=await postAppAction_('get_menu_order',{});const valid=HEADER_MENU_ITEMS_.map(x=>x.id);headerMenuOrder_=(Array.isArray(r.order)?r.order:[]).filter(x=>valid.includes(x));valid.forEach(x=>{if(!headerMenuOrder_.includes(x))headerMenuOrder_.push(x);});applyHeaderMenuOrder_();renderAdminMenuOrder_();}catch(e){applyHeaderMenuOrder_();}
    }
    function applyHeaderMenuOrder_(){const d=document.getElementById('headerMenuDropdown');if(!d)return;headerMenuOrder_.forEach(id=>{const el=d.querySelector('[data-menu-id="'+id+'"]');if(el)d.appendChild(el);});d.querySelectorAll('.header-menu-divider').forEach(x=>x.style.display='none');}
    async function saveHeaderMenuOrder_(){try{await callAdminAction('admin_save_menu_order',{order:headerMenuOrder_});showToast('Порядок меню сохранён для всех');}catch(e){showToast(e.message||'Не удалось сохранить порядок');}}
    function moveHeaderMenuItem_(id,delta){const i=headerMenuOrder_.indexOf(id),j=i+delta;if(i<0||j<0||j>=headerMenuOrder_.length)return;[headerMenuOrder_[i],headerMenuOrder_[j]]=[headerMenuOrder_[j],headerMenuOrder_[i]];applyHeaderMenuOrder_();renderAdminMenuOrder_();saveHeaderMenuOrder_();}
    function renderAdminMenuOrder_(){const el=document.getElementById('adminMenuOrderList');if(!el)return;el.innerHTML=headerMenuOrder_.map((id,i)=>{const m=HEADER_MENU_ITEMS_.find(x=>x.id===id);return `<div class="section-order-item"><div class="section-order-label">${i+1}. ${escapeHtml(m?m.title:id)}</div><div class="section-order-btns"><button class="quest-move-btn" ${i===0?'disabled':''} onclick="moveHeaderMenuItem_('${id}',-1)">↑ Вверх</button><button class="quest-move-btn" ${i===headerMenuOrder_.length-1?'disabled':''} onclick="moveHeaderMenuItem_('${id}',1)">↓ Вниз</button></div></div>`;}).join('');}
    function applyNotificationTemplate_(){const v=document.getElementById('adminNotificationTemplate').value;const templates={reward:{title:'Ты получил награду!',body:'Поздравляем! Тебе начислена награда. Загляни в свой кабинет, чтобы узнать подробности.'},rank:{title:'Поздравляем с новым рангом!',body:'Ты достиг нового ранга! Открой кабинет и посмотри на свои достижения.'},personal:{title:'Личное сообщение для тебя',body:'У тебя новое личное сообщение от команды.'},event:{title:'Напоминание о событии',body:'Не забудь о предстоящем мероприятии. Подробности смотри в расписании.'}};const t=templates[v];if(t){document.getElementById('adminNotificationTitle').value=t.title;document.getElementById('adminNotificationBody').value=t.body;}}
    function toggleNotificationPartner_(){const v=document.getElementById('adminNotificationAudience').value;document.getElementById('adminNotificationPartnerWrap').style.display=v==='partner'?'':'none';}
    function initAdminNotificationForm_(){document.getElementById('zone47').textContent=tzLabel_(userTzOffset_);const now=getPersonalScheduleNow_();const d=document.getElementById('adminNotificationDate'),t=document.getElementById('adminNotificationTime');if(d&&!d.value)d.value=now.date;if(t&&!t.value)t.value=now.time;const p=document.getElementById('adminNotificationPartner');if(p&&state.data&&Array.isArray(state.data.participants)){p.innerHTML=state.data.participants.map(x=>`<option value="${escapeHtml(x.name||'')}">${escapeHtml(x.name||'')}</option>`).join('');}}
    async function saveAdminNotification_(){const payload={title:document.getElementById('adminNotificationTitle').value,body:document.getElementById('adminNotificationBody').value,date:document.getElementById('adminNotificationDate').value,time:document.getElementById('adminNotificationTime').value,audience:document.getElementById('adminNotificationAudience').value,partnerName:document.getElementById('adminNotificationPartner').value,timezoneOffset:userTzOffset_};try{await callAdminAction('admin_save_notification',payload);document.getElementById('adminNotificationTitle').value='';document.getElementById('adminNotificationBody').value='';showToast(Date.parse(payload.date+'T'+payload.time+'Z')-payload.timezoneOffset*3600000>Date.now()?'Запланировано на '+payload.date+' · '+payload.time:'Уведомление опубликовано');}catch(e){showToast(e.message||'Не удалось создать уведомление');}}
    let adminBotMessagesCache_ = [];
    let selectedAdminBotMessageId_ = '';
    function toggleAdminBotMessagePartner_(){const el=document.getElementById('adminBotMessagePartnerWrap');if(el)el.style.display=document.getElementById('adminBotMessageAudience').value==='partner'?'':'none';}
    var adminSettingsLoading375_;
    async function initAdminBotMessageForm_(){
      if(!hasAdminPermission('bot_messages'))return;
      const p=document.getElementById('adminBotMessagePartner');
      if(p&&state.data&&Array.isArray(state.data.participants))p.innerHTML=state.data.participants.map(x=>`<option value="${escapeHtml(x.name||'')}">${escapeHtml(x.name||'')}</option>`).join('');
      toggleAdminBotMessagePartner_();
      const sp=document.getElementById('scheduledBotMessagePartner'); if(sp&&state.data&&Array.isArray(state.data.participants)) sp.innerHTML=state.data.participants.map(x=>`<option value="${escapeHtml(x.name||'')}">${escapeHtml(x.name||'')}</option>`).join('');
      const sa=document.getElementById('scheduledBotMessageAudience'); if(sa)sa.onchange=()=>{const w=document.getElementById('scheduledBotMessagePartnerWrap');if(w)w.style.display=sa.value==='partner'?'':'none';};
      if(!document.getElementById('screen-admin')?.classList.contains('active') || adminSettingsLoading375_)return;
      adminSettingsLoading375_=true;
      try { await loadMeetingReminderSettings_(); await loadAdminBotMessages_(); await loadScheduledBotMessages_(); } finally { adminSettingsLoading375_=false; }
    }
    async function loadMeetingReminderSettings_(){
      try{
        const r=await callAdminAction('admin_get_meeting_reminder_settings',{});
        const settings=r.settings||{time:'19:30',days:[1,2,3,5]};
        const time=document.getElementById('meetingReminderTime');if(time)time.value=settings.time||'19:30';
        const txt=document.getElementById('meetingReminderText');if(txt)txt.value=settings.text||'🚀 Созвон через 30 минут!';
        const en=document.getElementById('meetingReminderEnabled');if(en)en.checked=settings.enabled!==false;
        document.querySelectorAll('.meeting-reminder-day').forEach(el=>{el.checked=(settings.days||[]).includes(Number(el.value));});
        const status=document.getElementById('meetingReminderSettingsStatus');if(status)status.textContent='Текущее расписание: '+(settings.time||'19:30')+' · '+(settings.days||[]).map(d=>['','Пн','Вт','Ср','Чт','Пт','Сб','Вс'][d]).join(', ');
      }catch(e){const status=document.getElementById('meetingReminderSettingsStatus');if(status)status.textContent='';}
    }
    async function saveMeetingReminderSettings_(){
      const time=document.getElementById('meetingReminderTime').value;
      const days=Array.from(document.querySelectorAll('.meeting-reminder-day:checked')).map(el=>Number(el.value));
      if(!days.length){showToast('Выбери хотя бы один день недели');return;}
      try{
        const r=await callAdminAction('admin_save_meeting_reminder_settings',{time:time,days:days,text:document.getElementById('meetingReminderText')?.value||'',enabled:!!document.getElementById('meetingReminderEnabled')?.checked});
        const status=document.getElementById('meetingReminderSettingsStatus');if(status)status.textContent=r.message||'Расписание сохранено';
        showToast(r.message||'Расписание напоминания сохранено');await loadMeetingReminderSettings_();
      }catch(e){showToast(e.message||'Не удалось сохранить расписание');}
    }
    async function loadScheduledBotMessages_(){
      const box=document.getElementById('scheduledBotMessagesList');if(!box)return;
      try{const r=await callAdminAction('admin_get_scheduled_bot_messages',{});const items=r.messages||[];
        box.innerHTML=items.length?items.map(m=>`<div style="border:1px solid var(--border-color,var(--rt44-213,#ddd));border-radius:9px;padding:9px;margin:7px 0;"><div style="font-weight:700;">${escapeHtml(m.time)} · ${(m.days||[]).map(d=>['','Пн','Вт','Ср','Чт','Пт','Сб','Вс'][d]).join(', ')} · ${m.active?'Активно':'Отключено'}</div><div style="white-space:pre-wrap;margin:5px 0;">${escapeHtml(m.text||'')}</div><div style="display:flex;gap:7px;"><button class="secondary-btn" type="button" onclick="editScheduledBotMessage_('${escapeHtml(m.id)}')">Изменить</button><button class="secondary-btn" type="button" onclick="toggleScheduledBotMessage_('${escapeHtml(m.id)}',${!m.active})">${m.active?'Отменить':'Включить'}</button></div></div>`).join(''):'<div class="admin-note">Других запланированных сообщений пока нет.</div>';window.scheduledBotMessagesCache_=items;
      }catch(e){box.textContent=e.message||'Не удалось загрузить сообщения';}
    }
    async function saveScheduledBotMessage_(){
      const text=document.getElementById('scheduledBotMessageText').value.trim(),time=document.getElementById('scheduledBotMessageTime').value,days=Array.from(document.querySelectorAll('.scheduled-bot-day:checked')).map(x=>Number(x.value)),audience=document.getElementById('scheduledBotMessageAudience').value,partnerName=document.getElementById('scheduledBotMessagePartner').value;
      if(!text||!time||!days.length){showToast('Укажи текст, время и хотя бы один день');return;}
      try{const r=await callAdminAction('admin_save_scheduled_bot_message',{text,time,days,audience,partnerName});showToast(r.message||'Расписание добавлено');document.getElementById('scheduledBotMessageText').value='';await loadScheduledBotMessages_();}catch(e){showToast(e.message||'Не удалось сохранить');}
    }
    async function editScheduledBotMessage_(id){const m=(window.scheduledBotMessagesCache_||[]).find(x=>x.id===id);if(!m)return;const text=prompt('Измени текст сообщения:',m.text);if(text===null)return;const time=prompt('Время отправки (ЧЧ:ММ):',m.time);if(time===null)return;try{if(m.isMeeting){await callAdminAction('admin_save_meeting_reminder_settings',{time,days:m.days,text,enabled:m.active});const tx=document.getElementById('meetingReminderText');if(tx)tx.value=text;const ti=document.getElementById('meetingReminderTime');if(ti)ti.value=time;}else{await callAdminAction('admin_update_scheduled_bot_message',{id,text,time,days:m.days,audience:m.audience,partnerName:m.partnerName});}await loadScheduledBotMessages_();showToast('Сообщение обновлено');}catch(e){showToast(e.message||'Ошибка изменения');}}
    async function toggleScheduledBotMessage_(id,active){try{await callAdminAction('admin_toggle_scheduled_bot_message',{id,active});await loadScheduledBotMessages_();showToast(active?'Сообщение включено':'Отправка отменена');}catch(e){showToast(e.message||'Ошибка');}}
    async function loadAdminBotMessages_(){
      const sel=document.getElementById('adminBotMessageHistory');if(!sel)return;
      try{
        const r=await callAdminAction('admin_get_bot_messages',{});adminBotMessagesCache_=r.messages||[];
        sel.innerHTML='<option value="">Выбери сообщение из истории</option>'+adminBotMessagesCache_.map(m=>{const d=m.createdAt?new Date(m.createdAt).toLocaleString('ru-RU'):'Без даты';const who=m.audience==='partner'?m.partnerName:'Все партнёры';return `<option value="${escapeHtml(m.id)}">${escapeHtml(d+' · '+who+' · доставлено '+m.sentCount)}</option>`;}).join('');
        selectedAdminBotMessageId_='';
      }catch(e){sel.innerHTML='<option value="">Не удалось загрузить историю</option>';}
    }
    function selectAdminBotMessageForEdit_(){
      const id=document.getElementById('adminBotMessageHistory').value;selectedAdminBotMessageId_=id;
      const m=adminBotMessagesCache_.find(x=>x.id===id);if(!m)return;
      document.getElementById('adminBotMessageText').value=m.text||'';
      const st=document.getElementById('adminBotMessageStatus');if(st)st.textContent='Выбрано сообщение от '+(m.createdAt?new Date(m.createdAt).toLocaleString('ru-RU'):'без даты')+'. Измени текст выше и нажми «Сохранить изменения».';
    }
    async function sendAdminBotMessage_(){
      const text=document.getElementById('adminBotMessageText').value;
      const audience=document.getElementById('adminBotMessageAudience').value;
      const partnerName=document.getElementById('adminBotMessagePartner').value;
      if(!String(text||'').trim()){showToast('Напиши текст сообщения');return;}
      const btn=document.querySelector('#adminBotMessagesCard button.primary-btn');if(btn)btn.disabled=true;
      try{const r=await callAdminAction('admin_send_bot_message',{text:text,audience:audience,partnerName:partnerName});showToast(r.message||'Сообщение отправлено');document.getElementById('adminBotMessageText').value='';const st=document.getElementById('adminBotMessageStatus');if(st)st.textContent=r.message||'';await loadAdminBotMessages_();}
      catch(e){showToast(e.message||'Не удалось отправить сообщение');}
      finally{if(btn)btn.disabled=false;}
    }
    async function editSelectedAdminBotMessage_(){
      const id=document.getElementById('adminBotMessageHistory').value;
      const text=document.getElementById('adminBotMessageText').value;
      if(!id){showToast('Сначала выбери сообщение из истории');return;}
      if(!String(text||'').trim()){showToast('Текст сообщения не может быть пустым');return;}
      try{const r=await callAdminAction('admin_edit_bot_message',{id:id,text:text});showToast(r.message||'Сообщение изменено');const st=document.getElementById('adminBotMessageStatus');if(st)st.textContent=r.message||'';await loadAdminBotMessages_();}
      catch(e){showToast(e.message||'Не удалось изменить сообщение');}
    }

    async function refreshNotifications_(){try{const r=await postAppAction_('get_notifications',{});
      window.newYear493?.offer(r.newYearGreeting493);
      if(state.data&&Array.isArray(r.myAdmin56)&&!isOwnerAdminUser()&&JSON.stringify(state.data.myAdmin56)!==JSON.stringify(r.myAdmin56)){
        state.data.myAdmin56=r.myAdmin56;syncAdminVisibility();
        if(hasAdminPermission('bot_messages'))initAdminBotMessageForm_();
      }
      currentNotifications_=(r.notifications||[]).filter(n=>!window.library57?.removed?.has(String(n.id)));const unread=currentNotifications_.some(x=>!x.read);const dot=document.getElementById('notificationUnreadDot');if(dot)dot.style.display=unread?'':'none';renderNotifications_();}catch(e){const list=document.getElementById('notificationsList');if(list)list.innerHTML='<div class="admin-note">Уведомления пока недоступны.</div>';}}
    function renderNotifications_(){const list=document.getElementById('notificationsList');if(!list)return;if(!currentNotifications_.length){list.innerHTML='<div class="admin-note">Пока уведомлений нет.</div>';return;}list.innerHTML=currentNotifications_.map(n=>`<div class="notification-item ${n.read?'':'unread'}" onclick="openNotificationItem_('${escapeJs(n.id)}')"><div class="notification-item-title">${escapeHtml(n.title)}</div><div class="notification-item-body">${escapeHtml(n.body)}</div></div>`).join('');}
    async function openNotifications_(){const panel=document.getElementById('notificationsPanel');if(!panel)return;panel.style.display=panel.style.display==='none'?'':'none';if(panel.style.display!=='none')await refreshNotifications_();}
    async function openNotificationItem_(id){const n=currentNotifications_.find(x=>String(x.id)===String(id));if(!n)return;const overlay=document.getElementById('notificationDetailOverlay');if(!overlay)return;document.getElementById('notificationDetailTitle').textContent=n.title||'Уведомление';document.getElementById('notificationDetailBody').textContent=n.body||'';document.getElementById('notificationDetailDate').textContent=n.createdAt?new Date(Number(n.createdAt)).toLocaleString('ru-RU'):'Уведомление';overlay.style.display='flex';if(!n.read){try{await postAppAction_('mark_notifications_read',{ids:[id]});n.read=true;renderNotifications_();const dot=document.getElementById('notificationUnreadDot');if(dot)dot.style.display=currentNotifications_.some(x=>!x.read)?'':'none';}catch(e){showToast(e.message||'Не удалось отметить уведомление');}}}
    function closeNotificationDetail_(){const overlay=document.getElementById('notificationDetailOverlay');if(overlay)overlay.style.display='none';}
    async function markAllNotificationsRead_(){const ids=currentNotifications_.filter(x=>!x.read).map(x=>x.id);if(!ids.length)return;try{await postAppAction_('mark_notifications_read',{ids:ids});currentNotifications_.forEach(x=>x.read=true);renderNotifications_();const dot=document.getElementById('notificationUnreadDot');if(dot)dot.style.display='none';}catch(e){showToast(e.message||'Не удалось отметить уведомления');}}
    document.addEventListener('click',function(e){const panel=document.getElementById('notificationsPanel'),bell=document.getElementById('notificationBellBtn');if(panel&&panel.style.display!=='none'&&!panel.contains(e.target)&&!bell.contains(e.target))panel.style.display='none';});

    function renderAdminProfileOrderManager() {
      const listEl = document.getElementById('adminProfileOrderList');
      if (!listEl) return;
      discoverProfileSectionBlocks_();
      const orderIds = loadProfileSectionOrder();
      const hiddenIds = loadHiddenProfileSections();

      listEl.innerHTML = orderIds.map((id, idx) => {
        const meta = DEFAULT_PROFILE_BLOCKS.find(b => b.id === id) || { id, title: id };
        const isFirst = idx === 0;
        const isLast = idx === orderIds.length - 1;
        const isHidden = hiddenIds.includes(id);
        return `
          <div class="section-order-item ${isHidden ? 'is-section-hidden' : ''}">
            <div class="section-order-label">${idx + 1}. ${escapeHtml(meta.title)}</div>
            <div class="section-order-btns">
              <button type="button" class="section-vis-btn ${isHidden ? 'is-hidden' : ''}" onclick="toggleProfileSectionVisibility('${escapeJs(id)}')" title="${isHidden ? 'Показать блок' : 'Скрыть блок'}">${isHidden ? '👁️ Показать' : '🙈 Скрыть'}</button>
              <button type="button" class="quest-move-btn" ${isFirst ? 'disabled' : ''} onclick="moveProfileSection('${escapeJs(id)}', -1)" title="Поднять выше">↑ Вверх</button>
              <button type="button" class="quest-move-btn" ${isLast ? 'disabled' : ''} onclick="moveProfileSection('${escapeJs(id)}', 1)" title="Опустить ниже">↓ Вниз</button>
            </div>
          </div>
        `;
      }).join('');
    }

        applyQuestsSectionOrder();


    function moveQuestsSection(blockId, delta) {
      const orderIds = loadQuestsSectionOrder();
      const idx = orderIds.indexOf(blockId);
      if (idx === -1) return;
      const targetIdx = idx + Number(delta || 0);
      if (targetIdx < 0 || targetIdx >= orderIds.length) return;

      const tmp = orderIds[idx];
      orderIds[idx] = orderIds[targetIdx];
      orderIds[targetIdx] = tmp;

      saveQuestsSectionOrder(orderIds);
      applyQuestsSectionOrder();
      showToast(delta < 0 ? '⬆️ Блок поднят выше' : '⬇️ Блок опущен ниже');
    }

    function renderAdminQuestsOrderManager() {
      const listEl = document.getElementById('adminQuestsOrderList');
      if (!listEl) return;
      const orderIds = loadQuestsSectionOrder();
      const hiddenIds = loadHiddenQuestsSections();

      listEl.innerHTML = orderIds.map((id, idx) => {
        const meta = DEFAULT_QUESTS_BLOCKS.find(b => b.id === id) || { id, title: id };
        const isFirst = idx === 0;
        const isLast = idx === orderIds.length - 1;
        const isHidden = hiddenIds.includes(id);
        return `
          <div class="section-order-item ${isHidden ? 'is-section-hidden' : ''}">
            <div class="section-order-label">${idx + 1}. ${escapeHtml(meta.title)}</div>
            <div class="section-order-btns">
              <button type="button" class="section-vis-btn ${isHidden ? 'is-hidden' : ''}" onclick="toggleQuestsSectionVisibility('${escapeJs(id)}')" title="${isHidden ? 'Показать блок' : 'Скрыть блок'}">${isHidden ? '👁️ Показать' : '🙈 Скрыть'}</button>
              <button type="button" class="quest-move-btn" ${isFirst ? 'disabled' : ''} onclick="moveQuestsSection('${escapeJs(id)}', -1)" title="Поднять выше">↑ Вверх</button>
              <button type="button" class="quest-move-btn" ${isLast ? 'disabled' : ''} onclick="moveQuestsSection('${escapeJs(id)}', 1)" title="Опустить ниже">↓ Вниз</button>
            </div>
          </div>
        `;
      }).join('');
    }


    // ==================== СВОРАЧИВАНИЕ РАЗДЕЛОВ АДМИНКИ (НА СЕССИЮ) ====================
    const ADMIN_SESSION_OPEN_KEY = 'rakety_admin_session_open_v1';

    function loadSessionExpandedAdminSections() {
      try {
        const raw = session482.getItem(ADMIN_SESSION_OPEN_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch (e) {
        return [];
      }
    }

    function saveSessionExpandedAdminSections(ids) {
      try {
        session482.setItem(ADMIN_SESSION_OPEN_KEY, JSON.stringify(Array.from(new Set(ids))));
      } catch (e) {}
    }

    function applyAdminSectionsState() {
      const expanded = new Set(loadSessionExpandedAdminSections());
      const cards = document.querySelectorAll('#screen-admin .admin-card[data-admin-sec]');
      cards.forEach(card => {
        const secId = card.getAttribute('data-admin-sec') || '';
        card.classList.toggle('is-expanded', expanded.has(secId));
      });
    }

    function toggleAdminSection(secId) {
      if (!secId) return;
      const expanded = new Set(loadSessionExpandedAdminSections());
      if(shield46.unlocked)shield46.section(secId,!expanded.has(secId));
      if(shield46.unlocked&&secId==='pilot45'&&!expanded.has(secId))window.pilot45?.load();if(secId==='admin-sec-notifications'&&!expanded.has(secId))window.releases56?.load();
      if (expanded.has(secId)) {
        expanded.delete(secId);
      } else {
        expanded.add(secId);
      }
      saveSessionExpandedAdminSections(Array.from(expanded));
      applyAdminSectionsState();
    }

    // ==================== СВОРАЧИВАНИЕ РАЗДЕЛОВ В «ЗАДАНИЯ» (⚔️, НА СЕССИЮ) ====================
    const QUESTS_SESSION_OPEN_KEY = 'rakety_quests_session_open_v2';

    function loadSessionExpandedQuestSections() {
      try {
        const raw = session482.getItem(QUESTS_SESSION_OPEN_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch (e) {
        return [];
      }
    }

    function saveSessionExpandedQuestSections(ids) {
      try {
        session482.setItem(QUESTS_SESSION_OPEN_KEY, JSON.stringify(Array.from(new Set(ids))));
      } catch (e) {}
    }

    const DEFAULT_QUESTS_EXPANDED_FALLBACK = ['qsec-custom'];
    let globalQuestSectionsExpanded_ = [...DEFAULT_QUESTS_EXPANDED_FALLBACK];

    function applyQuestSectionsState() {
      const hasSessionOverride = (() => { try { return session482.getItem(QUESTS_SESSION_OPEN_KEY) !== null; } catch(e) { return false; } })();
      const expanded = new Set(hasSessionOverride ? loadSessionExpandedQuestSections() : globalQuestSectionsExpanded_);
      const cards = document.querySelectorAll('#screen-quests .quest-sec-card[data-quest-sec]');
      cards.forEach(card => {
        const secId = card.getAttribute('data-quest-sec') || '';
        card.classList.toggle('is-expanded', expanded.has(secId));
      });
    }

    function toggleQuestSection(secId) {
      if (!secId) return;
      const card = document.querySelector(`#screen-quests [data-quest-sec="${secId}"]`);
      const currentlyExpanded = !!(card && card.classList.contains('is-expanded'));
      const expanded = new Set(loadSessionExpandedQuestSections());
      if (currentlyExpanded) expanded.delete(secId); else expanded.add(secId);
      // После первого ручного переключения сохраняем полный пользовательский вид на текущую сессию.
      document.querySelectorAll('#screen-quests .quest-sec-card[data-quest-sec]').forEach(node => {
        const id = node.getAttribute('data-quest-sec');
        if (id !== secId && node.classList.contains('is-expanded')) expanded.add(id);
      });
      saveSessionExpandedQuestSections(Array.from(expanded));
      applyQuestSectionsState();
    }

    async function loadGlobalQuestSectionsState_() {
      try {
        const result = await postAppAction_('get_quest_sections_state', {});
        if (result && Array.isArray(result.expanded)) globalQuestSectionsExpanded_ = result.expanded.map(String);
        applyQuestSectionsState();
        renderAdminQuestSectionsDefaultState_();
      } catch (e) { /* используем безопасное значение по умолчанию */ }
    }

    function renderAdminQuestSectionsDefaultState_() {
      const el = document.getElementById('adminQuestSectionsDefaultState');
      if (!el) return;
      const blocks = [
        {id:'qsec-wheel', title:'🎡 Колесо заданий недели'},
        {id:'qsec-custom', title:'📋 Задания от команды'},
        {id:'qsec-bosses', title:'⚔️ Боссы'},
        {id:'qsec-defeated', title:'🏆 Побеждённые боссы'}
      ];
      el.innerHTML = blocks.map(b => {
        const isOpen = globalQuestSectionsExpanded_.includes(b.id);
        return `<div class="section-order-item"><div class="section-order-label">${b.title}</div><div class="section-order-btns"><button type="button" class="section-vis-btn ${isOpen ? '' : 'is-hidden'}" onclick="setGlobalQuestSectionExpanded_('${b.id}', ${!isOpen})">${isOpen ? '▼ Развёрнут' : '▶ Свёрнут'}</button></div></div>`;
      }).join('');
    }

    async function setGlobalQuestSectionExpanded_(id, expanded) {
      const next = new Set(globalQuestSectionsExpanded_);
      if (expanded) next.add(id); else next.delete(id);
      const nextList = Array.from(next);
      try {
        const result = await callAdminAction('admin_save_quest_sections_state', {expanded:nextList});
        if (result && result.ok === false) throw new Error(result.error || 'Не удалось сохранить настройку');
        globalQuestSectionsExpanded_ = nextList;
        renderAdminQuestSectionsDefaultState_();
        // Глобальные настройки не перезаписывают индивидуальное состояние открытой сессии.
        const hasSessionOverride = (() => { try { return session482.getItem(QUESTS_SESSION_OPEN_KEY) !== null; } catch(e) { return false; } })();
        if (!hasSessionOverride) applyQuestSectionsState();
        showToast('Настройка отображения сохранена для всех участников');
      } catch (e) { showToast(e.message || 'Не удалось сохранить настройку'); }
    }

    recovery475.run('Задания',()=>applyQuestSectionsState());
    applyAdminSectionsState();
    syncAdminVisibility();
    recovery475.run('Задания',()=>applyQuestsSectionOrder());
    recovery475.run('Кабинет',()=>applyProfileSectionOrder());
    // renderQuests() renders the list after main_data. Cached tasks must never gate startup.
    renderMaintenanceBanner();
    recovery475.run('Колесо',()=>renderAdminWheelManager());
    recovery475.run('Колесо',()=>updateWheelUiState());
    recovery475.run('Колесо',()=>startWheelCanvasLoop());

    recovery475.run('Боссы',()=>renderAdminBossManager());
    // ==================== АВТОСИНХРОНИЗАЦИЯ КАЖДЫЕ 10 МИНУТ ====================
    let lastActivityV28_=Date.now();
    document.addEventListener('pointerdown',()=>{lastActivityV28_=Date.now();},{passive:true});
    const AUTO_SYNC_INTERVAL_MS = 10 * 60 * 1000;
    let autoSyncTimerId = null;

    function runAutoSyncTick() {
      if (document.hidden || reportSendInFlight_ || activeDataLoads_ || navigator.onLine===false) return;
      if (typeof wheelState !== 'undefined' && wheelState && wheelState.spinning) return;
      const confirmModal = document.getElementById('confirmReportModal');
      const adminConfirmModal = document.getElementById('adminConfirmModal');
      const settingsModal = document.getElementById('settingsModal');
      if (
        (confirmModal && confirmModal.classList.contains('open')) ||
        (adminConfirmModal && adminConfirmModal.classList.contains('open')) ||
        (settingsModal && settingsModal.classList.contains('open'))
      ) {
        return;
      }
      loadData(false, { silent: true });
    }

    function startAutoSyncEvery10Minutes() {
      if (autoSyncTimerId) {
        clearInterval(autoSyncTimerId);
      }
      autoSyncTimerId = setInterval(()=>{if(Date.now()-lastSuccessfulDataSync_ >= (Date.now()-lastActivityV28_<120000?300000:AUTO_SYNC_INTERVAL_MS))runAutoSyncTick();},60000+Math.floor(Math.random()*15000));
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && state.data && Date.now() - lastSuccessfulDataSync_ >= 60000) {
        runAutoSyncTick();
      }
    });


