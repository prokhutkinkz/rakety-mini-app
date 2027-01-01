    // ==================== РАСЧЁТ РАНГА В ЛИЧНОМ КАБИНЕТЕ ====================
    const CAREER_RANKS = [
      {
        id: 'lifestyle_ambassador',
        name: 'Lifestyle Ambassador',
        teamPerLeg: 0,
        dailyIncome: '—',
        monthlyIncome: 'Подписка: $120/мес',
        isAmbassador: true,
        customNote: 'Происходит оплата ежемесячной подписки <strong>$120</strong>.',
        bg: '#f1f5f9',
        fg: '#334155',
        border: '#94a3b8'
      },
      {
        id: 'silver',
        name: 'Silver',
        teamPerLeg: 3,
        dailyIncome: '$4',
        monthlyIncome: '$120',
        isSilverFreeSub: true,
        customNote: 'Подписку оплачивает клуб.',
        bg: '#f5e6cc',
        fg: '#7c4a03',
        border: '#e2c28d'
      },
      { id: 'gold', name: 'Gold', teamPerLeg: 12, dailyIncome: '$10', monthlyIncome: '$300', bg: '#fef3c7', fg: '#92400e', border: '#fcd34d' },
      { id: 'platinum', name: 'Platinum', teamPerLeg: 30, dailyIncome: '$15', monthlyIncome: '$450', bg: '#fde8cf', fg: '#7c2d12', border: '#fdba74' },
      { id: 'titanium', name: 'Titanium', teamPerLeg: 30, dailyIncome: '$25', monthlyIncome: '$750', bg: '#fef0c7', fg: '#78350f', border: '#f59e0b' },
      { id: 'jade', name: 'Jade', teamPerLeg: 59, dailyIncome: '$40', monthlyIncome: '$1,200', bg: '#d1fae5', fg: '#065f46', border: '#34d399' },
      { id: 'pearl', name: 'Pearl', teamPerLeg: 125, dailyIncome: '$80', monthlyIncome: '$2,400', bg: '#dcfce7', fg: '#166534', border: '#4ade80' },
      { id: 'emerald', name: 'Emerald', teamPerLeg: 250, dailyIncome: '$150', monthlyIncome: '$4,500', bg: '#bbf7d0', fg: '#14532d', border: '#22c55e' },
      { id: 'ruby', name: 'Ruby', teamPerLeg: 500, dailyIncome: '$300', monthlyIncome: '$9,000', bg: '#d8f3dc', fg: '#1b4332', border: '#40916c' },
      { id: 'sapphire', name: 'Sapphire', teamPerLeg: 834, dailyIncome: '$500', monthlyIncome: '$15,000', bg: '#c7f9cc', fg: '#0f5132', border: '#2ec4b6' },
      { id: 'diamond', name: 'Diamond', teamPerLeg: 1250, dailyIncome: '$750', monthlyIncome: '$22,500', bg: '#e0f2fe', fg: '#075985', border: '#38bdf8' },
      { id: 'double_diamond', name: 'Double Diamond', teamPerLeg: 1667, dailyIncome: '$1,000', monthlyIncome: '$30,000', bg: '#bae6fd', fg: '#0369a1', border: '#0ea5e9' },
      { id: 'triple_diamond', name: 'Triple Diamond', teamPerLeg: 2500, dailyIncome: '$1,500', monthlyIncome: '$45,000', bg: '#dbeafe', fg: '#1e40af', border: '#60a5fa' },
      { id: 'blue_diamond', name: 'Blue Diamond', teamPerLeg: 5000, dailyIncome: '$2,000', monthlyIncome: '$60,000', bg: '#bfdbfe', fg: '#1d4ed8', border: '#3b82f6' },
      { id: 'black_diamond', name: 'Black Diamond', teamPerLeg: 10000, dailyIncome: '$3,000', monthlyIncome: '$90,000', bg: '#e2e8f0', fg: '#0f172a', border: '#64748b' },
      { id: 'royal', name: 'Royal', teamPerLeg: 16667, dailyIncome: '$4,000', monthlyIncome: '$120,000', bg: '#ede9fe', fg: '#5b21b6', border: '#a78bfa' },
      { id: 'double_royal', name: 'Double Royal', teamPerLeg: 25000, dailyIncome: '$5,000', monthlyIncome: '$150,000', bg: '#f3e8ff', fg: '#6b21a8', border: '#c084fc' },
      { id: 'triple_royal', name: 'Triple Royal', teamPerLeg: 33334, dailyIncome: '$7,500', monthlyIncome: '$225,000', bg: '#fae8ff', fg: '#86198f', border: '#e879f9' },
      { id: 'blue_royal', name: 'Blue Royal', teamPerLeg: 41667, dailyIncome: '$10,000', monthlyIncome: '$300,000', bg: '#e0e7ff', fg: '#3730a3', border: '#818cf8' },
      { id: 'black_royal', name: 'Black Royal', teamPerLeg: 58334, dailyIncome: '$15,000', monthlyIncome: '$450,000', bg: '#f1f5f9', fg: '#1e293b', border: '#475569' }
    ];

    const RANK_CALC_STATE_KEY = 'rakety_rank_calc_v3';
    const RANK_CALC_EXPANDED_KEY = 'rakety_rank_calc_expanded_v1';

    function getDefaultTargetDateIso_() {
      const base = new Date();
      base.setDate(base.getDate() + 30);
      const yyyy = base.getFullYear();
      const mm = String(base.getMonth() + 1).padStart(2, '0');
      const dd = String(base.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }

    function loadRankCalcState() {
      const defaults = {
        currentRankId: 'lifestyle_ambassador',
        desiredRankId: 'silver',
        repliesMonth: '',
        outreachMonth: '',
        meetingsMonth: '',
        meetingBaseMonth: '',
        regsMonth: '',
        targetDateIso: getDefaultTargetDateIso_(),
        daysOffPerMonth: ''
      };
      try {
        const raw = local482.getItem(RANK_CALC_STATE_KEY);
        if (!raw) return defaults;
        const p = JSON.parse(raw);
        if (!p || typeof p !== 'object') return defaults;
        const curExists = CAREER_RANKS.some(r => r.id === p.currentRankId);
        const curId = curExists ? p.currentRankId : defaults.currentRankId;
        const curIdx = CAREER_RANKS.findIndex(r => r.id === curId);
        const higherRanks = CAREER_RANKS.slice(curIdx + 1);
        const desExists = higherRanks.some(r => r.id === p.desiredRankId);
        const desId = desExists ? p.desiredRankId : (higherRanks[0] ? higherRanks[0].id : '');

        const cleanStr = v => (v === null || v === undefined) ? '' : String(v).trim();
        const repStr = cleanStr(p.repliesMonth);
        const tDate = /^\d{4}-\d{2}-\d{2}$/.test(cleanStr(p.targetDateIso)) ? cleanStr(p.targetDateIso) : defaults.targetDateIso;

        return {
          currentRankId: curId,
          desiredRankId: desId,
          repliesMonth: repStr,
          outreachMonth: cleanStr(p.outreachMonth),
          meetingsMonth: cleanStr(p.meetingsMonth),
          meetingBaseMonth: repStr,
          regsMonth: cleanStr(p.regsMonth),
          targetDateIso: tDate,
          daysOffPerMonth: cleanStr(p.daysOffPerMonth)
        };
      } catch (e) {
        return defaults;
      }
    }

    function saveRankCalcState(obj) {
      try {
        local482.setItem(RANK_CALC_STATE_KEY, JSON.stringify(obj));
      } catch (e) {}
    }

    function toggleRankCalculatorSection() {
      const card = document.getElementById('rankCalculatorSection');
      if (!card) return;
      const expanded = !card.classList.contains('is-expanded');
      card.classList.toggle('is-expanded', expanded);
      try {
        session482.setItem(RANK_CALC_EXPANDED_KEY, expanded ? '1' : '0');
      } catch (e) {}
    }

    function applyRankSelectColor(selectEl, rankObj) {
      if (!selectEl) return;
      if (!rankObj) {
        selectEl.style.background = '#f3faf6';
        selectEl.style.color = '#0f291e';
        selectEl.style.borderColor = 'rgba(22, 163, 74, 0.22)';
        return;
      }
      selectEl.style.background = rankObj.bg;
      selectEl.style.color = rankObj.fg;
      selectEl.style.borderColor = rankObj.border;
    }

    function formatRankSummaryLine_(rankObj) {
      if (!rankObj) return '';
      if (rankObj.isAmbassador) {
        return `${rankObj.name} (${rankObj.monthlyIncome})`;
      }
      return `${rankObj.name} (${rankObj.monthlyIncome}/мес)`;
    }

    function renderRankMetaBox(boxEl, rankObj, roleLabel) {
      if (!boxEl) return;
      if (!rankObj) {
        boxEl.style.display = 'none';
        boxEl.innerHTML = '';
        return;
      }
      boxEl.style.display = 'block';
      boxEl.style.background = rankObj.bg;
      boxEl.style.color = rankObj.fg;
      boxEl.style.borderColor = rankObj.border;

      if (rankObj.isAmbassador) {
        boxEl.innerHTML = `
          <div style="font-weight:800;">${escapeHtml(roleLabel)}: ${escapeHtml(rankObj.name)}</div>
          <div style="margin-top:3px;">${rankObj.customNote}</div>
        `;
        return;
      }

      const clubNoteHtml = rankObj.isSilverFreeSub
        ? `<div style="margin-top:2px;font-weight:700;">✨ ${rankObj.customNote}</div>`
        : '';

      boxEl.innerHTML = `
        <div style="font-weight:800;">${escapeHtml(roleLabel)}: ${escapeHtml(rankObj.name)}</div>
        ${clubNoteHtml}
        <div style="margin-top:3px;">
          Вознаграждение по плану при квалификации: <strong>${escapeHtml(rankObj.monthlyIncome)}</strong>/мес (в день: <strong>${escapeHtml(rankObj.dailyIncome)}</strong>)
        </div>
        ${['silver', 'gold', 'platinum'].includes(rankObj.id) ? '' : `
        <div style="margin-top:2px;font-size:11px;opacity:0.92;">
          В двойной команде: ориентир <strong>${rankObj.teamPerLeg}</strong> человек в каждом плече; отдельно учитывается регистрационная команда.
        </div>` }
        <div style="margin-top:5px;padding-top:4px;border-top:1px solid var(--rt44-216,rgba(0,0,0,0.1));font-size:11px;font-weight:700;">
          Это ориентир маркетинг-плана, не гарантия дохода.
        </div>
      `;
    }


    function hidePlaceholderOnFocus(inputEl) {
      if (!inputEl) return;
      if (!inputEl.dataset.origPlaceholder) {
        inputEl.dataset.origPlaceholder = inputEl.getAttribute('placeholder') || '';
      }
      inputEl.setAttribute('placeholder', '');
    }

    function restorePlaceholderOnBlur(inputEl) {
      if (!inputEl) return;
      if (inputEl.value.trim() === '' && inputEl.dataset.origPlaceholder !== undefined) {
        inputEl.setAttribute('placeholder', inputEl.dataset.origPlaceholder);
      }
    }

    function attachClearPlaceholderOnFocus() {
      const ids = [
        'calcRepliesMonth',
        'calcOutreachMonth',
        'calcMeetingsMonth',
        'calcRegsMonth',
        'calcDaysOffPerMonth'
      ];
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el || el.dataset.placeholderBound === '1') return;
        el.dataset.placeholderBound = '1';
        el.addEventListener('focus', () => hidePlaceholderOnFocus(el));
        el.addEventListener('blur', () => restorePlaceholderOnBlur(el));
      });
    }

    function isPartnerAuthorizedForRankCalc_(partner) {
      if (!partner) return false;
      const boundTg = getBoundTg(partner);
      if (!boundTg) return false;

      const actor = getCurrentTgActor();
      return Boolean(
        (actor.username && boundTg === actor.username) ||
        (actor.id && boundTg === actor.id)
      );
    }

    function syncRankCalculatorUi(partner) {
      const sectionEl = document.getElementById('rankCalculatorSection');
      if (!sectionEl) return;

      const isAuthorized = isPartnerAuthorizedForRankCalc_(partner);
      if (!isAuthorized) {
        sectionEl.style.display = 'none';
        sectionEl.classList.remove('is-expanded');
        return;
      }

      sectionEl.style.display = 'block';
      try {
        if (session482.getItem(RANK_CALC_EXPANDED_KEY) === '1') {
          sectionEl.classList.add('is-expanded');
        }
      } catch (e) {}

      const calcState = loadRankCalcState();
      const curSel = document.getElementById('calcCurrentRankSelect');
      const desSel = document.getElementById('calcDesiredRankSelect');
      const repMInp = document.getElementById('calcRepliesMonth');
      const outMInp = document.getElementById('calcOutreachMonth');
      const meetMInp = document.getElementById('calcMeetingsMonth');
      const meetBaseMInp = document.getElementById('calcMeetingBaseMonth');
      const regMInp = document.getElementById('calcRegsMonth');
      const dateInp = document.getElementById('calcTargetDateInput');
      const offInp = document.getElementById('calcDaysOffPerMonth');

      attachClearPlaceholderOnFocus();
      if (!curSel || !desSel) return;

      curSel.innerHTML = CAREER_RANKS.map(r => (
        `<option value="${escapeHtml(r.id)}" style="background:${r.bg};color:${r.fg};font-weight:800;">${escapeHtml(formatRankSummaryLine_(r))}</option>`
      )).join('');
      curSel.value = calcState.currentRankId;

      const curIdx = CAREER_RANKS.findIndex(r => r.id === calcState.currentRankId);
      const allowedDesired = CAREER_RANKS.slice(Math.max(0, curIdx + 1));

      if (allowedDesired.length > 0) {
        desSel.disabled = false;
        desSel.innerHTML = allowedDesired.map(r => (
          `<option value="${escapeHtml(r.id)}" style="background:${r.bg};color:${r.fg};font-weight:800;">${escapeHtml(formatRankSummaryLine_(r))}</option>`
        )).join('');
        const nextDes = allowedDesired.some(r => r.id === calcState.desiredRankId)
          ? calcState.desiredRankId
          : allowedDesired[0].id;
        desSel.value = nextDes;
        calcState.desiredRankId = nextDes;
      } else {
        desSel.disabled = true;
        desSel.innerHTML = `<option value="">— Высший ранг достигнут —</option>`;
        calcState.desiredRankId = '';
      }

      if (repMInp && document.activeElement !== repMInp) repMInp.value = calcState.repliesMonth;
      if (outMInp && document.activeElement !== outMInp) outMInp.value = calcState.outreachMonth;
      if (meetMInp && document.activeElement !== meetMInp) meetMInp.value = calcState.meetingsMonth;
      if (meetBaseMInp) meetBaseMInp.value = calcState.repliesMonth;
      if (regMInp && document.activeElement !== regMInp) regMInp.value = calcState.regsMonth;
      if (dateInp && document.activeElement !== dateInp) dateInp.value = calcState.targetDateIso;
      if (offInp && document.activeElement !== offInp) offInp.value = calcState.daysOffPerMonth;

      saveRankCalcState(calcState);

      const curObj = CAREER_RANKS.find(r => r.id === calcState.currentRankId) || CAREER_RANKS[0];
      const desObj = CAREER_RANKS.find(r => r.id === calcState.desiredRankId) || null;

      applyRankSelectColor(curSel, curObj);
      applyRankSelectColor(desSel, desObj);
      renderRankMetaBox(document.getElementById('calcCurrentRankMeta'), curObj, 'Текущий ранг');
      renderRankMetaBox(document.getElementById('calcDesiredRankMeta'), desObj, 'Желаемый ранг');
    }

    function onCalcCurrentRankChange() {
      const curSel = document.getElementById('calcCurrentRankSelect');
      if (!curSel) return;
      const calcState = loadRankCalcState();
      calcState.currentRankId = curSel.value;
      const curIdx = CAREER_RANKS.findIndex(r => r.id === calcState.currentRankId);
      const higher = CAREER_RANKS.slice(Math.max(0, curIdx + 1));
      calcState.desiredRankId = higher.length > 0 ? higher[0].id : '';
      saveRankCalcState(calcState);
      syncRankCalculatorUi(getCurrentProfileParticipant());
    }

    function onCalcDesiredRankChange() {
      const desSel = document.getElementById('calcDesiredRankSelect');
      if (!desSel) return;
      const calcState = loadRankCalcState();
      calcState.desiredRankId = desSel.value;
      saveRankCalcState(calcState);
      syncRankCalculatorUi(getCurrentProfileParticipant());
    }

    function onCalcRepliesInput() {
      const repMInp = document.getElementById('calcRepliesMonth');
      const meetBaseMInp = document.getElementById('calcMeetingBaseMonth');
      const rawVal = repMInp ? String(repMInp.value || '').trim() : '';
      if (meetBaseMInp) {
        meetBaseMInp.value = rawVal;
      }
      onCalcConversionInput();
    }

    function onCalcRegsInput() {
      const regMInp = document.getElementById('calcRegsMonth');
      if (!regMInp) return;
      const raw = String(regMInp.value || '').trim();
      if (raw !== '') {
        const num = Number(raw.replace(',', '.'));
        if (!isNaN(num) && num < 1) {
          regMInp.value = '1';
          showToast('⚠️ Минимум 1 регистрация за месяц (0 ставить нельзя)');
        }
      }
      onCalcConversionInput();
    }

    function onCalcConversionInput() {
      const repMInp = document.getElementById('calcRepliesMonth');
      const outMInp = document.getElementById('calcOutreachMonth');
      const meetMInp = document.getElementById('calcMeetingsMonth');
      const meetBaseMInp = document.getElementById('calcMeetingBaseMonth');
      const regMInp = document.getElementById('calcRegsMonth');
      const dateInp = document.getElementById('calcTargetDateInput');
      const offInp = document.getElementById('calcDaysOffPerMonth');
      const calcState = loadRankCalcState();

      const repRaw = repMInp ? String(repMInp.value || '').trim() : '';
      const outRaw = outMInp ? String(outMInp.value || '').trim() : '';
      const meetRaw = meetMInp ? String(meetMInp.value || '').trim() : '';
      const regRaw = regMInp ? String(regMInp.value || '').trim() : '';
      const offRaw = offInp ? String(offInp.value || '').trim() : '';
      const tDate = dateInp ? String(dateInp.value || '').trim() : '';

      calcState.repliesMonth = repRaw;
      calcState.meetingBaseMonth = repRaw;
      if (meetBaseMInp) meetBaseMInp.value = repRaw;
      calcState.outreachMonth = outRaw;
      calcState.meetingsMonth = meetRaw;
      calcState.regsMonth = regRaw;
      calcState.daysOffPerMonth = offRaw;
      if (/^\d{4}-\d{2}-\d{2}$/.test(tDate)) calcState.targetDateIso = tDate;

      saveRankCalcState(calcState);
    }

    function getCurrentProfileParticipant() {
      if (!state.data || !Array.isArray(state.data.participants)) return null;
      const profSel = document.getElementById('profileSelect');
      const val = profSel ? profSel.value : state.selectedPartner;
      return state.data.participants.find(x => x.name === val) || null;
    }

    function getWorkingDaysUntilDate_(targetDateIso, daysOffPerMonth) {
      const now = new Date();
      const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      let endDay = new Date(startDay.getFullYear(), startDay.getMonth(), startDay.getDate() + 30);

      const m = String(targetDateIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        const parsed = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        if (!isNaN(parsed.getTime())) {
          endDay = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
        }
      }

      const calendarDays = Math.max(1, Math.round((endDay.getTime() - startDay.getTime()) / 86400000));
      const offRate = Math.min(0.85, Math.max(0, (Number(daysOffPerMonth) || 0) / 30));
      const offDaysInPeriod = calendarDays * offRate;
      const workingDays = Math.max(1, Number((calendarDays - offDaysInPeriod).toFixed(1)));
      const workingDaysNoOff = Math.max(1, calendarDays);

      const dd = String(endDay.getDate()).padStart(2, '0');
      const mm = String(endDay.getMonth() + 1).padStart(2, '0');
      const yyyy = endDay.getFullYear();

      return {
        calendarDays,
        offDaysInPeriod: Number(offDaysInPeriod.toFixed(1)),
        workingDays,
        workingDaysNoOff,
        formattedTargetDate: `${dd}.${mm}.${yyyy}`
      };
    }

    // A selected rank alone does not establish the participant's binary-team balance.
    function rankPlanNeed490_(current, desired, trackedRows) {
      const target = mwrRanks.find(r => r[0] === desired.name);
      const baseline = mwrRanks.find(r => r[0] === current.name);
      if (!target) return {error:'Ранг не найден в маркетинг-плане.'};
      if (!Array.isArray(trackedRows)) {
        if (target[2]) return {error:'Для Titanium и выше открой «Мой бизнес-трекер» и внеси фактическое левое и правое плечо.'};
        return {additionalPeopleNeeded:Math.ceil(Math.max(0,target[1]-(baseline?.[1]||0))/6),registrationNeeded:null,personalNeeded:null,leftNeeded:0,rightNeeded:0,tracked:false,dual:false};
      }
      const m = mwr42Metrics(trackedRows,target);
      const registrationNeeded=Math.ceil(Math.max(0,target[1]-m.reg)/6);
      const personalNeeded=Math.max(0,2-m.personal);
      const leftNeeded=target[2]?Math.ceil(Math.max(0,target[2]/2-m.sides.left*6)/6):0;
      const rightNeeded=target[2]?Math.ceil(Math.max(0,target[2]/2-m.sides.right*6)/6):0;
      return {additionalPeopleNeeded:Math.max(registrationNeeded,personalNeeded,leftNeeded+rightNeeded),registrationNeeded,personalNeeded,leftNeeded,rightNeeded,tracked:true,dual:!!target[2]};
    }

    function computeRankPlanDetails() {
      const calcState = loadRankCalcState();
      const curObj = CAREER_RANKS.find(r => r.id === calcState.currentRankId) || CAREER_RANKS[0];
      const desObj = CAREER_RANKS.find(r => r.id === calcState.desiredRankId) || null;

      if (!desObj) {
        return { error: 'Выбери желаемый ранг выше текущего.' };
      }

      const repliesM = Number(String(calcState.repliesMonth || '').replace(',', '.'));
      const outreachM = Number(String(calcState.outreachMonth || '').replace(',', '.'));
      const meetingsM = Number(String(calcState.meetingsMonth || '').replace(',', '.'));
      const meetingBaseM = repliesM;
      const regsM = Number(String(calcState.regsMonth || '').replace(',', '.'));
      const rawOff = String(calcState.daysOffPerMonth || '').trim();
      const daysOffPerMonth = rawOff === '' ? 0 : Math.max(0, Math.min(28, Number(rawOff.replace(',', '.')) || 0));

      if (!repliesM || repliesM <= 0 || !outreachM || outreachM <= 0) {
        return { error: 'Заполни сколько отвечают из общего количества (например, 10 из 100)' };
      }
      if (!meetingsM || meetingsM <= 0) {
        return { error: 'Укажи сколько человек соглашаются на встречу за месяц (например, 5)' };
      }
      if (!regsM || regsM < 1) {
        return { error: 'Укажи сколько человек регистрируется за месяц (минимум 1)' };
      }

      if (repliesM > outreachM || meetingsM > repliesM || regsM > meetingsM)
        return {error:'Проверь воронку: касаний ≥ ответов ≥ встреч ≥ регистраций.'};
      const myTargetPeople = Number(desObj.teamPerLeg) || 0;
      const trackedRows=mwr42Owner&&mwr42Owner===mwr41Key_()?mwrRows:null;
      const need=rankPlanNeed490_(curObj,desObj,trackedRows);
      if(need.error)return need;
      const additionalPeopleNeeded=need.additionalPeopleNeeded;

      // Monthly funnel ratios
      const replyPerOutreach = Math.max(0.01, Math.min(1, repliesM / outreachM));
      const meetingPerReply = Math.max(0.01, Math.min(1, meetingsM / Math.max(0.1, meetingBaseM)));
      const regPerMeeting = Math.max(0.01, Math.min(1, regsM / meetingsM));

      // Total funnel required across the period to bring `additionalPeopleNeeded` registrations
      const totalRegsNeeded = additionalPeopleNeeded;
      const totalMeetingsNeeded = totalRegsNeeded / regPerMeeting;
      const totalRepliesNeeded = totalMeetingsNeeded / meetingPerReply;
      const totalOutreachNeeded = totalRepliesNeeded / replyPerOutreach;

      const timeInfo = getWorkingDaysUntilDate_(calcState.targetDateIso, daysOffPerMonth);
      const wDays = timeInfo.workingDays;

      const rawDailyOutreach = totalOutreachNeeded / wDays;
      const rawDailyReplies = totalRepliesNeeded / wDays;
      const rawDailyMeetings = totalMeetingsNeeded / wDays;
      const rawDailyRegs = totalRegsNeeded / wDays;

      // Round up a planning target; zero means no additional registrations needed.
      const dailyOutreachNeeded = Math.max(0, Math.ceil(rawDailyOutreach));
      const dailyRepliesNeeded = Math.max(0, Math.ceil(rawDailyReplies));
      const dailyMeetingsNeeded = Math.max(0, Math.ceil(rawDailyMeetings));
      const dailyRegsNeeded = Math.max(0, Math.ceil(rawDailyRegs));

      // Monthly equivalent (for 1 month / 30 calendar days, or total if period <= 30 days)
      const monthsInPeriod = Math.max(1, timeInfo.calendarDays / 30);
      const monthlyOutreachNeeded = Math.max(0, Math.ceil(totalOutreachNeeded / monthsInPeriod));
      const monthlyRepliesNeeded = Math.max(0, Math.ceil(totalRepliesNeeded / monthsInPeriod));
      const monthlyMeetingsNeeded = Math.max(0, Math.ceil(totalMeetingsNeeded / monthsInPeriod));
      const monthlyRegsNeeded = Math.max(0, Math.ceil(totalRegsNeeded / monthsInPeriod));

      const dailyOutreachWithoutOff = totalOutreachNeeded / timeInfo.workingDaysNoOff;
      const loadIncreasePct = dailyOutreachWithoutOff > 0
        ? Math.max(0, Math.round(((rawDailyOutreach - dailyOutreachWithoutOff) / dailyOutreachWithoutOff) * 100))
        : 0;

      return {
        curObj,
        desObj,
        repliesM,
        outreachM,
        meetingsM,
        meetingBaseM,
        regsM,
        daysOffPerMonth,
        myTargetPeople,
        additionalPeopleNeeded,
        need,
        timeInfo,
        totalOutreachNeeded: Math.round(totalOutreachNeeded),
        totalRepliesNeeded: Math.round(totalRepliesNeeded),
        totalMeetingsNeeded: Math.round(totalMeetingsNeeded),
        totalRegsNeeded: Math.round(totalRegsNeeded),
        dailyOutreachNeeded,
        dailyRepliesNeeded,
        dailyMeetingsNeeded,
        dailyRegsNeeded,
        monthlyOutreachNeeded,
        monthlyRepliesNeeded,
        monthlyMeetingsNeeded,
        monthlyRegsNeeded,
        dailyOutreachWithoutOff: Math.max(0, Math.ceil(dailyOutreachWithoutOff)),
        loadIncreasePct
      };
    }

    function openRankCalculationModal() {
      const profName = document.getElementById('profileSelect') ? document.getElementById('profileSelect').value : '';
      const profObj = (state.data && Array.isArray(state.data.participants))
        ? state.data.participants.find(x => x.name === profName)
        : null;
      if (!isPartnerAuthorizedForRankCalc_(profObj)) {
        showToast('🔒 Расчёт ранга доступен только при привязанном к профилю Telegram');
        if (profObj) syncRankCalculatorUi(profObj);
        return;
      }

      const plan = computeRankPlanDetails();
      if (plan.error) {
        showToast('⚠️ ' + plan.error);
        return;
      }

      const titleEl = document.getElementById('rankCalcModalTitle');
      const contentEl = document.getElementById('rankCalcModalContent');
      if (titleEl) {
        titleEl.textContent = `📊 ${plan.curObj.name} → ${plan.desObj.name}`;
      }

      const tableRowsHtml = CAREER_RANKS.map(r => {
        const isCur = r.id === plan.curObj.id;
        const isDes = r.id === plan.desObj.id;
        const rowHighlight = isDes
          ? 'outline:2px solid #16a34a;'
          : (isCur ? 'outline:1.5px dashed rgba(15,23,42,0.45);' : '');
        const legCell = r.isAmbassador ? '—' : String(r.teamPerLeg);
        const incomeCell = r.isAmbassador ? r.monthlyIncome : `${r.monthlyIncome}/мес`;
        return `
          <tr style="background:${r.bg};color:${r.fg};${rowHighlight}">
            <td style="padding:7px 8px;font-weight:800;border-bottom:1px solid var(--rt44-217,rgba(0,0,0,0.08));">${escapeHtml(r.name)}</td>
            <td style="padding:7px 8px;font-weight:800;text-align:center;border-bottom:1px solid var(--rt44-217,rgba(0,0,0,0.08));">${escapeHtml(legCell)}</td>
            <td style="padding:7px 8px;font-weight:800;text-align:right;border-bottom:1px solid var(--rt44-217,rgba(0,0,0,0.08));">${escapeHtml(incomeCell)}</td>
          </tr>
        `;
      }).join('');

      const desIncomeNote = plan.desObj.isAmbassador
        ? 'Стартовый уровень'
        : `Расчётное вознаграждение по плану: <strong>${escapeHtml(plan.desObj.monthlyIncome)}</strong>/мес при выполнении условий (не гарантия дохода).`;
      const desShoulderNote = plan.need.dual
        ? `Осталось в двойной команде: слева <strong>${plan.need.leftNeeded}</strong>, справа <strong>${plan.need.rightNeeded}</strong> чел. По регистрационной команде — от ${plan.need.registrationNeeded}, лично — ${plan.need.personalNeeded}. Нижняя оценка прироста: <strong>${plan.additionalPeopleNeeded}</strong> чел. при правильном распределении по веткам.`
        : `Ориентир регистрационной команды: <strong>${plan.myTargetPeople}</strong> чел.; минимальный прирост: <strong>${plan.additionalPeopleNeeded}</strong> чел.${plan.need.tracked?'':' (расчёт от выбранного текущего ранга, без данных трекера).'}`;
      if (contentEl) {
        contentEl.innerHTML = `
          <div style="background:${plan.desObj.bg};color:${plan.desObj.fg};border:1.5px solid ${plan.desObj.border};border-radius:16px;padding:12px 14px;margin-bottom:12px;">
            <div style="font-size:14px;font-weight:800;">
              Цель: ранг ${escapeHtml(plan.desObj.name)} к <strong>${escapeHtml(plan.timeInfo.formattedTargetDate)}</strong>
            </div>
            <div style="font-size:12px;margin-top:4px;line-height:1.4;">
              ${desIncomeNote}
            </div>
            <div style="font-size:12px;margin-top:4px;line-height:1.4;">
              ${desShoulderNote}
            </div>
          </div>

          <div class="admin-note" style="margin-bottom:10px;">
            <div style="font-weight:800;color:var(--rt44-15,#0f291e);margin-bottom:6px;">⚡ Сколько действий нужно делать ежедневно (до ${escapeHtml(plan.timeInfo.formattedTargetDate)}):</div>
            <div>• Касаний / сообщений в день: <strong>~${plan.dailyOutreachNeeded}</strong></div>
            <div>• Отвечают в день: <strong>~${plan.dailyRepliesNeeded}</strong></div>
            <div>• Соглашаются на встречу в день: <strong>~${plan.dailyMeetingsNeeded}</strong></div>
            <div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--rt44-218,rgba(22,163,74,0.14));font-size:11px;color:var(--text-muted);">
              Рабочих дней до цели: <strong>~${Math.round(plan.timeInfo.workingDays)}</strong> из ${plan.timeInfo.calendarDays} дн. (вычтено ~${Math.round(plan.timeInfo.offDaysInPeriod)} дн. без работы при норме ${plan.daysOffPerMonth} дн./мес · рост нагрузки на рабочий день: <strong>+${plan.loadIncreasePct}%</strong>).
            </div>
          </div>

          <div class="admin-note" style="margin-bottom:10px;">
            <div style="font-weight:800;color:var(--rt44-15,#0f291e);margin-bottom:6px;">🗓️ Сколько действий нужно делать в месяц:</div>
            <div>• Касаний / сообщений в месяц: <strong>~${plan.monthlyOutreachNeeded}</strong></div>
            <div>• Отвечают в месяц: <strong>~${plan.monthlyRepliesNeeded}</strong></div>
            <div>• Соглашаются на встречу в месяц: <strong>~${plan.monthlyMeetingsNeeded}</strong></div>
            <div>• Регистраций в месяц: <strong>~${plan.monthlyRegsNeeded}</strong></div>
          </div>

          <div class="boss-section-label">
            <span>Таблица рангов (два плеча и пассив/мес)</span>
          </div>
          <div style="overflow-x:auto;border-radius:14px;border:1px solid var(--rt44-219,rgba(22,163,74,0.18));">
            <table style="width:100%;border-collapse:collapse;font-size:12px;">
              <thead>
                <tr style="background:var(--rt44-68,#0f291e);color:var(--rt44-23,#ffffff);">
                  <th style="padding:8px;text-align:left;">Ранг</th>
                  <th style="padding:8px;text-align:center;">Людей (РК / плечо ДК)*</th>
                  <th style="padding:8px;text-align:right;">Пассив/мес</th>
                </tr>
              </thead>
              <tbody>${tableRowsHtml}</tbody>
            </table>
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;line-height:1.35;">
            * Silver–Platinum: ориентир по рег. команде. С Titanium: ориентир на каждое плечо двойной команды, плюс требования к рег. команде. Состав и периоды квалификации проверяй в MWR Life; расчёт не гарантирует доход.
          </div>
        `;
      }

      const modal = document.getElementById('rankCalcModal');
      if (modal) modal.classList.add('open');
    }

    function closeRankCalculationModal() {
      const modal = document.getElementById('rankCalcModal');
      if (modal) modal.classList.remove('open');
    }

    function onRankModalBackdropClick(event) {
      if (event && event.target && event.target.id === 'rankCalcModal') {
        closeRankCalculationModal();
      }
    }

    async function shareAndSaveRankCalculationImage() {
      const plan = computeRankPlanDetails();
      if (plan.error) {
        showToast('⚠️ ' + plan.error);
        return;
      }

      const overlay = document.getElementById('screenshotOverlay');
      const canvas = document.getElementById('screenshotCanvas');
      if (!overlay || !canvas) return;

      lastShareFilePrefix = `Rakety_Rank_${plan.desObj.name.replace(/\s+/g, '_')}`;
      const w = 740;
      const curIdx = CAREER_RANKS.findIndex(r => r.id === plan.curObj.id);
      const desIdx = CAREER_RANKS.findIndex(r => r.id === plan.desObj.id);
      const sliceStart = Math.max(0, curIdx);
      const sliceEnd = Math.min(CAREER_RANKS.length, Math.max(desIdx + 2, curIdx + 6));
      const previewRanks = CAREER_RANKS.slice(sliceStart, sliceEnd);
      const step = Math.max(26, Math.min(47, Math.floor(300 / previewRanks.length)));
      const h = Math.max(510, 210 + step * previewRanks.length);
      const theme = await shareTheme();
      const ctx = shareCanvas(canvas, w, h, theme);
      roundRectPath(ctx, 20, 20, w - 40, h - 40, 24);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = theme.edge;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = theme.ink;
      ctx.font = '800 20px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText(`📐 РАСЧЁТ РАНГА · ${plan.curObj.name} → ${plan.desObj.name}`, 40, 47, w - 80);

      ctx.textAlign = 'left';
      ctx.fillStyle = theme.accent;
      ctx.font = '800 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText(`Цель: ${plan.timeInfo.formattedTargetDate} · ${plan.desObj.monthlyIncome}`, 40, 70, w - 80);

      roundRectPath(ctx, 38, 84, 325, 355, 18);
      ctx.fillStyle = theme.wash;
      ctx.fill();
      ctx.strokeStyle = theme.edge;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = theme.accent;
      ctx.font = '800 13.5px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText('ПЛАН ДЕЙСТВИЙ (В ДЕНЬ / В МЕСЯЦ)', 54, 112);

      const lines = [
        `• Касаний: ~${plan.dailyOutreachNeeded}/день (~${plan.monthlyOutreachNeeded}/мес)`,
        `• Ответов: ~${plan.dailyRepliesNeeded}/день (~${plan.monthlyRepliesNeeded}/мес)`,
        `• Встреч: ~${plan.dailyMeetingsNeeded}/день (~${plan.monthlyMeetingsNeeded}/мес)`,
        `• Регистраций в месяц: ~${plan.monthlyRegsNeeded}/мес`,
        plan.need.dual ? `• ДК: слева +${plan.need.leftNeeded}, справа +${plan.need.rightNeeded}` : `• РК: ориентир ${plan.myTargetPeople} чел.`,
        `• Минимальный прирост: ${plan.additionalPeopleNeeded} чел.`,
        '  Ориентир, не гарантия квалификации',
        `• Дней без работы/мес: ~${Math.round(plan.daysOffPerMonth)} (+${plan.loadIncreasePct}% нагрузки)`
      ];
      ctx.fillStyle = theme.ink;
      ctx.font = '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      lines.forEach((ln, idx) => {
        ctx.fillText(ln, 54, 142 + idx * 33, 292);
      });

      roundRectPath(ctx, 378, 84, 324, h - 155, 18);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fill();

      ctx.fillStyle = '#0f291e';
      ctx.font = '800 13.5px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText('РАНГИ · ПЛЕЧО · ПАССИВ/МЕС', 394, 113);

      previewRanks.forEach((rk, i) => {
        const ry = 128 + i * step;
        roundRectPath(ctx, 390, ry, 300, step - 5, 7);
        ctx.fillStyle = rk.bg;
        ctx.fill();
        ctx.strokeStyle = rk.border;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = rk.fg;
        ctx.font = '800 11.5px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillText(rk.name, 399, ry + step / 2 + 2, 100);

        ctx.textAlign = 'center';
        ctx.fillText(rk.isAmbassador ? '—' : `${rk.teamPerLeg} чел.`, 544, ry + step / 2 + 2);

        ctx.textAlign = 'right';
        ctx.fillText(rk.monthlyIncome, 681, ry + step / 2 + 2, 96);
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = theme.ink;
      ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText('Минимальная пассивная прибыль · Активная прибыль в 2–3 раза больше 🚀', w / 2, h - 32);
      overlay.classList.add('open');
    }
    if (typeof applyCustomTextsToDom === 'function') applyCustomTextsToDom();
    recovery475.run('Отчёт',()=>renderTasks());
    startupPreviewVisible_ = false;
    const startupGate376_ = event => {
      if (lastSuccessfulDataSync_) return;
      const target = event.target;
      if (!target || !target.closest) return;
      if (target.closest('.nav-btn')) return;
      if (target.closest('.screen button,.screen input,.screen select,.screen textarea,.screen a')) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (event.type === 'click') showToast('Дождись актуальных данных');
      }
    };
    document.addEventListener('click', startupGate376_, true);
    document.addEventListener('keydown', startupGate376_, true);

    loadData(false).finally(()=>{
      loadHeaderMenuOrder_();
      loadGlobalQuestSectionsState_();
      setTimeout(()=>{if(!document.hidden&&!reportSendInFlight_)refreshNotifications_();},1000);
    }).catch(()=>{});
    startAutoSyncEvery10Minutes();
    startMaintenanceLiveSync();
    // Надёжное открытие статистики через делегирование: кнопки истории
    // создаются динамически через innerHTML, поэтому ловим клик на document.
    document.addEventListener('click', function(event) {
      const target = event.target;
      const button = target && typeof target.closest === 'function'
        ? target.closest('.month-stats-open-btn') : null;
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      try {
        openMonthStatsModal_(button.getAttribute('data-month') || '', button.getAttribute('data-partner') || '');
      } catch (error) {
        console.error('Ошибка открытия статистики месяца:', error);
        if (typeof showToast === 'function') showToast('Не удалось открыть статистику месяца');
      }
    }, true);

  