    let ratingDirtyV24_ = true;
    function switchTab(tab) {tab=window.ops47?.route(tab)||tab;
      if(tab!=='admin')shield46.cancelEntry?.();
      if (tab !== 'profile') {
    oksanaAscensionState.lastShownName = '';
    stopOksanaAscensionSound_();
    stopDevProfileSound_();
      }
      if(tab==='admin'&&isAdminUser()&&!shield46.unlocked){shield46.adminEntry();return}
      if (tab === 'admin' && !isAdminUser()) {
    tab = 'report';
      }
      if (tab === 'admin') { for(const el of document.querySelectorAll('#screen-admin .is-expanded[data-admin-sec]'))shield46.section(el.dataset.adminSec,true); if(document.querySelector('[data-admin-sec=pilot45].is-expanded'))window.pilot45?.load();renderAdminScheduleEvents(); loadPersonalSchedule(); }
      if(tab==='gym')recovery475.run('Наставник',()=>dailyCoach.refresh());
      recovery475.run('Тренажёры',()=>window.gym54?.enter(tab==='gym'));
      ['report', 'rating', 'quests', 'team', 'profile', 'gym', 'admin'].forEach(t => {
    const scr = document.getElementById('screen-' + t);
    const nav = document.getElementById('nav-' + t);
    if (scr) scr.classList.toggle('active', t === tab);
    if (nav) nav.classList.toggle('active', t === tab);
      });
      if (tab === 'admin') {
    initAdminBotMessageForm_();
    if(document.getElementById('adminNotificationsCard').classList.contains('is-expanded'))window.releases56?.load();
      }
      window.presence487?.enter(tab);
      if (tab === 'rating' && ratingDirtyV24_) recovery475.run('Рейтинг',()=>renderRating());
      if (tab === 'profile') recovery475.run('Кабинет',()=>renderMotivation38_());
      if (tab === 'report' && state.data) recovery475.run('Наставник',()=>dailyCoach.refresh());
    }

    function updateReportAvailability() {
      const tasksCard = document.getElementById('tasksCard');
      const doneCard = document.getElementById('doneCard');
      const doneTitle = document.getElementById('doneTitle');
      const doneText = document.getElementById('doneText');
      const repSel = document.getElementById('partnerSelect');

      if (!state.data) return;

      const notSubmittedAll = state.data.participants.filter(p => !isSubmittedToday(p));
      const availableForMe = notSubmittedAll.filter(p => canSubmitForParticipant(p));
      const savedObj = state.data.participants.find(p => p.name === state.selectedPartner);

      if (notSubmittedAll.length === 0) {
    tasksCard.style.display = 'none';
    doneCard.style.display = 'block';
    doneTitle.textContent = '🎉 Вся команда уже сдала отчёты за сегодня!';
    doneText.textContent = 'Все участники появятся в списке снова на новый день после 00:00.';
    return;
      }

      if (!repSel.value && savedObj && isSubmittedToday(savedObj)) {
    tasksCard.style.display = 'none';
    doneCard.style.display = 'block';
    doneTitle.textContent = `✅ ${savedObj.name}, ваш отчёт за сегодня уже принят!`;
    doneText.textContent = 'Повторная отправка за сегодняшний день закрыта. Ваше имя вернётся в список завтра (на новый день).';
    return;
      }

      if (availableForMe.length === 0) {
    tasksCard.style.display = 'none';
    doneCard.style.display = 'block';
    doneTitle.textContent = '✅ Ваш отчёт за сегодня уже принят!';
    doneText.textContent = 'Остальные участники в списке привязаны к другим Telegram-аккаунтам. Ваш профиль вернётся в список завтра после 00:00.';
    return;
      }

      tasksCard.style.display = 'block';
      doneCard.style.display = 'none';
    }

    function onPartnerChange() {
      const val = document.getElementById('partnerSelect').value;
      if (val) {
    state.selectedPartner = val;
    local482.setItem('rakety_selected_partner', val);
    const profSel = document.getElementById('profileSelect');
    if (profSel) {
          profSel.value = val;
          renderProfile();
        }
      }
      updateReportAvailability();
    }

    function getStatusDotClass(lastDateStr) {
      if (!lastDateStr) return 'dot-gray';
      const day=value=>Date.parse(String(value).slice(0,10).split('.').reverse().join('-'));
      const diffDays=(day(getTodayDdMmYyyy())-day(lastDateStr))/86400000;
      if(!Number.isFinite(diffDays)||diffDays<0)return 'dot-gray';
      if (diffDays <= 1) return 'dot-green';
      if (diffDays <= 3) return 'dot-yellow';
      return 'dot-red';
    }

    function populateSelects(participants) {
      const allOptionsHtml = participants
        .map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`)
        .join('');

      const available = participants.filter(p => !isSubmittedToday(p) && canSubmitForParticipant(p));
      const availableOptionsHtml = available
        .map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`)
        .join('');

      const repSel = document.getElementById('partnerSelect');
      const profSel = document.getElementById('profileSelect');
      const adminSel = document.getElementById('adminPartnerSelect');
      syncBadgePartnerSelectOptions();
      const prevAdminVal = adminSel ? adminSel.value : '';
      if (adminSel) adminSel.innerHTML = allOptionsHtml;
      const questAssSel = document.getElementById('adminQuestAssigneeSelect');
      if (questAssSel) {
    const prevQuestAss = questAssSel.value;
    questAssSel.innerHTML = allOptionsHtml;
    if (prevQuestAss && participants.some(p => p.name === prevQuestAss)) {
          questAssSel.value = prevQuestAss;
        }
      }

      const actor = getCurrentTgActor();
      const myBoundProfiles = (actor.username || actor.id)
        ? participants.filter(p => {
            const b = getBoundTg(p);
            if (!b) return false;
            return (actor.username && b === actor.username) || (actor.id && b === actor.id);
          })
        : [];
      const lockedBox = document.getElementById('boundPartnerLockedCard');
      const lockedNameEl = document.getElementById('boundPartnerLockedName');
      const repLabel = document.querySelector('label[for="partnerSelect"]');

      const notSubmittedCount = participants.filter(p => !isSubmittedToday(p)).length;
      if (available.length > 0) {
    repSel.innerHTML = `<option value="">— Выбери себя из списка —</option>` + availableOptionsHtml;
      } else if (notSubmittedCount === 0) {
    repSel.innerHTML = `<option value="">✅ Все участники уже отчитались сегодня</option>`;
      } else {
    repSel.innerHTML = `<option value="">✅ Ваш отчёт за сегодня уже сдан</option>`;
      }

      profSel.innerHTML = allOptionsHtml;

      if (myBoundProfiles.length > 0) {
    const boundName = myBoundProfiles[0].name;
    state.selectedPartner = boundName;
    local482.setItem('rakety_selected_partner', boundName);
    if (available.some(p => p.name === boundName)) {
          repSel.value = boundName;
        } else {
          repSel.value = '';
        }
    repSel.style.display = 'none';
    repSel.disabled = true;
    if (repLabel) repLabel.textContent = 'Отчёт сдаёт (привязано к вашему Telegram)';
    if (lockedBox && lockedNameEl) {
          lockedNameEl.textContent = boundName;
          lockedBox.style.display = 'flex';
        }
      } else {
    repSel.style.display = '';
    repSel.disabled = false;
    if (repLabel) repLabel.textContent = 'Кто сдаёт отчёт (показаны только те, кто ещё не отчитался сегодня)';
    if (lockedBox) lockedBox.style.display = 'none';
    if (state.selectedPartner && available.some(p => p.name === state.selectedPartner)) {
          repSel.value = state.selectedPartner;
        } else {
          repSel.value = '';
        }
      }

      const preferred = (state.selectedPartner && participants.some(p => p.name === state.selectedPartner))
        ? state.selectedPartner
        : (participants.length > 0 ? participants[0].name : '');
      if (preferred) {
    profSel.value = preferred;
    if (adminSel) {
          adminSel.value = (prevAdminVal && participants.some(p => p.name === prevAdminVal)) ? prevAdminVal : preferred;
          onAdminPartnerChange();
        }
      }

      updateReportAvailability();
    }

    function getMyParticipantName() {
      const participants = (state.data && state.data.participants) || [];
      const actor = getCurrentTgActor();
      if (actor.username || actor.id) {
    const matched = participants.find(p => {
          const b = getBoundTg(p);
          if (!b) return false;
          return (actor.username && b === actor.username) || (actor.id && b === actor.id);
        });
    if (matched) return matched.name;
      }
      if (state.selectedPartner && participants.some(p => p.name === state.selectedPartner)) {
    return state.selectedPartner;
      }
      return '';
    }

    function scrollToMyRatingCard() {
      const myName = getMyParticipantName();
      if (!myName) {
    showToast('ℹ️ Сначала выбери или привяжи свой профиль');
    return;
      }
      const searchEl = document.getElementById('searchInput');
      if (searchEl && searchEl.value.trim() !== '') {
    searchEl.value = '';
    renderRating();
      }
      const cards = document.querySelectorAll('#ratingList .rank-item.is-my-card');
      const targetCard = cards[0];
      if (targetCard) {
    targetCard.scrollIntoView({ behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    showToast(`📍 Твоя карточка: ${myName}`);
      } else {
    showToast('ℹ️ Карточка не найдена в текущем списке');
      }
    }

    function renderRating() {
      if (!state.data) return;
      if (!document.getElementById('screen-rating').classList.contains('active')) { ratingDirtyV24_ = true; return; }
      ratingDirtyV24_ = false;
      const q = (document.getElementById('searchInput').value || '').trim().toLowerCase();
      const myName = getMyParticipantName();
      const list = state.data.participants.filter(p => p.name.toLowerCase().includes(q));

      const jumpBtn = document.getElementById('jumpToMeBtn');
      if (jumpBtn) {
    const hasMyInList = Boolean(myName) && list.some(p => p.name === myName);
    jumpBtn.style.display = hasMyInList ? 'inline-flex' : 'none';
      }

      const ratingHost=document.getElementById('ratingList'); const ratingMarkup=list.map(p => {
    const rankClass = p.rank === 1 ? 'rank-1' : p.rank === 2 ? 'rank-2' : p.rank === 3 ? 'rank-3' : '';
    const dotClass = getStatusDotClass(p.lastDate);
    const todayBadge = isSubmittedToday(p) ? '<span>✅ Сегодня сдан</span>' : '';
    const isMine = Boolean(myName) && p.name === myName;
    const myTag = isMine ? '<span class="my-card-tag">ВЫ</span>' : '';
    const boundRaw = getBoundTg(p);
    const tgDisplay = boundRaw ? (/^\d+$/.test(boundRaw) ? `id:${boundRaw}` : `@${boundRaw}`) : '';
    const tgTag = tgDisplay ? `<span class="rank-tg-handle">${escapeHtml(tgDisplay)}</span>` : '';
    const avatarCands = getAvatarCandidates(p);
    const avatarSrc = avatarCands[0] || '';
    const initials = getInitialsBadge(p.name);
    const fbJson = escapeHtml(JSON.stringify(avatarCands));
    const avatarHtml = avatarSrc
          ? `<div class="rank-avatar-wrap" data-initials="${escapeHtml(initials)}"><img loading="lazy" decoding="async" src="${escapeAttrOrUrl(avatarSrc)}" referrerpolicy="no-referrer" data-fb-idx="0" data-fallbacks="${fbJson}" alt="${escapeHtml(p.name)}" onload="if (!this.naturalWidth) handleAvatarImgError_(this, '${escapeJs(initials)}');" onerror="handleAvatarImgError_(this, '${escapeJs(initials)}');" /></div>`
          : `<div class="rank-avatar-wrap">${escapeHtml(initials)}</div>`;
    return `
          <div class="rank-item ${isMine ? 'is-my-card' : ''}" onclick="openPartnerProfile('${escapeJs(p.name)}')">
            <div class="rank-pos ${rankClass}">${p.rank}.</div>
            ${avatarHtml}
            <div class="rank-main">
              <div class="rank-name"><span class="status-dot ${dotClass}"></span>${escapeHtml(p.name)}${tgTag}${myTag}</div>
              <div class="rank-meta">
                <span>🔥 ${p.streak} дн.</span>
                <span>🛡️ ${p.shields}</span>
                <span>🎯 ${Number(p.progressPct)||0}%</span>
                ${todayBadge || (p.lastDate ? `<span>📅 ${p.lastDate}</span>` : '<span>Нет отчётов</span>')}
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${Number(p.progressPct)||0}%"></div>
              </div>
            </div>
            <div class="rank-right">
              <div class="rank-pts">${p.totalPoints} б.</div>
              <div class="rank-gain">${escapeHtml(p.gainLabel)}</div>
            </div>
          </div>
        `;
      });
      const old=new Map(Array.from(ratingHost.children).map(n=>[n.dataset.turboKey,n]));
      const wanted=new Set(), occurrences=new Map();list.forEach((p,i)=>{const name=String(p.name), occurrence=occurrences.get(name)||0;occurrences.set(name,occurrence+1);const key=JSON.stringify([name,occurrence]);wanted.add(key);let node=old.get(key);if(!node||node._turboMarkup!==ratingMarkup[i]){const t=document.createElement('template');t.innerHTML=ratingMarkup[i].trim();const next=t.content.firstElementChild;next.dataset.turboKey=key;next._turboMarkup=ratingMarkup[i];if(node)node.replaceWith(next);node=next;turbo29_.changed++;}else turbo29_.kept++;if(ratingHost.children[i]!==node)ratingHost.insertBefore(node,ratingHost.children[i]||null);});Array.from(ratingHost.children).forEach(n=>{if(!wanted.has(n.dataset.turboKey))n.remove();});
    }

    function openPartnerProfile(name) {
      document.getElementById('profileSelect').value = name;
      renderProfile();
      switchTab('profile');
    }

    function getActionValue(actions, taskKey) {
      if (!actions) return 0;
      if (actions[taskKey] !== undefined) return Number(actions[taskKey]) || 0;
      const norm = s => String(s || '')
        .replace(/\(.*?\)/g, '')
        .split(/\s+[-–—]\s+/)[0]
        .toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[^a-zа-я0-9]+/gi, '').replace(/^трешка$/, 'вывелнатрешку');
      const targetNorm = norm(taskKey);
      for (const k of Object.keys(actions)) {
    const kn = norm(k);
    if (kn === targetNorm || (targetNorm && kn.startsWith(targetNorm))) {
          return Number(actions[k]) || 0;
        }
      }
      return 0;
    }

    function parseBossPeriodDateMs_(value) {
      if (!value) return NaN;
      if (typeof value === 'number' && Number.isFinite(value)) return value;
      const str = String(value).trim();
      let m = str.match(/^(\d{2})\.(\d{2})\.(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
      if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
      m = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
      if (m) return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
      const parsed = Date.parse(str);
      return Number.isFinite(parsed) ? parsed : NaN;
    }

    function getBossReportDateKey_(value) {
      if (!value) return '';
      const str = String(value).trim();
      let m = str.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
      if (m) return `${m[3]}${m[2]}${m[1]}`;
      m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (m) return `${m[1]}${m[2]}${m[3]}`;
      const d = new Date(value);
      if (!Number.isFinite(d.getTime())) return '';
      return `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}`;
    }

    // Распределяем HP босса по реальным отчётам в хронологическом порядке.
    // Последний отчёт получает только остаток здоровья — сумма долей всегда <= 100%.
    function getBossDamageBreakdown_(boss, bossType) {
      const hp = Math.max(0, Number(boss && boss.hp) || 0);
      const reports = state.data && Array.isArray(state.data.bossDamageReports)
        ? state.data.bossDamageReports : [];
      const startRaw = boss && (boss.createdAt || (bossType === 'week' ? boss.weekKey : ''));
      const startKey = getBossReportDateKey_(startRaw);
      const endKey = getBossReportDateKey_(boss && boss.defeatedAt);
      const created = Number(boss && boss.createdAtMs);
      const exact = Number.isFinite(created) && created > 0;
      const result = { total: 0, byPartner: {}, available: false };
      if (hp <= 0 || (!exact && !startKey) || !reports.length) return result;

      // Official weekly boundaries use the team calendar. An explicit timestamp
      // takes precedence over a viewer's local rendering of the report date.
      const shift = 5 * 3600000;
      const week = bossType === 'week' && boss.weekKey;
      const weekStart = week ? Date.parse(week+'T00:00:00+05:00') : NaN;
      const seenReports = new Set(), ordered = [];
      for (const r of reports) {
        if (!r || !/^(?:✅|✔|✓)?\uFE0F?\s*засчитан(?:о|а|ы)?[.!]?$/iu.test(String(r.status || '').trim())) continue;
        const name = String(r.name || '').trim().toLowerCase().replace(/ё/g, 'е');
        if (!name) continue;
        const raw = r.date || r.timestampText;
        const time = Number(r.timestamp);
        const ts = Number.isFinite(time) && time > 0 ? time :
          (/T.*(?:Z|[+-]\d\d:?\d\d)$/i.test(String(raw)) ? Date.parse(raw) : parseBossPeriodDateMs_(raw) - shift);
        if (!Number.isFinite(ts)) continue;
        const day = getBossReportDateKey_(ts + shift);
        if (!day || (exact ? ts < created : day < startKey) || (endKey && day > endKey)) continue;
        if (Number.isFinite(weekStart) && (ts < weekStart || ts >= weekStart + 7 * 86400000)) continue;
        const values = TASKS.map(t => {
          const n = Number(r.actions?.[t.key]);
          return Number.isFinite(n) && n > 0 ? n : 0;
        });
        const rawDamage = values.reduce((sum,n,i)=>sum+n*TASKS[i].points,0);
        if (!(rawDamage > 0)) continue;
        const identity = JSON.stringify([ts,name,values]);
        if (seenReports.has(identity)) continue;
        seenReports.add(identity);
        ordered.push({report:r,ts,rawDamage});
      }
      if (!ordered.length) return result;
      ordered.sort((a,b)=>a.ts-b.ts);
      result.available = true;

      let remaining = hp;
      ordered.forEach(({ report, rawDamage }) => {
    if (remaining <= 0) return;
    const credited = Math.min(remaining, rawDamage);
    const name = String(report.name || '').trim();
    if (name) {
          const key = name.toLowerCase().replace(/ё/g, 'е');
          result.byPartner[key] = (result.byPartner[key] || 0) + credited;
        }
    result.total += credited;
    remaining = Math.max(0, remaining - credited);
      });

      result.total = Number(result.total.toFixed(1));
      Object.keys(result.byPartner).forEach(k => {
    result.byPartner[k] = Number(result.byPartner[k].toFixed(1));
      });
      return result;
    }

    function getPartnerBossDamage_(boss, bossType, partner) {
      const breakdown = getBossDamageBreakdown_(boss, bossType);
      const key = String(partner && partner.name || '').trim().toLowerCase().replace(/ё/g, 'е');
      return Number(breakdown.byPartner[key]) || 0;
    }

    function computePartnerBossAwards(partner) {
      const store = ensureBossStore();
      const awardsMap = new Map();

      function registerAward(key, title, subtitle, icon, isDestroyer) {
    const cur = awardsMap.get(key);
    if (cur) {
          cur.count += 1;
        } else {
          awardsMap.set(key, {
            key,
            title,
            subtitle,
            icon,
            isDestroyer: Boolean(isDestroyer),
            count: 1
          });
        }
      }

      (store.monthBosses || []).forEach(b => {
    const hp = Number(b.hp) || 0;
    const breakdown = getBossDamageBreakdown_(b, 'month');
    const defeated = breakdown.available
          ? breakdown.total >= hp
          : isBossDefeated(b, (state.data && state.data.teamTotalPoints) || 0);
    if (hp <= 0 || !defeated) return;
    const damage = getPartnerBossDamage_(b, 'month', partner);
    const sharePct = Math.min(100, (damage / hp) * 100);
    if (sharePct > 50) {
          registerAward(
            'month_destroyer',
            'Разрушитель босса месяца',
            `Твой засчитанный урон — ${sharePct.toFixed(1)}% (${damage.toFixed(1)} из ${hp} б.)`,
            '👑',
            true
          );
        } else if (sharePct >= 20) {
          registerAward(
            'month_helper',
            'За участие в победе над боссом месяца',
            `Твой засчитанный урон — ${sharePct.toFixed(1)}% (${damage.toFixed(1)} из ${hp} б.)`,
            '🏅',
            false
          );
        }
      });

      (store.weekBosses || []).forEach(b => {
    const hp = Number(b.hp) || 0;
    const breakdown = getBossDamageBreakdown_(b, 'week');
    const defeated = breakdown.available
          ? breakdown.total >= hp
          : isBossDefeated(b, (state.data && state.data.teamTotalPoints) || 0);
    if (hp <= 0 || !defeated) return;
    const damage = getPartnerBossDamage_(b, 'week', partner);
    const sharePct = Math.min(100, (damage / hp) * 100);
    if (sharePct > 50) {
          registerAward(
            'week_destroyer',
            'Разрушитель босса недели',
            `Твой засчитанный урон — ${sharePct.toFixed(1)}% (${damage.toFixed(1)} из ${hp} б.)`,
            '⚡',
            true
          );
        } else if (sharePct >= 20) {
          registerAward(
            'week_helper',
            'За участие в победе над недельным боссом',
            `Твой засчитанный урон — ${sharePct.toFixed(1)}% (${damage.toFixed(1)} из ${hp} б.)`,
            '🥈',
            false
          );
        }
      });

      return Array.from(awardsMap.values());
    }

