    function getActiveBossObj() {
      const store = ensureBossStore();
      const currentList = store.viewType === 'week' ? store.weekBosses : store.monthBosses;
      const damage = Number((state.data && state.data.teamTotalPoints) || 0);
      return currentList.find(b => !isBossDefeated(b, damage)) || currentList[0] || null;
    }

    function ensureBossStore() {
      if(!state.bossStore)state.bossStore={viewType:loadLocalBosses()?.viewType||'month',monthBosses:[],weekBosses:[],history:[],monthReady:false};
      return state.bossStore;
    }

    const bossSoundState = {
      activeTimer: null,
      nodes: [],
      gainNode: null
    };

    function stopBossTabSound_() {
      if (bossSoundState.activeTimer) {
        clearTimeout(bossSoundState.activeTimer);
        bossSoundState.activeTimer = null;
      }
      const ctx = wheelAudioState.ctx;
      const now = ctx ? ctx.currentTime : 0;
      if (bossSoundState.gainNode && ctx) {
        try {
          bossSoundState.gainNode.gain.cancelScheduledValues(now);
          bossSoundState.gainNode.gain.setTargetAtTime(0.0001, now, 0.08);
        } catch (e) {}
      }
      const toStop = bossSoundState.nodes || [];
      bossSoundState.nodes = [];
      setTimeout(() => {
        toStop.forEach(n => {
          try { if (n && typeof n.stop === 'function') n.stop(); } catch (e) {}
          try { if (n && typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
        });
        bossSoundState.gainNode = null;
      }, 240);
    }

    // ~2.2s cartoon villain evil laugh ("mu-ha-ha-ha-ha!") when opening "Боссы месяца"
    function playMonthBossGrowlSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      stopBossTabSound_();
      try {
        const dur = 2.2;
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.036, now);
        master.gain.setValueAtTime(0.034, now + 1.55);
        master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        master.connect(ctx.destination);

        const created = [master];

        // Cartoon villain laugh syllables: descending & slightly rising mischievous "ha!" bursts
        const syllables = [
          { t: 0.02, len: 0.17, fStart: 255, fEnd: 175, amp: 0.72 },
          { t: 0.22, len: 0.17, fStart: 235, fEnd: 162, amp: 0.76 },
          { t: 0.42, len: 0.18, fStart: 215, fEnd: 148, amp: 0.80 },
          { t: 0.64, len: 0.20, fStart: 195, fEnd: 132, amp: 0.84 },
          { t: 0.90, len: 0.24, fStart: 178, fEnd: 118, amp: 0.86 },
          { t: 1.22, len: 0.48, fStart: 165, fEnd: 92,  amp: 0.88 }
        ];

        syllables.forEach((syl, idx) => {
          const t0 = now + syl.t;
          const t1 = t0 + syl.len;
          const isFinal = idx === syllables.length - 1;

          // Vocal cord buzz (sawtooth + detuned square for classic cartoon villain timbre)
          const oscMain = ctx.createOscillator();
          oscMain.type = 'sawtooth';
          oscMain.frequency.setValueAtTime(syl.fStart, t0);
          if (isFinal) {
            // Classic villain "mu-ha-haaa-haaa!" pitch dive at the end
            oscMain.frequency.linearRampToValueAtTime(syl.fStart * 1.12, t0 + syl.len * 0.35);
            oscMain.frequency.exponentialRampToValueAtTime(syl.fEnd, t1);
          } else {
            oscMain.frequency.exponentialRampToValueAtTime(syl.fEnd, t1);
          }

          const oscSub = ctx.createOscillator();
          oscSub.type = 'square';
          oscSub.frequency.setValueAtTime(syl.fStart * 0.5, t0);
          oscSub.frequency.exponentialRampToValueAtTime(syl.fEnd * 0.5, t1);

          // Formant / mouth resonance filter ("ah" open vowel -> slightly darker on laugh)
          const formant = ctx.createBiquadFilter();
          formant.type = 'bandpass';
          formant.frequency.setValueAtTime(isFinal ? 680 : 860, t0);
          formant.frequency.linearRampToValueAtTime(isFinal ? 460 : 640, t1);
          formant.Q.setValueAtTime(2.6, t0);

          // Breathy air puff for "h" consonant at the start of each laugh syllable
          const puffLen = Math.max(1, Math.floor(ctx.sampleRate * Math.min(0.08, syl.len * 0.45)));
          const puffBuf = ctx.createBuffer(1, puffLen, ctx.sampleRate);
          const puffData = puffBuf.getChannelData(0);
          for (let i = 0; i < puffLen; i++) {
            puffData[i] = (Math.random() * 2 - 1) * (1 - i / puffLen);
          }
          const puffSrc = ctx.createBufferSource();
          puffSrc.buffer = puffBuf;

          const puffFilter = ctx.createBiquadFilter();
          puffFilter.type = 'bandpass';
          puffFilter.frequency.setValueAtTime(1500, t0);
          puffFilter.Q.setValueAtTime(1.4, t0);

          const puffGain = ctx.createGain();
          puffGain.gain.setValueAtTime(0.0001, t0);
          puffGain.gain.linearRampToValueAtTime(0.32, t0 + 0.01);
          puffGain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(0.075, syl.len * 0.42));

          // Syllable envelope (snappy "ha!" attack and clean release)
          const sylGain = ctx.createGain();
          sylGain.gain.setValueAtTime(0.0001, t0);
          sylGain.gain.linearRampToValueAtTime(syl.amp, t0 + 0.018);
          sylGain.gain.setValueAtTime(syl.amp * 0.9, Math.max(t0 + 0.02, t1 - 0.045));
          sylGain.gain.exponentialRampToValueAtTime(0.0001, t1);

          const subGain = ctx.createGain();
          subGain.gain.setValueAtTime(0.34, t0);

          oscMain.connect(formant);
          oscSub.connect(subGain);
          subGain.connect(formant);
          formant.connect(sylGain);
          sylGain.connect(master);

          puffSrc.connect(puffFilter);
          puffFilter.connect(puffGain);
          puffGain.connect(master);

          oscMain.start(t0);
          oscSub.start(t0);
          puffSrc.start(t0);

          oscMain.stop(t1 + 0.02);
          oscSub.stop(t1 + 0.02);
          puffSrc.stop(t0 + Math.min(0.08, syl.len * 0.45) + 0.01);

          created.push(oscMain, oscSub, formant, sylGain, subGain, puffSrc, puffFilter, puffGain);
        });

        bossSoundState.nodes = created;
        bossSoundState.gainNode = master;
        bossSoundState.activeTimer = setTimeout(() => {
          bossSoundState.nodes = [];
          bossSoundState.gainNode = null;
          bossSoundState.activeTimer = null;
        }, (dur + 0.25) * 1000);
      } catch (e) {}
    }

    // Quiet, gentle crackle of lightning when opening "Недельные боссы"
    function playWeekBossLightningSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      stopBossTabSound_();
      try {
        const dur = 1.6;
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.024, now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        master.connect(ctx.destination);

        const sparkOffsets = [0.02, 0.24, 0.56, 0.92, 1.24];
        const createdNodes = [master];

        sparkOffsets.forEach((off, idx) => {
          const t0 = now + off;
          const sparkDur = 0.14 + (idx % 2) * 0.06;

          const bLen = Math.max(1, Math.floor(ctx.sampleRate * sparkDur));
          const b = ctx.createBuffer(1, bLen, ctx.sampleRate);
          const data = b.getChannelData(0);
          for (let i = 0; i < bLen; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bLen * 0.45));
          }

          const src = ctx.createBufferSource();
          src.buffer = b;

          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(1400 + idx * 220, t0);

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(2400 + idx * 350, t0);
          bp.Q.setValueAtTime(1.5, t0);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(0.45 / (1 + idx * 0.12), t0 + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + sparkDur);

          src.connect(hp);
          hp.connect(bp);
          bp.connect(g);
          g.connect(master);

          src.start(t0);
          src.stop(t0 + sparkDur + 0.02);
          createdNodes.push(src, hp, bp, g);
        });

        bossSoundState.nodes = createdNodes;
        bossSoundState.gainNode = master;
        bossSoundState.activeTimer = setTimeout(() => {
          bossSoundState.nodes = [];
          bossSoundState.gainNode = null;
          bossSoundState.activeTimer = null;
        }, (dur + 0.25) * 1000);
      } catch (e) {}
    }

    function setBossViewType(type) {
      const store = ensureBossStore();
      store.viewType = type === 'week' ? 'week' : 'month';
      saveLocalBosses(store);
      const mBtn = document.getElementById('bossTab-month');
      const wBtn = document.getElementById('bossTab-week');
      if (mBtn) mBtn.classList.toggle('active', store.viewType === 'month');
      if (wBtn) wBtn.classList.toggle('active', store.viewType === 'week');
      if (store.viewType === 'week') {
        playWeekBossLightningSound_();
      } else {
        playMonthBossGrowlSound_();
      }
      renderQuests();
    }

    const BOSS_VICTORY_SEEN_KEY = 'rakety_boss_victory_seen_v1';

    function parseDdMmYyyyToDate(dateStr) {
      const m = String(dateStr || '').trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
      if (!m) return null;
      return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    }

    function getDaysSinceDate(dateStr) {
      const d = parseDdMmYyyyToDate(dateStr);
      if (!d || isNaN(d.getTime())) return 999;
      const refStr = getTodayDdMmYyyy();
      const refD = parseDdMmYyyyToDate(refStr) || new Date();
      const t1 = Date.UTC(refD.getFullYear(), refD.getMonth(), refD.getDate());
      const t2 = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
      return Math.floor((t1 - t2) / 86400000);
    }

    function getBossInflictedDamage_(boss, bossType, teamPoints) {
      const totalPts = Math.max(0, Number(teamPoints) || 0);
      if (!boss) return totalPts;

      if (typeof boss.customDamage === 'number' && !isNaN(boss.customDamage) && boss.customDamage >= 0) {
        return Math.max(0, Number(boss.customDamage));
      }

      // Если сервер передал журнал отчётов, здоровье босса считается только по нему.
      // Это исключает баллы, набранные до появления босса, и не позволяет overkill > HP.
      if (state.data && Array.isArray(state.data.bossDamageReports)) {
        return getBossDamageBreakdown_(boss, bossType).total;
      }

      if (typeof boss.baseTeamPoints === 'number' && Number.isFinite(boss.baseTeamPoints)) {
        return Math.max(0, Number((totalPts - boss.baseTeamPoints).toFixed(1)));
      }
      if (bossType === 'week' && typeof boss.weekBaseDamage === 'number' && Number.isFinite(boss.weekBaseDamage)) {
        return Math.max(0, Number((totalPts - boss.weekBaseDamage).toFixed(1)));
      }
      return 0;
    }

    function getBossRemainingHp_(boss, bossType, teamPoints) {
      const bossMax = Math.max(0, Number(boss && boss.hp) || 1000);
      const dmg = Math.min(bossMax, Math.max(0, getBossInflictedDamage_(boss, bossType, teamPoints)));
      return Math.max(0, Number((bossMax - dmg).toFixed(1)));
    }

    function applyRemainingHpOverrideToBoss_(boss, bossType, remainingHpVal, teamPoints) {
      if (!boss) return;
      const bossMax = Math.max(1, Number(boss.hp) || 1000);
      const clampedRem = Math.max(0, Math.min(bossMax, Number(remainingHpVal) || 0));
      const targetDmg = Math.max(0, Number((bossMax - clampedRem).toFixed(1)));
      const totalPts = Math.max(0, Number(teamPoints) || 0);
      boss.customDamage = targetDmg;
      boss.baseTeamPoints = Math.max(0, Number((totalPts - targetDmg).toFixed(1)));
      if (clampedRem > 0) {
        delete boss.defeatedAt;
      } else if (!boss.defeatedAt) {
        boss.defeatedAt = getTodayDdMmYyyy();
      }
    }

    function isBossDefeated(boss, teamPoints) {
      const hp = Number(boss && boss.hp) || 1000;
      const bossType = (boss && boss.type) ? boss.type : (String(boss && boss.id || '').startsWith('week-') ? 'week' : 'month');
      const dmg = getBossInflictedDamage_(boss, bossType, teamPoints);
      const defeated = hp > 0 && dmg >= hp;
      if (defeated && boss && !boss.defeatedAt) {
        boss.defeatedAt = getTodayDdMmYyyy();
        if (state.bossStore) saveLocalBosses(state.bossStore);
      }
      return defeated;
    }

    function getSeenBossVictories() {
      try {
        const raw = local482.getItem(BOSS_VICTORY_SEEN_KEY + ":" + String(getCurrentTgActor().id || "guest"));
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function markBossVictorySeen(bossId) {
      if (!bossId) return;
      const seen = getSeenBossVictories();
      seen[bossId] = getTodayDdMmYyyy();
      try {
        local482.setItem(BOSS_VICTORY_SEEN_KEY + ":" + String(getCurrentTgActor().id || "guest"), JSON.stringify(seen));
      } catch (e) {}
    }

    function getBossMedalForPartner(boss, bossType, partner) {
      const hp = Number(boss && boss.hp) || 0;
      if (hp <= 0) return null;
      const pts = getPartnerBossDamage_(boss, bossType, partner);
      const pct = Math.min(100, (pts / hp) * 100);
      const isWeek = bossType === 'week';
      if (pct > 50) return {
        icon: isWeek ? '⚡' : '👑',
        title: isWeek ? 'Разрушитель босса недели' : 'Разрушитель босса месяца',
        detail: `Твой засчитанный урон составил ${pct.toFixed(1)}% (${pts.toFixed(1)} из ${hp} б.)`
      };
      if (pct >= 20) return {
        icon: isWeek ? '🥈' : '🏅',
        title: isWeek ? 'За участие в победе над недельным боссом' : 'За участие в победе над боссом месяца',
        detail: `Твой засчитанный урон составил ${pct.toFixed(1)}% (${pts.toFixed(1)} из ${hp} б.)`
      };
      return null;
    }

    let victoryQueue = [];
    let currentVictoryBossId = '';

    function checkAndQueueBossVictories() {
      if (!state.data) return;
      const store = ensureBossStore();
      const totalTeamPts = Number(state.data.teamTotalPoints || 0);
      const seen = getSeenBossVictories();
      const myName = getMyParticipantName();
      const allParticipants = state.data.participants || [];
      const myObj = myName ? allParticipants.find(p => p.name === myName) : null;
      const curMonthKey = getCurrentSeasonMonthKey();

      const allEntries = [
        ...(store.monthBosses || []).map(b => ({ boss: b, type: 'month' })),
        ...(store.weekBosses || []).map(b => ({ boss: b, type: 'week' }))
      ];

      const newlyQualified = [];

      allEntries.forEach(({ boss, type }) => {
        if (!boss || !boss.id) return;
        const breakdown = getBossDamageBreakdown_(boss, type);
        const damage = getBossInflictedDamage_(boss, type, totalTeamPts);
        const hpVal = Number(boss.hp) || 1000;
        if (damage < hpVal || hpVal <= 0) return;
        if (!boss.defeatedAt) { boss.defeatedAt = getTodayDdMmYyyy(); saveLocalBosses(store); }

        // Immediately grant deserved boss medals to every partner who earned >=20% or >50% damage
        allParticipants.forEach(part => {
          const m = getBossMedalForPartner(boss, type, part);
          if (m && typeof recordAwardInLedger_ === 'function') {
            recordAwardInLedger_(part.name, {
              key: `${type}_${m.icon === '👑' || m.icon === '⚡' ? 'destroyer' : 'helper'}`,
              title: m.title,
              subtitle: m.detail,
              icon: m.icon,
              isDestroyer: m.icon === '👑' || m.icon === '⚡',
              count: 1,
              monthKey: curMonthKey,
              awardedDate: boss.defeatedAt || getTodayDdMmYyyy(),
              actionsDone: typeof getPartnerTotalActionsCount_ === 'function' ? getPartnerTotalActionsCount_(part) : 0
            });
          }
        });

        const defeatedDate = boss.defeatedAt || getTodayDdMmYyyy();
        const daysPassed = getDaysSinceDate(defeatedDate);
        if (daysPassed < 0 || daysPassed > 30) return;
        if (seen[boss.id]) return;

        const myPts = breakdown.available ? getPartnerBossDamage_(boss, type, myObj) : Number(myObj && myObj.totalPoints) || 0;
        const participated = Boolean(myObj) && (myPts > 0 || (!breakdown.available && isSubmittedToday(myObj)));
        if (!participated) return;

        const cappedDamage = Math.min(hpVal, Math.max(0, damage));
        const totalDamagePct = hpVal > 0 ? ((cappedDamage / hpVal) * 100).toFixed(1) : '100.0';
        const sortedByDamage = [...allParticipants]
          .map(p => ({ partner: p, damage: Number(breakdown.byPartner[String(p.name || '').trim().toLowerCase().replace(/ё/g, 'е')]) || 0 }))
          .sort((a, b) => b.damage - a.damage);
        const topHeroObj = sortedByDamage.length > 0 ? sortedByDamage[0] : null;
        const topHeroName = topHeroObj && topHeroObj.damage > 0
          ? `${topHeroObj.partner.name} (${topHeroObj.damage.toFixed(1)} б.)`
          : 'Команда Ракеты';

        const medal = myObj ? getBossMedalForPartner(boss, type, myObj) : null;
        newlyQualified.push({
          id: boss.id,
          character: bossBook48.card(boss,type),
          name: bossBook48.card(boss,type).name,
          type,
          hp: hpVal,
          damage,
          totalDamagePct,
          topHeroName,
          medal
        });
      });

      if (newlyQualified.length > 0) {
        newlyQualified.forEach(item => { if (!victoryQueue.some(x => x.id === item.id)) victoryQueue.push(item); });
        if (!currentVictoryBossId && !currentBossFailedNoticeKey) showNextBossVictoryModal();
      } else if (!currentVictoryBossId && !currentBossFailedNoticeKey && bossFailedNoticeQueue.length > 0) {
        showNextBossFailedNoticeModal_();
      }
    }

    function styleBossNotice_(modal, won) {
      const box = modal.querySelector('.boss-victory-modal-box');
      box.classList.remove('victory-play','victory-failed');
      const hero=modal.querySelector('.win49');
      hero.replaceChildren();box.scrollTop=0;
      if(won){
        const item=victoryQueue[0],x=item.character||bossBook48.card({},item.type);
        const pic=document.createElement('div');pic.className='disc49';
        pic.innerHTML=bossBook48.portrait(x);
        const photo=pic.querySelector('img');pic.replaceChildren(photo);
        if(!photo.src)pic.style.background='radial-gradient(circle,#845e22,#16263a)';
        const mark=document.createElement('strong');mark.className='stamp49';mark.textContent='ПОБЕЖДЁН';
        const star=document.createElement('i');star.className='star49';star.setAttribute('aria-hidden','true');star.textContent='✦';
        hero.append(pic,star,star.cloneNode(true),mark);
      }
      modal.querySelector('#victoryHeading').textContent = won ? (victoryQueue[0].type==='week'?'✦ Победа недели ✦':'✦ Победа месяца ✦') : '⚔️ Битва завершена';
      modal.querySelector('.victory-trophy-hero').textContent = won ? '🏆' : '⏳';
      modal.querySelector('.primary-btn').textContent = won ? 'Забрать трофей' : '⚔️ Продолжить';
      const confetti = modal.querySelector('.victory-confetti');
      confetti.replaceChildren();
      if (won && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (let i=0;i<44;i++) { const p=document.createElement('i');p.style.setProperty('--dx',(i%2?1:-1)*(12+i%7*9)+'px'); p.style.left=(i*37%100)+'%'; p.style.background=['#fde68a','#f59e0b','#86efac','#fff'][i%4]; p.style.setProperty('--delay',(i%7)*.07+'s'); p.style.setProperty('--drift',((i%5)-2)*24+'px'); confetti.appendChild(p); }
      }
      void box.offsetWidth;
      box.classList.add(won?'victory-play':'victory-failed');
      if (won) { try { tg?.HapticFeedback?.notificationOccurred('success'); } catch (_) {} }
    }

    function showNextBossVictoryModal() {
      const modal = document.getElementById('bossVictoryModal');
      if (!modal) return;
      if (!victoryQueue || victoryQueue.length === 0) {
        currentVictoryBossId = '';
        modal.classList.remove('open');
        if (bossFailedNoticeQueue && bossFailedNoticeQueue.length > 0) {
          showNextBossFailedNoticeModal_();
          return;
        }
        modal.classList.remove('open');
        checkAndShowNewAwardPopups();
        return;
      }

      const item = victoryQueue[0];
      currentVictoryBossId = item.id;

      const titleEl = document.getElementById('victoryBossTitle');
      const phraseEl = document.getElementById('victoryBossPhrase');
      const statsEl = document.getElementById('victoryBattleStats');
      const medalBoxEl = document.getElementById('victoryMedalBox');

      if (titleEl) titleEl.textContent = item.name;
      if (phraseEl) {
        const id=item.character?.description && item.character.id;
        phraseEl.textContent=item.character?.name==='Твоя лень'?'Пульт отложен, золотая ракета снова на старте! Команда, вы победили Лень и сдержали обещание, которое дали себе.':item.character?.name==='Барон Полночь'?'Часы снова идут, куранты бьют двенадцать! Вы вернули золотую ракету на ёлку и спасли праздник. С Новым годом, команда!':item.character?.name==='Наглый таксист'?'Счётчик обнулён! Таксист довёз всю команду до отеля по честной цене. Чемоданы в номер — и на пляж!':id==='guard'?'Граница открыта! Вместе вы одолели пограничника. Пора на посадку, команда!':id==='clerk'?'Заявление нашлось, паспорт в руках! Поздравляем, команда, вы сделали это вместе!':'Вы справились вместе! Каждое действие приближало команду к победе. Поздравляем!';
      }
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="victory-stat-pill">
            <div class="victory-stat-lbl">Общий урон</div>
            <div class="victory-stat-val">${escapeHtml(String(item.totalDamagePct))}% (${item.damage} б.)</div>
          </div>
          <div class="victory-stat-pill">
            <div class="victory-stat-lbl">Главный герой</div>
            <div class="victory-stat-val">🦸 ${escapeHtml(item.topHeroName)}</div>
          </div>
        `;
      }

      if (medalBoxEl) {
        if (item.medal) {
          medalBoxEl.style.display = 'block';
          medalBoxEl.innerHTML = `
            <div class="victory-medal-header">Твоя медаль</div>
            <div class="victory-medal-title">${item.medal.icon} ${escapeHtml(item.medal.title)} ×1</div>
            <div class="victory-medal-desc">${escapeHtml(item.medal.detail)}</div>
          `;
        } else {
          medalBoxEl.style.display = 'block';
          medalBoxEl.innerHTML = `
            <div class="victory-medal-header">Награда за битву</div>
            <div class="victory-medal-title">🏆 Командный кубок победы</div>
            <div class="victory-medal-desc">Для именной медали нужен личный урон от 20% здоровья босса.</div>
          `;
        }
      }

      modal.classList.add('open');
      styleBossNotice_(modal, true);
    }

    function dismissBossVictoryModal() {
      if (currentBossFailedNoticeKey) {
        markBossFailedNoticeSeen_(currentBossFailedNoticeKey);
        currentBossFailedNoticeKey = '';
        if (bossFailedNoticeQueue && bossFailedNoticeQueue.length > 0) {
          bossFailedNoticeQueue.shift();
        }
        showNextBossVictoryModal();
        return;
      }
      if (currentVictoryBossId) {
        markBossVictorySeen(currentVictoryBossId);
      }
      if (victoryQueue && victoryQueue.length > 0) {
        victoryQueue.shift();
      }
      showNextBossVictoryModal();
    }

    const monthArt47 = (() => {
      const byId=id=>document.getElementById('art47'+id);
      const original='boss-kz.webp';
      let rev='',src=original,ready=true,draft='',saving=false,loading=false,generation=0;
      const note=t=>byId('Status').textContent=t;
      function paint(){
        document.querySelectorAll('[data-month-portrait]').forEach(img=>{if(img.getAttribute('src')!==src)img.src=src;});
        byId('Preview').src=draft||src;
        byId('Choose').disabled=saving;
        byId('Reset').disabled=saving||!rev;
        byId('Save').hidden=byId('Cancel').hidden=!draft;
        byId('Save').disabled=byId('Cancel').disabled=saving;
      }
      async function receive(next){
        if(saving||typeof next!=='string')return;
        if(next!==rev){
          generation++;rev=next;loading=false;ready=!rev;src=original;
          if(draft){draft='';note('Картинка обновилась. Выбери файл заново.');}
          paint();
        }
        if(!rev||loading||ready)return;
        loading=true;
        const id=++generation;
        try{
          const r=await postAppAction_('get_boss_art47',{});
          if(id!==generation)return;
          if(r.rev && !/^data:image\/jpeg;base64,/.test(r.image))throw Error();
          rev=r.rev;src=r.image||original;ready=true;paint();
        }catch{if(id===generation)note('Не удалось загрузить новую картинку. Пока показываем пограничника.');}
        finally{if(id===generation)loading=false;}
      }
      function view(button){
        const d=byId('Dialog');
        const img=button?.querySelector('img');
        if(!img?.getAttribute('src')||!d?.isConnected){showToast('Портрет пока недоступен');return}
        byId('Large').src=img.src;
        byId('Title').textContent=button.dataset.caption||'Босс месяца';
        byId('Story').textContent=button.dataset.story||'';
        if(!d.open)d.showModal();
      }
      async function select(){
        const file=byId('File').files[0];byId('File').value='';
        if(!file||saving)return;
        saving=true;paint();note('Готовлю предпросмотр…');
        try{draft=await encodeBoss47(file);note('Предпросмотр. Нажми «Сохранить», чтобы обновить картинку для команды.');}
        catch{draft='';note('Выбери JPG, PNG или WebP до 20 МБ.');}
        finally{saving=false;paint();}
      }
      async function save(reset){
        if(saving||(!reset&&!draft))return;
        if(reset&&!confirm('Вернуть пограничника для всей команды?'))return;
        saving=true;generation++;loading=false;note('Сохраняю…');paint();
        try{
          const r=await callAdminAction('admin_boss_art47',{revision:rev,reset,image:reset?'':draft});
          if(!r||typeof r.rev!=='string')throw Error('Не удалось сохранить картинку.');
          rev=r.rev;src=reset?original:draft;draft='';ready=true;
          note(reset?'Пограничник возвращён.':'Картинка сохранена для всей команды.');
        }catch(e){note('Не сохранено. '+e.message);}
        finally{saving=false;paint();}
      }
      byId('File').onchange=select;
      byId('Choose').onclick=()=>byId('File').click();
      byId('Cancel').onclick=()=>{draft='';note('');paint();};
      byId('Save').onclick=()=>save(false);
      byId('Reset').onclick=()=>save(true);
      byId('Dialog').onclick=e=>{if(e.target===byId('Dialog'))byId('Dialog').close();};
      return {view,receive,get src(){return src;}};
    })();
    async function encodeBoss47(file){
        if(file.size>20*1024*1024||!/^image\/(png|jpeg|webp)$/i.test(file.type)){throw Error('Выбери JPG, PNG или WebP до 20 МБ.');}
        const url=URL.createObjectURL(file);

        try{
          const img=new Image();
          await new Promise((ok,fail)=>{img.onload=ok;img.onerror=fail;img.src=url;});
          const cv=document.createElement('canvas'),ctx=cv.getContext('2d');
          for(const [side,q] of [[1200,.88],[960,.82],[760,.76],[600,.68]]){
            const f=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight));
            cv.width=Math.max(1,Math.round(img.naturalWidth*f));cv.height=Math.max(1,Math.round(img.naturalHeight*f));
            ctx.fillStyle='#102738';ctx.fillRect(0,0,cv.width,cv.height);ctx.drawImage(img,0,0,cv.width,cv.height);
            const data=cv.toDataURL('image/jpeg',q);
            if(data.startsWith('data:image/jpeg;base64,') && data.length<=480000){
              return data;
            }
          }
          throw Error('Попробуй другое фото');
        }finally{URL.revokeObjectURL(url);}
    }
    const bossBook48=(()=>{
      const $=s=>document.getElementById('book48'+s);
      const built=[
        {id:'guard',name:'Злой пограничник',description:'Билеты куплены, гостиница забронирована, до вылета совсем чуть-чуть. Но злой пограничник отказывается выпускать тебя из страны! Сможешь победить его и отправиться в отпуск?'},
        {id:'clerk',name:'Злая сотрудница',description:'Злая сотрудница госучреждения потеряла твоё заявление на оформление паспорта и даже не собирается его искать. Давай вместе дадим ей «втык» за бумажную волокиту! Победи её, найди заявление и забери свой паспорт.'}
      ];
      const taxi={id:'taxi477',name:'Наглый таксист',description:'Добро пожаловать в Анталью! Чемоданы в багажнике, кондиционер работает, до отеля рукой подать. Но такси ещё не тронулось, а на счётчике уже 9 999 лир! «Для тебя, друг, особая цена», — подмигивает водитель. Собери команду, добейся, чтобы таксист обнулил счётчик, и доберись до отеля по честному тарифу!'};
      const lazy={id:'lazy478',name:'Твоя лень',description:'«Ещё одну серию — и точно за работу!» Узнаёшь этот голос? Твоя лень уже устроилась на диване и спрятала золотую ракету под подушку. Встречи она перенесла на завтра, а новый статус — на какой-нибудь понедельник. Перехвати пульт! Отправь приглашение, проведи встречу и вместе с командой верни ракету на старт. Каждое действие отнимает у Лени силы!'};
      const baron={id:'baron478',name:'Барон Полночь',description:'До Нового года осталась минута, а стрелки замерли. Барон Полночь украл с ёлки золотую ракету и запер праздничное настроение в карманных часах! «Начнёшь после праздников», — шепчет он. Не дай ему испортить Новый год! Каждое действие команды запускает одну шестерёнку. Верните ракету на ёлку и заставьте куранты пробить двенадцать!'};
      const skeptic={id:'skeptic489',name:'Скептик',description:'Он работает на заводе шесть дней в неделю, живёт от зарплаты до зарплаты и не верит, что можно построить бизнес из дома. Твою презентацию он слушает с презрительной ухмылкой. Его оружие — сомнения и негатив. Не спорь о доходах и не обещай лёгких денег: докажи уверенность знаниями, профессионализмом и реальными действиями. Объединяйтесь, набирайте баллы и победите скептицизм как можно скорее!'};
      const presets=[taxi,lazy,baron,skeptic];
      const files=new Map([[taxi.id,'boss-taxi.webp'],[lazy.id,'boss-lazy.webp'],[baron.id,'boss-baron.webp'],[skeptic.id,'boss-skeptic.webp']]);
      const norm=name=>String(name||'').trim().toLowerCase();
      let config={items:[],weeks:{},rev:''},editing='',pending='',busy=false,dirty=false;
      const missing={id:'missing479',name:'Босс недели',description:'Карточка временно недоступна. Обнови приложение, чтобы повторить загрузку.'};
      function normalizeBook(next){
        if(!next||!Array.isArray(next.items)||!next.weeks||typeof next.weeks!=='object'||Array.isArray(next.weeks))return null;
        const items=next.items.filter(x=>x&&typeof x.id==='string'&&x.id&&typeof x.name==='string'&&x.name.trim());
        const day=next.monday;
        const monday=typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&new Date(day).getUTCDay()===1?day:undefined;
        if(items.length!==next.items.length)recovery475.error('База боссов · неполная карточка',new TypeError());
        return {...next,items,monday};
      }
      const cache=new Map(),fetches=new Set();
      const monday=()=>config.monday||getMondayWeekKey();
      const date=(day,n)=>new Date(Date.parse(day)+n*86400000).toISOString().slice(0,10);
      const format=day=>day.split('-').reverse().join('.');
      const range=day=>format(day)+' – '+format(date(day,6));
      const all=()=>[...new Map([...built,...presets.filter(p=>!config.items.some(x=>norm(x.name)===norm(p.name))),...config.items].map(x=>[x.id,x])).values()];
      const get=id=>all().find(x=>x.id===id);
      function card(b,kind,day){
        const explicit=b.cardId&&get(b.cardId);if(explicit)return explicit;
        const week=day||b.weekKey||monday();
        const scheduled=kind==='week'&&config.weeks[week];
        const base=get(scheduled||(kind==='week'?'clerk':'guard'));
        if(!base)return missing;
        const custom=String(b.name||'').trim();
        if(kind==='month'&&custom){
          const matched=all().find(x=>norm(x.name)===norm(custom));
          if(matched)return matched;
          if(!/^(босс месяца|месячный босс|пограничник казахстана|босс)$/i.test(custom))return {...base,name:custom,description:''};
        }
        if(!scheduled&&custom&&!/^(month|week)-(1|\d{4}-\d{2}(-\d{2})?)$/.test(b.id||'')&&!/^(босс месяца|месячный босс|недельный босс|босс недели|пограничник казахстана|босс)$/i.test(custom)&&custom!==base.name)
          return {...base,name:custom,description:''};
        return base;
      }
      function image(x){
        if(x.id==='guard')return monthArt47.src;
        if(files.has(x.id))return files.get(x.id);
        if(!x.art)return 'boss-clerk.webp';
        if(!cache.has(x.art)&&!fetches.has(x.art)){
          fetches.add(x.art);
          postAppAction_('get_boss_picture48',{cardId:x.id}).then(r=>{
            if(r.art!==x.art||!/^data:image\/jpeg;base64,/.test(r.image))return;
            cache.set(x.art,r.image);
            document.querySelectorAll('[data-picture48]').forEach(i=>{
              if(i.dataset.picture48===x.art){i.src=r.image;i.hidden=false;i.parentElement.disabled=false;}
            });
          }).catch(()=>{}).finally(()=>fetches.delete(x.art));
        }
        return cache.get(x.art)||'';
      }
      function portrait(x){
        if(!x||x===missing||x.id===missing.id)return '';
        const src=image(x);
        return '<button type="button" class="monthPortrait47" aria-label="Увеличить портрет · '+escapeHtml(x.name)+'" data-caption="'+escapeHtml(x.name)+'" data-story="'+escapeHtml(x.description)+'" onclick="monthArt47.view(this)" '+(src?'':'disabled')+'><img '+(x.id==='guard'?'data-month-portrait':'')+' data-picture48="'+escapeHtml(x.art||'')+'" '+(src?'src="'+src+'"':'hidden')+' alt="Портрет босса"><span aria-hidden="true">⤢</span></button>';
      }
      function selectWeek(){
        $('Pick').querySelector('option[disabled][value=""]')?.remove();
        const id=config.weeks[$('Week').value];
        $('Pick').value=id||'clerk';
        if(id&&!get(id)){
          const placeholder=new Option('Карточка недоступна · выбери замену','');
          placeholder.disabled=true;$('Pick').add(placeholder,0);$('Pick').value='';
        }
        $('Clear').hidden=!id;
        $('Assign').textContent=id?'Изменить назначение':'Назначить на неделю';
      }
      function draw(){
        if(!$('').open)return;
        const old=$('Week').value;
        $('Cards').replaceChildren();$('Plans').replaceChildren();$('Pick').replaceChildren();$('Week').replaceChildren();
        for(const x of all()){
          const row=document.createElement('div');row.className='row48';
          row.innerHTML=portrait(x)+'<div><b>'+escapeHtml(x.name)+'</b><small>'+escapeHtml(x.description)+'</small></div>';
          const edit=document.createElement('button');edit.type='button';edit.className='secondary-btn';edit.textContent='Изменить';edit.onclick=()=>begin(x);
          const month=document.createElement('button');
          month.type='button';month.className='secondary-btn';month.textContent='Выбрать текущего босса';
          month.onclick=()=>{
            if(busy||dirty){showToast('Сначала заверши редактирование карточки');return}
            document.getElementById('adminBossTypeSelect').value='month';
            renderAdminBossManager(true);
            bossAdminSelectCard494_(x.id);
            document.getElementById('adminBossCard494').scrollIntoView({block:'center'});
            showToast('Проверь HP и назначь на текущий или следующий месяц.');
          };
          row.lastChild.append(edit,month);$('Cards').append(row);
          $('Pick').add(new Option(x.name,x.id));
        }
        for(let i=0;i<=52;i++){
          const day=date(monday(),i*7),key=config.weeks[day],chosen=get(key)||(key?missing:null);
          $('Week').add(new Option((i===0?'Сейчас · ':i===1?'Следующая · ':'')+range(day)+(chosen?' ✓':''),day));
          if(!chosen)continue;
          const link=document.createElement('button');link.type='button';link.className='secondary-btn';
          link.textContent=range(day)+' · '+(chosen===missing?'Карточка недоступна':chosen.name);
          link.onclick=()=>{$('Week').value=day;selectWeek();$('Week').focus();};
          $('Plans').append(link);
        }
        $('Week').value=old>=monday()?old:date(monday(),7);
        selectWeek();
      }
      function receive(next){
        if(busy)return;
        next=normalizeBook(next);
        if(!next)return;
        const changed=config.rev!==next.rev||config.monday!==next.monday;
        if(changed&&dirty){$('Status').textContent='База обновлена другим администратором. Открой карточку заново.';cancel();}
        config=next;if(changed)draw();
      }
      function cancel(){dirty=false;pending='';$('Edit').hidden=true;$('File').value='';}
      function begin(x){
        if(busy)return;
        cancel();dirty=true;editing=x?.id||'';
        $('Name').value=x?.name||'';$('Story').value=x?.description||'';
        $('Upload').hidden=editing==='guard';
        $('Preview').hidden=true;
        $('Status').textContent=editing==='guard'?'Портрет пограничника меняется в блоке «Портрет босса месяца».':'';
        $('Edit').hidden=false;$('Name').focus();
      }
      function lock(value){
        busy=value;
        for(const id of ['Assign','Clear','New','Edit','Pick','Week'])$(id).disabled=value;
      }
      async function save(command,cardId){
        if(busy)return;
        const week=$('Week').value;
        const data={command,cardId,revision:config.rev,week};
        if(command==='edit'){
          Object.assign(data,{title:$('Name').value.trim(),story:$('Story').value.trim(),image:pending});
          if(!data.title||!data.story||(!cardId&&!pending)){showToast('Заполни имя, историю и выбери портрет');return;}
        }else if(dirty){showToast('Сначала сохрани персонажа или нажми «Отмена»');return;}
        lock(true);$('Status').textContent='Сохраняю…';
        try{
          // Save the preset as a regular card before using its server-issued ID.
          const preset=presets.find(x=>x.id===cardId);
          if(preset){
            let image=data.image;
            if(!image){
              const res=await fetch(files.get(preset.id));
              if(!res.ok)throw Error('Не удалось загрузить портрет персонажа. Повтори попытку.');
              image=await encodeBoss47(await res.blob());
            }
            const created=await callAdminAction('admin_boss_book48',{
              ...data,command:'edit',cardId:'',title:data.title||preset.name,story:data.story||preset.description,image
            });
            const updated=normalizeBook(created?.book);
            const saved=updated?.items.find(x=>!config.items.some(y=>y.id===x.id));
            if(!saved)throw Error('Нет подтверждения сохранения карточки. Обнови базу.');
            config=updated;cancel();draw();$('Pick').value=saved.id;
            if(command==='edit'){
              $('Status').textContent='Персонаж сохранён.';showToast($('Status').textContent);return;
            }
            data.cardId=saved.id;data.revision=config.rev;
          }
          const r=await callAdminAction('admin_boss_book48',data);
          const updated=normalizeBook(r?.book);
          if(!updated)throw Error('Нет подтверждения от сервера');
          config=updated;cancel();draw();renderQuests();renderAdminBossManager(true);
          $('Status').textContent=command==='edit'?'Персонаж сохранён.':(cardId?'Назначено · ':'Назначение снято · ')+range(week);
          showToast($('Status').textContent);
        }catch(e){$('Status').textContent=e.message;showToast(e.message);}
        finally{lock(false);}
      }
      $('').ontoggle=draw;$('Week').onchange=selectWeek;
      $('New').onclick=()=>begin(null);$('Cancel').onclick=cancel;
      $('File').onchange=async()=>{
        const f=$('File').files[0];if(!f)return;
        lock(true);pending='';$('Preview').hidden=true;
        try{pending=await encodeBoss47(f);$('Preview').src=pending;$('Preview').hidden=false;}
        catch(e){$('File').value='';showToast(e.message);}
        finally{lock(false);}
      };
      $('Save').onclick=()=>save('edit',editing);
      $('Assign').onclick=()=>{
        if(!get($('Pick').value)){showToast('Выбери персонажа для этой недели');return}
        save('assign',$('Pick').value);
      };
      $('Clear').onclick=()=>save('assign','');
      return {card,portrait,monday,date,receive,all,get};
    })();
    function bossEmptyState494_(total,defeated,mode,awaiting=false){
      if(total===0||awaiting)return {title:mode==='week'?'Босс недели ещё не появился':'Босс месяца ещё не появился',note:'Следи за заданиями — новый босс появится после назначения.'};
      if(defeated===total)return {title:'🎉 Все боссы этого раздела побеждены!',note:mode==='week'?'Победа! Следующий бой начнётся в понедельник.':'Команда победила босса месяца!'};
      return null;
    }
    function renderQuests() {
      if (!state.data) return;
      const store = ensureBossStore();
      const mode = store.viewType === 'week' ? 'week' : 'month';
      const list = mode === 'week' ? store.weekBosses : store.monthBosses;
      const damage = Number(state.data.teamTotalPoints || 0);
      const myName = getMyParticipantName();
      const myObj = myName ? (state.data.participants || []).find(p => p.name === myName) : null;

      const activeBosses = list.filter(b => !isBossDefeated(b, damage));
      const defeatedBosses = list.filter(b => isBossDefeated(b, damage));

      const activeContainer = document.getElementById('activeBossesContainer');
      if (activeContainer) {
        if (activeBosses.length === 0) {
          const message=state.badBoss475?{title:'Список боссов недоступен',note:'Обнови приложение.'}:bossEmptyState494_(list.length,defeatedBosses.length,mode,mode==='week'?store.awaitingWeek:store.awaitingMonth);
          activeContainer.innerHTML='<div class="card"><div class="card-title">'+escapeHtml(message.title)+'</div><div class="admin-note" style="margin-bottom:0">'+escapeHtml(message.note)+'</div></div>';
        } else {
          activeContainer.innerHTML = activeBosses.map(b => {
            const bossMax = Math.max(0, Number(b.hp) || 1000);
            const bossDamage = getBossInflictedDamage_(b, mode, damage);
            const effectiveDamage = Math.min(bossMax, Math.max(0, bossDamage));
            const remainingHp = getBossRemainingHp_(b, mode, damage);
            // Личный вклад — только урон этого участника по текущему боссу,
            // а не его общий накопленный рейтинг за всё время.
            const bossBreakdown = getBossDamageBreakdown_(b, mode);
            const myBossContribution = myObj && bossBreakdown.available
              ? getPartnerBossDamage_(b, mode, myObj)
              : null;
            const myBossContributionText = myBossContribution === null
              ? '—'
              : `${Number(myBossContribution.toFixed(1))} б.`;
            const hpPctLeft = bossMax > 0 ? Math.max(0, Math.min(100, Math.round((remainingHp / bossMax) * 100))) : 0;
            const badgeText = mode === 'week' ? '⚡ Босс недели' : '⚔️ Босс месяца';
            const character=bossBook48.card(b,mode);
            const portrait=bossBook48.portrait(character);
            return `
              <div class="boss-card monthCard47 ${mode==='week'?'week48':''}">
                <div class="boss-header">
                  ${portrait}
                  <div>
                    <div class="boss-badge">${badgeText}</div>
                    <div class="boss-name">${escapeHtml(character.name)}</div>
                  </div>
                </div>

                ${character.description?'<p class="bossStory48">'+escapeHtml(character.description)+'</p>':''}
                <div class="boss-hp-wrap">
                  <div class="boss-hp-meta">
                    <span>Осталось здоровья (HP)</span>
                    <span class="boss-hp-nums">${remainingHp} / ${bossMax} б.</span>
                  </div>
                  <div class="boss-hp-track">
                    <div class="boss-hp-fill" style="width:${hpPctLeft}%"></div>
                  </div>
                </div>

                <div class="boss-stats-grid">
                  <div class="boss-stat-box">
                    <div class="boss-stat-val">${effectiveDamage} б.</div>
                    <div class="boss-stat-lbl">Урон команды</div>
                  </div>
                  <div class="boss-stat-box">
                    <div class="boss-stat-val">${myBossContributionText}</div>
                    <div class="boss-stat-lbl">Твой вклад</div>
                  </div>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      const combinedDefeated = [
        ...(store.monthBosses || []).filter(b => isBossDefeated(b, damage)).map(b => ({ boss: Object.assign({}, b, { type: 'month' }), kindLabel: '🗓️ Босс месяца' })),
        ...(store.weekBosses || []).filter(b => isBossDefeated(b, damage)).map(b => ({ boss: Object.assign({}, b, { type: 'week' }), kindLabel: '⚡ Недельный босс' }))
      ];
      for(const b of store.history||[]){
        if(!b.defeatedAt||combinedDefeated.some(x=>x.boss.id===b.id&&x.boss.type===b.type))continue;
        combinedDefeated.push({boss:b,kindLabel:b.type==='week'?'⚡ Недельный босс':'🗓️ Босс месяца'});
      }

      const defeatedCountEl = document.getElementById('defeatedBossCount');
      const defeatedListEl = document.getElementById('defeatedBossesList');
      if (defeatedCountEl) defeatedCountEl.textContent = String(combinedDefeated.length);
      if (defeatedListEl) {
        if (combinedDefeated.length === 0) {
          defeatedListEl.innerHTML = `<div style="color:var(--text-muted);font-size:13px;">Пока нет побеждённых боссов</div>`;
        } else {
          defeatedListEl.innerHTML = combinedDefeated.map(({ boss: b, kindLabel }) => {
            const dDate = b.defeatedAt ? ` · Побеждён ${b.defeatedAt}` : ' · Побеждён';
            return `
              <div class="boss-list-item is-defeated">
                ${bossBook48.portrait(bossBook48.card(b,b.type||'month'))}
                <div>
                  <div class="boss-list-title">🏆 ${escapeHtml(bossBook48.card(b,b.type||'month').name)}</div>
                  <div class="boss-list-sub">${escapeHtml(kindLabel)}${escapeHtml(dDate)} · Цель: ${Number(b.hp) || 1000} б.</div>
                </div>
                <span class="points-pill">Победа</span>
              </div>
            `;
          }).join('');
        }
      }

      populateTeamGoalActionSelect();
    renderAdminBossManager();
    renderAdminRoleBadgesManager();
      renderCustomQuests();
    }

    let bossFormDirty494_=false,bossFormScope494_='';
    function bossAdminKind494_(){return document.getElementById('adminBossTypeSelect').value==='week'?'week':'month'}
    function bossAdminList494_(){const s=ensureBossStore();return bossAdminKind494_()==='week'?s.weekBosses:s.monthBosses}
    function bossAdminTarget494_(){const id=document.getElementById('adminBossTarget494').value;return bossAdminList494_().find(b=>b.id===id)||null}
    function bossAdminCard494_(){const id=document.getElementById('adminBossCard494').value;return bossBook48.get(id)||null}
    function bossAdminName494_(){return String(document.getElementById('adminBossNameInput').value||'').trim()}
    function bossAdminUpdate494_(){
      const target=bossAdminTarget494_(),card=bossAdminCard494_(),name=bossAdminName494_();
      const different=target&&(name!==bossBook48.card(target,bossAdminKind494_()).name||(card&&target.cardId&&card.id!==target.cardId));
      const btn=document.getElementById('adminSaveBossBtn');
      btn.textContent=target?(different?'🚀 Заменить босса':'💾 Сохранить изменения'):'🚀 Назначить босса';
      const preview=document.getElementById('adminBossPreview494');preview.innerHTML=card?bossBook48.portrait(card)+'<div><b>'+escapeHtml(card.name)+'</b><small>'+escapeHtml(card.description||'')+'</small></div>':'';
      preview.hidden=!card;
    }
    function bossAdminFillTarget494_(){
      const target=bossAdminTarget494_(),card=target?bossBook48.card(target,bossAdminKind494_()):null;
      const name=card?.name||'';
      const matched=target&&(bossBook48.get(target.cardId)||bossBook48.all().find(x=>x.name===name));
      document.getElementById('adminBossCard494').value=matched?.id||'';
      document.getElementById('adminBossNameInput').value=name;
      document.getElementById('adminBossHpInput').value=target?.hp||1000;
      document.getElementById('adminBossRemainingHpInput').value='';
      bossFormDirty494_=false;bossAdminUpdate494_();
    }
    function bossAdminSelectCard494_(id){
      const select=document.getElementById('adminBossCard494');if(id!==undefined)select.value=id;
      const card=bossAdminCard494_();if(card)document.getElementById('adminBossNameInput').value=card.name;
      else document.getElementById('adminBossNameInput').focus();
      bossFormDirty494_=true;bossAdminUpdate494_();
    }
    function bossAdminNameChanged494_(){
      const selected=bossBook48.all().find(x=>x.name.toLowerCase()===bossAdminName494_().toLowerCase());
      document.getElementById('adminBossCard494').value=selected?.id||'';
      bossFormDirty494_=true;bossAdminUpdate494_();
    }
    function renderAdminBossManager(changeType=false) {
      const container=document.getElementById('adminBossesList');if(!container)return;
      const store=ensureBossStore(),kind=bossAdminKind494_(),list=kind==='week'?store.weekBosses:store.monthBosses;
      const damage=Number(state.data?.teamTotalPoints||0),scope=kind+'|'+String(store.rev||'');
      document.getElementById('art47Panel').hidden=kind==='week';
      document.getElementById('adminBossPlanPanel494').hidden=kind!=='month';
      const ready=validBossStore494_(store)&&!state.badBoss475&&(kind==='week'||store.monthReady);
      for(const id of ['adminSaveBossBtn','adminAddBossBtn','adminBossPlan494','adminBossPlanClear494'])document.getElementById(id).disabled=!ready||bossStoreWrite494_;
      const pick=document.getElementById('adminBossCard494'),oldCard=pick.value;
      const options=[new Option('Свой персонаж / название',''),...bossBook48.all().map(b=>new Option(b.name,b.id))];
      pick.replaceChildren(...options);if([...pick.options].some(o=>o.value===oldCard))pick.value=oldCard;
      const target=document.getElementById('adminBossTarget494'),oldTarget=target.value;
      target.replaceChildren(...(list.length?list.map(b=>new Option(bossBook48.card(b,kind).name+' · '+(isBossDefeated(b,damage)?'Побеждён':'Активен'),b.id)):[new Option('Босс ещё не появился','')]));
      if(list.some(b=>b.id===oldTarget)&&!changeType)target.value=oldTarget;
      else target.value=(list.find(b=>!isBossDefeated(b,damage))||list[0])?.id||'';
      if(changeType||(!bossFormDirty494_&&scope!==bossFormScope494_)){bossAdminFillTarget494_();bossFormScope494_=scope;}
      else if(bossFormDirty494_&&!list.some(b=>b.id===oldTarget)&&oldTarget){bossFormDirty494_=false;bossAdminFillTarget494_();bossFormScope494_=scope;}
      const active=list.find(b=>!isBossDefeated(b,damage));
      document.getElementById('adminBossCurrentPill').textContent=active?getBossRemainingHp_(active,kind,damage)+' / '+active.hp+' HP':(list.length&&!(kind==='week'?store.awaitingWeek:store.awaitingMonth)?'Победа':'Не назначен');
      const plan=store.monthPlan,period=store.monthKey||state.data?.seasonMonth490||getCurrentSeasonMonthKey();
      const next=new Date(Date.UTC(+period.slice(0,4),+period.slice(5,7),1)).toISOString().slice(0,7);
      document.getElementById('adminBossPlanStatus494').textContent=plan?formatSeasonMonthLabel(plan.monthKey)+': '+plan.name+' · '+plan.hp+' HP':formatSeasonMonthLabel(next)+': не назначен. В новом месяце прежний босс не повторится.';
      document.getElementById('adminBossPlanClear494').hidden=!plan;
      document.getElementById('adminBossSaveStatus494').textContent=!ready?(state.badBoss475?'Список пока недоступен. Обнови приложение.':kind==='month'?'Дождись подтверждения сброса месяца.':'Загружаем настройки…'):'';
      if(!list.length){container.innerHTML='<div class="admin-note">Босс ещё не появился.</div>';return}
      container.innerHTML=list.map(b=>{
        const won=isBossDefeated(b,damage);
        return '<div class="boss-list-item '+(won?'is-defeated':'is-active')+'"><div><div class="boss-list-title">'+escapeHtml(bossBook48.card(b,kind).name)+' '+(won?'🏆':'⚔️')+'</div><div class="boss-list-sub">HP: '+getBossRemainingHp_(b,kind,damage)+' / '+b.hp+' · '+(won?'Побеждён':'Активен')+'</div></div><div class="boss-action-row"><button type="button" class="secondary-btn" data-boss-edit494="'+escapeHtml(b.id)+'">✏️</button><button type="button" class="boss-del-btn" data-boss-remove494="'+escapeHtml(b.id)+'">🗑️ Убрать</button></div></div>';
      }).join('');
      for(const btn of container.querySelectorAll('[data-boss-edit494]'))btn.onclick=()=>{target.value=btn.dataset.bossEdit494;bossAdminFillTarget494_();target.scrollIntoView({block:'center'});};
      for(const btn of container.querySelectorAll('[data-boss-remove494]')){btn.disabled=!ready||bossStoreWrite494_;btn.onclick=()=>adminRemoveBoss(kind,btn.dataset.bossRemove494);}
    }
    function adminRemoveBoss(kind,id) {
      const store=ensureBossStore(),q=kind==='week'?'weekBosses':'monthBosses',target=store[q].find(b=>b.id===id);
      if(!target||!validBossStore494_(store))return;
      const revision=store.rev;
      openAdminConfirm({title:'🗑️ Убрать босса?',text:'Убрать «'+escapeHtml(bossBook48.card(target,kind).name)+'»? Удаление активного босса не считается победой.',confirmLabel:'Убрать',danger:true,onConfirm:async()=>{
        try{
          const current=ensureBossStore();if(current.rev!==revision)throw Error('Список изменился. Обнови приложение.');
          const candidate=JSON.parse(JSON.stringify(current)),removed=candidate[q].find(b=>b.id===id);
          if(!removed)throw Error('Босс уже убран');
          if(isBossDefeated(removed,Number(state.data?.teamTotalPoints||0)))bossRememberWin494_(candidate,removed,kind);
          candidate[q]=candidate[q].filter(b=>b.id!==id);
          candidate[kind==='week'?'awaitingWeek':'awaitingMonth']=!candidate[q].some(b=>!isBossDefeated(b,Number(state.data?.teamTotalPoints||0)));
          candidate[kind==='week'?'activeWeekId':'activeMonthId']=candidate[q][0]?.id||'';
          await commitBossStore494_(candidate);
          bossFormDirty494_=false;renderQuests();renderAdminBossManager(true);showToast('🗑️ Босс убран');
        }catch(e){showToast('⚠️ '+e.message)}
      }});
    }

