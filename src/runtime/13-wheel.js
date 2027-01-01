    // ==================== КОСМИЧЕСКОЕ КОЛЕСО ЗАДАНИЙ ====================
    const WHEEL_SECTORS_KEY = 'rakety_wheel_sectors_v1';
    const WHEEL_SPINS_KEY = 'rakety_wheel_spins_v1';

    const DEFAULT_WHEEL_SECTORS = [
      { id: 'ws-1', task: 'Сделать 30 касаний', reward: '+15 баллов дополнительно' },
      { id: 'ws-2', task: 'Провести 1 встречу / зум', reward: '×2 за встречи на этой неделе' },
      { id: 'ws-3', task: 'Сделать 20 предложений', reward: '+12 баллов дополнительно' },
      { id: 'ws-4', task: 'Провести 2 трёшки', reward: '+25 баллов дополнительно' },
      { id: 'ws-5', task: 'Выложить 5 единиц контента', reward: '+10 баллов дополнительно' },
      { id: 'ws-6', task: 'Пройти 3 обучения за неделю', reward: '×2 за обучение' }
    ];

    function loadWheelSectors() {
      try {
        const raw = local482.getItem(WHEEL_SECTORS_KEY);
        if (!raw) return [...DEFAULT_WHEEL_SECTORS];
        const parsed = JSON.parse(raw);
        if (!recovery475.safe && Array.isArray(parsed) && parsed.length >= 2 && parsed.every(x=>typeof x?.id==='string'&&typeof x.task==='string'&&typeof x.reward==='string')) {recovery475.validate('admin_save_wheel_sectors',{sectors:parsed});return parsed;}
        return [...DEFAULT_WHEEL_SECTORS];
      } catch (e) {
        return [...DEFAULT_WHEEL_SECTORS];
      }
    }

    function saveWheelSectorsLocal_(sectors) {
      try {
        local482.setItem(WHEEL_SECTORS_KEY, JSON.stringify(sectors));
      } catch (e) {}
    }

    async function saveWheelSectors(sectors) {
      if(sectors.length>40)throw Error('Максимум 40 секторов');
      if(sectors.some(x=>x.task.length>180||x.reward.length>180))throw Error('В задании и награде допускается до 180 символов');
      if(sectors.some(x=>!parseWheelRequirement(x)))throw Error(tr48('Укажи действие, числовую цель и награду от 0,01 до 100 баллов или ×2','Set an action, a numeric target and 0.01–100 points or ×2','Әрекет, сандық мақсат және 0,01–100 ұпай немесе ×2 көрсетіңіз'));
      const result = await callAdminAction('admin_save_wheel_sectors', { sectors });
      const saved = Array.isArray(result.wheelSectors) ? result.wheelSectors : sectors;
      wheelState.sectors = saved;
      saveWheelSectorsLocal_(saved);
      updateWheelUiState();
      return saved;
    }

    function getMondayWeekKey() {
      if(state.data?.calendar53?.monday)return state.data.calendar53.monday;
      // Compute ISO Monday date YYYY-MM-DD in local time (or from todayDate if available)
      let baseDate = new Date();
      if (state.data && state.data.todayDate) {
        const parsed = parseDdMmYyyyToDate(state.data.todayDate);
        if (parsed && !isNaN(parsed.getTime())) baseDate = parsed;
      }
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
      const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
      const diffToMonday = (day === 0 ? -6 : 1 - day);
      d.setDate(d.getDate() + diffToMonday);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }

    function getNextMondayLabel() {
      const start=Date.parse(getMondayWeekKey()+'T00:00:00Z');
      if(!Number.isFinite(start))return '—';
      return new Date(start+604800000).toISOString().slice(0,10).split('-').reverse().join('.');
    }

    function getWheelActorKey() {
      const myName = getMyParticipantName();
      if (myName) return `user:${myName.toLowerCase()}`;
      const actor = getCurrentTgActor();
      if (actor.id) return `tgid:${actor.id}`;
      if (actor.username) return `tgu:${actor.username}`;
      return 'guest';
    }

    function loadWheelSpinsMap() {
      try {
        const raw = local482.getItem(WHEEL_SPINS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function saveWheelSpinRecord(record) {
      const map = loadWheelSpinsMap();
      const key = `${getWheelActorKey()}__${getMondayWeekKey()}`;
      map[key] = record;
      try {
        local482.setItem(WHEEL_SPINS_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    function getCurrentWeekSpinRecord() {
      const map = loadWheelSpinsMap();
      const key = `${getWheelActorKey()}__${getMondayWeekKey()}`;
      const r=map?.[key];
      if(!r||r.weekKey!==getMondayWeekKey()||typeof r.task!=='string'||typeof r.reward!=='string')return null;
      return {...r,sectorId:typeof r.sectorId==='string'?r.sectorId:''};
    }

    let wheelState = {
      sectors: loadWheelSectors(),
      angle: 0,
      angularVelocity: 0,
      spinning: false,
      spinStartTime: 0,
      spinDurationMs: 10000, // ~10 seconds
      boostCount: 0,
      maxBoosts: 2,
      rafId: null,
      lastFrameTime: 0,
      stars: Array.from({ length: 26 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 1.5 + Math.random() * 2.2
      }))
    };



    function wrapCanvasText(ctx, text, maxWidth, maxLines) {
      const words = String(text || '').split(/\s+/);
      const lines = [];
      let cur = '';
      for (let i = 0; i < words.length; i++) {
        const test = cur ? `${cur} ${words[i]}` : words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          if (cur) lines.push(cur);
          cur = words[i];
        }
      }
      if (cur) lines.push(cur);
      if (lines.length > maxLines) {
        const trimmed = lines.slice(0, maxLines);
        let last = trimmed[maxLines - 1];
        while (ctx.measureText(last + '…').width > maxWidth && last.length > 1) {
          last = last.slice(0, -1);
        }
        trimmed[maxLines - 1] = last + '…';
        return trimmed;
      }
      return lines;
    }

        // ==================== ЗВУКОВОЙ ДВИЖОК КОЛЕСА ЗАДАНИЙ (WEB AUDIO API) ====================
    const GLOBAL_SOUND_ENABLED_KEY = 'rakety_global_sound_enabled_v1';

    function isGlobalSoundEnabled_() {
      try {
        const raw = local482.getItem(GLOBAL_SOUND_ENABLED_KEY);
        if (raw === '0' || raw === 'false') return false;
        return true;
      } catch (e) {
        return true;
      }
    }

    function setGlobalSoundEnabled(enabled) {
      const flag = Boolean(enabled);
      try {
        local482.setItem(GLOBAL_SOUND_ENABLED_KEY, flag ? '1' : '0');
      } catch (e) {}
      if (!flag) {
        stopSplashRocketSpaceSound_();
      }
      updateSoundMenuUi_();
      closeSoundControlModal();
      showToast(flag ? '🔊 Звук у всего приложения включён' : '🔇 Звук у всего приложения выключен');
    }

    function updateSoundMenuUi_() {
      const enabled = isGlobalSoundEnabled_();
      const emojiEl = document.getElementById('menuSoundEmoji');
      const statusEl = document.getElementById('soundControlStatusText');
      if (emojiEl) {
        emojiEl.classList.toggle('is-muted', !enabled);
        emojiEl.parentElement.setAttribute('aria-pressed', String(enabled));
      }
      if (statusEl) {
        statusEl.innerHTML = enabled
          ? 'Сейчас звук <strong>включён</strong> для приложения. Видеозаставка работает без звука.'
          : 'Сейчас звук <strong>выключен</strong> для всего приложения.';
      }
    }

    function openSoundControlModal() {
      guide47.prefs();
      updateSoundMenuUi_();
      const modal = document.getElementById('soundControlModal');
      if (modal) modal.classList.add('open');
    }

    function closeSoundControlModal() {
      guide47.stop();
      const modal = document.getElementById('soundControlModal');
      if (modal) modal.classList.remove('open');
    }

    function onSoundModalBackdropClick(event) {
      if (event && event.target && event.target.id === 'soundControlModal') {
        closeSoundControlModal();
      }
    }

    function toggleHeaderMenu(event) {
      if (event) event.stopPropagation();
      const dd = document.getElementById('headerMenuDropdown');
      if (!dd) return;
      dd.classList.toggle('open');
    }

    function closeHeaderMenu() {
      const dd = document.getElementById('headerMenuDropdown');
      if (dd) dd.classList.remove('open');
    }

    function onMenuRefreshClick() {
      closeHeaderMenu();
      loadData(true);
    }

    function onMenuSupportClick(event) {
      closeHeaderMenu();
      toggleSupportPopover(event);
    }

    function onMenuSoundClick(event) {
      if (event) event.stopPropagation();
      closeHeaderMenu();
      openSoundControlModal();
    }

    function onMenuSettingsClick() {
      closeHeaderMenu();
      openSettings();
    }

    document.addEventListener('click', function(e) {
      const dd = document.getElementById('headerMenuDropdown');
      const btn = document.getElementById('hamburgerMenuBtn');
      if (!dd || !dd.classList.contains('open')) return;
      if (dd.contains(e.target) || (btn && btn.contains(e.target))) return;
      dd.classList.remove('open');
    });

    const splashSoundState = {
      active: false,
      nodes: [],
      timers: [],
      masterGain: null
    };

    function startSplashRocketSpaceSound_() {
      if (!isGlobalSoundEnabled_()) return;
      if (splashSoundState.active) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.gain.linearRampToValueAtTime(0.036, now + 0.9);
        master.connect(ctx.destination);

        const nodes = [];
        const timers = [];

        // 1. Deep space drone & fifth harmonic (D2 = 73.42 Hz, A2 = 110 Hz, E3 = 164.81 Hz)
        const padFilter = ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(340, now);
        padFilter.frequency.linearRampToValueAtTime(680, now + 4.2);
        padFilter.Q.setValueAtTime(2.2, now);
        padFilter.connect(master);
        nodes.push(padFilter);

        const padFreqs = [
          { f0: 73.42, f1: 77.78, gain: 0.34, type: 'sine' },
          { f0: 110.0, f1: 116.54, gain: 0.24, type: 'triangle' },
          { f0: 164.81, f1: 174.61, gain: 0.14, type: 'sine' }
        ];
        padFreqs.forEach(p => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = p.type;
          osc.frequency.setValueAtTime(p.f0, now);
          osc.frequency.linearRampToValueAtTime(p.f1, now + 4.5);
          g.gain.setValueAtTime(p.gain, now);
          osc.connect(g);
          g.connect(padFilter);
          osc.start(now);
          nodes.push(osc);
        });

        // 2. Gentle rocket ignition & warp-glide sweep
        const warpOsc = ctx.createOscillator();
        const warpGain = ctx.createGain();
        warpOsc.type = 'sine';
        warpOsc.frequency.setValueAtTime(145, now + 0.15);
        warpOsc.frequency.exponentialRampToValueAtTime(440, now + 2.4);
        warpOsc.frequency.exponentialRampToValueAtTime(293.66, now + 4.6);
        warpGain.gain.setValueAtTime(0.0001, now);
        warpGain.gain.linearRampToValueAtTime(0.11, now + 0.8);
        warpGain.gain.exponentialRampToValueAtTime(0.008, now + 4.6);
        warpOsc.connect(warpGain);
        warpGain.connect(master);
        warpOsc.start(now + 0.15);
        nodes.push(warpOsc);

        // 3. Soft filtered solar-wind / thruster shimmer
        const bufferSize = Math.floor(ctx.sampleRate * 3.0);
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const bandpass = ctx.createBiquadFilter();
        bandpass.type = 'bandpass';
        bandpass.frequency.setValueAtTime(320, now);
        bandpass.frequency.linearRampToValueAtTime(920, now + 3.2);
        bandpass.Q.setValueAtTime(2.6, now);

        const gn = ctx.createGain();
        gn.gain.setValueAtTime(0.16, now);

        whiteNoise.connect(bandpass);
        bandpass.connect(gn);
        gn.connect(master);
        whiteNoise.start(now);
        nodes.push(whiteNoise);

        // 4. Sparkling star/radar arpeggio notes in D major pentatonic
        const starNotes = [587.33, 880.0, 1174.66, 739.99, 1318.51, 880.0];
        starNotes.forEach((freq, idx) => {
          const delayMs = 350 + idx * 580;
          const timerId = setTimeout(() => {
            if (!splashSoundState.active || !isGlobalSoundEnabled_()) return;
            try {
              const tNote = ctx.currentTime;
              const noteOsc = ctx.createOscillator();
              const noteGain = ctx.createGain();
              noteOsc.type = 'sine';
              noteOsc.frequency.setValueAtTime(freq, tNote);
              noteGain.gain.setValueAtTime(0.0001, tNote);
              noteGain.gain.linearRampToValueAtTime(0.075, tNote + 0.03);
              noteGain.gain.exponentialRampToValueAtTime(0.0001, tNote + 0.65);
              noteOsc.connect(noteGain);
              noteGain.connect(master);
              noteOsc.start(tNote);
              noteOsc.stop(tNote + 0.68);
            } catch (e) {}
          }, delayMs);
          timers.push(timerId);
        });

        splashSoundState.active = true;
        splashSoundState.nodes = nodes;
        splashSoundState.timers = timers;
        splashSoundState.masterGain = master;
      } catch (e) {}
    }

    function stopSplashRocketSpaceSound_() {
      if (!splashSoundState.active && (!splashSoundState.timers || splashSoundState.timers.length === 0)) return;
      try {
        if (Array.isArray(splashSoundState.timers)) {
          splashSoundState.timers.forEach(id => clearTimeout(id));
          splashSoundState.timers = [];
        }
        const ctx = wheelAudioState.ctx;
        const now = ctx ? ctx.currentTime : 0;
        if (splashSoundState.masterGain && ctx) {
          splashSoundState.masterGain.gain.cancelScheduledValues(now);
          splashSoundState.masterGain.gain.setTargetAtTime(0.0001, now, 0.09);
        }
        const nodesToStop = splashSoundState.nodes || [];
        splashSoundState.nodes = [];
        setTimeout(() => {
          nodesToStop.forEach(n => {
            try { if (n && typeof n.stop === 'function') n.stop(); } catch (e) {}
            try { if (n && typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
          });
          splashSoundState.active = false;
          splashSoundState.masterGain = null;
        }, 280);
      } catch (e) {
        splashSoundState.active = false;
      }
    }

    const wheelAudioState = {
      ctx: null,
      lastTickSectorIdx: null
    };

    function ensureWheelAudioContext_() {
      if (!isGlobalSoundEnabled_()) return null;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        if (!wheelAudioState.ctx || wheelAudioState.ctx.state === 'closed') {
          wheelAudioState.ctx = new AudioCtx();
        }
        if (wheelAudioState.ctx.state === 'suspended' || wheelAudioState.ctx.state === 'interrupted') {
          if (typeof wheelAudioState.ctx.resume === 'function') {
            wheelAudioState.ctx.resume().catch(() => {
              try {
                wheelAudioState.ctx = new AudioCtx();
              } catch (e2) {}
            });
          }
        }
        return wheelAudioState.ctx;
      } catch (e) {
        return null;
      }
    }

    function playWheelTickSound_(speedFactor) {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const clampedSpeed = Math.max(0.2, Math.min(3.5, Number(speedFactor) || 1));

        osc.type = 'triangle';
        const baseFreq = 520 + Math.min(380, clampedSpeed * 95);
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.042);

        const peakGain = Math.min(0.22, 0.08 + clampedSpeed * 0.035);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peakGain, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.05);
      } catch (e) {}
    }

    function playWheelBoostSound_(boostIndex) {
      // High-pitched boost/start sweep removed; wheel spin sound stays active
    }

    function playWheelWinSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const start = ctx.currentTime + i * 0.085;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(0.14, start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.28);
        });
      } catch (e) {}
    }

    let lastUiTapTime_ = 0;

    function playUiTapSound_() {
      if (!isGlobalSoundEnabled_()) return;
      let ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      try {
        if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
          if (typeof ctx.resume === 'function') ctx.resume().catch(() => {});
        }
        const nowPerf = performance.now();
        if (nowPerf - lastUiTapTime_ < 38) return;
        lastUiTapTime_ = nowPerf;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Subtle, soft iPhone-style haptic tick: ultra-short sine impulse with crisp high-freq drop
        osc.type = 'sine';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.014);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.016);
      } catch (e) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            wheelAudioState.ctx = new AudioCtx();
            ctx = wheelAudioState.ctx;
            const now = ctx.currentTime;
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(920, now);
            osc.frequency.exponentialRampToValueAtTime(340, now + 0.014);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now);
            osc.stop(now + 0.016);
          }
        } catch (e2) {}
      }
    }

    document.addEventListener('pointerdown', function(e) {
      if (!isGlobalSoundEnabled_()) return;
      if (!e || !e.target || typeof e.target.closest !== 'function') return;
      const btn = e.target.closest('button, [role="button"], [role="menuitem"], .nav-btn');
      if (!btn) return;
      if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
      if (btn.id === 'wheelSpinBtn') return;
      playUiTapSound_();
    }, { passive: true, capture: true });

    function drawCosmicWheelFrame(now) {
      const canvas = document.getElementById('questWheelCanvas');
      if (!canvas) return;
      if (!wheelState.spinning && (document.hidden || !canvas.getClientRects().length)) {
        wheelState.lastFrameTime = now;
        wheelState.rafId = requestAnimationFrame(drawCosmicWheelFrame);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = canvas.clientWidth || 300;
      if (canvas.width !== Math.round(size * dpr) || canvas.height !== Math.round(size * dpr)) {
        canvas.width = Math.round(size * dpr);
        canvas.height = Math.round(size * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const dt = wheelState.lastFrameTime ? Math.min(0.05, (now - wheelState.lastFrameTime) / 1000) : 0.016;
      wheelState.lastFrameTime = now;

      const t = now * 0.001;
      const cx = size / 2;
      const cy = size / 2 + 4;
      const outerR = size * 0.443;

      // Update angle: gentle idle sway when not spinning, 10s smooth deceleration when spinning
      let renderAngle = wheelState.angle;
      if (wheelState.spinning) {
        const elapsed = now - wheelState.spinStartTime;
        const progress = Math.min(1, elapsed / wheelState.spinDurationMs);
        // Smooth ease-out curve with boost impulse decay
        const easeFactor = Math.pow(1 - progress, 2.2);
        const baseSpeed = 11.5 * easeFactor;
        wheelState.angularVelocity = Math.max(baseSpeed, wheelState.angularVelocity * Math.pow(0.28, dt));
        wheelState.angle = (wheelState.angle + wheelState.angularVelocity * dt) % (Math.PI * 2);
        if(progress>.70&&wheelState.serverSpin){
          const pool=wheelState.sectors.length?wheelState.sectors:DEFAULT_WHEEL_SECTORS;
          const i=pool.findIndex(v=>v.task===wheelState.serverSpin.task);
          if(i>=0){
            const turn=2*Math.PI,target=turn*(1-(i+.5)/pool.length);
            if(wheelState.dest46==null)wheelState.dest46=[wheelState.angle,(target-wheelState.angle+turn)%turn];
            const [base,distance]=wheelState.dest46;
            wheelState.angle=base+distance*(1-Math.pow(Math.max(0,(1-progress)/.30),3));
          }
        }
        renderAngle = wheelState.angle;

        const curSectorIdx = getWinningSectorIndex();
        if (wheelAudioState.lastTickSectorIdx !== curSectorIdx) {
          wheelAudioState.lastTickSectorIdx = curSectorIdx;
          playWheelTickSound_(wheelState.angularVelocity / 7);
        }

        if (progress >= 1) {
          wheelState.spinning = false;
          wheelState.angularVelocity = 0;
          wheelAudioState.lastTickSectorIdx = null;
          finishWheelSpin();
        }
      } else {
        // Gentle left-right sway in resting state
        renderAngle = wheelState.angle + (matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : Math.sin(t * 1.55) * 0.095);
      }

      ctx.clearRect(0, 0, size, size);

      // Subtle cosmic twinkling stars around wheel
      for (let i = 0; i < wheelState.stars.length; i++) {
        const st = wheelState.stars[i];
        const alpha = 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        ctx.fillStyle = i % 2 === 0 ? `rgba(110, 231, 183, ${alpha.toFixed(2)})` : `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x * size, st.y * size, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Outer cosmic nebula glow
      const halo = ctx.createRadialGradient(cx, cy, outerR * 0.85, cx, cy, outerR * 1.16);
      halo.addColorStop(0, 'rgba(52, 211, 153, 0.32)');
      halo.addColorStop(0.6, 'rgba(56, 189, 248, 0.14)');
      halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR * 1.16, 0, Math.PI * 2);
      ctx.fill();

      const sectors = wheelState.sectors.length > 0 ? wheelState.sectors : DEFAULT_WHEEL_SECTORS;
      const count = sectors.length;
      const arc = (Math.PI * 2) / count;

      // Draw wheel sectors
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(renderAngle);

      for (let i = 0; i < count; i++) {
        const startA = i * arc - Math.PI / 2;
        const endA = startA + arc;
        const palette = ['#15514d','#233c69','#563661','#194c66','#574126','#344068'];
        const color = palette[i % palette.length];

        const segGrad = ctx.createRadialGradient(0, 0, 14, 0, 0, outerR);
        segGrad.addColorStop(0, '#0e1728');
        segGrad.addColorStop(1, color);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, outerR, startA, endA);
        ctx.closePath();
        ctx.fillStyle = segGrad;
        ctx.fill();

        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(226, 237, 255, 0.43)';
        ctx.stroke();

        // Anchor the label to its wedge. Its orientation is fixed in wheel-local coordinates.
        ctx.save();
        ctx.clip();
        const midAngle = startA + arc / 2;
        const labelRadius = outerR * (count > 9 ? 0.72 : 0.63);
        ctx.rotate(midAngle);
        ctx.translate(labelRadius, 0);
        // Pick the orientation once from the unrotated sector, never from the spin angle.
        if (Math.cos(midAngle) < 0) ctx.rotate(Math.PI);
        const fontSize = Math.max(10, Math.min(14, size * 0.042));
        const lineHeight = fontSize * 1.14;
        const maxWidth = outerR * 0.64;
        const maxLines = count <= 8 ? 3 : count <= 13 ? 2 : 1;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
        const lines = wrapCanvasText(ctx, sectors[i].task, maxWidth, maxLines);
        lines.forEach((line, index) => {
          if (ctx.measureText(line).width > maxWidth) {
            let end = line.length;
            while (end > 1 && ctx.measureText(line.slice(0, end) + '…').width > maxWidth) end--;
            line = line.slice(0, end) + '…';
          }
          ctx.fillText(line, 0, (index - (lines.length - 1) / 2) * lineHeight);
        });
        ctx.restore();
      }

      // Brushed rim with a thin inner highlight.
      const rim = ctx.createLinearGradient(-outerR, -outerR, outerR, outerR);
      rim.addColorStop(0, '#f8e6bc');
      rim.addColorStop(0.52, '#867455');
      rim.addColorStop(1, '#fff0cd');
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 1, 0, Math.PI * 2);
      ctx.lineWidth = 5;
      ctx.strokeStyle = rim;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, outerR - 4, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#fff3d953';
      ctx.stroke();

      ctx.restore();

      // Center rocket hub
      const hubGrad = ctx.createLinearGradient(cx - 24, cy - 24, cx + 24, cy + 24);
      hubGrad.addColorStop(0, '#2b4456');
      hubGrad.addColorStop(1, '#0b1628');
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 12;
      ctx.fillStyle = hubGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.067, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#f4ddb0';
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.067, 0, Math.PI * 2);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '18px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillText('🚀', cx, cy + 1);
      ctx.textBaseline = 'alphabetic';

      // Top pointer arrow (12 o'clock)
      const ptrY = cy - outerR - 5;
      ctx.save();
      ctx.shadowColor = 'rgba(251, 191, 36, 0.6)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffdf99';
      ctx.strokeStyle = '#0f291e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, ptrY + 18);
      ctx.lineTo(cx - 11, ptrY - 2);
      ctx.lineTo(cx + 11, ptrY - 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      wheelState.rafId = requestAnimationFrame(drawCosmicWheelFrame);
    }

    function startWheelCanvasLoop() {
      if (wheelState.rafId) cancelAnimationFrame(wheelState.rafId);
      wheelState.lastFrameTime = performance.now();
      wheelState.rafId = requestAnimationFrame(drawCosmicWheelFrame);
    }

    function getWinningSectorIndex() {
      const sectors = wheelState.sectors.length > 0 ? wheelState.sectors : DEFAULT_WHEEL_SECTORS;
      const count = sectors.length;
      const arc = (Math.PI * 2) / count;
      // Pointer is at top (-PI/2). Wheel is rotated by `wheelState.angle`.
      // Normalized angle under pointer:
      const norm = (((-wheelState.angle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(norm / arc) % count;
    }

    async function onWheelSpinButtonClick() {
      if (wheelState.spinning) {
        // Allow up to 2 speed boosts while spinning
        if (wheelState.boostCount < wheelState.maxBoosts) {
          wheelState.boostCount += 1;
          wheelState.angularVelocity += 11 + wheelState.boostCount * 4;
          playWheelBoostSound_(wheelState.boostCount);
          updateWheelUiState();
          showToast(`⚡ Ускорение (${wheelState.boostCount}/${wheelState.maxBoosts})!`);
        }
        return;
      }

      const existing = getCurrentWeekSpinRecord();
      if (existing) {
        showToast(`⏳ Колесо уже прокручено на этой неделе! Следующий спин с понедельника (${getNextMondayLabel()})`);
        updateWheelUiState();
        return;
      }

      if(wheelState.reserving)return;
      wheelState.reserving=true;const button=document.getElementById('wheelSpinBtn');button.disabled=true;button.textContent='Закрепляю задание…';
      try{
        const reply=await postAppAction_('log_wheel_spin',{name:getMyParticipantName(),weekKey:getMondayWeekKey()});
        if(typeof reply?.spin?.task!=='string'||typeof reply.spin.reward!=='string'||reply.spin.weekKey!==getMondayWeekKey())throw Error('Обнови приложение');
        wheelState.serverSpin=reply.spin;
      }catch(e){showToast(e.message);updateWheelUiState();return}
      finally{wheelState.reserving=false}
      ensureWheelAudioContext_();
      wheelAudioState.lastTickSectorIdx = getWinningSectorIndex();
      playWheelBoostSound_(0);
      wheelState.spinning = true;
      wheelState.spinStartTime = performance.now();
      wheelState.boostCount = 0;
      wheelState.angularVelocity = 14 + Math.random() * 4;
      updateWheelUiState();
    }

    function parseWheelRequirement(sector) {
      if (!sector) return null;
      const taskText = String(sector.task || '').trim();
      const rewardText = String(sector.reward || '').trim();

      let targetCount = Number(sector.targetCount) || 0;
      if (!targetCount) {
        const numMatch = taskText.match(/(\d+(?:[.,]\d+)?)/);
        if (numMatch) {
          targetCount = Number(numMatch[1].replace(',', '.')) || 0;
        }
      }

      let targetTaskKey = String(sector.targetTaskKey || '').trim();
      if (!targetTaskKey) {
        const low = taskText.toLowerCase().replace(/ё/g, 'е');
        if (low.includes('трёш') || low.includes('треш')) targetTaskKey = low.includes('пров') ? 'Провёл трёшку' : 'Вывел на трёшку';
        else if (low.includes('касан')) targetTaskKey = 'Касание';
        else if (low.includes('предлож')) targetTaskKey = 'Предложения';
        else if (low.includes('встреч') || low.includes('зум')) targetTaskKey = 'Встреча / Зум';
        else if (low.includes('контент') || low.includes('рилс') || low.includes('пост')) targetTaskKey = 'Контент';
        else if (low.includes('обуч')) targetTaskKey = 'Обучение';
        else if (low.includes('регистр')) targetTaskKey = 'Регистрация';
      }

      if(!targetCount&&taskText==='Провести встречи / зумы')targetCount=1;
      const twice=/^[×xх*]\s*2(?:\s|$)/i.test(rewardText);
      const fixed=rewardText.match(/^\+?\s*(\d+(?:[.,]\d{1,2})?)(?=\s|$|б)/i);
      const rate={'Обучение':2,'Контент':1,'Касание':0.5,'Предложения':1,'Встреча / Зум':8,'Вывел на трёшку':10,'Провёл трёшку':5,'Регистрация':100}[targetTaskKey];
      const bonusPoints=twice?rate*targetCount:Number(sector.bonusPoints||fixed?.[1]?.replace(',','.'));
      if(!rate||!Number.isInteger(targetCount)||targetCount<1||!Number.isFinite(bonusPoints)||bonusPoints<=0||(!twice&&bonusPoints>100))return null;
      return {targetTaskKey,targetCount,bonusPoints,rate:twice?rate:0};
    }

    function evaluateWheelSpinProgress(record,auto=true) {
      if (!record) return { completed: false, currentCount: 0, targetCount: 0, earnedBonus: 0, statusText: '' };
      const req = parseWheelRequirement(record);
      if (!req) {
        return {
          completed: false,
          currentCount: 0,
          targetCount: 0,
          earnedBonus: 0,
          statusText: tr48('Попроси администратора уточнить цель задания','Ask an admin to check the task target','Әкімшіден тапсырма мақсатын нақтылауды сұраңыз')
        };
      }

      const participants = (state.data && state.data.participants) || [];
      const myName = getMyParticipantName();
      const myObj = myName ? participants.find(p => p.name === myName) : null;
      let currentCount = myObj ? getActionValue(myObj.actions, req.targetTaskKey) : 0;
      if(record.weekKey){
        const start=Date.parse(record.weekKey+'T00:00:00+05:00');
        currentCount=(state.data?.bossDamageReports||[]).reduce((sum,r)=>{
          if(!r||r.name!==myName||!/засчит/i.test(r.status)||/не\s*засчит|отмен/i.test(r.status))return sum;
          const time=Number(r.timestamp);
          return time>=start&&time<start+604800000?sum+getActionValue(r.actions,req.targetTaskKey):sum;
        },0);
      }
      const earnedBonus=record.done===true?Number(record.credited481??(req.rate?2:req.bonusPoints)):0;
      const expected=req.rate?req.rate*currentCount:req.bonusPoints;
      const credited=record.done===true&&(!record.multiplier481||earnedBonus>=expected);
      const completed=record.done===true||currentCount>=req.targetCount;
      if(auto&&completed&&!credited&&!wheelState.busy48&&!(wheelState.sync46>Date.now()))
        setTimeout(()=>syncWheelBonusToSheetIfCompleted(record),0);
      return {
        completed,credited,
        currentCount,
        targetCount: req.targetCount,
        bonusPoints: req.bonusPoints,
        earnedBonus,
        statusText: completed&&!credited?(wheelState.failed48?tr48('Начисление не подтверждено','Credit unconfirmed','Ұпай расталмады'):tr48('Проверяем начисление…','Checking reward…','Ұпай тексерілуде…')):credited
          ? '✅ '+tr48('Начислено','Credited','Есептелді')+' +'+earnedBonus
          : '⏳ '+tr48('До воскресенья','By Sunday','Жексенбіге дейін')+' · '+currentCount+'/'+req.targetCount+' · '+req.targetTaskKey
      };
    }

    function getMyWheelBonusPoints() {
      const record = getCurrentWeekSpinRecord();
      const evalRes = evaluateWheelSpinProgress(record);
      return Number(evalRes.earnedBonus) || 0;
    }

    function openWheelSpinPopupModal(record) {
      if (!record) return;
      const modal = document.getElementById('wheelSpinPopupModal');
      const body = document.getElementById('wheelSpinPopupBody');
      if (!modal || !body) return;

      const prog = evaluateWheelSpinProgress(record);
      const nextMon = getNextMondayLabel();
      body.innerHTML = `
        <div class="award-popup-card-box">
          <div class="medal-icon">🎡</div>
          <div>
            <div class="medal-title">${escapeHtml(record.task || 'Задание недели')}${escapeHtml(rakety53.tip(record))}</div>
            <div class="medal-sub">Награда: <strong>${escapeHtml(record.reward || '')}</strong></div>
          </div>
        </div>
        <div class="award-detail-grid">
          <div class="award-detail-box">
            <div class="award-detail-lbl">Дата выпадения</div>
            <div class="award-detail-val">${escapeHtml(record.spunAt || getTodayDdMmYyyy())}</div>
          </div>
          <div class="award-detail-box">
            <div class="award-detail-lbl">Следующий спин</div>
            <div class="award-detail-val">${escapeHtml(nextMon)}</div>
          </div>
        </div>
        <div class="admin-note" style="margin-top:10px;margin-bottom:0;">
          ${escapeHtml(prog.statusText || 'Задание закреплено на текущую неделю.')}
        </div>
      `;
      modal.classList.add('open');
    }

    function closeWheelSpinPopupModal() {
      const modal = document.getElementById('wheelSpinPopupModal');
      if (modal) modal.classList.remove('open');
    }

    function onWheelSpinPopupBackdropClick(event) {
      if (event && event.target && event.target.id === 'wheelSpinPopupModal') {
        closeWheelSpinPopupModal();
      }
    }

    function finishWheelSpin() {
      const sectors = wheelState.sectors.length > 0 ? wheelState.sectors : DEFAULT_WHEEL_SECTORS;
      const record={...wheelState.serverSpin,spunAt:getTodayDdMmYyyy()};
      const wonSector=record;wheelState.dest46=null;wheelState.serverSpin=null;
      saveWheelSpinRecord(record);
      playWheelWinSound_();
      syncWheelBonusToSheetIfCompleted(record);
      updateWheelUiState();
      openWheelSpinPopupModal(record);
      showToast(`🎉 Выпало задание: ${wonSector.task} (${wonSector.reward})`);
    }

    async function syncWheelBonusToSheetIfCompleted(record,retry=false){
      if(window.ops47?.preview||!record||(record.done&&!record.multiplier481)||wheelState.busy48||!state.data||record.weekKey!==getMondayWeekKey()||(!retry&&wheelState.sync46>Date.now()))return;
      const name=getMyParticipantName(),prog=evaluateWheelSpinProgress(record,false);
      if(!name||prog.credited||!prog.completed||!(prog.bonusPoints>0))return;
      wheelState.busy48=true;wheelState.failed48=false;
      try{
        const result=await Promise.race([postAppAction_('sync_wheel_bonus',{name,weekKey:record.weekKey,task:record.task,bonusPoints:prog.bonusPoints}),new Promise((_,fail)=>setTimeout(()=>fail(Error('timeout')),35000))]);
        if(record.weekKey===getMondayWeekKey()&&record.task===getCurrentWeekSpinRecord()?.task){
          saveWheelSpinRecord({...record,...result.spin,done:true});
          setTimeout(()=>loadData(false,{silent:true}),350);
        }
      }catch(e){wheelState.failed48=true}
      finally{wheelState.sync46=Date.now()+30000;wheelState.busy48=false;updateWheelUiState()}
    }

    function updateWheelUiState() {
      const btn = document.getElementById('wheelSpinBtn');
      const pill = document.getElementById('wheelStatusPill');
      const resCard = document.getElementById('wheelResultCard');
      const resTask = document.getElementById('wheelResultTask');
      const resReward = document.getElementById('wheelResultReward');
      const resMeta = document.getElementById('wheelResultMeta');
      if (!btn) return;

      const record = getCurrentWeekSpinRecord();
      const nextMon = getNextMondayLabel();

      if (wheelState.spinning) {
        const leftBoosts = wheelState.maxBoosts - wheelState.boostCount;
        btn.disabled = leftBoosts <= 0;
        btn.classList.add('boost-mode');
        btn.textContent = leftBoosts > 0
          ? `⚡ Ускорить вращение (осталось ${leftBoosts})`
          : '🚀 Максимальная скорость!';
        if (pill) pill.textContent = 'Вращается...';
        return;
      }

      btn.classList.remove('boost-mode');

      if (record) {
        btn.disabled = true;
        btn.textContent = '🔒 '+tr48('Доступно с понедельника','Available Monday','Дүйсенбіде қолжетімді')+' ('+nextMon+')';
        if (pill) pill.textContent = tr48('Задание получено','Task assigned','Тапсырма берілді');
        if (resCard) {
          const prog = evaluateWheelSpinProgress(record);
          resCard.style.display = 'block';
          if (resTask) resTask.textContent = record.task+rakety53.tip(record);
          if (resReward) {
            resReward.textContent = prog.completed&&!prog.credited?tr48('Выполнено','Completed','Орындалды')+' · '+record.reward:prog.credited
              ? '🏆 '+tr48('Задание выполнено','Task completed','Тапсырма орындалды')
              : '🎯 '+tr48('Награда','Reward','Сыйақы')+' · '+record.reward;
          }
          if (resMeta) {
            resMeta.textContent = prog.statusText+' · '+tr48('Сброс в понедельник','Resets Monday','Дүйсенбіде жаңарады')+' '+nextMon;
            if(prog.completed&&!prog.credited&&wheelState.failed48)action48(resMeta,tr48('Повторить проверку','Retry','Қайта тексеру'),()=>syncWheelBonusToSheetIfCompleted(record,true));
          }
        }
      } else {
        btn.disabled = false;
        btn.textContent = 'Крутить колесо';
        if (pill) pill.textContent = 'Доступен 1 спин';
        if (resCard) resCard.style.display = 'none';
      }
    }

    function renderAdminWheelManager() {
      rakety53.preview();
      const listEl = document.getElementById('adminWheelSectorsList');
      const pillEl = document.getElementById('adminWheelCountPill');
      const sectors = wheelState.sectors || [];
      if (pillEl) pillEl.textContent = sectors.length+' / 40';
      if (!listEl) return;
      if (sectors.length === 0) {
        listEl.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">Секторов пока нет</div>`;
        return;
      }
      listEl.innerHTML = sectors.map((sector, idx) => `
        <div class="boss-list-item is-active" style="align-items:flex-start;gap:10px;">
          <div style="flex:1;min-width:0;">
            <div class="boss-list-title">${idx + 1}. ${escapeHtml(sector.task)}</div>
            <div class="boss-list-sub">Награда: ${escapeHtml(sector.reward)}</div>
            <input type="text" id="adminWheelSectorName${idx}" value="${escapeHtml(sector.task)}" maxlength="180" aria-label="Название сектора ${idx + 1}" style="width:100%;margin-top:8px;">
            <input type="text" id="adminWheelReward481${idx}" value="${escapeHtml(sector.reward)}" aria-label="Награда" maxlength="180" style="width:100%;margin-top:8px;">
            <div class="grid466">
              <button type="button" class="secondary-btn" onclick="adminMoveWheelSector('${escapeJs(sector.id)}',-1)" ${idx === 0 ? 'disabled' : ''}>↑ Вверх</button>
              <button type="button" class="secondary-btn" onclick="adminMoveWheelSector('${escapeJs(sector.id)}',1)" ${idx === sectors.length - 1 ? 'disabled' : ''}>↓ Вниз</button>
              <button type="button" class="primary-btn" onclick="adminRenameWheelSector('${escapeJs(sector.id)}',${idx})">Сохранить</button>
              <button type="button" class="danger-btn" onclick="adminRemoveWheelSector('${escapeJs(sector.id)}')">Убрать</button>
            </div>
          </div>
        </div>
      `).join('');
    }

    async function loadAdminWheelSpinHistory() {
      const listEl = document.getElementById('adminWheelSpinHistoryList');
      if (!listEl) return;
      listEl.innerHTML = '<div class="admin-note">Загружаю историю…</div>';
      try {
        const result = await callAdminAction('admin_get_wheel_spin_history', {});
        const spins = Array.isArray(result.spins) ? result.spins : [];
        if (!spins.length) {
          listEl.innerHTML = '<div class="admin-note">Пока нет записей о вращениях. Новые вращения появятся здесь автоматически.</div>';
          return;
        }
        listEl.innerHTML = spins.map((spin, index) => `
          <div class="boss-list-item is-active" style="display:block;margin-bottom:7px;">
            <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
              <div class="boss-list-title">${spins.length - index}. ${escapeHtml(spin.name || 'Участник')}</div>
              <div class="boss-list-sub" style="white-space:nowrap;">${escapeHtml(spin.spunAt || '')}</div>
            </div>
            <div style="font-size:13px;font-weight:700;margin-top:5px;">🎯 ${escapeHtml(spin.task || '')}</div>
            <div class="boss-list-sub" style="margin-top:3px;">Награда: ${escapeHtml(spin.reward || '—')}</div>
            <div class="boss-list-sub" style="margin-top:3px;">Неделя: ${escapeHtml(spin.weekKey || '—')} · ${escapeHtml(spin.tgUsername || (spin.tgId ? 'ID: ' + spin.tgId : 'Telegram не привязан'))}</div>
          </div>
        `).join('');
      } catch (error) {
        listEl.innerHTML = `<div class="admin-note">Не удалось загрузить историю: ${escapeHtml(error.message || 'ошибка')}</div>`;
      }
    }

    async function adminAddWheelSector() {
      const taskInp = document.getElementById('adminWheelTaskInput');
      const rewardInp = document.getElementById('adminWheelRewardInput');
      const taskText = String(taskInp ? taskInp.value : '').trim();
      const rewardText = String(rewardInp ? rewardInp.value : '').trim();
      if (!taskText) { showToast('⚠️ Впиши текст задания для колеса'); return; }
      if (!rewardText) { showToast('⚠️ Впиши повышенную оценку баллов (награду)'); return; }
      const next = [...wheelState.sectors, { id: `ws-${Date.now()}`, task: taskText, reward: rewardText }];
      try {
        await saveWheelSectors(next);
        if (taskInp) taskInp.value = '';
        if (rewardInp) rewardInp.value = '';meters482();
        renderAdminWheelManager();
        showToast('🎡 Сектор добавлен и сохранён для всех участников');
      } catch (err) { showToast('⚠️ Не удалось сохранить сектор: ' + err.message); }
    }

    async function adminRenameWheelSector(sectorId, index) {
      const target = wheelState.sectors.find(sector => sector.id === sectorId);
      if (!target) return;
      const nameInput = document.getElementById(`adminWheelSectorName${index}`);
      const cleanName = String(nameInput ? nameInput.value : '').trim();
      if (!cleanName) { showToast('⚠️ Название не может быть пустым'); return; }
      const reward=document.getElementById('adminWheelReward481'+index).value.trim();
      const next = wheelState.sectors.map(sector => sector.id === sectorId ? { ...sector, task: cleanName,reward } : sector);
      try {
        await saveWheelSectors(next);
        renderAdminWheelManager();
        showToast('✏️ Сектор обновлён для всех участников');
      } catch (err) { showToast('⚠️ Не удалось сохранить название: ' + err.message); }
    }

    async function adminMoveWheelSector(sectorId, direction) {
      const next = [...wheelState.sectors];
      const from = next.findIndex(sector => sector.id === sectorId);
      const to = from + Number(direction);
      if (from < 0 || to < 0 || to >= next.length) return;
      [next[from], next[to]] = [next[to], next[from]];
      try {
        await saveWheelSectors(next);
        renderAdminWheelManager();
        showToast('↕️ Порядок секторов сохранён для всех участников');
      } catch (err) { showToast('⚠️ Не удалось изменить порядок: ' + err.message); }
    }

    function adminRemoveWheelSector(sectorId) {
      if ((wheelState.sectors || []).length <= 2) {
        showToast('⚠️ В колесе должно оставаться минимум 2 задания');
        return;
      }
      const target = wheelState.sectors.find(sector => sector.id === sectorId);
      if (!target) return;
      openAdminConfirm({
        title: '🗑️ Удалить задание из колеса?',
        text: `Убрать сектор <strong>${escapeHtml(target.task)}</strong> (${escapeHtml(target.reward)})?`,
        confirmLabel: 'Да, убрать', danger: true,
        onConfirm: async () => {
          try {
            await saveWheelSectors(wheelState.sectors.filter(sector => sector.id !== sectorId));
            renderAdminWheelManager();
            showToast('🗑️ Сектор удалён у всех участников');
          } catch (err) { showToast('⚠️ Не удалось удалить сектор: ' + err.message); }
        }
      });
    }

    function adminResetMyWheelSpin() {
      openAdminConfirm({
        title: '🔄 Сбросить вращение колеса?',
        text: 'Сбросить отметку прокрутки колеса на текущей неделе для твоего аккаунта, чтобы протестировать вращение заново?',
        confirmLabel: 'Да, сбросить',
        danger: false,
        onConfirm: async () => {
          const map = loadWheelSpinsMap();
          const key = `${getWheelActorKey()}__${getMondayWeekKey()}`;
          delete map[key];
          try {
            local482.setItem(WHEEL_SPINS_KEY, JSON.stringify(map));
          } catch (e) {}
          updateWheelUiState();
          showToast('Сервер сохранит прежнее задание');
        }
      });
    }


