    // ==================== ЗАДАНИЯ СО СПИСКОМ ДЕЙСТВИЙ (ПЯТНИЧНЫЙ СОЗВОН) ====================
    const CUSTOM_QUESTS_KEY = 'rakety_custom_quests_v1';
    const CUSTOM_QUEST_AWARDS_KEY = 'rakety_custom_quest_awards_v1';

    function loadCustomQuests() {
      if (state.data && Array.isArray(state.data.customQuests)) {
        return state.data.customQuests;
      }
      try {
        const raw = local482.getItem(CUSTOM_QUESTS_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    async function saveCustomQuests(list) {
      if (!state.apiUrl || !isAdminUser()) {
        throw new Error('Сохранять задания может только администратор');
      }
      const result = await callAdminAction('admin_save_custom_quests', { quests: list,opsVersion47:1 });
      const saved = Array.isArray(result.customQuests) ? result.customQuests : list;
      if (!state.data) state.data = {};
      state.data.customQuests = saved;
      try {
        local482.setItem(CUSTOM_QUESTS_KEY, JSON.stringify(saved));
      } catch (e) {}
      return saved;
    }

    function loadCustomQuestAwards() {
      try {
        const raw = local482.getItem(CUSTOM_QUEST_AWARDS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function saveCustomQuestAwards(map) {
      try {
        local482.setItem(CUSTOM_QUEST_AWARDS_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    function getPartnerCustomQuestPoints(partnerName) {
      const clean = String(partnerName || '').trim().toLowerCase();
      if (!clean) return 0;
      const shared=state.data?.friday481;
      if(shared&&Object.hasOwn(shared,clean))return Number(shared[clean])||0;
      return Number(loadCustomQuestAwards()[clean])||0;
    }

    function addPartnerCustomQuestPoints(partnerName, pts) {
      const clean = String(partnerName || '').trim().toLowerCase();
      const addVal = Number(pts) || 0;
      if (!clean || addVal <= 0) return 0;
      const map = loadCustomQuestAwards();
      const next = Number(((Number(map[clean]) || 0) + addVal).toFixed(1));
      map[clean] = next;
      saveCustomQuestAwards(map);
      return next;
    }

    function teamDate474(t){
      const d=new Date(Number(t)+18000000);
      if(!Number.isFinite(d.getTime()))return 'Дата недоступна';
      const iso=d.toISOString();
      return iso.slice(0,10).split('-').reverse().join('.')+' · '+iso.slice(11,16);
    }
    function displayQuest474(q){
      if(!q||typeof q!=='object'||!Array.isArray(q.steps))return null;
      const steps=q.steps.filter(x=>typeof x==='string');
      if(!steps.length||q.films!=null&&!Array.isArray(q.films))return null;
      return {...q,steps,author:String(q.author||'Задание команды:')};
    }
    function renderCustomQuests() {
      const listEl = document.getElementById('customQuestsList');
      const pillEl = document.getElementById('customQuestsCountPill');
      const quests = rakety53.published(loadCustomQuests().map(displayQuest474).filter(q=>q&&(!q.publishAt||q.publishAt<=Date.now())));
      if (pillEl) pillEl.textContent = String(quests.length);
      if (!listEl) return;

      if (quests.length === 0) {
        listEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;">Пока нет добавленных заданий. Лидер может добавить их в админ-панели.</div>`;
      } else {
        listEl.innerHTML = quests.map(q => {
          const stepsHtml = (q.steps || []).map(st => `
            <li class="custom-quest-step-row">
              <span class="custom-quest-step-bullet">•</span>
              <span>${escapeHtml(st)}</span>
            </li>
          `).join('');
          const ptsNum = Number(q.points) || 0;
          return `
            <div class="custom-quest-item">
              <div class="custom-quest-top">
                <div class="custom-quest-author">${escapeHtml(q.author || 'Задание команды:')}</div>
                <span class="custom-quest-pts-badge">+${ptsNum} б.</span>
              </div>
              <ul class="custom-quest-steps">${stepsHtml}</ul>
              <div class="custom-quest-friday-note">🗓️ Проверка на пятничном созвоне</div>
            </div>
          `;
        }).join('');
      }

      renderAdminCustomQuests();
      syncAdminQuestReviewChatInput_();
    }

    function renderAdminCustomQuests() {
      const listEl = document.getElementById('adminCustomQuestsList');
      const pillEl = document.getElementById('adminQuestsCountPill');
      const quests = loadCustomQuests();
      if (pillEl) pillEl.textContent = quests.length+' / 100';
      if (!listEl) return;

      if (quests.length === 0) {
        listEl.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">Заданий пока нет</div>`;
        return;
      }

      listEl.innerHTML = quests.map((q, idx) => {
        q=displayQuest474(q);
        if(!q)return '<div class="admin-note">Задание № '+(idx+1)+' не удалось отобразить. Проверь список действий.</div>';
        const stepsLi = q.steps.map(st => `<li>${escapeHtml(st)}</li>`).join('');
        const isFirst = idx === 0;
        const isLast = idx === quests.length - 1;
        return `
          <div class="admin-quest-card">
            <div class="admin-quest-header">
              <div class="admin-quest-title">${idx + 1}. ${escapeHtml(q.author || 'Задание:')}</div>
              <span class="admin-quest-pts">+${Number(q.points) || 0} б.</span>
            </div>
            ${q.publishAt>Date.now()?'<div class="admin-note">По плану · '+teamDate474(q.publishAt)+' (Уральск)</div>':''}
            ${q.films?.length?'<div class="admin-note">Фильмов в очереди · '+q.films.length+' · с '+escapeHtml(q.firstFriday)+'</div>':''}
            <ul class="admin-quest-actions-list">${stepsLi}</ul>
            <div class="admin-quest-btns">
              <button type="button" class="quest-move-btn" ${isFirst ? 'disabled' : ''} onclick="adminMoveCustomQuest('${escapeJs(q.id)}', -1)" title="Выше">↑ Вверх</button>
              <button type="button" class="quest-move-btn" ${isLast ? 'disabled' : ''} onclick="adminMoveCustomQuest('${escapeJs(q.id)}', 1)" title="Ниже">↓ Вниз</button>
              <button type="button" class="quest-edit-btn" onclick="adminStartEditCustomQuest('${escapeJs(q.id)}')">✏️ Изменить</button>
              <button type="button" class="boss-del-btn" onclick="adminDeleteCustomQuest('${escapeJs(q.id)}')">🗑️ Удалить</button>
            </div>
          </div>
        `;
      }).join('');
    }

    async function adminMoveCustomQuest(questId, delta) {
      const quests = loadCustomQuests().slice();
      const idx = quests.findIndex(q => q?.id === questId);
      if (idx === -1) return;
      const targetIdx = idx + Number(delta || 0);
      if (targetIdx < 0 || targetIdx >= quests.length) return;

      const temp = quests[idx];
      quests[idx] = quests[targetIdx];
      quests[targetIdx] = temp;

      try {
        await saveCustomQuests(quests);
      } catch (e) {
        showToast('⚠️ Не удалось сохранить порядок заданий: ' + (e.message || 'ошибка'));
        return;
      }
      renderCustomQuests();
      const customListEl = document.getElementById('customQuestsList');
      if (customListEl) {
        customListEl.innerHTML = quests.length === 0
          ? `<div style="color:var(--text-muted);font-size:13px;">Пока нет добавленных заданий. Лидер может добавить их в админ-панели.</div>`
          : quests.map(q => {
              const stepsHtml = (q.steps || []).map(st => `
                <li class="custom-quest-step-row">
                  <span class="custom-quest-step-bullet">•</span>
                  <span>${escapeHtml(st)}</span>
                </li>
              `).join('');
              const ptsNum = Number(q.points) || 0;
              return `
                <div class="custom-quest-item">
                  <div class="custom-quest-top">
                    <div class="custom-quest-author">${escapeHtml(q.author || 'Задание команды:')}</div>
                    <span class="custom-quest-pts-badge">+${ptsNum} б.</span>
                  </div>
                  <ul class="custom-quest-steps">${stepsHtml}</ul>
                  <div class="custom-quest-friday-note">🗓️ Проверка на пятничном созвоне</div>
                </div>
              `;
            }).join('');
      }
      showToast(delta < 0 ? '⬆️ Задание поднято выше' : '⬇️ Задание опущено ниже');
    }

    function adminStartEditCustomQuest(questId) {
      const quests = loadCustomQuests();
      const target = quests.find(q => q.id === questId);
      if (!target) return;

      const idEl = document.getElementById('adminEditingQuestId');
      const authorEl = document.getElementById('adminQuestAuthorInput');
      const ptsEl = document.getElementById('adminQuestPointsInput');
      const stepsEl = document.getElementById('adminQuestStepsInput');
      const saveBtn = document.getElementById('adminSaveCustomQuestBtn');

      document.getElementById('filmResult466').textContent='';ops47.fill(target);rakety53.filmForm(target);
      if (idEl) idEl.value = target.id;
      if (authorEl) authorEl.value = target.author || '';
      if (ptsEl) ptsEl.value = String(Number(target.points) || 0);
      if (stepsEl) stepsEl.value = (target.steps || []).join('\n');meters482();
      if (saveBtn) saveBtn.textContent = '💾 Обновить задание';
      showToast('✏️ Редактирование задания');
    }

    function meters482(){
      const field=id=>document.getElementById(id);
      const put=(id,msg,bad)=>{const box=field(id);box.textContent=(bad?'⚠ ':'')+msg;box.classList.toggle('bad482',bad)};
      for(const [id,out,limit] of [['adminQuestAuthorInput','titleMeter482',160],['adminWheelTaskInput','wheelTaskMeter482',180],['adminWheelRewardInput','wheelRewardMeter482',180]]){
        const n=field(id).value.trim().length;put(out,n+' / '+limit,n>limit);
      }
      for(const [id,out,max] of [['adminQuestStepsInput','stepsMeter482',500],['films53','filmMeter482',160]]){
        const lines=field(id).value.split('\n').map(x=>x.trim()),count=lines.filter(Boolean).length;
        const tooLong=lines.findIndex(x=>x.length>max),steps=max===500;
        const n=tooLong===-1?lines.reduce((m,x)=>Math.max(m,x.length),0):lines[tooLong].length;
        const label=tooLong<0?tr48('Длина самой длинной строки','Longest line','Ең ұзын жол'):tr48('Строка','Line','Жол')+' '+(tooLong+1);
        put(out,(steps?tr48('Действия','Actions','Әрекеттер'):tr48('Фильмы','Films','Фильмдер'))+' · '+count+(steps?' / 30':'')+' · '+label+' · '+n+' / '+max,tooLong!==-1||steps&&count>30);
      }
    }
    document.addEventListener('input',e=>{if(['adminQuestStepsInput','adminQuestAuthorInput','films53','adminWheelTaskInput','adminWheelRewardInput'].includes(e.target.id))meters482()});
    document.addEventListener('DOMContentLoaded',meters482);
    new MutationObserver(meters482).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    function adminResetQuestForm() {
      document.getElementById('filmResult466').textContent='';ops47.fill();rakety53.filmForm();
      const idEl = document.getElementById('adminEditingQuestId');
      const authorEl = document.getElementById('adminQuestAuthorInput');
      const ptsEl = document.getElementById('adminQuestPointsInput');
      const stepsEl = document.getElementById('adminQuestStepsInput');
      const saveBtn = document.getElementById('adminSaveCustomQuestBtn');

      if (idEl) idEl.value = '';
      if (authorEl) authorEl.value = '';
      if (ptsEl) ptsEl.value = '15';
      if (stepsEl) stepsEl.value = '';meters482();
      if (saveBtn) saveBtn.textContent = '➕ Сохранить задание';
    }

    async function adminSaveCustomQuest(filmOnly=false) {
      const result=document.getElementById('filmResult466');
      const buttons=['filmSave466','adminSaveCustomQuestBtn'].map(id=>document.getElementById(id));
      if(buttons.some(b=>b.disabled))return;
      result.textContent='';
      const feedback=msg=>{result.textContent=msg;showToast(msg)};
      meters482();
      const queue=rakety53.filmData();
      const scheduled=document.getElementById('publish47').value;
      if(scheduled&&(!shield46.info?.ops47||!(Date.parse(scheduled+'+05:00')>Date.now())))return feedback('Выбери дату в будущем или очисти время для публикации сразу.');
      if(queue)queue.publishAt=scheduled?Date.parse(scheduled+'+05:00'):0;
      if(!queue){result.textContent='Выбери пятницу и проверь длину названий (до 160 знаков).';return}
      const idEl = document.getElementById('adminEditingQuestId');
      const authorEl = document.getElementById('adminQuestAuthorInput');
      const ptsEl = document.getElementById('adminQuestPointsInput');
      const stepsEl = document.getElementById('adminQuestStepsInput');

      const author = String(authorEl ? authorEl.value : '').trim() || 'Задание команды:';
      const ptsRaw = String(ptsEl ? ptsEl.value : '0').replace(',', '.').trim();
      const points = Number(ptsRaw);
      const steps = String(stepsEl ? stepsEl.value : '')
        .split('\n')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      if(filmOnly&&!queue.films.length&&!idEl.value)return feedback('Добавь хотя бы один фильм.');
      if(filmOnly&&queue.films.length&&!steps.length&&!idEl.value)steps.push('Посмотреть фильм «{фильм}»');
      if (steps.length === 0) {
        feedback('⚠️ Добавь хотя бы одно действие в список');
        return;
      }
      const quests = loadCustomQuests().slice();
      const editId = idEl ? idEl.value.trim() : '';
      if(!editId&&quests.length>=100)return feedback('Можно сохранить не более 100 заданий.');
      if(author.length>160)return feedback('В заголовке больше 160 символов.');
      if(steps.length>30)return feedback('Слишком много действий. Максимум — 30.');
      const long=stepsEl.value.split('\n').findIndex(x=>x.trim().length>500);
      if(long!==-1)return feedback('Строка '+(long+1)+' превышает 500 символов. Сократи текст.');
      if(!Number.isFinite(points)||points<0.01||points>100||Math.round(points*100)/100!==points)
        return feedback('Укажи от 0,01 до 100 баллов, не более двух знаков после запятой.');
      if (editId) {
        const idx = quests.findIndex(q => q.id === editId);
        if(idx<0)return feedback('Задание не найдено. Обнови список заданий.');
        if (idx !== -1) {
          quests[idx] = Object.assign({}, quests[idx], { author, points, steps, ...queue });
        }
      } else {
        quests.unshift({
          id: `cq-${Date.now()}`,
          ...queue,
          author,
          points,
          steps,
          createdAt: getTodayDdMmYyyy()
        });
      }

      try {
        buttons.forEach(b=>b.disabled=true);
        if(filmOnly)result.textContent='Сохраняю список…';
        await saveCustomQuests(quests);
      } catch (e) {
        feedback('⚠️ Не удалось сохранить задание: ' + (e.message || 'ошибка'));
        return;
      } finally {buttons.forEach(b=>b.disabled=false)}
      adminResetQuestForm();
      if(filmOnly)result.textContent=queue.films.length?'Список сохранён · '+queue.films.length+' · первая пятница '+queue.firstFriday.split('-').reverse().join('.'):'Расписание фильмов отключено.';
      renderCustomQuests();
      showToast(editId ? '💾 Задание обновлено для всей команды' : '✅ Задание добавлено для всей команды');
    }

    function adminDeleteCustomQuest(questId) {
      const quests = loadCustomQuests();
      const target = quests.find(q => q.id === questId);
      if (!target) return;

      openAdminConfirm({
        title: '🗑️ Удалить задание?',
        text: `Удалить задание <strong>${escapeHtml(target.author)}</strong> (${Number(target.points) || 0} б.)?`,
        confirmLabel: 'Да, удалить',
        danger: true,
        onConfirm: async () => {
          const filtered = quests.filter(q => q.id !== questId);
          try {
            await saveCustomQuests(filtered);
          } catch (e) {
            showToast('⚠️ Не удалось удалить задание: ' + (e.message || 'ошибка'));
            return;
          }
          const idEl = document.getElementById('adminEditingQuestId');
          if (idEl && idEl.value === questId) adminResetQuestForm();
          renderCustomQuests();
          showToast('🗑️ Задание удалено');
        }
      });
    }

    let awarding481=false;
    async function adminAwardCustomQuestPoints() {
      if(awarding481)return;
      const selEl = document.getElementById('adminQuestAssigneeSelect');
      const ptsEl = document.getElementById('fridayPoints481');
      const assigneeName = selEl ? String(selEl.value || '').trim() : '';
      const ptsRaw = String(ptsEl ? ptsEl.value : '0').replace(',', '.').trim();
      const awardPts = Number(ptsRaw);

      if (!assigneeName) {
        showToast('⚠️ Выбери участника для начисления баллов');
        return;
      }
      if (!Number.isFinite(awardPts) || awardPts <= 0 || awardPts>100 || Math.round(awardPts*100)/100!==awardPts) {
        showToast('⚠️ Укажи от 0,01 до 100 баллов');
        return;
      }

      openAdminConfirm({
        title: '🏁 Засчитать баллы за задание?',
        text: `Начислить <strong>+${awardPts} б.</strong> участнику <strong>${escapeHtml(assigneeName)}</strong> в колонку <strong>«Задания»</strong> (по итогам пятничного созвона)?`,
        confirmLabel: 'Засчитать баллы',
        danger: false,
        onConfirm: async () => {
          if(awarding481)return;
          awarding481=true;
          try {
            if(!state.apiUrl||!isAdminUser())throw Error('Нет доступа');
            const week=getMondayWeekKey(),k='friday481:'+JSON.stringify([getCurrentTgActor().id,state.apiUrl,week,assigneeName,awardPts]);
            const awardId=local482.getItem(k)||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
            local482.setItem(k,awardId);
            if(local482.temporary){showToast('Начисление не отправлено. Для защиты от повтора нужен доступ к хранилищу.');return}
            if (state.apiUrl && isAdminUser()) {
              const receipt=await Promise.race([callAdminAction('sync_wheel_bonus', {
                name: assigneeName,
                weekKey: getMondayWeekKey(),
                task: 'Пятничный созвон: Задания',
                bonusPoints: awardPts,
                additive: true,awardId
              }),new Promise((_,fail)=>setTimeout(()=>fail(Error('timeout')),35000))]);
              if(!receipt?.ok)throw Error('Нет подтверждения');
              local482.removeItem(k);ptsEl.value='';
            }
          } catch (e) {showToast('Начисление не подтверждено. Проверь журнал и повтори с той же суммой');return}
          finally{awarding481=false}
          if(coreLoadPromise30_)await coreLoadPromise30_;
          await loadData(false);
          renderProfile();
          showToast(`🏁 Начислено +${awardPts} б. для ${assigneeName} в «Задания»`);
        }
      });
    }



    // ==================== ОТЗЫВ ПО ЗАДАНИЯМ КОМАНДЫ И ССЫЛКА НА ЧАТ ====================
    const QUEST_REVIEW_CHAT_KEY = 'rakety_quest_review_chat_v1';
    const QUEST_REVIEW_MAX_CHARS = 1000;

    function loadQuestReviewChatRaw_() {
      if (state.data && Object.prototype.hasOwnProperty.call(state.data, 'questReviewChat')) {
        return String(state.data.questReviewChat || '').trim();
      }
      try { return String(local482.getItem(QUEST_REVIEW_CHAT_KEY) || '').trim(); } catch (e) { return ''; }
    }

    function saveQuestReviewChatRaw_(val) {
      const clean = String(val || '').trim();
      try {
        if (clean) {
          local482.setItem(QUEST_REVIEW_CHAT_KEY, clean);
        } else {
          local482.removeItem(QUEST_REVIEW_CHAT_KEY);
        }
      } catch (e) {}
      if (state.data) {
        state.data.questReviewChat = clean;
      }
    }

    function buildQuestReviewChatUrl_(rawTarget, messageText) {
      const s = String(rawTarget || '').trim();
      if (!s) return { url: '', isTelegram: false, label: '' };

      const text = String(messageText || '').trim();

      if (/^https?:\/\//i.test(s)) {
        let finalUrl = s;
        const isTg = /(?:^|\/\/)(?:t\.me|telegram\.me)\//i.test(finalUrl);
        const isWa = /(?:^|\/\/)(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//i.test(finalUrl);
        if (isWa && text && finalUrl.indexOf('text=') === -1) {
          finalUrl += (finalUrl.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(text);
        }
        return { url: finalUrl, isTelegram: isTg, label: finalUrl };
      }

      if (/^wa\.me\//i.test(s)) {
        let waUrl = 'https://' + s;
        if (text && waUrl.indexOf('text=') === -1) {
          waUrl += (waUrl.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(text);
        }
        return { url: waUrl, isTelegram: false, label: waUrl };
      }

      if (/^(?:t\.me|telegram\.me)\//i.test(s)) {
        const tgUrl = 'https://' + s;
        return { url: tgUrl, isTelegram: true, label: tgUrl };
      }

      if (/^@?[a-zA-Z][a-zA-Z0-9_]{2,}$/.test(s)) {
        const cleanUser = s.replace(/^@+/, '');
        const tgUrl = `https://t.me/${encodeURIComponent(cleanUser)}`;
        return { url: tgUrl, isTelegram: true, label: `@${cleanUser}` };
      }

      const digits = s.replace(/\D+/g, '');
      if (digits.length >= 7) {
        const waUrl = `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
        return { url: waUrl, isTelegram: false, label: `WhatsApp +${digits}` };
      }

      return { url: '', isTelegram: false, label: '' };
    }

    function syncAdminQuestReviewChatInput_() {
      const inp = document.getElementById('adminQuestReviewChatInput');
      if (!inp) return;
      if (document.activeElement === inp) return;
      inp.value = loadQuestReviewChatRaw_();
    }

    function onAdminQuestReviewChatInput() {
      const inp = document.getElementById('adminQuestReviewChatInput');
      if (!inp) return;
      saveQuestReviewChatRaw_(inp.value);
    }

    async function adminSaveQuestReviewChatTarget() {
      const inp = document.getElementById('adminQuestReviewChatInput');
      const val = String(inp ? inp.value : '').trim();
      if (val && !buildQuestReviewChatUrl_(val, '').url) {
        showToast('⚠️ Укажи корректный @ник в TG, номер WhatsApp или ссылку на чат');
        return;
      }
      const btn = document.getElementById('adminSaveQuestReviewChatBtn');
      if (btn) { btn.disabled = true; btn.textContent = 'Сохраняем…'; }
      try {
        await postAppAction_('admin_save_quest_review_chat', { chatTarget: val });
        saveQuestReviewChatRaw_(val);
        showToast(val ? `✅ Общая ссылка для отзывов сохранена (${buildQuestReviewChatUrl_(val, '').label})` : '🗑️ Ссылка на чат для отзывов очищена');
      } catch (e) {
        showToast('⚠️ Не удалось сохранить ссылку: ' + (e.message || 'ошибка'));
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = '💾 Сохранить'; }
      }
    }

    function updateQuestReviewCharCounter() {
      const ta = document.getElementById('questReviewTextarea');
      const cntEl = document.getElementById('questReviewCharCount');
      const hintEl = document.getElementById('questReviewChatHint');
      if (!ta) return;

      if (ta.value.length > QUEST_REVIEW_MAX_CHARS) {
        ta.value = ta.value.slice(0, QUEST_REVIEW_MAX_CHARS);
      }
      const len = ta.value.length;
      if (cntEl) {
        cntEl.textContent = `${len} / ${QUEST_REVIEW_MAX_CHARS}`;
        cntEl.style.color = len >= QUEST_REVIEW_MAX_CHARS ? '#dc2626' : 'var(--text-muted)';
      }
      if (hintEl) {
        const rawChat = loadQuestReviewChatRaw_();
        const resolved = buildQuestReviewChatUrl_(rawChat, '');
        hintEl.textContent = resolved.url ? `Чат: ${resolved.label}` : 'Чат не настроен';
      }
    }

    function openQuestReviewModal() {
      const modal = document.getElementById('questReviewModal');
      const ta = document.getElementById('questReviewTextarea');
      if (!modal) return;
      if (ta) {
        ta.value = '';
      }
      updateQuestReviewCharCounter();
      modal.classList.add('open');
      if (ta) {
        setTimeout(() => ta.focus(), 60);
      }
    }

    function closeQuestReviewModal() {
      const modal = document.getElementById('questReviewModal');
      if (modal) modal.classList.remove('open');
    }

    function onQuestReviewModalBackdropClick(event) {
      if (event && event.target && event.target.id === 'questReviewModal') {
        closeQuestReviewModal();
      }
    }

    function copyReviewTextToClipboard_(text) {
      const str = String(text || '');
      if (!str) return;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(str).catch(() => {});
        }
      } catch (e) {}
      try {
        const tmp = document.createElement('textarea');
        tmp.value = str;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      } catch (e) {}
    }

    function submitQuestReviewAndOpenChat() {
      const ta = document.getElementById('questReviewTextarea');
      const rawText = String(ta ? ta.value : '').trim();
      if (!rawText) {
        showToast('⚠️ Сначала напиши текст отзыва');
        if (ta) ta.focus();
        return;
      }
      const reviewText = rawText.slice(0, QUEST_REVIEW_MAX_CHARS);
      const rawChat = loadQuestReviewChatRaw_();
      const resolved = buildQuestReviewChatUrl_(rawChat, reviewText);

      if (!resolved.url) {
        showToast('⚠️ Ссылка на чат ещё не задана в админ-панели');
        return;
      }

      copyReviewTextToClipboard_(reviewText);
      closeQuestReviewModal();
      showToast('📋 Отзыв скопирован — открываем чат...');

      if (resolved.isTelegram && tg && typeof tg.openTelegramLink === 'function') {
        tg.openTelegramLink(resolved.url);
      } else if (!resolved.isTelegram && tg && typeof tg.openLink === 'function') {
        tg.openLink(resolved.url);
      } else {
        window.open(resolved.url, '_blank', 'noopener,noreferrer');
      }
    }

