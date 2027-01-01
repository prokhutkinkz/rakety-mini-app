    // ==================== СОЦСЕТИ ПАРТНЁРА (TG АВТО, INSTAGRAM И WHATSAPP) ====================
    const PARTNER_SOCIALS_KEY = 'rakety_partner_socials_v1';
    let activeSocialBindPlatform = '';
    let activeSocialBindPartnerKey = '';

    function loadPartnerSocialsMap() {
      try {
    const raw = local482.getItem(PARTNER_SOCIALS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
    return {};
      }
    }

    function savePartnerSocialsMap(map) {
      try {
    local482.setItem(PARTNER_SOCIALS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function normalizePartnerSocialKey_(name) {
      return String(name || '').trim().toLowerCase().replace(/ё/g, 'е');
    }

    function getPartnerSocialData(partner) {
      const key = normalizePartnerSocialKey_(partner && partner.name);
      const serverMap = (state.data && state.data.partnerSocials && typeof state.data.partnerSocials === 'object')
        ? state.data.partnerSocials
        : {};
      const serverEntry = (key && serverMap[key] && typeof serverMap[key] === 'object') ? serverMap[key] : {};
      const localMap = loadPartnerSocialsMap();
      const localEntry = (key && localMap[key] && typeof localMap[key] === 'object') ? localMap[key] : {};

      // Also check if any entry in serverMap or localMap matches this partner's bound Telegram username
      let tgMatchedIg = '';
      let tgMatchedWa = '';
      const boundTg = getBoundTg(partner);
      if (boundTg && Array.isArray(state.data && state.data.participants)) {
    const sameTgPartners = state.data.participants.filter(p => getBoundTg(p) === boundTg);
    for (const sp of sameTgPartners) {
          const spKey = normalizePartnerSocialKey_(sp && sp.name);
          const sObj = (spKey && serverMap[spKey]) || {};
          const lObj = (spKey && localMap[spKey]) || {};
          if (!tgMatchedIg) tgMatchedIg = String((sp && sp.instagram) || sObj.instagram || lObj.instagram || '').trim();
          if (!tgMatchedWa) tgMatchedWa = String((sp && sp.whatsapp) || sObj.whatsapp || lObj.whatsapp || '').trim();
        }
      }

      return {
    instagram: String((partner && partner.instagram) || serverEntry.instagram || localEntry.instagram || tgMatchedIg || '').trim(),
    whatsapp: String((partner && partner.whatsapp) || serverEntry.whatsapp || localEntry.whatsapp || tgMatchedWa || '').trim()
      };
    }

    function buildInstagramUrl_(rawVal) {
      const s = String(rawVal || '').trim();
      if (!s) return '';
      if (/^https?:\/\//i.test(s)) return s;
      const clean = s.replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/+$/, '').trim();
      if (!clean) return '';
      return `https://instagram.com/${encodeURIComponent(clean)}`;
    }

    function buildWhatsAppUrl_(rawVal) {
      const s = String(rawVal || '').trim();
      if (!s) return '';
      if (/^https?:\/\//i.test(s) || /^wa\.me\//i.test(s)) {
    return /^https?:\/\//i.test(s) ? s : `https://${s}`;
      }
      const digits = s.replace(/\D+/g, '');
      if (!digits) return '';
      return `https://wa.me/${digits}`;
    }

    function isViewingOwnPartnerProfile_(partner) {
      if (!partner) return false;
      const myName = getMyParticipantName();
      const actor = getCurrentTgActor();
      const bound = getBoundTg(partner);
      if (myName && partner.name === myName) return true;
      if (bound && ((actor.username && bound === actor.username) || (actor.id && bound === actor.id))) return true;
      if (!myName && !bound && state.selectedPartner === partner.name) return true;
      return false;
    }

    function openExternalProfileLink_(url) {
      if (!url) return;
      if (tg && typeof tg.openLink === 'function') {
    tg.openLink(url);
      } else {
    window.open(url, '_blank', 'noopener,noreferrer');
      }
    }

    function onPartnerSocialButtonClick(platform, partnerName) {
      const list = (state.data && state.data.participants) || [];
      const partner = list.find(x => x.name === partnerName);
      if (!partner) return;

      if (platform === 'tg') {
    const tgUrl = getPartnerDirectChatUrl(partner);
        if (!tgUrl) {
          showToast('ℹ️ Telegram этого партнёра ещё не привязан');
          return;
        }
        if (tg && typeof tg.openTelegramLink === 'function' && tgUrl.startsWith('https://t.me/')) {
          tg.openTelegramLink(tgUrl);
        } else {
          openExternalProfileLink_(tgUrl);
        }
        return;
      }

      const socials = getPartnerSocialData(partner);
      const rawLink = platform === 'ig' ? socials.instagram : socials.whatsapp;
      const targetUrl = platform === 'ig' ? buildInstagramUrl_(rawLink) : buildWhatsAppUrl_(rawLink);
      const canBindSelf = isViewingOwnPartnerProfile_(partner);

      if (targetUrl) {
        openExternalProfileLink_(targetUrl);
        return;
      }

      if (canBindSelf) {
        const pKey = normalizePartnerSocialKey_(partner.name);
        if (activeSocialBindPlatform === platform && activeSocialBindPartnerKey === pKey) {
          activeSocialBindPlatform = '';
          activeSocialBindPartnerKey = '';
        } else {
          activeSocialBindPlatform = platform;
          activeSocialBindPartnerKey = pKey;
        }
        renderProfileSocialLinks(partner);
      } else {
        const label = platform === 'ig' ? 'Instagram' : 'WhatsApp';
        showToast(`ℹ️ ${label} партнёра пока не привязан`);
      }
    }

    function openSocialBindEditor(platform, partnerName) {
      const list = (state.data && state.data.participants) || [];
      const partner = list.find(x => x.name === partnerName);
      if (!partner || !isViewingOwnPartnerProfile_(partner)) {
        showToast('ℹ️ Привязать профиль можно в своём кабинете');
        return;
      }
      const pKey = normalizePartnerSocialKey_(partner.name);
      if (activeSocialBindPlatform === platform && activeSocialBindPartnerKey === pKey) {
        activeSocialBindPlatform = '';
        activeSocialBindPartnerKey = '';
      } else {
        activeSocialBindPlatform = platform;
        activeSocialBindPartnerKey = pKey;
      }
      renderProfileSocialLinks(partner);
      const inp = document.getElementById('partnerSocialBindInput');
      if (inp) inp.focus();
    }

    async function savePartnerSocialBinding(platform, partnerName) {
      const list = (state.data && state.data.participants) || [];
      const partner = list.find(x => x.name === partnerName);
      if (!partner || !isViewingOwnPartnerProfile_(partner)) return;

      const inp = document.getElementById('partnerSocialBindInput');
      const val = String(inp ? inp.value : '').trim();
      const pKey = normalizePartnerSocialKey_(partner.name);
      const map = loadPartnerSocialsMap();
      const prev = (map[pKey] && typeof map[pKey] === 'object') ? Object.assign({}, map[pKey]) : {};

      if (platform === 'ig') {
        prev.instagram = val;
      } else {
        prev.whatsapp = val;
      }
      map[pKey] = prev;
      savePartnerSocialsMap(map);

      if (state.data) {
        if (!state.data.partnerSocials || typeof state.data.partnerSocials !== 'object') {
          state.data.partnerSocials = {};
        }
        state.data.partnerSocials[pKey] = Object.assign({}, state.data.partnerSocials[pKey] || {}, prev);
        if (platform === 'ig') partner.instagram = val;
        else partner.whatsapp = val;
      }

      activeSocialBindPlatform = '';
      activeSocialBindPartnerKey = '';
      renderProfileSocialLinks(partner);
      showToast(val ? '✅ Профиль привязан' : '🗑️ Привязка удалена');

      try {
        if (state.apiUrl) {
          const actor = getCurrentTgActor();
          await fetch(state.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'save_partner_social',
              initData: tg && tg.initData ? tg.initData : '',
              name: partner.name,
              platform: platform === 'ig' ? 'instagram' : 'whatsapp',
              value: val,
              tgUsername: actor.username,
              tgId: actor.id
            })
          });
        }
      } catch (e) {}
    }

    function renderProfileSocialLinks(partner) {
      const slot = document.getElementById('profileSocialLinksSlot');
      const bindSlot = document.getElementById('profileSocialBindSlot');
      if (!slot || !partner) return;

      const tgUrl = getPartnerDirectChatUrl(partner);
      const socials = getPartnerSocialData(partner);
      const igUrl = buildInstagramUrl_(socials.instagram);
      const waUrl = buildWhatsAppUrl_(socials.whatsapp);
      const isSelf = isViewingOwnPartnerProfile_(partner);

      const tgCls = tgUrl ? '' : 'is-unbound';
      const igCls = igUrl ? '' : 'is-unbound';
      const waCls = waUrl ? '' : 'is-unbound';

      slot.innerHTML = `
        <div class="partner-socials-row">
          <button type="button" class="partner-social-btn is-tg ${tgCls}" onclick="onPartnerSocialButtonClick('tg', '${escapeJs(partner.name)}')" title="${tgUrl ? 'Открыть Telegram' : 'Telegram не привязан'}">
            <span>✈️</span>
            <span>Telegram</span>
          </button>
          <button type="button" class="partner-social-btn is-ig ${igCls}" onclick="onPartnerSocialButtonClick('ig', '${escapeJs(partner.name)}')" title="${igUrl ? 'Открыть Instagram' : (isSelf ? 'Привязать Instagram' : 'Instagram не привязан')}">
            <span>📸</span>
            <span>${igUrl ? 'Instagram' : (isSelf ? '+ Insta' : 'Instagram')}</span>
          </button>
          <button type="button" class="partner-social-btn is-wa ${waCls}" onclick="onPartnerSocialButtonClick('wa', '${escapeJs(partner.name)}')" title="${waUrl ? 'Открыть WhatsApp' : (isSelf ? 'Привязать WhatsApp' : 'WhatsApp не привязан')}">
            <span>💬</span>
            <span>${waUrl ? 'WhatsApp' : (isSelf ? '+ WA' : 'WhatsApp')}</span>
          </button>
        </div>
        ${isSelf ? `
          <div style="display:flex;gap:8px;margin-top:6px;">
            <button type="button" class="avatar-mini-btn" onclick="openSocialBindEditor('ig', '${escapeJs(partner.name)}')">
              📸 ${igUrl ? 'Изменить Instagram' : 'Привязать Instagram'}
            </button>
            <button type="button" class="avatar-mini-btn" onclick="openSocialBindEditor('wa', '${escapeJs(partner.name)}')">
              💬 ${waUrl ? 'Изменить WhatsApp' : 'Привязать WhatsApp'}
            </button>
          </div>
        ` : ''}
      `;

      if (!bindSlot) return;
      const pKey = normalizePartnerSocialKey_(partner.name);
      if (isSelf && activeSocialBindPlatform && activeSocialBindPartnerKey === pKey) {
        const isIg = activeSocialBindPlatform === 'ig';
        const curVal = isIg ? socials.instagram : socials.whatsapp;
        bindSlot.innerHTML = `
          <div class="social-bind-box">
            <div class="social-bind-title">${isIg ? '📸 Привязать Instagram' : '💬 Привязать WhatsApp'}</div>
            <input type="text" id="partnerSocialBindInput" value="${escapeHtml(curVal)}" placeholder="${isIg ? '@username или ссылка на профиль' : 'Номер телефона или ссылка wa.me/...'}" />
            <div class="social-bind-actions">
              <button type="button" class="primary-btn" style="margin-top:0;padding:10px 12px;font-size:13px;" onclick="savePartnerSocialBinding('${activeSocialBindPlatform}', '${escapeJs(partner.name)}')">
                💾 Сохранить
              </button>
              <button type="button" class="secondary-btn" onclick="activeSocialBindPlatform='';activeSocialBindPartnerKey='';renderProfileSocialLinks(getCurrentProfileParticipant());">
                Отмена
              </button>
            </div>
          </div>
        `;
      } else {
        bindSlot.innerHTML = '';
      }
    }

    const oksanaAscensionState = {
      activeTimer: null,
      nodes: [],
      gainNode: null,
      lastShownName: ''
    };

    function stopOksanaAscensionSound_() {
      if (oksanaAscensionState.activeTimer) {
        clearTimeout(oksanaAscensionState.activeTimer);
        oksanaAscensionState.activeTimer = null;
      }
      const ctx = wheelAudioState.ctx;
      const now = ctx ? ctx.currentTime : 0;
      if (oksanaAscensionState.gainNode && ctx) {
        try {
          oksanaAscensionState.gainNode.gain.cancelScheduledValues(now);
          oksanaAscensionState.gainNode.gain.setTargetAtTime(0.0001, now, 0.12);
        } catch (e) {}
      }
      const toStop = oksanaAscensionState.nodes || [];
      oksanaAscensionState.nodes = [];
      setTimeout(() => {
        toStop.forEach(n => {
          try { if (n && typeof n.stop === 'function') n.stop(); } catch (e) {}
          try { if (n && typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
        });
        oksanaAscensionState.gainNode = null;
      }, 300);
    }

    // ~2.8s angelic / "Hallelujah" ascending choir swell when opening Oksana Akimova's profile
    function playOksanaHallelujahAscensionSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      stopOksanaAscensionSound_();
      try {
        const dur = 2.8;
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(0.042, now + 0.65);
        master.gain.setValueAtTime(0.038, now + 1.85);
        master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        master.connect(ctx.destination);

        const airyFilter = ctx.createBiquadFilter();
        airyFilter.type = 'lowpass';
        airyFilter.frequency.setValueAtTime(950, now);
        airyFilter.frequency.exponentialRampToValueAtTime(2800, now + 1.9);
        airyFilter.frequency.exponentialRampToValueAtTime(1400, now + dur);
        airyFilter.Q.setValueAtTime(1.1, now);
        airyFilter.connect(master);

        const created = [master, airyFilter];

        // Warm ascending major chord & "Hallelujah" vocal-like "aaa-le-lu-ya" glide
        const voices = [
          { f0: 261.63, f1: 392.00, gain: 0.30, delay: 0.00 }, // C4 -> G4
          { f0: 329.63, f1: 493.88, gain: 0.26, delay: 0.14 }, // E4 -> B4
          { f0: 392.00, f1: 587.33, gain: 0.25, delay: 0.28 }, // G4 -> D5
          { f0: 523.25, f1: 783.99, gain: 0.22, delay: 0.45 }, // C5 -> G5
          { f0: 659.25, f1: 1046.50, gain: 0.15, delay: 0.72 } // E5 -> C6 celestial lift
        ];

        voices.forEach((v, idx) => {
          const tStart = now + v.delay;
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const g = ctx.createGain();

          osc.type = 'sine';
          osc2.type = 'triangle';

          osc.frequency.setValueAtTime(v.f0, tStart);
          osc.frequency.exponentialRampToValueAtTime(v.f1, tStart + Math.max(0.8, dur - v.delay - 0.35));

          // Slight choir shimmer detune
          osc2.frequency.setValueAtTime(v.f0 * 1.003, tStart);
          osc2.frequency.exponentialRampToValueAtTime(v.f1 * 1.004, tStart + Math.max(0.8, dur - v.delay - 0.35));

          g.gain.setValueAtTime(0.0001, tStart);
          g.gain.linearRampToValueAtTime(v.gain, tStart + 0.45);
          g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

          osc.connect(g);
          osc2.connect(g);
          g.connect(airyFilter);

          osc.start(tStart);
          osc2.start(tStart);
          osc.stop(now + dur + 0.05);
          osc2.stop(now + dur + 0.05);

          created.push(osc, osc2, g);
        });

        oksanaAscensionState.nodes = created;
        oksanaAscensionState.gainNode = master;
        oksanaAscensionState.activeTimer = setTimeout(() => {
          oksanaAscensionState.nodes = [];
          oksanaAscensionState.gainNode = null;
          oksanaAscensionState.activeTimer = null;
        }, (dur + 0.25) * 1000);
      } catch (e) {}
    }

    const devProfileSoundState = {
      activeTimer: null,
      nodes: [],
      gainNode: null
    };

    function stopDevProfileSound_() {
      if (devProfileSoundState.activeTimer) {
        clearTimeout(devProfileSoundState.activeTimer);
        devProfileSoundState.activeTimer = null;
      }
      const ctx = wheelAudioState.ctx;
      const now = ctx ? ctx.currentTime : 0;
      if (devProfileSoundState.gainNode && ctx) {
        try {
          devProfileSoundState.gainNode.gain.cancelScheduledValues(now);
          devProfileSoundState.gainNode.gain.setTargetAtTime(0.0001, now, 0.08);
        } catch (e) {}
      }
      const toStop = devProfileSoundState.nodes || [];
      devProfileSoundState.nodes = [];
      setTimeout(() => {
        toStop.forEach(n => {
          try { if (n && typeof n.stop === 'function') n.stop(); } catch (e) {}
          try { if (n && typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
        });
        devProfileSoundState.gainNode = null;
      }, 240);
    }

    // ~2.3s clean futuristic synth-dev signature arpeggio + subtle warm pad when opening the developer's profile
    function playDeveloperProfileSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      stopDevProfileSound_();
      try {
        const dur = 2.3;
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(0.036, now + 0.18);
        master.gain.setValueAtTime(0.032, now + 1.55);
        master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        master.connect(ctx.destination);

        const created = [master];

        // Warm synth pad (Fmaj9 / C-E-G-B-D feel)
        const padFilter = ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(620, now);
        padFilter.frequency.exponentialRampToValueAtTime(1650, now + 1.4);
        padFilter.frequency.exponentialRampToValueAtTime(700, now + dur);
        padFilter.connect(master);
        created.push(padFilter);

        [261.63, 392.00].forEach(f => {
          const padOsc = ctx.createOscillator();
          const pg = ctx.createGain();
          padOsc.type = 'sine';
          padOsc.frequency.setValueAtTime(f, now);
          pg.gain.setValueAtTime(0.18, now);
          padOsc.connect(pg);
          pg.connect(padFilter);
          padOsc.start(now);
          padOsc.stop(now + dur + 0.05);
          created.push(padOsc, pg);
        });

        // Crisp 6-note developer code/build arpeggio across ~1.9s
        const arpNotes = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
        arpNotes.forEach((freq, idx) => {
          const tStart = now + idx * 0.24;
          const noteDur = 0.34;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, tStart);
          osc.frequency.exponentialRampToValueAtTime(freq * 1.008, tStart + noteDur);

          g.gain.setValueAtTime(0.0001, tStart);
          g.gain.linearRampToValueAtTime(0.24, tStart + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, tStart + noteDur);

          osc.connect(g);
          g.connect(padFilter);
          osc.start(tStart);
          osc.stop(tStart + noteDur + 0.03);
          created.push(osc, g);
        });

        devProfileSoundState.nodes = created;
        devProfileSoundState.gainNode = master;
        devProfileSoundState.activeTimer = setTimeout(() => {
          devProfileSoundState.nodes = [];
          devProfileSoundState.gainNode = null;
          devProfileSoundState.activeTimer = null;
        }, (dur + 0.25) * 1000);
      } catch (e) {}
    }

    function isOksanaAkimovaProfile_(partnerName) {
      const norm = String(partnerName || '').trim().toLowerCase().replace(/ё/g, 'е');
      return norm.includes('оксана') && norm.includes('акимова');
    }

    function isDeveloperProfile_(partner) {
      if (!partner) return false;
      const normName = String(partner.name || '').trim().toLowerCase().replace(/ё/g, 'е');
      const badges = getAssignedBadgeIdsForPartner(partner) || [];
      if (badges.includes('badge_dev')) return true;
      if (normName.includes('иван прохуткин') || normName.startsWith('иван прох')) return true;
      const myName = getMyParticipantName();
      if (isOwnerAdminUser() && myName && partner.name === myName) return true;
      return false;
    }

    function renderMotivation38_() {
      const records=document.getElementById('mot-records'), achievements=document.getElementById('mot-achievements'), hall=document.getElementById('mot-hall');
      if (!records || !achievements || !hall || !state.data) return;
      const p=(state.data.participants || []).find(x=>x.name===document.getElementById('profileSelect').value);
      if (!p) { records.textContent=achievements.textContent=hall.textContent='Нет данных партнёра.'; return; }
      const n=v=>v==null || v==='' || !Number.isFinite(Number(v)) ? null : Number(v);
      const fmt=v=>v==null?'—':v.toLocaleString('ru-RU',{maximumFractionDigits:1});
      const history=getPartnerSeasonHistory(p.name);
      const best=(rows,key,min=false)=>rows.reduce((a,b)=>{const v=n(b[key]);return v!=null && (!min || v>0) && (!a || (min?v<n(a[key]):v>n(a[key])))?b:a;},null);
      const peak=best(history,'points'), rank=best(history,'rank',true), streak=n(p.bestStreak);
      const tile=(label,value,detail)=>`<div class="mot-tile"><strong>${escapeHtml(String(value))}</strong><div>${escapeHtml(label)}</div><small>${escapeHtml(detail||'')}</small></div>`;
      records.innerHTML='<div class="mot-grid">'+tile('Лучший месяц',peak?fmt(n(peak.points))+' б.':'—',peak?peak.label:'')+tile('Лучшее место',rank?'№ '+fmt(n(rank.rank)):'—',rank?rank.label:'')+tile('Рекорд серии',streak==null?'—':fmt(streak)+' дн.','По данным профиля')+'</div><small>По доступной истории, включая текущий месяц. Баллы — по существующему учёту сезонов.</small>';
      const wins=history.filter(x=>!x.isLiveCurrentMonth && n(x.rank)===1).length;
      const goals=[['🌱 Первый шаг','1 балл за месяц',peak&&n(peak.points),1],['🚀 На орбите','100 баллов за месяц',peak&&n(peak.points),100],['🌌 Космический рывок','500 баллов за месяц',peak&&n(peak.points),500],['🔥 Стабильность','Серия 7 дней',streak,7],['💎 Железная воля','Серия 30 дней',streak,30],['👑 Чемпион','Победа в завершённом месяце',wins,1]];
      achievements.innerHTML='<small>Визуальные награды без дополнительных баллов. Рассчитываются по доступным данным.</small>'+goals.map(([title,desc,val,target])=>{const done=val!=null&&val>=target;return `<div class="mot-award"><strong>${escapeHtml(title)} ${done?'✓':''}</strong><div>${escapeHtml(desc)} · ${done?'Получено':val==null?'Нет данных':fmt(Math.max(0,val))+' / '+target}</div><progress max="${target}" value="${Math.min(target,Math.max(0,val||0))}"></progress></div>`;}).join('');
      const archive=getMergedSeasonArchive_(), current=getCurrentSeasonMonthKey();
      const months=Object.keys(archive).filter(k=>k<current).sort().reverse();
      hall.innerHTML='<small>Победители завершённых месяцев по сохранённому рейтингу.</small>'+(months.map(k=>{const snap=archive[k], winners=snap.entries.filter(e=>n(e.rank)===1);return `<div class="mot-award"><strong>${escapeHtml(String(snap.label||formatSeasonMonthLabel(k)))}</strong><div>${winners.length?winners.map(e=>'🏆 '+escapeHtml(String(e.name||'—'))+' · '+fmt(n(e.points))+' б.').join('<br>'):'Нет данных о победителе'}</div></div>`;}).join('')||'<div>Пока нет завершённых месяцев в архиве.</div>');
    }

const crm43Defaults={warm:[],source:[],status:[],meeting:[],speaker:[]};
const crm43Examples={name:'Например, Александр',social:'Ссылка на профиль',phone:'+7…',city:'Например, Алматы',warm:'Например, тёплый',source:'Например, рекомендация',status:'Например, думает',meeting:'Например, да',speaker:'Имя спикера',note:'Личная заметка'};
const crm43Fields={name:'Имя / ФИО',social:'Страничка (Соцсеть / TG)',phone:'Телефон',city:'Город',warm:'Теплота',source:'Источник',status:'Статус',meeting:'3-шка была?',speaker:'Спикер',...Object.fromEntries(Array.from({length:7},(_,i)=>['touch'+(i+1),'Касание '+(i+1)])),next:'След. касание',note:'Комментарий / Суть'};
let crm43Data=null,crm43Owner=null,crm43Busy=false;
const c43=id=>document.getElementById('crm43'+id);
function crm43Node(tag,txt,parent){const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(parent)parent.append(n);return n;}
function crm43Button(txt,fn,parent){const b=crm43Node('button',txt,parent);b.type='button';b.className='primary-btn';if(txt==='Сохранить'||txt==='Сохранить списки')b.classList.add('action-center434');else if(txt==='Отмена'||txt==='Удалить контакт'||txt==='×')b.className='secondary-btn';b.onclick=fn;return b;}
function crm43Valid(){return crm43Data&&crm43Owner===mwr41Key_();}
async function crm43Load(){if(crm43Busy||!mwr41Key_())return;const owner=mwr41Key_();crm43Busy=true;c43('body').hidden=true;c43('msg').textContent='Загрузка…';try{const r=await postAppAction_('get_crm43',{});if(owner!==mwr41Key_())return;crm43Owner=owner;crm43Data={rows:r.rows||[],options:r.options||JSON.parse(JSON.stringify(crm43Defaults)),rev:r.rev||0};c43('editor').hidden=true;c43('body').hidden=false;c43('retry').hidden=true;c43('msg').textContent=r.warning||'Личная база контактов';crm43Render();}catch(e){c43('msg').textContent=e.message;c43('retry').hidden=false;}finally{crm43Busy=false;}}
function crm43Render(){if(!crm43Valid())return;window.pilot45?.crm();const rows=crm43Data.rows, today=new Date(Date.now()+userTzOffset_*3600000).toISOString().slice(0,10), done=['Клиент','Партнёр','Отказ'],work=['В переписке','Назначена встреча','Проведена встреча','Думает'];const due=x=>x.next&&x.next<=today&&!done.some(v=>v.toLowerCase()===(x.status||'').toLowerCase());const stats=[['Всего контактов',rows.length],['В работе',rows.filter(x=>work.some(v=>v.toLowerCase()===(x.status||'').toLowerCase())).length],['Встречи',rows.filter(x=>['назначена встреча','проведена встреча'].includes((x.status||'').toLowerCase())).length],['Клиенты и партнёры',rows.filter(x=>['клиент','партнёр'].includes((x.status||'').toLowerCase())).length],['Сегодня / просрочено',rows.filter(due).length]];c43('stats').replaceChildren();for(const [label,num] of stats){const d=crm43Node('div',null,c43('stats'));d.className='crm43tile';crm43Node('strong',num,d);crm43Node('span',label,d);}const f=c43('filter'),old=f.value;f.replaceChildren();for(const [v,t] of [['','Все статусы'],['@due','Сегодня / просрочено'],...crm43Data.options.status.map(x=>[x,x])]){const o=crm43Node('option',t,f);o.value=v;}f.value=[...f.options].some(o=>o.value===old)?old:'';const q=c43('search').value.toLowerCase();c43('list').replaceChildren();for(const x of rows.filter(x=>(!f.value||(f.value==='@due'?due(x):x.status===f.value))&&Object.values(x).join(' ').toLowerCase().includes(q))){crm43Button(x.name+' · '+(x.status||'Без статуса')+(x.next?' · '+x.next:''),()=>crm43Edit(x),c43('list'));}if(!c43('list').children.length)crm43Node('p','Нет контактов',c43('list'));}
async function crm43Save(data){if(window.ops47?.preview)return showToast('Только просмотр');if(!crm43Valid()||crm43Busy)return;crm43Busy=true;const owner=crm43Owner;c43('msg').textContent='Сохранение…';try{const r=await postAppAction_('save_crm43',{data});if(owner!==mwr41Key_())return;crm43Data={...data,rev:r.rev};c43('editor').hidden=true;c43('msg').textContent='Сохранено';crm43Render();}catch(e){c43('msg').textContent='Не сохранено: '+e.message;}finally{crm43Busy=false;}}
function crm43Edit(x={}){if(!crm43Valid()||crm43Busy)return;const ed=c43('editor');ed.replaceChildren();ed.hidden=false;crm43Node('h3',x.id?'Редактировать контакт':'Новый контакт',ed);const fields={};for(const [k,label] of Object.entries(crm43Fields)){if(k.startsWith('touch')){if(k!=='touch1')continue;const bar=crm43Node('div',null,ed);bar.className='crm43row';crm43Node('strong','История касаний',bar);const holder=crm43Node('div',null,ed);let count=1;for(let i=1;i<=7;i++)if(x['touch'+i]||x['touchDate'+i])count=i;let shown=0;function addTouch(){if(shown>=7)return;const i=++shown;const r=crm43Node('div',null,holder);r.className='crmTouch432';const label=crm43Node('label','Касание '+i,r);const line=crm43Node('div',null,r);line.className='crm43row';const date=crm43Node('input',null,line);date.type='date';date.setAttribute('aria-label','Дата касания '+i);date.value=x['touchDate'+i]||'';fields['touchDate'+i]=date;const n=crm43Node('input',null,line);n.placeholder='Описание общения';n.autocomplete='off';n.value=x['touch'+i]||'';fields['touch'+i]=n;plus.disabled=shown>=7;}const plus=crm43Button('+',addTouch,bar);plus.setAttribute('aria-label','Добавить касание');for(let i=0;i<count;i++)addTouch();continue;}crm43Node('label',label,ed);const n=crm43Node(k==='note'?'textarea':'input',null,ed);n.autocomplete='off';n.placeholder=crm43Examples[k]||(k.startsWith('touch')?'Описание общения':'');if(Object.hasOwn(crm43Defaults,k)){const dl=crm43Node('datalist',null,ed);dl.id='crm43suggest_'+k;n.setAttribute('list',dl.id);for(const v of crm43Data.options[k]||[]){const o=crm43Node('option',null,dl);o.value=v;}}else if(k==='next')n.type='date';else if(k==='phone')n.type='tel';n.value=x[k]||'';fields[k]=n;}window.pilot45?.editor(ed,x,fields,ed.querySelector('[aria-label="Добавить касание"]'));crm43Button('Сохранить',()=>{const row={id:x.id||('c'+Date.now()+Math.random().toString(36).slice(2))};for(const [k,n] of Object.entries(fields))row[k]=n.value.trim();if(!row.name){c43('msg').textContent='Введите имя';return;}for(let i=1;i<=7;i++){if(row['touch'+i]&&!row['touchDate'+i]&&(!x['touch'+i]||x['touch'+i]!==row['touch'+i])){c43('msg').textContent='Укажи дату касания '+i;fields['touchDate'+i].focus();return;}}const options=JSON.parse(JSON.stringify(crm43Data.options));for(const k of Object.keys(crm43Defaults)){const v=row[k];if(!v)continue;const match=options[k].find(a=>a.toLowerCase()===v.toLowerCase());if(match)row[k]=match;else if(options[k].length<100)options[k].push(v);}crm43Save({...crm43Data,options,rows:[...crm43Data.rows.filter(y=>y.id!==row.id),row]});},ed);if(x.id)crm43Button('Удалить контакт',()=>{if(confirm('Удалить контакт?'))crm43Save({...crm43Data,rows:crm43Data.rows.filter(y=>y.id!==x.id)});},ed);crm43Button('Отмена',()=>ed.hidden=true,ed);ed.scrollIntoView({block:'start'});}
function crm43Settings(){if(!crm43Valid()||crm43Busy)return;const ed=c43('editor');ed.replaceChildren();ed.hidden=false;crm43Node('h3','Настройка списков',ed);crm43Node('p','Удалённые варианты сохраняются в старых контактах. Переименование обновляет контакты.',ed);const data=JSON.parse(JSON.stringify(crm43Data));for(const k of Object.keys(crm43Defaults)){crm43Node('h4',crm43Fields[k],ed);const group=crm43Node('div',null,ed);function draw(){group.replaceChildren();data.options[k].forEach((v,i)=>{const r=crm43Node('div',null,group);r.className='crm43row';const n=crm43Node('input',null,r);n.value=v;n.onchange=()=>{const a=n.value.trim();if(!a||data.options[k].includes(a)){n.value=v;return;}data.options[k][i]=a;data.rows.forEach(x=>{if(x[k]===v)x[k]=a;});draw();};crm43Button('×',()=>{data.options[k].splice(i,1);draw();},r);});const r=crm43Node('div',null,group);r.className='crm43row';const n=crm43Node('input',null,r);n.placeholder='Новый вариант';crm43Button('+',()=>{const v=n.value.trim();if(v&&!data.options[k].includes(v)){data.options[k].push(v);draw();}},r);}draw();}crm43Button('Сохранить списки',()=>crm43Save(data),ed);crm43Button('Отмена',()=>ed.hidden=true,ed);ed.scrollIntoView({block:'start'});}

function mwr41Key_(){const a=getCurrentTgActor();const p=state.data?.participants?.find(x=>x.name===document.getElementById('profileSelect').value);const b=getBoundTg(p);return a.id&&b&&(b===a.id||b===a.username)?'rakety_mwr41_'+a.id:null;}
const mwrRanks=[['Silver',18,0,0,4],['Gold',72,0,0,10],['Platinum',175,0,0,15],['Titanium',175,350,0,25],['Jade',350,700,7,40],['Pearl',750,1500,14,80],['Emerald',1500,3000,14,150],['Ruby',3000,6000,14,300],['Sapphire',5000,10000,14,500],['Diamond',7500,15000,21,750],['Double Diamond',10000,20000,28,1000],['Triple Diamond',15000,30000,35,1500],['Blue Diamond',30000,60000,42,2000],['Black Diamond',60000,120000,42,3000],['Royal',100000,200000,56,4000],['Double Royal',150000,300000,63,5000],['Triple Royal',200000,400000,70,7500],['Blue Royal',250000,500000,84,10000],['Black Royal',350000,700000,84,15000]];
let mwr42Owner=null,mwr42Busy=false,mwrRows=[],mwrLegacy={};
function mwr42El(n){return document.getElementById('mwr42'+n);}
function renderMwr41_(){const card=document.getElementById('mwr41Card'),k=mwr41Key_();card.hidden=!k;card.style.display=k?'':'none';if(k!==mwr42Owner){mwr42El('Fields').disabled=true;mwrRows=[];mwrLegacy={};for(const n of ['Total','Progress','Status','Rows','Legacy'])mwr42El(n).textContent='';mwr42Owner=null;}if(k&&mwr42El('Panel').open&&!mwr42Owner&&!mwr42Busy)mwr42Load();}
function mwr42Metrics(rows,rank){const branches=new Map(), sides={left:0,right:0}, own={left:0,right:0}, spill={left:0,right:0};let personal=0;for(const x of rows){sides[x.side]+=x.qty;if(x.source==='mentor')spill[x.side]+=x.qty;else{own[x.side]+=x.qty;branches.set(x.branch,(branches.get(x.branch)||0)+6*x.qty);if(x.source==='personal')personal+=x.qty;}}const cap=rank[0]==='Silver'?12:rank[1]/2;const reg=[...branches.values()].reduce((a,v)=>a+Math.min(v,cap),0);const bin=rank[2]?Math.min(sides.left*6,rank[2]/2)+Math.min(sides.right*6,rank[2]/2):0;return {reg,bin,personal,sides,own,spill};}
function mwr42Calc(){const rank=mwrRanks[Math.min(mwrRanks.length-1,Math.max(0,mwrRanks.findIndex(x=>x[0]===mwr42El('rank').value)+1))],m=mwr42Metrics(mwrRows,rank),r=Math.max(0,rank[1]-m.reg),b=Math.max(0,rank[2]-m.bin),q=Math.max(0,2-m.personal);mwr42El('Total').textContent=`Всего: ${m.sides.left+m.sides.right} · лично: ${m.personal}\n`;mwr42El('Progress').textContent=`Слева: ${m.sides.left} (свои ${m.own.left}, перелив ${m.spill.left})\nСправа: ${m.sides.right} (свои ${m.own.right}, перелив ${m.spill.right})\nЦель: ${rank[0]}\nРК: ${Math.min(m.reg,rank[1])} / ${rank[1]} баллов · осталось ${r} (от ${Math.ceil(r/6)} Elite)\n`+(rank[2]?`ДК: ${m.bin} / ${rank[2]} баллов\nСлева нужно ещё ${Math.ceil(Math.max(0,rank[2]/2-m.sides.left*6)/6)}, справа ${Math.ceil(Math.max(0,rank[2]/2-m.sides.right*6)/6)}\n`:'')+`Личная квалификация: ${m.personal*6}/12 баллов\n`+(q?`Лично добавить: ${q}\n`:'')+(!mwr42El('active').checked?'Бизнес не отмечен активным\n':'')+(rank[3]?`Период квалификации: ${rank[3]} дней (не проверен)\n`:'')+`По плану: $${rank[4]}/день, $${rank[4]*30}/месяц (не гарантия)\n`+(!r&&!b&&!q&&mwr42El('active').checked?'Численные условия выполнены; проверь квалификацию в MWR Life.':'');}
function mwr42Form(){const source=mwr42El('source').value; mwr42El('BranchLabel').hidden=source!=='team';mwr42El('QtyLabel').hidden=source==='personal';if(source==='personal')mwr42El('qty').value=1;const select=mwr42El('branch'),old=select.value;select.replaceChildren(...[...new Set(mwrRows.filter(x=>x.source==='personal').map(x=>x.branch))].map(v=>new Option(v,v)));if([...select.options].some(o=>o.value===old))select.value=old;mwr42El('Hint').textContent=source==='team'&&!select.options.length?'Сначала добавь лично приглашённого лидера.':'';}
function mwr42Render(){const root=mwr42El('Rows');root.replaceChildren();const sides=mwr42El('Sides');sides.replaceChildren();for(const side of ['left','right']){const d=document.createElement('div');d.className='mwrTile';const rows=mwrRows.filter(x=>x.side===side);d.textContent=(side==='left'?'Левое':'Правое')+' плечо · '+rows.reduce((n,x)=>n+x.qty,0)+' чел.';const small=document.createElement('small');small.textContent='Свои '+rows.filter(x=>x.source!=='mentor').reduce((n,x)=>n+x.qty,0)+' / перелив '+rows.filter(x=>x.source==='mentor').reduce((n,x)=>n+x.qty,0);d.append(small);const btn=document.createElement('button');btn.type='button';btn.className='secondary-btn';btn.textContent='+ Добавить';btn.onclick=()=>{mwr42El('side').value=side;mwr42El('Entry').scrollIntoView({block:'nearest',behavior:'smooth'});};d.append(btn);sides.append(d);}mwrRows.forEach((x,i)=>{const d=document.createElement('div');d.className='mwrTile';const t=document.createElement('span');t.textContent=`${x.side==='left'?'Левое':'Правое'} · ${x.source==='mentor'?'Перелив':x.branch} · ${x.source==='personal'?'Лично · ':''}${x.package==='turbo'?'Elite+Turbo':'Elite'} × ${x.qty}`;d.append(t);for(const [label,delta] of (x.source==='personal'?[['Удалить',-1]]:[['+1',1],['−1',-1]])){const btn=document.createElement('button');btn.type='button';btn.className='secondary-btn';btn.textContent=label;btn.onclick=()=>{if(delta>0&&x.qty>=1000000)return;if(x.source==='personal'&&mwrRows.some(y=>y.source==='team'&&y.branch===x.branch)){mwr42El('Status').textContent='Сначала удали участников этой ветки';return;}x.qty+=delta;if(!x.qty)mwrRows.splice(i,1);mwr42Render();mwr42Save();};d.append(btn);}root.append(d);});mwr42Form();mwr42Calc();}
function mwr42Add(){if(!mwr42Owner)return;const source=mwr42El('source').value,side=mwr42El('side').value,pkg=mwr42El('package').value,qty=source==='personal'?1:Number(mwr42El('qty').value);let branch=source==='mentor'?'':mwr42El('branch').value;if(source==='personal'){let n=1;while(mwrRows.some(x=>x.branch==='ветка '+n))n++;branch='ветка '+n;}const hint=mwr42El('Hint');if((source==='team'&&!branch)||!Number.isInteger(qty)||qty<1||qty>1000000){hint.textContent='Выбери ветку и корректное количество';return;}const x=mwrRows.find(x=>x.source===source&&x.branch===branch&&x.side===side&&x.package===pkg);if(x){if(x.qty+qty>1000000){hint.textContent='Превышен лимит количества';return;}x.qty+=qty;}else{if(mwrRows.length>=65){hint.textContent='Лимит 65 групп';return;}mwrRows.push({source,branch,qty,side,package:pkg});}mwr42Render();hint.textContent='Добавлено: '+qty;mwr42Save();}
async function mwr42Load(){const k=mwr41Key_();if(!k||mwr42Busy||mwr42Saving||mwr42Dirty)return;mwr42Busy=true;mwr42El('Fields').disabled=true;mwr42El('Status').textContent='Загрузка…';try{const j=await postAppAction_('get_mwr42',{});if(mwr41Key_()!==k)return;const d=j.data||{};mwr42Owner=k;mwrRows=d.rows||[];mwrLegacy=d.legacy||{left:d.left||0,right:d.right||0};mwr42El('rank').replaceChildren(...['Без ранга',...mwrRanks.map(x=>x[0])].map(v=>new Option(v,v)));mwr42El('rank').value=mwrRanks.some(x=>x[0]===d.rank)?d.rank:'Без ранга';mwr42El('active').checked=d.active===true;mwr42El('Legacy').textContent=mwrLegacy.left||mwrLegacy.right?`Старые данные (не включены в расчёт): ${mwrLegacy.left} / ${mwrLegacy.right}. Внеси их по веткам заново.`:'';mwr42Render();mwr42El('Fields').disabled=false;mwr42El('Status').textContent='Данные загружены';}catch(e){mwr42El('Status').textContent='Ошибка загрузки: '+e.message;}finally{mwr42Busy=false;}}
let mwr42Saving=false,mwr42Dirty=false;
async function mwr42Save(){const k=mwr41Key_();if(!k||k!==mwr42Owner)return;mwr42Dirty=true;if(mwr42Saving)return;mwr42Saving=true;try{while(mwr42Dirty&&mwr41Key_()===k){mwr42Dirty=false;const data=JSON.parse(JSON.stringify({rank:mwr42El('rank').value,active:mwr42El('active').checked,rows:mwrRows}));mwr42El('Status').textContent='Сохранение…';await postAppAction_('save_mwr42',{data});}if(mwr41Key_()===k)mwr42El('Status').textContent='✓ Сохранено';}catch(e){mwr42Dirty=true;if(mwr41Key_()===k)mwr42El('Status').textContent='Не сохранено: '+e.message+' — нажми повторить сохранение';}finally{mwr42Saving=false;}}


    function renderProfile() {
      window.recap480?.refresh();
      if (!state.data) return;
      const name = document.getElementById('profileSelect').value;
      const p = state.data.participants.find(x => x.name === name);
      if (!p) return;

      const isOksana = isOksanaAkimovaProfile_(p.name);
      const isDev = !isOksana && isDeveloperProfile_(p);

      const profileScreenEl = document.getElementById('screen-profile');
      const isProfileScreenActive = Boolean(profileScreenEl && profileScreenEl.classList.contains('active'));
      if (oksanaAscensionState.lastShownName !== p.name) {
        stopOksanaAscensionSound_();
        stopDevProfileSound_();
        if (isProfileScreenActive) {
          if (isOksana) {
            playOksanaHallelujahAscensionSound_();
          } else if (isDev) {
            playDeveloperProfileSound_();
          }
          oksanaAscensionState.lastShownName = p.name;
        }
      } else if (!isProfileScreenActive) {
        stopOksanaAscensionSound_();
        stopDevProfileSound_();
      }

      window.presence487?.render();
      renderProfileAvatarUi(p);
      renderProfileSelfPhotoUi(p);
      renderProfileRoleBadge(p);
      syncRankCalculatorUi(p);
      renderProfilePartnerDm(p);
      renderProfileSocialLinks(p);
      try { renderMwr41_(p); } catch (e) { console.warn("MWR profile render", e && e.name); }
      syncProfileMenu42_();

      document.getElementById('profileKpis').innerHTML = `
        <div class="kpi-box">
          <div class="kpi-val">${p.rank}</div>
          <div class="kpi-lbl">Место в рейтинге</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${Number((Number(p.totalPoints || 0) + getPartnerPriorMonthsPoints_(p.name)).toFixed(1))} б.</div>
          <div class="kpi-lbl">Всего баллов (${Number(p.progressPct)||0}%)</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">🔥 ${p.streak} дн.</div>
          <div class="kpi-lbl">Текущий стрик (рекорд: ${Number(p.bestStreak)||0})</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">🛡️ ${p.shields}</div>
          <div class="kpi-lbl">Защитные щиты</div>
        </div>
      `;
      const existingShareBtn = document.getElementById('profileShareActionBtn');
      if (existingShareBtn) existingShareBtn.remove();
      const isMyProfile = p.name === getMyParticipantName();
      if (isMyProfile) {
        document.getElementById('profileKpis').insertAdjacentHTML('afterend', `
          <button id="profileShareActionBtn" class="primary-btn secondary-btn share-result-btn" onclick="prepareAndShareResult()">
            📤 Поделиться
          </button>
        `);
      }

      if (isProfileScreenActive) renderMotivation38_();
      renderProfileMedals(p);
      renderStats();

      const rawActions = Object.assign({}, p.actions || {});
      const isMyProf = p.name === getMyParticipantName();
      const myWheelBonus = isMyProf ? getMyWheelBonusPoints() : 0;

      function getActionEmoji_(label) {
        const s = String(label || '').toLowerCase().replace(/ё/g, 'е');
        if (s.includes('колесо')) return '🎡';
        if (s.includes('обуч')) return '📚';
        if (s.includes('контент')) return '🎬';
        if (s.includes('касан')) return '👋';
        if (s.includes('предлож')) return '📨';
        if (s.includes('встреч') || s.includes('зум')) return '🤝';
        if (s.includes('трёш') || s.includes('треш')) return '🔥';
        if (s.includes('регистр')) return '🚀';
        return '✨';
      }

      function formatRowLabelWithEmoji_(cleanTitle) {
        const t = String(cleanTitle || '').replace(/^[🎡📚🎬👋📨🤝🔥🚀✨]+\s*/u, '').trim();
        const em = getActionEmoji_(t);
        return `${em} ${t}`;
      }

      let wheelRowIndex = -1;
      let wheelSheetMaxVal = 0;
      const displayRows = [];

      Object.keys(rawActions).forEach(k => {
        const trimmedKey = String(k || '').trim();
        const isReserve = /^резерв(?:\s*\d*)?(?:\s|\(|$)/i.test(trimmedKey);
        if (isReserve) {
          return;
        }

        const isWheelCol = /^(?:[🎡🎯]?\s*(?:колесо\s*фортуны|задания))$/i.test(trimmedKey);

        if (isWheelCol) {
          const valNum = Number(rawActions[k]) || 0;
          wheelSheetMaxVal = Math.max(wheelSheetMaxVal, valNum);
          if (wheelRowIndex === -1) {
            wheelRowIndex = displayRows.length;
            displayRows.push({ label: '🎯 Задания', value: '0', isWheel: true });
          }
        } else {
          const cleanTitle = trimmedKey.replace(/\s*\([^)]*\)\s*$/g, '').trim() || trimmedKey;
          displayRows.push({
            label: formatRowLabelWithEmoji_(cleanTitle),
            value: String(Number(rawActions[k]) || 0),
            isWheel: false
          });
        }
      });

      
      const finalWheelVal = wheelRowIndex!==-1?wheelSheetMaxVal:myWheelBonus;
      if (wheelRowIndex !== -1) {
        displayRows[wheelRowIndex].value = `${finalWheelVal}`;
      } else {
        displayRows.push({ label: '🎯 Задания', value: `${finalWheelVal}`, isWheel: true });
      }

      document.getElementById('profileBreakdown').innerHTML = displayRows.length
        ? displayRows.map(r => `
            <div class="breakdown-row">
              <span>${escapeHtml(r.label)}</span>
              <strong>${escapeHtml(r.value)}</strong>
            </div>
          `).join('')
        : '<div style="color:var(--text-muted);font-size:13px;">Нет данных</div>';

      const histEl = document.getElementById('profileSeasonHistory');
      if (histEl) {
        const history = getPartnerSeasonHistory(p.name);
        histEl.innerHTML = history.length
          ? history.slice().reverse().map(h => `
              <div class="breakdown-row" style="align-items:center;gap:8px;flex-wrap:wrap;">
                <span>${escapeHtml(h.label)}</span>
                <span style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong>${escapeHtml(String(h.rank))} место · ${escapeHtml(points482(h.points))}</strong>
                  <button type="button" class="secondary-btn month-stats-open-btn" style="padding:7px 9px;font-size:11px;" data-month="${escapeHtml(h.monthKey)}" data-partner="${escapeHtml(p.name)}">📊 Статистика месяца</button>
                </span>
              </div>
            `).join('')
          : '<div style="color:var(--text-muted);font-size:13px;">Пока нет сохранённых сезонов</div>';
      }
    }

