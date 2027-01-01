    // ==================== ЕЖЕМЕСЯЧНЫЕ НАГРАДЫ, ИСТОРИЯ ДОСТИЖЕНИЙ И POPUP ====================
    const MONTHLY_CATEGORY_AWARDS_META = {
      'Обучение': { title: 'Мастер знаний месяца', icon: '📚' },
      'Контент': { title: 'Мастер контента месяца', icon: '🎬' },
      'Касание': { title: 'Мастер касаний месяца', icon: '👋' },
      'Предложения': { title: 'Мастер предложений месяца', icon: '📨' },
      'Встреча / Зум': { title: 'Мастер встреч месяца', icon: '🤝' },
      'Вывел на трёшку': { title: 'Лидер приглашений на трёшки', icon: '🔥' },
      'Провёл трёшку': { title: 'Лидер проведения трёшек', icon: '🔥' },
      'Регистрация': { title: 'Мастер регистраций месяца', icon: '🚀' }
    };

    const PARTNER_AWARDS_LEDGER_KEY = 'rakety_partner_awards_ledger_v1';
    const AWARD_POPUP_SHOWN_KEY = 'rakety_award_popup_shown_v1';

    function loadPartnerAwardsLedger() {
      try {
    const raw = local482.getItem(PARTNER_AWARDS_LEDGER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
    return {};
      }
    }

    function savePartnerAwardsLedger(map) {
      try {
    local482.setItem(PARTNER_AWARDS_LEDGER_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function loadShownAwardPopupsSet() {
      try {
    const raw = local482.getItem(AWARD_POPUP_SHOWN_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr.map(String) : []);
      } catch (e) {
    return new Set();
      }
    }

    function markAwardPopupShown(uniqueKey) {
      if (!uniqueKey) return;
      const s = loadShownAwardPopupsSet();
      s.add(String(uniqueKey));
      try {
    local482.setItem(AWARD_POPUP_SHOWN_KEY, JSON.stringify(Array.from(s)));
      } catch (e) {}
    }

    function getPartnerTotalActionsCount_(partner) {
      const rawActions = (partner && partner.actions) || {};
      let sum = 0;
      Object.keys(rawActions).forEach(k => {
    const trimmed = String(k || '').trim();
    const isReserve = /^резерв(\s*\d*)?(\b|\s*\()/i.test(trimmed);
    const isWheelCol = /^(?:[🎡🎯]?\s*(?:колесо\s*фортуны|задания))$/i.test(trimmed);
    if (!isReserve && !isWheelCol) {
          sum += Number(rawActions[k]) || 0;
        }
      });
      return Number(sum.toFixed(1));
    }

    function getPreviousSeasonSnapshotForPartner_(partnerName) {
      const archive = loadSeasonArchive();
      const curKey = getCurrentSeasonMonthKey();
      const cleanName = String(partnerName || '').trim().toLowerCase();
      const priorKeys = Object.keys(archive)
        .filter(k => k < curKey)
        .sort()
        .reverse();

      for (const mk of priorKeys) {
    const snap = archive[mk];
    if (!snap || !Array.isArray(snap.entries)) continue;
    const found = snap.entries.find(e => String(e.name || '').trim().toLowerCase() === cleanName);
    if (found) {
          return {
            monthKey: mk,
            label: snap.label || formatSeasonMonthLabel(mk),
            savedAt: snap.savedAt || '',
            points: Number(found.points) || 0,
            actionsCount: Number(found.actionsCount) || 0,
            categoryCounts: (found.categoryCounts && typeof found.categoryCounts === 'object') ? found.categoryCounts : {}
          };
        }
      }
      return null;
    }

    function recordAwardInLedger_(partnerName, awardObj) {
      if (!partnerName || !awardObj || !awardObj.key) return;
      const pKey = String(partnerName).trim().toLowerCase();
      const monthKey = awardObj.monthKey || getCurrentSeasonMonthKey();
      const instanceId = `${pKey}__${monthKey}__${awardObj.key}`;

      const ledger = loadPartnerAwardsLedger();
      if (!Array.isArray(ledger[pKey])) {
    ledger[pKey] = [];
      }

      const existing = ledger[pKey].find(item => item.instanceId === instanceId);
      if (existing) {
        // Поддерживаем текст и процент награды в актуальном состоянии.
        // Ранее ledger сохранял старый subtitle навсегда (например 64% + 46%).
    existing.key = awardObj.key;
    existing.title = awardObj.title;
    existing.subtitle = awardObj.subtitle;
    existing.icon = awardObj.icon;
    existing.isDestroyer = Boolean(awardObj.isDestroyer);
    existing.monthKey = monthKey;
    existing.awardedDate = existing.awardedDate || awardObj.awardedDate || getTodayDdMmYyyy();
    if (awardObj.actionsDone !== undefined) existing.actionsDone = awardObj.actionsDone;
    savePartnerAwardsLedger(ledger);
    awardObj.awardedDate = existing.awardedDate;
    awardObj.actionsDone = existing.actionsDone;
    awardObj.instanceId = instanceId;
    return;
      }

      const awardedDate = awardObj.awardedDate || getTodayDdMmYyyy();
      const actionsDone = awardObj.actionsDone !== undefined ? awardObj.actionsDone : 0;

      ledger[pKey].push({
    instanceId,
    key: awardObj.key,
    title: awardObj.title,
    subtitle: awardObj.subtitle,
    icon: awardObj.icon,
    isDestroyer: Boolean(awardObj.isDestroyer),
    monthKey,
    awardedDate,
    actionsDone
      });
      savePartnerAwardsLedger(ledger);

      awardObj.awardedDate = awardedDate;
      awardObj.actionsDone = actionsDone;
      awardObj.instanceId = instanceId;
    }

    function isFirstDayOfSeasonMonth_() {
      const todayStr = getTodayDdMmYyyy();
      const parts = String(todayStr || '').split('.');
      if (parts.length >= 2) {
    return Number(parts[0]) === 1;
      }
      let baseDate = new Date();
      if (state.data && state.data.todayDate) {
    const parsed = parseDdMmYyyyToDate(state.data.todayDate);
    if (parsed && !isNaN(parsed.getTime())) baseDate = parsed;
      }
      return baseDate.getDate() === 1;
    }

    function computeMonthlyCategoryAwards(partner) {
      if (!partner || !partner.name || !state.data || !Array.isArray(state.data.participants)) {
    return [];
      }
      const participants = state.data.participants;
      if (participants.length === 0) return [];

      const curMonthKey = getCurrentSeasonMonthKey();
      const prevSnap = getPreviousSeasonSnapshotForPartner_(partner.name);
      const earned = [];

      // Награды за лучшие категории месяца начисляются и вручаются каждое 1-е число месяца
      // по итогам предыдущего месяца (и сохраняются в истории достижений партнёра).
      if (isFirstDayOfSeasonMonth_() && prevSnap && prevSnap.categoryCounts) {
    const allCatMax = {};
    TASKS.forEach(t => {
          let mVal = 0;
          participants.forEach(p => {
            const pPrev = getPreviousSeasonSnapshotForPartner_(p.name);
            const v = (pPrev && pPrev.monthKey === prevSnap.monthKey && pPrev.categoryCounts)
              ? (Number(pPrev.categoryCounts[t.key]) || 0)
              : 0;
            if (v > mVal) mVal = v;
          });
          allCatMax[t.key] = mVal;
        });

    TASKS.forEach(t => {
          const meta = MONTHLY_CATEGORY_AWARDS_META[t.key];
          if (!meta) return;
          const myVal = Number(prevSnap.categoryCounts[t.key]) || 0;
          const maxVal = Number(allCatMax[t.key]) || 0;
          if (maxVal <= 0 || myVal < maxVal) return;

          const awardObj = {
            key: `monthly_cat_${t.key}`,
            title: meta.title,
            subtitle: `Лучший результат по «${t.label}» за ${prevSnap.label}: ${myVal} шт.`,
            icon: meta.icon,
            isDestroyer: false,
            count: 1,
            monthKey: prevSnap.monthKey,
            awardedDate: getTodayDdMmYyyy(),
            actionsDone: myVal
          };
          recordAwardInLedger_(partner.name, awardObj);
          earned.push(awardObj);
        });
      }

      return earned;
    }

    function getAllPartnerAwards(partner) {
      if (!partner || !partner.name) return [];
      const curMonthKey = getCurrentSeasonMonthKey();
      const totalActions = getPartnerTotalActionsCount_(partner);
      const awardsMap = new Map();

      const pKeyLower = String(partner.name).trim().toLowerCase();
      const removedList = (loadRemovedAwardsMap_()[pKeyLower]) || [];

      function pushAward(item) {
    if (!item || !item.key) return;
    const id = `${pKeyLower}__${item.monthKey || curMonthKey}__${item.key}`;
    if (removedList.includes(id)) return;
    recordAwardInLedger_(partner.name, item);
    if (!awardsMap.has(id)) {
          awardsMap.set(id, item);
        }
      }

      // 1. Boss awards
      computePartnerBossAwards(partner).forEach(b => {
    b.monthKey = curMonthKey;
    b.awardedDate = getTodayDdMmYyyy();
    b.actionsDone = totalActions;
    pushAward(b);
      });

      // 2. Monthly category awards (can be earned again in subsequent months!)
      computeMonthlyCategoryAwards(partner).forEach(m => {
    pushAward(m);
      });

      // 3. Weekly wheel & team quest awards
      const isMyProf = Boolean(partner.name === getMyParticipantName());
      const wheelBonusPts = isMyProf && typeof getMyWheelBonusPoints === 'function'
        ? Number(getMyWheelBonusPoints()) || 0
        : 0;
      const customQuestPts = Number(getPartnerCustomQuestPoints(partner.name)) || 0;

      if (wheelBonusPts > 0) {
    const spinRec = typeof getCurrentWeekSpinRecord === 'function' ? getCurrentWeekSpinRecord() : null;
    const wheelActionsCount = (spinRec && spinRec.task)
          ? getActionValue(partner.actions, parseWheelRequirement(spinRec)?.targetTaskKey || '') || totalActions
          : totalActions;
    pushAward({
          key: 'wheel_weekly_bonus',
          title: 'Награда Колеса заданий недели',
          subtitle: `Выполнено недельное задание колеса (+${wheelBonusPts} б.)`,
          icon: '🎡',
          isDestroyer: false,
          count: 1,
          monthKey: curMonthKey,
          awardedDate: (spinRec && spinRec.spunAt) || getTodayDdMmYyyy(),
          actionsDone: wheelActionsCount
        });
      }

      if (customQuestPts > 0) {
    pushAward({
          key: 'custom_quest_award',
          title: 'Награда за задания команды',
          subtitle: `Начислено за задания на созвоне (+${customQuestPts} б.)`,
          icon: '📋',
          isDestroyer: false,
          count: 1,
          monthKey: curMonthKey,
          awardedDate: getTodayDdMmYyyy(),
          actionsDone: totalActions
        });
      }

      // 4. Include previously recorded ledger awards for this partner (excluding non-1st-day monthly category awards if any)
      const pKey = String(partner.name).trim().toLowerCase();
      const ledger = loadPartnerAwardsLedger();
      const storedList = Array.isArray(ledger[pKey]) ? ledger[pKey] : [];
      storedList.forEach(st => {
    if (!st || !st.instanceId || awardsMap.has(st.instanceId)) return;
    const isBossAward = ['month_destroyer','month_helper','week_destroyer','week_helper'].includes(String(st.key || ''));
    if (isBossAward && String(st.monthKey || '') === curMonthKey) return;
    if (removedList.includes(st.instanceId)) return;
    if (String(st.key || '').startsWith('monthly_cat_') && !isFirstDayOfSeasonMonth_()) return;
    awardsMap.set(st.instanceId, {
          key: st.key,
          title: st.title,
          subtitle: st.subtitle,
          icon: st.icon || '🏅',
          isDestroyer: Boolean(st.isDestroyer),
          count: 1,
          monthKey: st.monthKey || '',
          awardedDate: st.awardedDate || '',
          actionsDone: st.actionsDone !== undefined ? st.actionsDone : 0,
          instanceId: st.instanceId
        });
      });

      return Array.from(awardsMap.values());
    }

    let currentProfileAwardsCache = [];
    let newAwardPopupQueue = [];

    function openAwardDetailsModal(index) {
      const item = currentProfileAwardsCache[index];
      if (!item) return;
      const modal = document.getElementById('awardDetailsModal');
      const body = document.getElementById('awardDetailsBody');
      if (!modal || !body) return;

      const dateText = item.awardedDate || getTodayDdMmYyyy();
      const actionsText = item.actionsDone !== undefined ? `${item.actionsDone}` : '0';
      const periodText = item.monthKey ? formatSeasonMonthLabel(item.monthKey) : 'Текущий сезон';

      body.innerHTML = `
        <div class="award-detail-hero">
          <div class="award-detail-icon">${escapeHtml(item.icon || '🏅')}</div>
          <div class="award-detail-title">${escapeHtml(item.title)}</div>
          <div class="award-detail-sub">${escapeHtml(item.subtitle || '')}</div>
        </div>
        <div class="award-detail-grid">
          <div class="award-detail-box">
            <div class="award-detail-lbl">Дата получения</div>
            <div class="award-detail-val">${escapeHtml(dateText)}</div>
          </div>
          <div class="award-detail-box">
            <div class="award-detail-lbl">Действий за награду</div>
            <div class="award-detail-val">${escapeHtml(actionsText)}</div>
          </div>
        </div>
        <div class="admin-note" style="margin-top:10px;margin-bottom:0;">
          Сезон: <strong>${escapeHtml(periodText)}</strong>
        </div>
      `;
      modal.classList.add('open');
    }

    function closeAwardDetailsModal() {
      const modal = document.getElementById('awardDetailsModal');
      if (modal) modal.classList.remove('open');
    }

    function onAwardDetailsBackdropClick(event) {
      if (event && event.target && event.target.id === 'awardDetailsModal') {
    closeAwardDetailsModal();
      }
    }

    function checkAndShowNewAwardPopups() {
      if (document.getElementById('bossVictoryModal')?.classList.contains('open')) return;
      if (!state.data) return;
      const myName = getMyParticipantName();
      if (!myName) return;
      const myObj = (state.data.participants || []).find(p => p.name === myName);
      if (!myObj) return;

      const awards = getAllPartnerAwards(myObj);
      const shownSet = loadShownAwardPopupsSet();
      const unseen = awards.filter(a => a && a.instanceId && !shownSet.has(a.instanceId));
      if (unseen.length === 0) return;

      newAwardPopupQueue = unseen;
      renderNextNewAwardPopup_();
    }

    function renderNextNewAwardPopup_() {
      const modal = document.getElementById('newAwardPopupModal');
      const body = document.getElementById('newAwardPopupBody');
      if (!modal || !body) return;

      if (!newAwardPopupQueue || newAwardPopupQueue.length === 0) {
    modal.classList.remove('open');
    body.innerHTML = '';
    return;
      }

      const item = newAwardPopupQueue[0];
      const dateText = item.awardedDate || getTodayDdMmYyyy();
      const actionsText = item.actionsDone !== undefined ? `${item.actionsDone}` : '0';

      body.innerHTML = `
        <div class="award-popup-card-box">
          <div class="medal-icon">${escapeHtml(item.icon || '🏅')}</div>
          <div>
            <div class="medal-title">${escapeHtml(item.title)}</div>
            <div class="medal-sub">${escapeHtml(item.subtitle || '')}</div>
          </div>
        </div>
        <div class="award-detail-grid">
          <div class="award-detail-box">
            <div class="award-detail-lbl">Дата присвоения</div>
            <div class="award-detail-val">${escapeHtml(dateText)}</div>
          </div>
          <div class="award-detail-box">
            <div class="award-detail-lbl">Выполнено действий</div>
            <div class="award-detail-val">${escapeHtml(actionsText)}</div>
          </div>
        </div>
        <div class="admin-note" style="margin-top:10px;margin-bottom:0;">
          Награда сохранена в разделе <strong>«Награды»</strong> вашего кабинета.
        </div>
      `;
      modal.classList.add('open');
      animateV28_(body);
    }

    function dismissNewAwardPopup() {
      if (newAwardPopupQueue && newAwardPopupQueue.length > 0) {
    const current = newAwardPopupQueue.shift();
    if (current && current.instanceId) {
          markAwardPopupShown(current.instanceId);
        }
      }
      renderNextNewAwardPopup_();
    }

    function renderProfileMedals(partner) {
      const listEl = document.getElementById('profileMedalsList');
      const pillEl = document.getElementById('profileMedalsTotalPill');
      if (!listEl) return;

      const rawAwards = getAllPartnerAwards(partner);
      const uniqueAwards = new Map();
      rawAwards.forEach(item => {
    if (!item) return;
    const key = item.instanceId || `${String(item.monthKey || getCurrentSeasonMonthKey())}__${String(item.key || item.title || '')}`;
    const previous = uniqueAwards.get(key);
    if (!previous || String(item.subtitle || '').length >= String(previous.subtitle || '').length) uniqueAwards.set(key, item);
      });
      const awards = Array.from(uniqueAwards.values());
      currentProfileAwardsCache = awards;
      const totalCount = awards.reduce((acc, item) => acc + (Number(item.count) || 1), 0);
      if (pillEl) pillEl.textContent = `×${totalCount}`;

      if (awards.length === 0) {
    listEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;">Пока нет наград</div>`;
    return;
      }

      listEl.innerHTML = `<div class="medals-grid">` + awards.map((a, idx) => `
        <div class="medal-card is-clickable ${a.isDestroyer ? 'destroyer' : ''}" onclick="openAwardDetailsModal(${idx})" title="Нажми, чтобы увидеть дату и действия">
          <div class="medal-left">
            <div class="medal-icon">${a.icon}</div>
            <div>
              <div class="medal-title">${escapeHtml(a.title)}</div>
              <div class="medal-sub">${escapeHtml(a.subtitle)}</div>
            </div>
          </div>
          <div class="medal-count-pill">×${a.count || 1}</div>
        </div>
      `).join('') + `</div>`;
    }

    const AWARD_REMOVED_KEYS_KEY = 'rakety_partner_awards_removed_v1';

    function loadRemovedAwardsMap_() {
      try {
    const raw = local482.getItem(AWARD_REMOVED_KEYS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
    return {};
      }
    }

    function saveRemovedAwardsMap_(map) {
      try {
    local482.setItem(AWARD_REMOVED_KEYS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function getAvailableAwardCatalog_() {
      const items = [
        { key: 'month_destroyer', title: 'Разрушитель босса месяца', icon: '👑', isDestroyer: true },
        { key: 'month_helper', title: 'За участие в победе над боссом месяца', icon: '🏅', isDestroyer: false },
        { key: 'week_destroyer', title: 'Разрушитель босса недели', icon: '⚡', isDestroyer: true },
        { key: 'week_helper', title: 'За участие в победе над недельным боссом', icon: '🥈', isDestroyer: false },
        { key: 'wheel_weekly_bonus', title: 'Награда Колеса заданий недели', icon: '🎡', isDestroyer: false },
        { key: 'custom_quest_award', title: 'Награда за задания команды', icon: '📋', isDestroyer: false }
      ];
      Object.keys(MONTHLY_CATEGORY_AWARDS_META).forEach(catKey => {
    const m = MONTHLY_CATEGORY_AWARDS_META[catKey];
    items.push({
          key: `monthly_cat_${catKey}`,
          title: m.title,
          icon: m.icon,
          isDestroyer: false
        });
      });
      return items;
    }

    function renderAdminPartnerAwardsManager(partner) {
      const sel = document.getElementById('adminAwardTypeSelect');
      const listEl = document.getElementById('adminPartnerAwardsList');
      if (!sel || !listEl) return;

      const catalog = getAvailableAwardCatalog_();
      const prevVal = sel.value;
      sel.innerHTML = catalog.map(item => (
        `<option value="${escapeHtml(item.key)}">${escapeHtml(item.icon)} ${escapeHtml(item.title)}</option>`
      )).join('');
      if (prevVal && catalog.some(c => c.key === prevVal)) {
    sel.value = prevVal;
      }

      if (!partner || !partner.name) {
    listEl.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">Выбери участника</div>`;
    return;
      }

      const pKey = String(partner.name).trim().toLowerCase();
      const ledger = loadPartnerAwardsLedger();
      const storedList = Array.isArray(ledger[pKey]) ? ledger[pKey] : [];

      if (storedList.length === 0) {
    listEl.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">У участника пока нет записанных наград</div>`;
    return;
      }

      listEl.innerHTML = storedList.map(st => `
        <div class="boss-list-item is-active">
          <div>
            <div class="boss-list-title">${escapeHtml(st.icon || '🏅')} ${escapeHtml(st.title)}</div>
            <div class="boss-list-sub">Дата: ${escapeHtml(st.awardedDate || '—')} · Действий: ${escapeHtml(String(st.actionsDone ?? 0))}</div>
          </div>
          <div class="boss-action-row">
            <button type="button" class="boss-del-btn" onclick="adminDeleteAwardInstance('${escapeJs(partner.name)}', '${escapeJs(st.instanceId)}')">
              ➖ Убрать
            </button>
          </div>
        </div>
      `).join('');
    }

    function adminAddPartnerAchievement() {
      const pSel = document.getElementById('adminPartnerSelect');
      const aSel = document.getElementById('adminAwardTypeSelect');
      const actInp = document.getElementById('adminAwardActionsInput');
      const partnerName = String(pSel ? pSel.value : '').trim();
      const awardKey = String(aSel ? aSel.value : '').trim();
      const actionsNum = Math.max(0, Number(String(actInp ? actInp.value : '0').replace(',', '.')) || 0);

      if (!partnerName) {
    showToast('⚠️ Выбери участника');
    return;
      }
      const meta = getAvailableAwardCatalog_().find(c => c.key === awardKey);
      if (!meta) return;

      const pKey = partnerName.toLowerCase();
      const monthKey = getCurrentSeasonMonthKey();
      const instanceId = `${pKey}__${monthKey}__${meta.key}`;
      const ledger = loadPartnerAwardsLedger();
      if (!Array.isArray(ledger[pKey])) ledger[pKey] = [];

      const existingIdx = ledger[pKey].findIndex(item => item.instanceId === instanceId);
      const entryObj = {
    instanceId,
    key: meta.key,
    title: meta.title,
    subtitle: `Выдано администратором (${formatSeasonMonthLabel(monthKey)})`,
    icon: meta.icon,
    isDestroyer: Boolean(meta.isDestroyer),
    monthKey,
    awardedDate: getTodayDdMmYyyy(),
    actionsDone: actionsNum
      };

      if (existingIdx !== -1) {
    ledger[pKey][existingIdx] = entryObj;
      } else {
    ledger[pKey].push(entryObj);
      }
      savePartnerAwardsLedger(ledger);

      const removedMap = loadRemovedAwardsMap_();
      if (Array.isArray(removedMap[pKey])) {
    removedMap[pKey] = removedMap[pKey].filter(id => id !== instanceId);
    saveRemovedAwardsMap_(removedMap);
      }

      const partnerObj = (state.data && state.data.participants || []).find(x => x.name === partnerName);
      renderAdminPartnerAwardsManager(partnerObj || { name: partnerName });
      const profSel = document.getElementById('profileSelect');
      if (profSel && profSel.value === partnerName) {
    renderProfile();
      }
      showToast(`🏅 Награда «${meta.title}» выдана для ${partnerName}`);
    }

    function adminDeleteAwardInstance(partnerName, instanceId) {
      if (!partnerName || !instanceId) return;
      const pKey = String(partnerName).trim().toLowerCase();
      const ledger = loadPartnerAwardsLedger();
      if (Array.isArray(ledger[pKey])) {
    ledger[pKey] = ledger[pKey].filter(item => item.instanceId !== instanceId);
    savePartnerAwardsLedger(ledger);
      }

      const removedMap = loadRemovedAwardsMap_();
      if (!Array.isArray(removedMap[pKey])) removedMap[pKey] = [];
      if (!removedMap[pKey].includes(instanceId)) {
    removedMap[pKey].push(instanceId);
      }
      saveRemovedAwardsMap_(removedMap);

      const partnerObj = (state.data && state.data.participants || []).find(x => x.name === partnerName);
      renderAdminPartnerAwardsManager(partnerObj || { name: partnerName });
      const profSel = document.getElementById('profileSelect');
      if (profSel && profSel.value === partnerName) {
    renderProfile();
      }
      showToast('➖ Награда убрана');
    }

    function adminRemovePartnerAchievement() {
      const pSel = document.getElementById('adminPartnerSelect');
      const aSel = document.getElementById('adminAwardTypeSelect');
      const partnerName = String(pSel ? pSel.value : '').trim();
      const awardKey = String(aSel ? aSel.value : '').trim();
      if (!partnerName) {
    showToast('⚠️ Выбери участника');
    return;
      }

      const pKey = partnerName.toLowerCase();
      const ledger = loadPartnerAwardsLedger();
      const storedList = Array.isArray(ledger[pKey]) ? ledger[pKey] : [];
      const matching = storedList.filter(item => item && item.key === awardKey);

      if (matching.length === 0) {
    showToast('ℹ️ Такой награды у участника нет в списке');
    return;
      }

      const lastMatch = matching[matching.length - 1];
      adminDeleteAwardInstance(partnerName, lastMatch.instanceId);
    }


    function getPartnerDirectChatUrl(partner) {
      if (!partner) return '';
      const boundRaw = String(partner.tgUsername || partner.telegram || partner.tg || '').trim();
      const handle = normalizeTgHandle(boundRaw);
      if (handle && !/^id:/i.test(handle) && !/^\d+$/.test(handle)) {
    return `https://t.me/${encodeURIComponent(handle)}`;
      }
      const tgIdMatch = boundRaw.match(/(\d{5,})/);
      if (tgIdMatch) {
    return `tg://user?id=${encodeURIComponent(tgIdMatch[1])}`;
      }
      if (partner.tgId && /^\d{5,}$/.test(String(partner.tgId).trim())) {
    return `tg://user?id=${encodeURIComponent(String(partner.tgId).trim())}`;
      }
      return '';
    }

    function openPartnerDirectChat(partnerName) {
      const list = (state.data && state.data.participants) || [];
      const target = list.find(x => x.name === partnerName);
      if (!target) {
    showToast('⚠️ Партнёр не найден');
    return;
      }
      const url = getPartnerDirectChatUrl(target);
      if (!url) {
    showToast('ℹ️ У этого партнёра пока не привязан Telegram');
    return;
      }
      if (tg && typeof tg.openTelegramLink === 'function' && url.startsWith('https://t.me/')) {
    tg.openTelegramLink(url);
      } else {
    window.open(url, '_blank', 'noopener,noreferrer');
      }
    }

    function renderProfilePartnerDm(partner) {
      const slot = document.getElementById('profilePartnerDmSlot');
      if (!slot || !partner) return;

      const myName = getMyParticipantName();
      const actor = getCurrentTgActor();
      const partnerBound = getBoundTg(partner);
      const isSelfByName = Boolean(myName) && partner.name === myName;
      const isSelfByTg = Boolean(
    partnerBound &&
        ((actor.username && partnerBound === actor.username) || (actor.id && partnerBound === actor.id))
      );

      if (isSelfByName || isSelfByTg) {
    slot.innerHTML = '';
    return;
      }

      const chatUrl = getPartnerDirectChatUrl(partner);
      if (!chatUrl) {
    slot.innerHTML = `<div class="profile-dm-unlinked">Telegram партнёра ещё не привязан</div>`;
    return;
      }

      slot.innerHTML = `
        <button type="button" class="profile-dm-btn" onclick="openPartnerDirectChat('${escapeJs(partner.name)}')">
          💬 Написать сообщение
        </button>
      `;
    }


    const ROLE_BADGES_CATALOG_KEY = 'rakety_role_badges_catalog_v1';
    const ROLE_BADGES_ASSIGNMENTS_KEY = 'rakety_role_badges_assignments_v1';

    const DEFAULT_ROLE_BADGES = [
      { id: 'badge_dev', title: '🛠️ Разработчик', color: 'green' },
      { id: 'badge_support', title: '🚨 Тех.поддержка', color: 'blue' },
      { id: 'badge_mentor', title: '🌟 Наставник команды', color: 'amber' }
    ];

    function loadRoleBadgesCatalog() {
      try {
    const raw = local482.getItem(ROLE_BADGES_CATALOG_KEY);
    if (!raw) return [...DEFAULT_ROLE_BADGES];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [...DEFAULT_ROLE_BADGES];
    return parsed.filter(b => b && b.id && b.title);
      } catch (e) {
    return [...DEFAULT_ROLE_BADGES];
      }
    }

    function saveRoleBadgesCatalog(list) {
      try {
    local482.setItem(ROLE_BADGES_CATALOG_KEY, JSON.stringify(list || []));
      } catch (e) {}
    }

    function loadRoleBadgeAssignments() {
      try {
    const raw = local482.getItem(ROLE_BADGES_ASSIGNMENTS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : null;
      } catch (e) {
    return null;
      }
    }

    function saveRoleBadgeAssignments(map) {
      try {
    local482.setItem(ROLE_BADGES_ASSIGNMENTS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function getAssignedBadgeIdsForPartner(partner) {
      if (!partner || !partner.name) return [];
      const key = String(partner.name).trim().toLowerCase().replace(/ё/g, 'е');
      const customMap = loadRoleBadgeAssignments();
      if (customMap && Array.isArray(customMap[key])) {
    return customMap[key];
      }

      // Default initial assignments when no custom assignment map has been saved yet
      const actor = getCurrentTgActor();
      const bound = getBoundTg(partner);
      const isSelfByName = Boolean(getMyParticipantName()) && partner.name === getMyParticipantName();
      const isSelfByTg = Boolean(
    bound &&
        ((actor.username && bound === actor.username) || (actor.id && bound === actor.id))
      );
      const isOwnerAccount = isOwnerAdminUser();
      const isOlga = key.includes('ольга');
      const isOksana = key.includes('оксана') || key.includes('акимова');

      if (isOlga) return [];
      if (isOksana) return ['badge_mentor'];

      const isIvanDevProfile =
        (key.includes('иван') && (key.includes('прох') || isSelfByName || isSelfByTg || isOwnerAccount)) ||
        (isSelfByName && isOwnerAccount) ||
        (isSelfByTg && isOwnerAccount);

      if (isIvanDevProfile) {
    return ['badge_dev', 'badge_support'];
      }
      return [];
    }

    function renderProfileRoleBadge(partner) {
      const slot = document.getElementById('profileRoleBadgeSlot');
      if (!slot || !partner) return;

      const catalog = loadRoleBadgesCatalog();
      const assignedIds = getAssignedBadgeIdsForPartner(partner);
      if (!assignedIds || assignedIds.length === 0) {
    slot.innerHTML = '';
    return;
      }

      const validColors = new Set(['green', 'blue', 'amber', 'purple', 'rose']);
      slot.innerHTML = assignedIds
        .map(bid => catalog.find(item => item.id === bid))
        .filter(Boolean)
        .map(badge => {
          const colorCls = validColors.has(badge.color) ? `badge-${badge.color}` : 'badge-green';
          return `<span class="profile-role-badge ${colorCls}">${escapeHtml(badge.title)}</span>`;
        })
        .join('');
    }

    function syncBadgePartnerSelectOptions() {
      const sel = document.getElementById('adminBadgePartnerSelect');
      const participants = (state.data && state.data.participants) || [];
      if (!sel || participants.length === 0) return;
      const prev = sel.value;
      sel.innerHTML = participants
        .map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`)
        .join('');
      if (prev && participants.some(p => p.name === prev)) {
    sel.value = prev;
      } else if (state.selectedPartner && participants.some(p => p.name === state.selectedPartner)) {
    sel.value = state.selectedPartner;
      }
      renderAdminRoleBadgesManager();
    }

    function renderAdminRoleBadgesManager() {
      const sel = document.getElementById('adminBadgePartnerSelect');
      const checkGrid = document.getElementById('adminPartnerBadgesChecklist');
      const catalogList = document.getElementById('adminRoleBadgesList');
      const catalog = loadRoleBadgesCatalog();
      const participants = (state.data && state.data.participants) || [];
      const chosenName = sel ? sel.value : (participants[0] ? participants[0].name : '');
      const partnerObj = participants.find(p => p.name === chosenName) || { name: chosenName };
      const assignedIds = getAssignedBadgeIdsForPartner(partnerObj);

      if (checkGrid) {
    checkGrid.innerHTML = catalog.map(b => {
          const checked = assignedIds.includes(b.id);
          return `
            <label class="partner-perm-chip ${checked ? 'is-selected' : ''}" style="margin-bottom:0;">
              <span>${escapeHtml(b.title)}</span>
              <input type="checkbox" value="${escapeHtml(b.id)}" ${checked ? 'checked' : ''} onchange="onPartnerPermCheckboxVisualChange()" />
            </label>
          `;
        }).join('');
      }

      if (catalogList) {
    const colorLabels = {
          green: '🟢 Зелёная',
          blue: '🔵 Голубая',
          amber: '🟡 Золотая',
          purple: '🟣 Фиолетовая',
          rose: '🔴 Красная'
        };
    catalogList.innerHTML = catalog.map(b => `
          <div class="boss-list-item is-active">
            <div>
              <div class="boss-list-title">${escapeHtml(b.title)}</div>
              <div class="boss-list-sub">Цвет: ${escapeHtml(colorLabels[b.color] || '🟢 Зелёная')}</div>
            </div>
            <div class="boss-action-row">
              <button type="button" class="secondary-btn admin-compact-action" onclick="adminEditRoleBadge('${escapeJs(b.id)}')">✏️ Изменить</button>
              <button type="button" class="boss-del-btn" onclick="adminDeleteRoleBadge('${escapeJs(b.id)}')">🗑️ Удалить</button>
            </div>
          </div>
        `).join('');
      }
    }

    function adminCreateRoleBadge() {
      const titleInp = document.getElementById('adminNewBadgeTitleInput');
      const colorSel = document.getElementById('adminNewBadgeColorSelect');
      const title = String(titleInp ? titleInp.value : '').trim();
      const color = String(colorSel ? colorSel.value : 'green').trim() || 'green';
      if (!title) {
    showToast('⚠️ Введи название плашки');
    return;
      }
      const catalog = loadRoleBadgesCatalog();
      catalog.push({
    id: `badge-${Date.now()}`,
    title,
    color
      });
      saveRoleBadgesCatalog(catalog);
      if (titleInp) titleInp.value = '';
      renderAdminRoleBadgesManager();
      renderProfile();
      showToast('🏷️ Создана плашка: ' + title);
    }

    function adminEditRoleBadge(badgeId) {
      const catalog = loadRoleBadgesCatalog();
      const badge = catalog.find(b => String(b.id) === String(badgeId));
      if (!badge) return;
      const title = window.prompt('Новое название плашки:', badge.title || '');
      if (title === null) return;
      const cleanTitle = String(title).trim();
      if (!cleanTitle) {
    showToast('⚠️ Название плашки не может быть пустым');
    return;
      }
      const colorNames = {green:'зелёный',blue:'голубой',amber:'золотой',purple:'фиолетовый',rose:'красный'};
      const colorChoice = window.prompt(
        'Цвет плашки: green — зелёный, blue — голубой, amber — золотой, purple — фиолетовый, rose — красный.\nТекущий цвет: ' + (badge.color || 'green'),
    badge.color || 'green'
      );
      if (colorChoice === null) return;
      const color = String(colorChoice).trim().toLowerCase();
      if (!Object.prototype.hasOwnProperty.call(colorNames, color)) {
    showToast('⚠️ Выбери цвет: green, blue, amber, purple или rose');
    return;
      }
      badge.title = cleanTitle;
      badge.color = color;
      saveRoleBadgesCatalog(catalog);
      renderAdminRoleBadgesManager();
      renderProfile();
      showToast('🏷️ Плашка обновлена');
    }

    function adminDeleteRoleBadge(badgeId) {
      const catalog = loadRoleBadgesCatalog();
      const target = catalog.find(b => b.id === badgeId);
      if (!target) return;
      const filtered = catalog.filter(b => b.id !== badgeId);
      saveRoleBadgesCatalog(filtered);

      const map = loadRoleBadgeAssignments() || {};
      Object.keys(map).forEach(k => {
    if (Array.isArray(map[k])) {
          map[k] = map[k].filter(id => id !== badgeId);
        }
      });
      saveRoleBadgeAssignments(map);

      renderAdminRoleBadgesManager();
      renderProfile();
      showToast('🗑️ Плашка удалена: ' + target.title);
    }

    function adminSavePartnerRoleBadges() {
      const sel = document.getElementById('adminBadgePartnerSelect');
      const checkGrid = document.getElementById('adminPartnerBadgesChecklist');
      const partnerName = String(sel ? sel.value : '').trim();
      if (!partnerName) {
    showToast('⚠️ Выбери партнёра');
    return;
      }
      const checkedIds = checkGrid
        ? Array.from(checkGrid.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value)
        : [];

      const map = loadRoleBadgeAssignments() || {};
      const participants = (state.data && state.data.participants) || [];
      if (!loadRoleBadgeAssignments()) {
    participants.forEach(p => {
          const pKey = String(p.name || '').trim().toLowerCase().replace(/ё/g, 'е');
          map[pKey] = getAssignedBadgeIdsForPartner(p);
        });
      }
      const targetKey = partnerName.toLowerCase().replace(/ё/g, 'е');
      map[targetKey] = checkedIds;
      saveRoleBadgeAssignments(map);

      renderAdminRoleBadgesManager();
      const profSel = document.getElementById('profileSelect');
      if (profSel && profSel.value === partnerName) {
    renderProfile();
      }
      showToast('💾 Плашки сохранены для ' + partnerName);
    }

