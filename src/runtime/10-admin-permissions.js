    // ==================== ВЫДАЧА ВЫБОРОЧНЫХ ПРАВ АДМИНА ПАРТНЁРУ ====================
    const PARTNER_PERMS_KEY = 'rakety_partner_admin_perms_v1';

    const ADMIN_PERMISSION_OPTIONS=[{"id":"library57","label":"Библиотека и видеопрезентации","sectionId":"admin-sec-library57","actions":["admin_save_catalog57","admin_get_catalog57"],"ownerOnly":false},{"id":"maintenance","label":"Технические работы","sectionId":"admin-sec-0","actions":["admin_set_maintenance","admin_run_nightly"],"ownerOnly":false},{"id":"edit_partner","label":"Редактирование партнёров","sectionId":"admin-sec-1","actions":["admin_add_bonus","admin_undo_report","admin_unbind_tg","admin_set_streak_shields"],"ownerOnly":false},{"id":"add_participant","label":"Заявки и добавление участников","sectionId":"admin-sec-2","actions":["admin_add_participant"],"ownerOnly":false},{"id":"quests_hub","label":"Задания, боссы и колесо","sectionId":"admin-sec-quests-hub","actions":["admin_boss_book48","admin_boss_art47","admin_save_boss_store","admin_save_season_archive","admin_save_quest_review_chat","admin_save_quest_sections_state","admin_save_custom_quests","admin_save_wheel_sectors","admin_get_wheel_spin_history","admin_set_boss"],"ownerOnly":false},{"id":"team_goal","label":"Цель команды и плашка","sectionId":"admin-sec-5","actions":["admin_set_team_action_goal"],"ownerOnly":true},{"id":"control40","label":"Редактор интерфейса и публикаций","sectionId":"control40","actions":["admin_get_control40","admin_save_control40","admin_restore_control40"],"ownerOnly":false},{"id":"schedule","label":"Расписание","sectionId":"admin-sec-schedule","actions":["admin_save_schedule_events"],"ownerOnly":false},{"id":"recordings","label":"Записи созвонов","sectionId":"admin-sec-recordings","actions":["admin_save_team_recordings","admin_get_team_recordings"],"ownerOnly":false},{"id":"notifications","label":"Уведомления","sectionId":"admin-sec-notifications","actions":["admin_save_notification"],"ownerOnly":false},{"id":"bot_messages","label":"Сообщения бота","sectionId":"admin-sec-bot-messages","actions":["admin_get_meeting_reminder_settings","admin_save_meeting_reminder_settings","admin_send_bot_message","admin_get_bot_messages","admin_get_scheduled_bot_messages","admin_save_scheduled_bot_message","admin_update_scheduled_bot_message","admin_toggle_scheduled_bot_message","admin_edit_bot_message"],"ownerOnly":false},{"id":"menu_order","label":"Порядок меню","sectionId":"admin-sec-menu-order","actions":["admin_save_menu_order"],"ownerOnly":false},{"id":"profile_order","label":"Порядок кабинета","sectionId":"admin-sec-profile-order","actions":[],"ownerOnly":true},{"id":"texts","label":"Редактор заголовков","sectionId":"admin-sec-texts","actions":[],"ownerOnly":true},{"id":"badges","label":"Ролевые плашки","sectionId":"admin-sec-badges","actions":[],"ownerOnly":true},{"id":"technical","label":"Диагностика и восстановление","sectionId":"admin-sec-technical","actions":[],"ownerOnly":true}];

    function loadPartnerPermissionsMap() {
      try {
        const raw = local482.getItem(PARTNER_PERMS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function savePartnerPermissionsMap(map) {
      try {
        local482.setItem(PARTNER_PERMS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function normalizePartnerPermKey_(name) {
      return String(name || '').trim().toLowerCase().replace(/ё/g,'е');
    }

    function getPartnerGrantedPermissions(partnerName) {
      const key = normalizePartnerPermKey_(partnerName);
      if (!key) return [];
      if (isOwnerPartnerProfile_(partnerName)) {
        return ADMIN_PERMISSION_OPTIONS.map(o => o.id);
      }
      const validIds = new Set(ADMIN_PERMISSION_OPTIONS.map(o => o.id));
      const serverMap = (state.data && state.data.partnerPermissions && typeof state.data.partnerPermissions === 'object')
        ? state.data.partnerPermissions
        : null;
      const rawList = serverMap && serverMap[key];
      if (!Array.isArray(rawList)) return [];
      return Array.from(new Set(rawList.filter(id => validIds.has(id) && ADMIN_PERMISSION_OPTIONS.some(o=>o.id===id&&!o.ownerOnly))));
    }

    function getCurrentDelegatedParticipant() {
      const participants = (state.data && state.data.participants) || [];
      const actor = getCurrentTgActor();
      if (actor.username || actor.id) {
        const matched = participants.find(p => {
          const b = getBoundTg(p);
          if (!b) return false;
          return (actor.username && b === actor.username) || (actor.id && b === actor.id);
        });
        if (matched) return matched;
      }
      return null;
    }

    function getEffectiveAdminPermissions() {if(window.ops47?.preview)return [];
      const allIds = ADMIN_PERMISSION_OPTIONS.map(o => o.id);
      if (isOwnerAdminUser()) {
        return allIds;
      }
      if(shield46.info?.paused)return [];
      const granted=state.data?.myAdmin56;
      return Array.isArray(granted)?ADMIN_PERMISSION_OPTIONS.filter(x=>!x.ownerOnly&&granted.includes(x.id)).map(x=>x.id):[];
    }

    function hasAdminPermission(permId) {
      return getEffectiveAdminPermissions().includes(permId);
    }

    function isOwnerPartnerProfile_(partnerName) {
      const cleanName = String(partnerName || '').trim().toLowerCase().replace(/ё/g, 'е');
      if (!cleanName) return false;
      if (cleanName.includes('иван прохуткин') || cleanName.startsWith('иван прох')) {
        return true;
      }
      const participants = (state.data && state.data.participants) || [];
      const found = participants.find(p => String(p.name || '').trim().toLowerCase().replace(/ё/g, 'е') === cleanName);
      if (found) {
        const bound = getBoundTg(found);
        const ownerTg = String(ADMIN_TG_USERNAME || '').trim().replace(/^@+/, '').toLowerCase();
        if (bound && ownerTg && bound === ownerTg) return true;
      }
      return false;
    }

    function renderAdminPartnerPermissionsUi(partnerName) {
      const grid = document.getElementById('adminPartnerPermsGrid');
      const saveBtn = document.getElementById('adminSavePartnerPermsBtn');
      if (!grid) return;

      const isOwnerActor = isOwnerAdminUser();
      if (!isOwnerActor) {
        grid.innerHTML = `<div class="admin-note" style="margin-bottom:0;">🔒 Выдавать и снимать права администратора может только главный администратор.</div>`;
        if (saveBtn) saveBtn.style.display = 'none';
        return;
      }

      if (saveBtn) saveBtn.style.display = '';

      if (isOwnerPartnerProfile_(partnerName)) {
        const allIds = ADMIN_PERMISSION_OPTIONS.map(o => o.id);
        grid.innerHTML = ADMIN_PERMISSION_OPTIONS.map(opt => `
          <label class="partner-perm-chip is-selected" style="margin-bottom:0;opacity:0.85;cursor:not-allowed;">
            <span>${escapeHtml(opt.label)}</span>
            <input type="checkbox" value="${escapeHtml(opt.id)}" checked disabled />
          </label>
        `).join('') + `<div class="partner-perm-hint" style="margin-top:6px;margin-bottom:0;font-weight:700;color:var(--rt44-26,#15803d);">🛡️ С главного администратора снять или изменить права нельзя (включая самого себя).</div>`;
        if (saveBtn) saveBtn.style.display = 'none';
        return;
      }

      const selected = getPartnerGrantedPermissions(partnerName);
      const partner=state.data?.participants?.find(p=>p.name===partnerName);
      const hint=document.querySelector('#grant56 .partner-perm-hint');
      const bound=getBoundTg(partner);
      hint.textContent=(bound?'':'Проверь привязку Telegram. ')+(selected.length?'Сохранённые разделы · '+ADMIN_PERMISSION_OPTIONS.filter(o=>selected.includes(o.id)).map(o=>o.label).join(', '):'Доступ к админке не выдан. Выбери нужные разделы и сохрани.');
      grid.innerHTML = ADMIN_PERMISSION_OPTIONS.map(opt => {
        const checked = selected.includes(opt.id);
        return `
          <label class="partner-perm-chip ${checked ? 'is-selected' : ''}" style="margin-bottom:0;">
            <span>${escapeHtml(opt.label)}${opt.ownerOnly ? " · только главный" : ""}</span>
            <input type="checkbox" value="${escapeHtml(opt.id)}" ${checked ? 'checked' : ''} ${opt.ownerOnly ? 'disabled' : ''} onchange="onPartnerPermCheckboxVisualChange()" />
          </label>
        `;
      }).join('');
    }

    function onPartnerPermCheckboxVisualChange() {
      const grid = document.getElementById('adminPartnerPermsGrid');
      if (!grid) return;
      grid.querySelectorAll('.partner-perm-chip').forEach(chip => {
        const cb = chip.querySelector('input[type="checkbox"]');
        chip.classList.toggle('is-selected', Boolean(cb && cb.checked));
      });
    }

    async function adminSavePartnerPermissions() {
      if (!isOwnerAdminUser()) {
        showToast('⛔ Выдавать и снимать права может только главный администратор');
        return;
      }
      const sel = document.getElementById('adminPartnerSelect');
      const partnerName = sel ? String(sel.value || '').trim() : '';
      if (!partnerName) {
        showToast('⚠️ Выбери партнёра');
        return;
      }

      if (isOwnerPartnerProfile_(partnerName)) {
        showToast('🛡️ С главного администратора нельзя снять или изменить права');
        renderAdminPartnerPermissionsUi(partnerName);
        return;
      }

      const grid = document.getElementById('adminPartnerPermsGrid');
      const checkedIds = grid
        ? Array.from(grid.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
        : [];
      const validIds = new Set(ADMIN_PERMISSION_OPTIONS.map(o => o.id));
      const cleanIds = Array.from(new Set(checkedIds.filter(id => validIds.has(id))));

      const permLabels = cleanIds.map(id => {
        const found = ADMIN_PERMISSION_OPTIONS.find(o => o.id === id);
        return found ? found.label : id;
      });

      const summaryHtml = cleanIds.length > 0
        ? `Передать партнёру <strong>${escapeHtml(partnerName)}</strong> выбранные права администратора:<br>• <strong>${permLabels.map(l => escapeHtml(l)).join('</strong><br>• <strong>')}</strong>`
        : `Снять все права администратора с партнёра <strong>${escapeHtml(partnerName)}</strong>?`;

      openAdminConfirm({
        title: '🚨 Подтверди передачу прав администратора',
        text: summaryHtml,
        confirmLabel: cleanIds.length > 0 ? '🚨 Передать права' : '🔒 Снять права',
        danger: true,
        onConfirm: async () => {
          const btn = document.getElementById('adminSavePartnerPermsBtn');
          if (btn) btn.disabled = true;
          try {
            const result=await callAdminAction('admin_set_partner_permissions',{name:partnerName,permissions:cleanIds});
            if(!result || !result.ok) throw new Error('Права не сохранены');
            state.data.partnerPermissions=result.partnerPermissions;
            savePartnerPermissionsMap(result.partnerPermissions);
            renderAdminPartnerPermissionsUi(partnerName);
            syncAdminVisibility();
            if (cleanIds.length > 0) {
              showToast(`🚨 Права переданы: ${partnerName} (${cleanIds.length} шт.)`);
            } else {
              showToast(`🔒 Права администратора сняты с ${partnerName}`);
            }
          } catch(e) { showToast('⚠️ '+e.message); } finally {
            if (btn) btn.disabled = false;
          }
        }
      });
    }

    function applyAdminSectionPermissionsToCards() {
      const isOwner = isOwnerAdminUser();
      const ids=getEffectiveAdminPermissions();
      const allowed=new Set(ADMIN_PERMISSION_OPTIONS.filter(o=>!o.ownerOnly&&ids.includes(o.id)).map(o=>o.sectionId));
      const root=document.getElementById('screen-admin');
      root.querySelectorAll('.admin-card[data-admin-sec]').forEach(card=>{
        card.style.display=isOwner||allowed.has(card.dataset.adminSec)?'':'none';
      });
      document.getElementById('grant56').style.display=isOwner?'':'none';
      const signature=JSON.stringify(ids);
      if(root.dataset.access56!==signature){
        root.dataset.access56=signature;
        for(const el of root.querySelectorAll('#acGrid,#acSearch'))el.style.display=allowed.size===1&&!isOwner?'none':'';
        root.querySelector('.ac-hero p').textContent=isOwner?'Настройки команды, интерфейса и приложения':ADMIN_PERMISSION_OPTIONS.filter(o=>ids.includes(o.id)).map(o=>o.label).join(' · ');
        shield46.draw();
        if(!isOwner&&allowed.size===1){
          const card=root.querySelector('.admin-card[data-admin-sec="'+[...allowed][0]+'"]');
          if(card&&!card.classList.contains('is-expanded'))toggleAdminSection(card.dataset.adminSec);
        }
      }
    }

    function isOwnerAdminUser() {return !window.ops47?.preview && shield46.info?.owner===true}
    function isAdminUser() {
      if (isOwnerAdminUser()) return true;
      return getEffectiveAdminPermissions().length > 0;
    }

    function syncAdminVisibility() {window.ops47?.apply();
      const navAdmin = document.getElementById('nav-admin');
      const allowed = isAdminUser();
      const isOwner = isOwnerAdminUser();
      if (navAdmin) {
        navAdmin.style.display = allowed ? 'flex' : 'none';
      }
      const settingsBtn = document.getElementById('settingsBtn');
      const settingsDiv = document.getElementById('menuSettingsDivider');
      if (settingsBtn) {
        settingsBtn.style.display = isOwner ? 'flex' : 'none';
      }
      if (settingsDiv) {
        settingsDiv.style.display = isOwner ? 'block' : 'none';
      }
      applyAdminSectionPermissionsToCards();
      if (!allowed && document.getElementById('screen-admin').classList.contains('active')) {
        switchTab('report');
      }
    }

    function onAdminPartnerChange() {
      if (!state.data) return;
      const sel = document.getElementById('adminPartnerSelect');
      const info = document.getElementById('adminPartnerInfo');
      if (!sel || !info) return;
      const p = state.data.participants.find(x => x.name === sel.value);
      if (!p) return;
      const bound = getBoundTg(p);
      info.innerHTML = `
        Баллы: <strong>${p.totalPoints}</strong> ·
        Сегодня: <strong>${isSubmittedToday(p) ? 'сдан' : 'не сдан'}</strong> ·
        TG: <strong>${bound ? escapeHtml(bound) : 'не привязан'}</strong>
      `;
      const shInput = document.getElementById('adminShieldsInput');
      const stInput = document.getElementById('adminStreakInput');
      if (shInput) shInput.value = p.shields;
      if (stInput) stInput.value = p.streak;
      renderAdminPartnerPermissionsUi(p.name);
      renderAdminPartnerPhotoUi(p);
      renderAdminPartnerAwardsManager(p);
    }

    function technicalStatusLine_(label, ok, detail) {
      const color = ok ? '#16834a' : '#c0392b';
      return `<div style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--border-color,var(--rt44-213,#ddd));"><b>${escapeHtml(label)}</b><span style="color:${color};text-align:right;">${ok?'● Работает':'● Проблема'}${detail?' · '+escapeHtml(detail):''}</span></div>`;
    }
    // v28 technical UI and bounded animation service
    async function techV28_(kind){
      const el=document.getElementById('techV28Result');el.textContent='Проверяем…';
      try{let r;if(kind==='health'){r=await callAdminAction('admin_get_health_v28',{});el.textContent=r.checks.map(x=>(x.ok?'✓ ':'⚠ ')+x.name).join('\n')+'\nОтчёты: '+(r.paused?'приостановлены':'доступны');return;}
      if(kind==='pending'){r=await callAdminAction('admin_get_pending_v28',{});el.textContent='Требуют проверки: '+r.total+'\n'+r.rows.map(x=>x.key).join('\n');return;}
      if(!confirm('Подтвердить действие?')){el.textContent='Отменено';return;}
      r=await callAdminAction(kind==='archive'?'admin_archive_snapshot_v28':'admin_set_pause_v28',{enabled:kind==='pause'});el.textContent=r.name||'Выполнено';}catch(e){el.textContent=e.message;}
    }
    function animateV28_(el){if(!el||!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{el.getAnimations().forEach(a=>a.cancel());el.animate([{opacity:.4,transform:'scale(.96)'},{opacity:1,transform:'scale(1)'}],{duration:280,easing:'ease-out'});}catch(_){}}
    const lastClientErrorV28_=new Map();
    const clientErrorQueue377_=[];
    let clientErrorTimer377_=null;
    function flushClientErrors377_(){
      clientErrorTimer377_=null;
      if(!clientErrorQueue377_.length)return;
      if(activeDataLoads_ || reportSendInFlight_ || navigator.onLine===false || document.hidden){clientErrorTimer377_=setTimeout(flushClientErrors377_,4000);return;}
      const items=clientErrorQueue377_.splice(0,8);
      postAppAction_('client_errors_v377',{items}).catch(()=>{}).finally(()=>{if(clientErrorQueue377_.length && clientErrorTimer377_===null)clientErrorTimer377_=setTimeout(flushClientErrors377_,4000);});
    }
    function clientErrorV28_(kind,e){
      if(navigator.onLine===false)return;
      const resourceType=kind==='resource'?String(e.target&&e.target.tagName||'OTHER').toUpperCase():'';
      const reason=kind==='promise'?e.reason:e.error;
      const mediaError=resourceType==='AUDIO'&&e.target.error;
      const info=kind==='resource'?null:recovery475.details(e,reason);
      const errorType=String(info?.type||reason?.name||(mediaError&&['','AbortError','NetworkError','Error','NotSupportedError'][mediaError.code])||'unknown');
      let resourceOrigin=info?.origin||'unknown';
      if(kind==='resource'){try{const target=e.target;const src=target&&(target.currentSrc||target.src||target.href);if(src){const u=new URL(src,location.href);resourceOrigin=/^(data:|blob:)$/.test(u.protocol)?'inline':u.origin===location.origin?'same-origin':'external';}}catch(_){}}
      const key=kind+':'+resourceType+':'+errorType+':'+resourceOrigin;
      if(Date.now()-(lastClientErrorV28_.get(key)||0)<300000)return;
      lastClientErrorV28_.set(key,Date.now());
      if(clientErrorQueue377_.length<32)clientErrorQueue377_.push({kind,resourceType,errorType,resourceOrigin,clientVersion:CLIENT_BUILD479});
      if(clientErrorTimer377_===null)clientErrorTimer377_=setTimeout(flushClientErrors377_,12000);
    }
    window.addEventListener('error',e=>clientErrorV28_(e.target===window?'script':'resource',e),true);
    window.addEventListener('unhandledrejection',e=>clientErrorV28_('promise',e));
    function clearCacheV25_(){if(!confirm('Очистить только кэш загрузки? Черновики сохранятся.'))return;deltaRawV25_=null;deltaHashesV25_=null;try{local482.removeItem(STARTUP_PREVIEW_KEY_);if(window.indexedDB)indexedDB.deleteDatabase('rakety_turbo29');}catch(_){}loadData(true);}
    async function systemUiV25_(kind){
      const el=document.getElementById('systemV25');el.textContent='Загрузка…';
      try{if(kind==='restore'){if(!confirm('Восстановить только отсутствующие системные настройки?')){el.textContent='Отменено';return;}await callAdminAction('admin_restore_settings_v25',{});}if(kind==='health')await callAdminAction('admin_enable_health_v25',{});
      const r=await callAdminAction('admin_get_system_v25',{});const n=r.samples.length, good=r.samples.filter(x=>x.ok).length;
      el.textContent=['Клиент v'+CLIENT_BUILD479+' · сервер v'+r.version+' · протокол '+r.protocol,'Совместимость: '+(CLIENT_RELEASE_VERSION>=r.minClient?'OK':'Требуется обновление'),'Часовой пояс: '+r.timezone,'Техработы: '+(r.maintenance?'да':'нет'),'Проверка таблицы: '+(r.health.ok?'OK':'Ошибка')+' · '+r.health.ms+' мс','Мониторинг: '+(r.monitorEnabled?'включён':'выключен'),'Успешные проверки: '+good+'/'+n+' (не непрерывный uptime)','Последняя фоновая проверка: '+(n?r.samples[n-1].at:'нет'),'Ячеек выделено: '+r.allocated+' / 10000000'+(r.warning?' · ВНИМАНИЕ':''),'Отсутствующие настройки: '+(r.missingSettings.join(', ')||'нет'),...r.sheets.map(x=>x.name+': '+x.rows+' × '+x.columns+' · выделено '+x.allocated)].join('\n');}catch(e){el.textContent='Ошибка: '+e.message;}
    }
    let technicalDiagnosticsChecked_ = false;
    async function techExtraV23_(kind){
      const el=document.getElementById('techExtraV23');el.textContent='Загрузка…';
      try{const r=await callAdminAction('admin_get_'+kind+'_v23',{});if(kind==='integrity'){el.textContent='Замечаний: '+r.total+'\n'+r.issues.join('\n');return;}if(kind==='audit'){el.textContent='Последние операции:\n'+r.rows.slice().reverse().map(x=>x.at+' · ID '+x.actor+' · '+x.action+' · '+(x.ok?'OK':'Ошибка')).join('\n')+'\n\nИзменения из журнала таблицы:\n'+r.changes.map(x=>x.join(' · ')).join('\n');return;}const groups={};r.rows.forEach(x=>{const g=groups[x.action]||(groups[x.action]={n:0,sum:0,max:0,errors:0});g.n++;g.sum+=x.ms;g.max=Math.max(g.max,x.ms);if(!x.ok)g.errors++;});el.textContent='Последние '+r.rows.length+' замеров (сервер):\n'+Object.entries(groups).sort((a,b)=>b[1].max-a[1].max).map(([k,g])=>k+': '+g.n+' запросов · среднее '+Math.round(g.sum/g.n)+' мс · максимум '+g.max+' мс · ошибок '+g.errors).join('\n');}catch(e){el.textContent='Ошибка: '+e.message;}
    }
    async function loadTechnicalDiagnostics_() {
      const box=document.getElementById('technicalDiagnosticsResult');
      if(!box)return;
      box.innerHTML='Проверяем сервер и подключения…';
      try {
        const d=await callAdminAction('admin_get_technical_diagnostics',{});
        const sheets=d.spreadsheet&&d.spreadsheet.sheets||[];
        const triggers=d.triggers||[];
        const missing=d.spreadsheet&&d.spreadsheet.requiredMissing||[];
        let html=`<div style="font-weight:700;margin-bottom:8px;">Проверено: ${escapeHtml(new Date(d.checkedAt).toLocaleString())}</div>`;
        html+=technicalStatusLine_('Google Sheets',!!(d.spreadsheet&&d.spreadsheet.ok),d.spreadsheet&&d.spreadsheet.name||d.spreadsheet&&d.spreadsheet.error||'');
        html+=technicalStatusLine_('Обязательные листы',missing.length===0,missing.length?'Нет: '+missing.join(', '):'Все найдены');
        html+=technicalStatusLine_('Telegram Bot API',!!(d.telegram&&d.telegram.ok),d.telegram&&d.telegram.botUsername?'@'+d.telegram.botUsername:(d.telegram&&d.telegram.error||''));
        html+=technicalStatusLine_('Часовой пояс скрипта',!!d.timezone,d.timezone||'не определён');
        html+=technicalStatusLine_('Токен бота в настройках',!!(d.scriptProperties&&d.scriptProperties.hasBotToken),'значение скрыто');
        html+=technicalStatusLine_('Уведомления об ошибках',!!d.technicalAlertsEnabled,d.technicalAlertsEnabled?'включены':'выключены');
        html+=technicalStatusLine_('Проверка Telegram-пользователя',!!(d.security&&d.security.telegramRequestVerified),'подпись проверяется сервером');
        html+=technicalStatusLine_('Доступ к админ-функциям',!!(d.security&&d.security.ownerOnlyAdminGate),'только главный разработчик');
        html+=technicalStatusLine_('Последняя резервная копия',!!(d.backup&&d.backup.lastAt),d.backup&&d.backup.lastAt?new Date(d.backup.lastAt).toLocaleString():'ещё не создавалась');
        const m=d.messaging||{};
        html+=`<div style="font-weight:700;margin:12px 0 6px;">Контроль рассылок</div>`;
        html+=technicalStatusLine_('Запланированные сообщения',true,(m.scheduledActive||0)+' активных из '+(m.scheduledTotal||0));
        html+=technicalStatusLine_('История сообщений бота',true,(m.botHistoryRows||0)+' записей; в последних проверенных до 50: '+(m.recentSent||0)+' отправок, '+(m.recentFailed||0)+' ошибок');
        const sw=document.getElementById('technicalAlertsSwitch'); if(sw) sw.checked=!!d.technicalAlertsEnabled;
        html+=`<div style="font-weight:700;margin:12px 0 6px;">Листы таблицы (${sheets.length})</div>`;
        html+=sheets.map(x=>`<div style="padding:4px 0;">${escapeHtml(x.name)} — ${Number(x.rows)||0} строк, ${Number(x.columns)||0} столбцов</div>`).join('');
        html+=`<div style="font-weight:700;margin:12px 0 6px;">Триггеры (${triggers.length})</div>`;
        html+=triggers.length?triggers.map(x=>`<div style="padding:4px 0;">${escapeHtml(x.handler)} <span style="opacity:.7">(${escapeHtml(x.eventType)} · ${escapeHtml(x.source)})</span></div>`).join(''):'<div>Установленные триггеры не найдены.</div>';
        const warnings=d.warnings||[];
        if(warnings.length)html+=`<div style="margin-top:12px;color:var(--rt44-215,#c07816);"><b>Предупреждения</b>${warnings.map(x=>`<div>• ${escapeHtml(x)}</div>`).join('')}</div>`;
        box.innerHTML=html;
        technicalDiagnosticsChecked_ = true;
        renderTechnicalLog_(d.technicalLog || []);
      } catch(e) { box.textContent='Не удалось выполнить диагностику: '+(e.message||e); }
    }

    async function createTechnicalBackupUi_() {
      if(!confirm('Создать отдельную копию всей таблицы Google Sheets на Google Диске?')) return;
      const box=document.getElementById('technicalBackupResult'); if(box) box.textContent='Создаём резервную копию…';
      try {
        const r=await callAdminAction('admin_create_technical_backup',{});
        if(!r || !r.ok) throw new Error(r&&r.error||'Не удалось создать копию');
        if(box) box.innerHTML='Копия создана: <b>'+escapeHtml(r.name)+'</b><br><a href="'+escapeHtml(r.url)+'" target="_blank" rel="noopener">Открыть резервную копию на Google Диске</a>';
        showToast('Резервная копия создана');
      } catch(e) { if(box) box.textContent='Ошибка создания копии: '+(e.message||e); }
    }

    async function setTechnicalAlertsEnabled_(enabled) {
      try {
        const r = await callAdminAction('admin_set_technical_alerts', {enabled:!!enabled});
        if (!r || r.ok !== true) throw new Error(r && r.error || 'Не удалось сохранить настройку');
        showToast(enabled ? 'Уведомления об ошибках включены' : 'Уведомления об ошибках выключены');
      } catch(e) {
        const sw=document.getElementById('technicalAlertsSwitch'); if(sw) sw.checked=!enabled;
        showToast('Ошибка настройки уведомлений: '+(e.message||e));
      }
    }
    function renderTechnicalLog_(logs) {
      const box=document.getElementById('technicalLogResult'); if(!box)return;
        box.innerHTML='<b>Последние технические события ('+logs.length+')</b>'+(logs.length?logs.map(x=>'<div style="padding:7px 0;border-bottom:1px solid var(--border);"><b>'+escapeHtml(x.level)+' · '+escapeHtml(x.event)+'</b><div style="opacity:.7;font-size:11px;">'+escapeHtml(new Date(x.at).toLocaleString())+'</div><div>'+escapeHtml(x.details||'')+'</div></div>').join(''):'<div style="margin-top:6px;">Записей пока нет.</div>');
    }

    async function loadTechnicalLog_() {
      const box=document.getElementById('technicalLogResult'); if(!box)return;
      if (!technicalDiagnosticsChecked_) {
        box.textContent='Сначала проверь систему';
        return;
      }
      box.textContent='Загружаем журнал…';
      try {
        const r=await callAdminAction('admin_get_technical_log',{});
        renderTechnicalLog_(r.logs || []);
      } catch(e) { box.textContent='Не удалось загрузить журнал: '+(e.message||e); }
    }

    let adminQueueV25_=Promise.resolve();
    function callAdminAction(action, extraPayload){
      try{recovery475.validate(action,extraPayload||{})}catch(e){return Promise.reject(e)}
      if(/^admin_get_/.test(action))return callAdminActionDirectV25_(action,extraPayload);
      const snapshot=JSON.parse(JSON.stringify(extraPayload||{}));
      const run=adminQueueV25_.then(()=>callAdminActionDirectV25_(action,snapshot));adminQueueV25_=run.catch(()=>{});return run;
    }
    async function callAdminActionDirectV25_(action, extraPayload) {
      if (!isAdminUser()) {
        showToast('⛔ Доступ запрещён');
        return null;
      }
      const actor = getCurrentTgActor();
      const json = await turboFetch29_(Object.assign({}, extraPayload || {}, {action, initData: tg && tg.initData ? tg.initData : '', adminTgId: actor.id, adminTgUsername: actor.username}), /^admin_get_/.test(action));
      if (!json.ok) throw new Error(json.error || 'Ошибка выполнения');
      if(!action.startsWith('admin_get_'))window.presence487?.refreshAttention(true);
      return json;
    }

    function bossAdminForm494_(planning=false){
      const name=bossAdminName494_(),card=bossAdminCard494_(),hp=Number(String(document.getElementById('adminBossHpInput').value||'').replace(',','.').trim());
      const raw=String(document.getElementById('adminBossRemainingHpInput').value||'').replace(',','.').trim(),remaining=raw===''?null:Number(raw);
      if(!name||name.length>160)throw Error('Выбери персонажа или введи название');
      if(!Number.isFinite(hp)||hp<=0||hp>10000000)throw Error('HP должно быть от 1 до 10 000 000');
      if(!planning&&remaining!==null&&(!Number.isFinite(remaining)||remaining<0||remaining>hp))throw Error('Остаток HP должен быть от 0 до '+hp);
      return {name,cardId:card&&card.name===name?card.id:'',hp,remaining:planning?null:remaining};
    }
    function bossAdminSubmit494_(mode){
      const store=ensureBossStore(),kind=bossAdminKind494_(),q=kind==='week'?'weekBosses':'monthBosses';
      if(!validBossStore494_(store)||state.badBoss475||bossStoreWrite494_){showToast('Обнови список боссов');return}
      if(kind==='month'&&!store.monthReady){showToast('Дождись подтверждения сброса месяца');return}
      let form;try{form=bossAdminForm494_(mode==='plan')}catch(e){showToast(e.message);return}
      const target=mode==='save'?bossAdminTarget494_():null;
      const isReplacement=!!target&&(form.name!==bossBook48.card(target,kind).name||(form.cardId&&target.cardId&&form.cardId!==target.cardId));
      const nextMonth=new Date(Date.UTC(+store.monthKey.slice(0,4),+store.monthKey.slice(5,7),1)).toISOString().slice(0,7);
      const planning=mode==='plan',title=planning?'Назначить на '+formatSeasonMonthLabel(nextMonth)+'?':isReplacement?'Заменить текущего босса?':target?'Сохранить изменения?':'Назначить нового босса?';
      const text=escapeHtml(form.name)+' · <strong>'+form.hp+' HP</strong>'+(planning?'. Появится автоматически после подтверждённого сброса месяца.':isReplacement?'. Новый бой начнётся с момента замены; удаление прежнего босса не считается победой.':target?'':' · Бой начнётся сейчас.');
      const revision=store.rev;
      openAdminConfirm({title,text,confirmLabel:planning?'Запланировать':'Сохранить',danger:false,onConfirm:async()=>{
        try{
          const current=ensureBossStore();if(current.rev!==revision)throw Error('Пока форма была открыта, список изменился. Обнови данные.');
          const candidate=JSON.parse(JSON.stringify(current));
          if(planning){
            candidate.monthPlan={monthKey:nextMonth,name:form.name,cardId:form.cardId,hp:form.hp};
          }else{
            const pts=Number(state.data?.teamTotalPoints||0),index=target?candidate[q].findIndex(b=>b.id===target.id):-1;
            if(target&&index<0)throw Error('Босс уже изменён');
            let b;
            if(index>=0&&!isReplacement){
              b=candidate[q][index];b.name=form.name;b.cardId=form.cardId;b.hp=form.hp;
              if(form.remaining!==null)applyRemainingHpOverrideToBoss_(b,kind,form.remaining,pts);
              else if(getBossInflictedDamage_(b,kind,pts)<b.hp)delete b.defeatedAt;
            }else{
              b={id:kind+'-'+Date.now(),name:form.name,cardId:form.cardId,hp:form.hp,baseTeamPoints:pts,createdAt:state.data?.calendar53?.today||getTodayDdMmYyyy(),createdAtMs:Date.now()};
              if(kind==='month')b.monthKey=current.monthKey;else b.weekKey=current.weekKey;
              if(form.remaining!==null)applyRemainingHpOverrideToBoss_(b,kind,form.remaining,pts);
              if(index>=0){
                const old=candidate[q][index];if(isBossDefeated(old,pts))bossRememberWin494_(candidate,old,kind);
                candidate[q].splice(index,1,b);
              }else candidate[q].unshift(b);
            }
            candidate[kind==='week'?'activeWeekId':'activeMonthId']=b.id;
            candidate[kind==='week'?'awaitingWeek':'awaitingMonth']=false;
          }
          await commitBossStore494_(candidate);
          bossFormDirty494_=false;renderQuests();renderAdminBossManager(true);
          showToast(planning?'✅ Босс запланирован':'✅ Босс сохранён');
        }catch(e){showToast('⚠️ '+e.message)}
      }});
    }
    function adminSaveBossSettings(){bossAdminSubmit494_('save')}
    function adminAddNewBoss(){bossAdminSubmit494_('add')}
    function adminPlanBoss494_(){bossAdminSubmit494_('plan')}
    function adminClearBossPlan494_(){
      const store=ensureBossStore();if(!store.monthPlan)return;
      const revision=store.rev;
      openAdminConfirm({title:'Снять назначение?',text:'В следующем месяце босс будет ожидать назначения.',confirmLabel:'Снять',danger:false,onConfirm:async()=>{
        try{const current=ensureBossStore();if(current.rev!==revision)throw Error('План изменился. Обнови данные.');
          await commitBossStore494_({...JSON.parse(JSON.stringify(current)),monthPlan:null});
          bossFormDirty494_=false;renderAdminBossManager(true);showToast('Назначение снято');
        }catch(e){showToast('⚠️ '+e.message)}
      }});
    }

    async function adminAddParticipant() {
      const input = document.getElementById('adminNewParticipantInput');
      const newName = String(input ? input.value : '').trim();
      if (!newName) {
        showToast('⚠️ Введи имя и фамилию участника');
        return;
      }
      const btn = document.getElementById('adminAddParticipantBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Добавляем...';
      try {
        const json = await callAdminAction('admin_add_participant', { name: newName });
        if (input) input.value = '';
        showToast('✅ ' + (json.message || 'Участник добавлен'));
        await loadData(false);
        const adminSel = document.getElementById('adminPartnerSelect');
        if (adminSel) {
          adminSel.value = newName;
          onAdminPartnerChange();
        }
      } catch (err) {
        showToast('⚠️ ' + err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '➕ Добавить в команду';
      }
    }

    let pendingAdminAction = null;

    function openAdminConfirm(options) {
      pendingAdminAction = options && typeof options.onConfirm === 'function' ? options.onConfirm : null;
      const titleEl = document.getElementById('adminConfirmTitle');
      const textEl = document.getElementById('adminConfirmText');
      const okBtn = document.getElementById('adminConfirmOkBtn');
      if (titleEl) titleEl.textContent = (options && options.title) || '⚠️ Подтверди действие';
      if (textEl) textEl.innerHTML = (options && options.text) || '';
      if (okBtn) {
        okBtn.textContent = (options && options.confirmLabel) || 'Подтвердить';
        okBtn.style.background = (options && options.danger)
          ? 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)'
          : 'linear-gradient(135deg, #34d399 0%, #16a34a 100%)';
        okBtn.style.boxShadow = (options && options.danger)
          ? '0 10px 22px rgba(185, 28, 28, 0.25)'
          : '0 10px 22px rgba(22, 163, 74, 0.28)';
      }
      const modal = document.getElementById('adminConfirmModal');
      if (modal) modal.classList.add('open');
    }

    function closeAdminConfirm() {
      pendingAdminAction = null;
      const modal = document.getElementById('adminConfirmModal');
      if (modal) modal.classList.remove('open');
    }

    async function executeAdminConfirm() {
      const fn = pendingAdminAction;
      closeAdminConfirm();
      if (typeof fn === 'function') {
        await fn();
      }
    }

    async function adminUndoLastReport() {
      const name = document.getElementById('adminPartnerSelect').value;
      if (!name) return;
      openAdminConfirm({
        title: '↩️ Отменить последний отчёт?',
        text: `Откатить последний отчёт из приложения для участника <strong>${escapeHtml(name)}</strong>? Баллы за этот отчёт будут списаны.`,
        confirmLabel: 'Да, отменить',
        danger: true,
        onConfirm: async () => {
          const btn = document.getElementById('adminUndoBtn');
          btn.disabled = true;
          try {
            const json = await callAdminAction('admin_undo_report', { name });
            showToast('✅ ' + (json.message || 'Отчёт отменён'));
            await loadData(false);
          } catch (err) {
            showToast('⚠️ ' + err.message);
          } finally {
            btn.disabled = false;
          }
        }
      });
    }

    async function adminUnbindTg() {
      const name = document.getElementById('adminPartnerSelect').value;
      if (!name) return;
      openAdminConfirm({
        title: '🔓 Сбросить привязку Telegram?',
        text: `Удалить привязку Telegram (столбец T) для участника <strong>${escapeHtml(name)}</strong>? При следующей сдаче отчёта аккаунт привяжется заново.`,
        confirmLabel: 'Да, сбросить',
        danger: true,
        onConfirm: async () => {
          const btn = document.getElementById('adminUnbindBtn');
          btn.disabled = true;
          try {
            const json = await callAdminAction('admin_unbind_tg', { name });
            showToast('🔓 ' + (json.message || 'Привязка сброшена'));
            await loadData(false);
          } catch (err) {
            showToast('⚠️ ' + err.message);
          } finally {
            btn.disabled = false;
          }
        }
      });
    }

    const ADMIN_STREAK_OVERRIDE_KEY = 'rakety_admin_streak_override_v1';

    function loadAdminStreakOverrideMap_() {
      try {
        const raw = local482.getItem(ADMIN_STREAK_OVERRIDE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function saveAdminStreakOverrideMap_(map) {
      try {
        local482.setItem(ADMIN_STREAK_OVERRIDE_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function setAdminStreakOverride_(partnerName, streakVal, shieldsVal, todayDateStr) {
      const key = String(partnerName || '').trim().toLowerCase().replace(/ё/g, 'е');
      if (!key) return;
      const map = loadAdminStreakOverrideMap_();
      map[key] = {
        streak: Math.max(0, Number(streakVal) || 0),
        shields: Math.max(0, Number(shieldsVal) || 0),
        dateStr: String(todayDateStr || getTodayDdMmYyyy() || '').trim(),
        savedAt: Date.now()
      };
      saveAdminStreakOverrideMap_(map);
    }

    function applyAdminStreakOverridesToParticipants_(json) {
      if (!json || !Array.isArray(json.participants)) return;
      const map = loadAdminStreakOverrideMap_();
      const curDate = String(json.todayDate || getTodayDdMmYyyy() || '').trim();
      let changed = false;

      json.participants.forEach(p => {
        if (!p || !p.name) return;
        const key = String(p.name).trim().toLowerCase().replace(/ё/g, 'е');
        const ov = map[key];
        if (!ov) return;

        // If the date changed to a new day, clear stale override so normal daily rules apply
        if (ov.dateStr && curDate && ov.dateStr !== curDate) {
          delete map[key];
          changed = true;
          return;
        }

        const serverStreak = Number(p.streak) || 0;
        const desiredStreak = Number(ov.streak) || 0;
        const desiredShields = Number(ov.shields) || 0;

        // If server/sheet already holds the desired streak (or higher), clear the override
        if (serverStreak >= desiredStreak) {
          delete map[key];
          changed = true;
          return;
        }

        p.streak = desiredStreak;
        p.shields = desiredShields;
        if ((Number(p.bestStreak) || 0) < desiredStreak) {
          p.bestStreak = desiredStreak;
        }
      });

      if (changed) {
        saveAdminStreakOverrideMap_(map);
      }
    }

    async function adminSaveShieldsStreak() {
      const name = document.getElementById('adminPartnerSelect').value;
      if (!name) return;
      const shieldsVal = Number(String(document.getElementById('adminShieldsInput').value || '0').replace(',', '.'));
      const streakVal = Number(String(document.getElementById('adminStreakInput').value || '0').replace(',', '.'));
      if (isNaN(shieldsVal) || shieldsVal < 0 || isNaN(streakVal) || streakVal < 0) {
        showToast('⚠️ Введи корректные числа (0 или больше)');
        return;
      }
      openAdminConfirm({
        title: '💾 Сохранить щиты и стрик?',
        text: `Обновить показатели для <strong>${escapeHtml(name)}</strong>: щиты — <strong>${shieldsVal}</strong>, стрик — <strong>${streakVal} дн.</strong>?`,
        confirmLabel: 'Сохранить',
        danger: false,
        onConfirm: async () => {
          const btn = document.getElementById('adminSaveStatsBtn');
          btn.disabled = true;
          try {
            const json = await callAdminAction('admin_set_streak_shields', {
              name,
              shields: shieldsVal,
              streak: streakVal
            });
            setAdminStreakOverride_(
              name,
              streakVal,
              shieldsVal,
              (state.data && state.data.todayDate) || getTodayDdMmYyyy()
            );
            showToast('💾 ' + (json.message || 'Сохранено'));
            await loadData(false);
          } catch (err) {
            showToast('⚠️ ' + err.message);
          } finally {
            btn.disabled = false;
          }
        }
      });
    }

