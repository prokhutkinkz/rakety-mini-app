    // ==================== СЕЗОНЫ ПО МЕСЯЦАМ И АРХИВ РЕЗУЛЬТАТОВ ====================
    const SEASON_ARCHIVE_KEY = 'rakety_season_archive_v1';
    const SEASON_LAST_MONTH_KEY = 'rakety_season_last_month_v1';

    function getCurrentSeasonMonthKey() {
      let baseDate = new Date();
      if (state.data && state.data.todayDate) {
        const parsed = parseDdMmYyyyToDate(state.data.todayDate);
        if (parsed && !isNaN(parsed.getTime())) baseDate = parsed;
      }
      const yyyy = baseDate.getFullYear();
      const mm = String(baseDate.getMonth() + 1).padStart(2, '0');
      return `${yyyy}-${mm}`;
    }

    function formatSeasonMonthLabel(monthKey) {
      const m = String(monthKey || '').match(/^(\d{4})-(\d{2})$/);
      if (!m) return String(monthKey || 'Сезон');
      const monthsRu = {
        '01': 'Январь', '02': 'Февраль', '03': 'Март', '04': 'Апрель',
        '05': 'Май', '06': 'Июнь', '07': 'Июль', '08': 'Август',
        '09': 'Сентябрь', '10': 'Октябрь', '11': 'Ноябрь', '12': 'Декабрь'
      };
      return `${monthsRu[m[2]] || m[2]} ${m[1]}`;
    }

    function loadSeasonArchive() {
      let localArchive = {};
      try {
        const raw = local482.getItem(SEASON_ARCHIVE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) localArchive = parsed;
      } catch (e) {}
      const serverArchive = (typeof state !== 'undefined' && state.data && state.data.seasonArchive &&
        typeof state.data.seasonArchive === 'object' && !Array.isArray(state.data.seasonArchive))
        ? state.data.seasonArchive : {};
      const merged = {};
      const keys = new Set([...Object.keys(localArchive), ...Object.keys(serverArchive)]);
      const stamp = snap => {
        const value = String(snap && snap.savedAt || '').trim();
        const m = value.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
        if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) ? parsed : 0;
      };
      keys.forEach(key => {
        if (!/^\d{4}-\d{2}$/.test(String(key))) return;
        const localSnap = localArchive[key], serverSnap = serverArchive[key];
        const chosen = !localSnap ? serverSnap : (!serverSnap ? localSnap :
          (stamp(serverSnap) >= stamp(localSnap) ? serverSnap : localSnap));
        if (chosen && Array.isArray(chosen.entries)) merged[key] = chosen;
      });
      return merged;
    }

    function saveSeasonArchive(archiveObj) {
      try {
        local482.setItem(SEASON_ARCHIVE_KEY, JSON.stringify(archiveObj));
      } catch (e) {}
    }

    function buildSeasonEntryForPartner_(p, idx) {
      const catCounts = {};
      TASKS.forEach(t => {
        catCounts[t.key] = Number(getActionValue(p.actions, t.key)) || 0;
      });
      return {
        name: String(p.name || '').trim(),
        rank: Number(p.rank) || (idx + 1),
        points: Number((Number(p.totalPoints || 0)).toFixed(1)),
        actionsCount: getPartnerTotalActionsCount_(p),
        categoryCounts: catCounts,
        actions: Object.fromEntries(Object.entries((p && p.actions) || {}).map(([k, v]) => [String(k), Number(v) || 0])),
        wheelBonus: Number(p.name === getMyParticipantName() ? getMyWheelBonusPoints() : 0) || 0
      };
    }

    function getPartnerPriorMonthsPoints_(partnerName) {
      const archive = loadSeasonArchive();
      const curKey = getCurrentSeasonMonthKey();
      const cleanName = String(partnerName || '').trim().toLowerCase();
      if (!cleanName) return 0;
      let totalPrior = 0;
      Object.keys(archive).forEach(mk => {
        if (mk >= curKey) return;
        const snap = archive[mk];
        if (!snap || !Array.isArray(snap.entries)) return;
        const found = snap.entries.find(e => String(e.name || '').trim().toLowerCase() === cleanName);
        if (found) {
          totalPrior += Number(found.points) || 0;
        }
      });
      return Number(totalPrior.toFixed(1));
    }

    function archiveCurrentSeasonSnapshot(monthKey, participantsList) {
      if (!monthKey || !Array.isArray(participantsList) || participantsList.length === 0) return;
      const archive = loadSeasonArchive();
      if (archive[monthKey] && Array.isArray(archive[monthKey].entries) && archive[monthKey].entries.length > 0) {
        return;
      }
      const entries = participantsList.map((p, idx) => buildSeasonEntryForPartner_(p, idx));
      archive[monthKey] = {
        monthKey,
        label: formatSeasonMonthLabel(monthKey),
        savedAt: getTodayDdMmYyyy(),
        entries
      };
      saveSeasonArchive(archive);
    }

    const BOSS_CYCLE_LAST_WEEK_KEY = 'rakety_boss_last_week_key_v1';
    const BOSS_FAILED_NOTICES_KEY = 'rakety_boss_failed_notices_v1';

    let bossFailedNoticeQueue = [];
    let currentBossFailedNoticeKey = '';

    function loadSeenBossFailedNotices_() {
      try {
        const raw = local482.getItem(BOSS_FAILED_NOTICES_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function markBossFailedNoticeSeen_(noticeKey) {
      if (!noticeKey) return;
      const map = loadSeenBossFailedNotices_();
      map[noticeKey] = getTodayDdMmYyyy();
      try {
        local482.setItem(BOSS_FAILED_NOTICES_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    function queueBossFailedNotice_(noticeObj) {
      if (!noticeObj || !noticeObj.key) return;
      const seen = loadSeenBossFailedNotices_();
      if (seen[noticeObj.key]) return;
      if (bossFailedNoticeQueue.some(x => x.key === noticeObj.key)) return;
      bossFailedNoticeQueue.push(noticeObj);
    }

    function showNextBossFailedNoticeModal_() {
      const modal = document.getElementById('bossVictoryModal');
      if (!modal) return;
      if (!bossFailedNoticeQueue || bossFailedNoticeQueue.length === 0) {
        currentBossFailedNoticeKey = '';
        modal.classList.remove('open');
        return;
      }

      const item = bossFailedNoticeQueue[0];
      currentBossFailedNoticeKey = item.key;

      const titleEl = document.getElementById('victoryBossTitle');
      const phraseEl = document.getElementById('victoryBossPhrase');
      const statsEl = document.getElementById('victoryBattleStats');
      const medalBoxEl = document.getElementById('victoryMedalBox');

      if (titleEl) titleEl.textContent = item.title;
      if (phraseEl) phraseEl.textContent = item.message;
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="victory-stat-pill">
            <div class="victory-stat-lbl">Набрано командой</div>
            <div class="victory-stat-val">${escapeHtml(String(item.damage))} б.</div>
          </div>
          <div class="victory-stat-pill">
            <div class="victory-stat-lbl">Здоровье босса</div>
            <div class="victory-stat-val">${escapeHtml(String(item.hp))} б.</div>
          </div>
        `;
      }
      if (medalBoxEl) {
        medalBoxEl.style.display = 'block';
        medalBoxEl.innerHTML = `
          <div class="victory-medal-header">Новый раунд открыт</div>
          <div class="victory-medal-title">⚔️ ${escapeHtml(item.nextBossName)}</div>
          <div class="victory-medal-desc">Объединяйтесь с командой и наносите урон — новый босс уже ждёт!</div>
        `;
      }

      modal.classList.add('open');
      styleBossNotice_(modal, false);
    }

    function seasonMonthReady490_(json) {
      if (!json.seasonMonth490) return getCurrentSeasonMonthKey(); // older compatible backend
      return json.seasonReset490 === json.seasonMonth490 ? json.seasonMonth490 : '';
    }

    function syncMonthlySeasonLifecycle(json) {
      if (!json || !Array.isArray(json.participants)) return;
      const currentMonthKey = seasonMonthReady490_(json);
      if (!currentMonthKey) return; // never advance from client clock while server reset is unresolved
      const prevMonthKey = local482.getItem(SEASON_LAST_MONTH_KEY);

      if (prevMonthKey && prevMonthKey !== currentMonthKey && !json.seasonMonth490) archiveCurrentSeasonSnapshot(prevMonthKey,json.participants);

      const archive = loadSeasonArchive();
      const existingSnap = archive[currentMonthKey];
      const hasAnyLivePoints = json.participants.some(p => (Number(p.totalPoints) || 0) > 0 || getPartnerTotalActionsCount_(p) > 0);
      if (!existingSnap || hasAnyLivePoints) {
        archive[currentMonthKey] = {
          monthKey: currentMonthKey,
          label: formatSeasonMonthLabel(currentMonthKey),
          savedAt: json.todayDate || getTodayDdMmYyyy(),
          entries: json.participants.map((p, idx) => buildSeasonEntryForPartner_(p, idx))
        };
        saveSeasonArchive(archive);
      }
      local482.setItem(SEASON_LAST_MONTH_KEY, currentMonthKey);
      syncSeasonArchiveToServer_();
    }

    let seasonArchiveSyncInFlight_ = false;
    let seasonArchiveAck374_ = null;
    let seasonArchiveTimer374_ = null;
    function archiveSignature374_(archive) {
      function canonical(v){if(Array.isArray(v))return v.map(canonical);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));return v;}
      return JSON.stringify(canonical(archive||{}));
    }
    function syncSeasonArchiveToServer_() {
      if (!isAdminUser() || !state.data || seasonArchiveSyncInFlight_ || seasonArchiveTimer374_) return;
      seasonArchiveTimer374_=setTimeout(async()=>{
        seasonArchiveTimer374_=null;
        if(activeDataLoads_>0){syncSeasonArchiveToServer_();return;}
        if(!isAdminUser()||!state.data)return;
        const archive=loadSeasonArchive(), signature=archiveSignature374_(archive);
        if(signature===seasonArchiveAck374_)return;
        seasonArchiveSyncInFlight_=true;
        let saved=false;
        try{const r=await callAdminAction('admin_save_season_archive',{seasonArchive:archive});if(r&&r.ok){seasonArchiveAck374_=signature;saved=true;}}
        catch(err){console.warn('Не удалось синхронизировать историю статистики:',err);}
        finally{seasonArchiveSyncInFlight_=false;if(saved&&archiveSignature374_(loadSeasonArchive())!==signature)syncSeasonArchiveToServer_();}
      },1500);
    }

    function getMergedSeasonArchive_() {
      const localArchive = loadSeasonArchive();
      const serverArchive = state.data && state.data.seasonArchive && typeof state.data.seasonArchive === 'object'
        ? state.data.seasonArchive : {};
      const merged = {};
      const keys = new Set([...Object.keys(localArchive || {}), ...Object.keys(serverArchive || {})]);
      const snapshotTime = snap => {
        const value = String(snap && snap.savedAt || '').trim();
        const m = value.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
        if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) ? parsed : 0;
      };
      keys.forEach(key => {
        if (!/^\d{4}-\d{2}$/.test(String(key))) return;
        const a = localArchive[key], b = serverArchive[key];
        const chosen = !a ? b : (!b ? a : (snapshotTime(b) >= snapshotTime(a) ? b : a));
        if (chosen && Array.isArray(chosen.entries)) merged[key] = chosen;
      });
      return merged;
    }

    function getPartnerSeasonHistory(partnerName) {
      const archive = getMergedSeasonArchive_();
      const cleanName = String(partnerName || '').trim().toLowerCase().replace(/ё/g, 'е');
      const byMonth = new Map();
      Object.keys(archive).sort().forEach(monthKey => {
        const snap = archive[monthKey];
        if (!snap || !Array.isArray(snap.entries)) return;
        const found = snap.entries.find(e => String(e.name || '').trim().toLowerCase().replace(/ё/g, 'е') === cleanName);
        if (!found) return;
        byMonth.set(monthKey, {
          monthKey,
          label: snap.label || formatSeasonMonthLabel(monthKey),
          rank: found.rank,
          points: found.points,
          savedAt: snap.savedAt,
          actions: found.actions || {},
          categoryCounts: found.categoryCounts || {},
          wheelBonus: Number(found.wheelBonus) || 0
        });
      });
      // Добавляем текущий месяц из актуальных данных, даже если месячный архив
      // ещё не создан (он фиксируется только при переходе на следующий месяц).
      const currentMonthKey = getCurrentSeasonMonthKey();
      const participants = Array.isArray(state.data && state.data.participants)
        ? state.data.participants : [];
      const sortedParticipants = participants.slice().sort((a, b) => {
        const aPoints = Number(a && a.totalPoints) || 0;
        const bPoints = Number(b && b.totalPoints) || 0;
        return bPoints - aPoints || String(a && a.name || '').localeCompare(String(b && b.name || ''), 'ru');
      });
      const currentIndex = sortedParticipants.findIndex(p =>
        String(p && p.name || '').trim().toLowerCase().replace(/ё/g, 'е') === cleanName
      );
      if (currentIndex >= 0) {
        const liveEntry = buildSeasonEntryForPartner_(sortedParticipants[currentIndex], currentIndex);
        byMonth.set(currentMonthKey, {
          monthKey: currentMonthKey,
          label: formatSeasonMonthLabel(currentMonthKey),
          rank: liveEntry.rank,
          points: liveEntry.points,
          savedAt: (state.data && state.data.todayDate) || '',
          actions: liveEntry.actions || {},
          categoryCounts: liveEntry.categoryCounts || {},
          wheelBonus: Number(liveEntry.wheelBonus) || 0,
          isLiveCurrentMonth: true
        });
      }
      return Array.from(byMonth.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey));
    }

    // Глобальный форматтер для окна статистики месяца.
    // В renderProfile() есть одноимённая локальная функция, но она недоступна
    // обработчику модального окна за пределами renderProfile().
    function formatMonthStatsActionLabel_(cleanTitle) {
      const t = String(cleanTitle || '').replace(/^[🎡📚🎬👋📨🤝🔥🚀✨]+\s*/u, '').trim();
      const s = t.toLowerCase().replace(/ё/g, 'е');
      let em = '✨';
      if (s.includes('колесо')) em = '🎡';
      else if (s.includes('обуч')) em = '📚';
      else if (s.includes('контент')) em = '🎬';
      else if (s.includes('касан')) em = '👋';
      else if (s.includes('предлож')) em = '📨';
      else if (s.includes('встреч') || s.includes('зум')) em = '🤝';
      else if (s.includes('трёш') || s.includes('треш')) em = '🔥';
      else if (s.includes('регистр')) em = '🚀';
      return `${em} ${t}`;
    }

    function closeMonthStatsModal_() {
      const modal = document.getElementById('monthStatsModal');
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    // Читаем параметры из data-атрибутов: имя партнёра больше не вставляется
    // внутрь inline-JavaScript и не ломает обработчик кавычками/апострофами.
    function openMonthStatsModalFromButton_(button) {
      if (!button) return;
      openMonthStatsModal_(button.getAttribute('data-month') || '', button.getAttribute('data-partner') || '');
    }

    function openMonthStatsModal_(monthKey, partnerName) {
      const normalizedMonthKey = String(monthKey || '').trim();
      const cleanName = String(partnerName || '').trim().toLowerCase().replace(/ё/g, 'е');
      const title = document.getElementById('monthStatsTitle');
      const content = document.getElementById('monthStatsContent');
      const modal = document.getElementById('monthStatsModal');
      if (!content || !modal) {
        throw new Error('Не найдены элементы окна статистики месяца');
      }

      // Для текущего месяца архив ещё не обязан существовать: берём живые
      // данные из state.data.participants. Архив используем только для прошлых месяцев.
      const currentMonthKey = getCurrentSeasonMonthKey();
      const isCurrentMonth = normalizedMonthKey === currentMonthKey;
      let snap = null;
      let entry = null;
      let isLiveCurrentStats = false;

      if (isCurrentMonth) {
        const participants = Array.isArray(state.data && state.data.participants)
          ? state.data.participants : [];
        const sortedParticipants = participants.slice().sort((a, b) => {
          const aPoints = Number(a && a.totalPoints) || 0;
          const bPoints = Number(b && b.totalPoints) || 0;
          return bPoints - aPoints || String(a && a.name || '').localeCompare(String(b && b.name || ''), 'ru');
        });
        const participantIndex = sortedParticipants.findIndex(p =>
          String(p && p.name || '').trim().toLowerCase().replace(/ё/g, 'е') === cleanName
        );
        if (participantIndex >= 0) {
          entry = buildSeasonEntryForPartner_(sortedParticipants[participantIndex], participantIndex);
          isLiveCurrentStats = true;
        }
        snap = { label: formatSeasonMonthLabel(currentMonthKey) };
      } else {
        const archive = getMergedSeasonArchive_();
        snap = archive[normalizedMonthKey] || null;
        entry = snap && Array.isArray(snap.entries)
          ? snap.entries.find(e => String(e.name || '').trim().toLowerCase().replace(/ё/g, 'е') === cleanName)
          : null;
      }

      if (title) {
        title.textContent = `📊 ${snap ? (snap.label || formatSeasonMonthLabel(normalizedMonthKey)) : 'Статистика месяца'} · ${partnerName}`;
      }

      if (!entry) {
        content.innerHTML = isCurrentMonth
          ? '<div style="color:var(--text-muted);font-size:13px;">Не удалось найти участника в текущих данных. Обновите приложение и попробуйте ещё раз.</div>'
          : '<div style="color:var(--text-muted);font-size:13px;">Архив статистики за этот месяц не найден или ещё не синхронизирован.</div>';
      } else {
        const actions = entry.actions && typeof entry.actions === 'object'
          ? entry.actions : (entry.categoryCounts || {});
        const rows = Object.entries(actions)
          .map(([key, value]) => ({ key, value: Number(value) || 0 }))
          .filter(x => x.value !== 0)
          .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key, 'ru'));
        const total = rows.reduce((sum, item) => sum + item.value, 0);
        content.innerHTML = `
          <div style="font-size:12px;color:var(--text-muted);">${isLiveCurrentStats ? 'Актуальные данные с начала текущего месяца · обновляются вместе с таблицей' : 'Все зафиксированные действия за месяц'}</div>
          <div class="month-stats-list">
            ${rows.length ? rows.map(item => `
              <div class="month-stats-row"><span>${escapeHtml(formatMonthStatsActionLabel_(item.key))}</span><strong>${escapeHtml(String(item.value))}</strong></div>
            `).join('') : '<div style="color:var(--text-muted);font-size:13px;">Действий за этот месяц пока нет.</div>'}
          </div>
          <div class="month-stats-total"><span>Всего действий</span><span>${escapeHtml(String(Number(total.toFixed(1))))}</span></div>
          <div style="margin-top:8px;font-size:11px;color:var(--text-muted);">Баллы за месяц: ${escapeHtml(String(entry.points || 0))} · Место: ${escapeHtml(String(entry.rank || '—'))}</div>
        `;
      }
      modal.setAttribute('aria-hidden', 'false');
      modal.classList.add('open');
    }

