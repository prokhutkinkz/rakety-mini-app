    // ==================== ОПОВЕЩЕНИЕ О ТЕХ.РАБОТАХ ====================
    const MAINT_ENABLED_KEY = 'rakety_maintenance_enabled_v1';
    const MAINT_DISMISSED_KEY = 'rakety_maintenance_dismissed_v1';
    const MAINT_SERVER_STATE_KEY = 'rakety_maintenance_server_flag_v1';
    const MAINT_SEEN_NONCE_KEY = 'rakety_maintenance_seen_nonce_v1';
    const MAINT_STARTED_AT_KEY = 'rakety_maintenance_started_at_v1';
    const MAINT_AUTO_OFF_MS = 2 * 60 * 60 * 1000; // 2 hours
    const MAINT_BEEP_PLAYED_NONCE_KEY = 'rakety_maintenance_beep_nonce_v1';

    let maintAutoOffTimerId = null;
    let lastRenderedMaintBannerActive_ = false;

    function playMaintenanceBeepBeepSound_() {
      if (!isGlobalSoundEnabled_()) return;
      const ctx = ensureWheelAudioContext_();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const beeps = [
          { offset: 0.00, dur: 0.11, freq: 880 },
          { offset: 0.17, dur: 0.11, freq: 1046.5 }
        ];
        beeps.forEach(b => {
          const t0 = now + b.offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(b.freq, t0);
          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.055, t0 + 0.012);
          gain.gain.setValueAtTime(0.052, t0 + Math.max(0.02, b.dur - 0.025));
          gain.gain.exponentialRampToValueAtTime(0.0001, t0 + b.dur);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + b.dur + 0.02);
        });
      } catch (e) {}
    }

    function getMaintenanceStartedAtMs_() {
      if (state.data && state.data.maintenanceStartedAt) {
        const v = Number(state.data.maintenanceStartedAt);
        if (!isNaN(v) && v > 0) return v;
      }
      try {
        const raw = local482.getItem(MAINT_STARTED_AT_KEY);
        const v = Number(raw);
        if (!isNaN(v) && v > 0) return v;
      } catch (e) {}
      return 0;
    }

    function setMaintenanceStartedAtMs_(tsMs) {
      const val = Number(tsMs) || 0;
      try {
        if (val > 0) local482.setItem(MAINT_STARTED_AT_KEY, String(val));
        else local482.removeItem(MAINT_STARTED_AT_KEY);
      } catch (e) {}
      if (state.data) {
        state.data.maintenanceStartedAt = val;
      }
    }

    function scheduleMaintenanceAutoOff_() {
      if (maintAutoOffTimerId) {
        clearTimeout(maintAutoOffTimerId);
        maintAutoOffTimerId = null;
      }
      if (!getMaintenanceEnabled()) return;
      const startedAt = getMaintenanceStartedAtMs_();
      if (!startedAt) return;
      const remainingMs = startedAt + MAINT_AUTO_OFF_MS - Date.now();
      if (remainingMs <= 0) {
        autoDisableMaintenanceAfter2Hours_();
        return;
      }
      maintAutoOffTimerId = setTimeout(() => {
        autoDisableMaintenanceAfter2Hours_();
      }, remainingMs);
    }

    async function autoDisableMaintenanceAfter2Hours_() {
      if (maintAutoOffTimerId) {
        clearTimeout(maintAutoOffTimerId);
        maintAutoOffTimerId = null;
      }
      if (!getMaintenanceEnabled()) return;
      const nonce = String(Date.now());
      try {
        local482.setItem(MAINT_ENABLED_KEY, '0');
        local482.setItem(MAINT_SERVER_STATE_KEY, '0');
        local482.removeItem(MAINT_STARTED_AT_KEY);
      } catch (e) {}
      if (state.data) {
        state.data.maintenanceMode = false;
        state.data.maintenanceStartedAt = 0;
        state.data.maintenanceUpdatedAt = nonce;
      }
      renderMaintenanceBanner();
      try {
        if (state.apiUrl) {
          const actor = getCurrentTgActor();
          await fetch(state.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'admin_set_maintenance',proof46:shield46.proof,
              initData: tg && tg.initData ? tg.initData : '',
              enabled: false,
              startedAt: 0,
              autoExpired: true,
              updatedAt: nonce,
              adminTgId: actor.id,
              adminTgUsername: actor.username
            })
          });
        }
      } catch (e) {}
    }

    function checkAndExpireMaintenanceIfNeeded_() {
      if (!getMaintenanceEnabled()) {
        if (maintAutoOffTimerId) {
          clearTimeout(maintAutoOffTimerId);
          maintAutoOffTimerId = null;
        }
        return false;
      }
      const startedAt = getMaintenanceStartedAtMs_();
      if (!startedAt) {
        setMaintenanceStartedAtMs_(Date.now());
        scheduleMaintenanceAutoOff_();
        return false;
      }
      if (Date.now() - startedAt >= MAINT_AUTO_OFF_MS) {
        autoDisableMaintenanceAfter2Hours_();
        return true;
      }
      scheduleMaintenanceAutoOff_();
      return false;
    }

    function getMaintenanceEnabled() {
      if (state.data && typeof state.data.maintenanceMode === 'boolean') {
        return state.data.maintenanceMode;
      }
      if (local482.getItem(MAINT_SERVER_STATE_KEY) === '1') {
        return true;
      }
      return local482.getItem(MAINT_ENABLED_KEY) === '1';
    }

    let maintToggleInFlightUntil_ = 0;

    function syncMaintenanceFromServerData(json) {
      if (!json || typeof json.maintenanceMode !== 'boolean') return;
      if (Date.now() < maintToggleInFlightUntil_) {
        if (state.data) {
          const localEnabled = local482.getItem(MAINT_ENABLED_KEY) === '1';
          const localStarted = Number(local482.getItem(MAINT_STARTED_AT_KEY) || '0') || 0;
          const localNonce = String(local482.getItem(MAINT_SEEN_NONCE_KEY) || '');
          state.data.maintenanceMode = localEnabled;
          state.data.maintenanceStartedAt = localStarted;
          if (localNonce) state.data.maintenanceUpdatedAt = localNonce;
        }
        return;
      }

      const serverFlag = Boolean(json.maintenanceMode);
      const serverNonce = String(json.maintenanceUpdatedAt || (serverFlag ? 'on' : 'off'));
      const serverStartedAt = Number(json.maintenanceStartedAt) || 0;
      try {
        local482.setItem(MAINT_SERVER_STATE_KEY, serverFlag ? '1' : '0');
        local482.setItem(MAINT_ENABLED_KEY, serverFlag ? '1' : '0');
        if (serverFlag) {
          if (serverStartedAt > 0) {
            local482.setItem(MAINT_STARTED_AT_KEY, String(serverStartedAt));
          } else if (!getMaintenanceStartedAtMs_()) {
            local482.setItem(MAINT_STARTED_AT_KEY, String(Date.now()));
          }
          const prevNonce = local482.getItem(MAINT_SEEN_NONCE_KEY) || '';
          if (serverNonce !== prevNonce) {
            local482.removeItem(MAINT_DISMISSED_KEY);
            local482.setItem(MAINT_SEEN_NONCE_KEY, serverNonce);
          }
        } else {
          local482.removeItem(MAINT_STARTED_AT_KEY);
          if (maintAutoOffTimerId) {
            clearTimeout(maintAutoOffTimerId);
            maintAutoOffTimerId = null;
          }
        }
      } catch (e) {}

      if (serverFlag && serverStartedAt > 0 && (Date.now() - serverStartedAt >= MAINT_AUTO_OFF_MS)) {
        autoDisableMaintenanceAfter2Hours_();
      } else if (serverFlag) {
        scheduleMaintenanceAutoOff_();
      }
    }

    function renderMaintenanceBanner() {
      if (Date.now() >= maintToggleInFlightUntil_) {
        checkAndExpireMaintenanceIfNeeded_();
      }
      const banner = document.getElementById('maintenanceBanner');
      const sw = document.getElementById('adminMaintenanceSwitch');
      const enabled = getMaintenanceEnabled();

      if (sw && sw.checked !== enabled) {
        sw.checked = enabled;
      }

      if (!banner) return;
      if (!enabled) {
        banner.classList.remove('active');
        lastRenderedMaintBannerActive_ = false;
        return;
      }

      const dismissed = local482.getItem(MAINT_DISMISSED_KEY) === '1';
      const shouldBeActive = !dismissed;
      const wasActive = lastRenderedMaintBannerActive_;
      banner.classList.toggle('active', shouldBeActive);
      lastRenderedMaintBannerActive_ = shouldBeActive;

      if (shouldBeActive && !wasActive) {
        const nonce = String((state.data && state.data.maintenanceUpdatedAt) || getMaintenanceStartedAtMs_() || 'active');
        let playedNonce = '';
        try { playedNonce = local482.getItem(MAINT_BEEP_PLAYED_NONCE_KEY) || ''; } catch (e) {}
        if (playedNonce !== nonce) {
          try { local482.setItem(MAINT_BEEP_PLAYED_NONCE_KEY, nonce); } catch (e) {}
          playMaintenanceBeepBeepSound_();
        }
      }
    }

    function dismissMaintenanceBanner() {
      try {
        local482.setItem(MAINT_DISMISSED_KEY, '1');
      } catch (e) {}
      const banner = document.getElementById('maintenanceBanner');
      if (banner) banner.classList.remove('active');
      lastRenderedMaintBannerActive_ = false;
    }

    let maintLivePollTimerId = null;

    async function checkMaintenanceLiveStatus_() {
      if (document.hidden || !state.apiUrl || !state.data) return;
      if (Date.now() < maintToggleInFlightUntil_) return;
      checkAndExpireMaintenanceIfNeeded_();
      try {
        const statusUrl = state.apiUrl + (state.apiUrl.indexOf('?') >= 0 ? '&' : '?') + 'action=maintenance_status';
        const res = await fetch(statusUrl, { cache: 'no-store' });
        const json = await res.json();
        if (!json || !json.ok || typeof json.maintenanceMode !== 'boolean') return;

        const prevMode = Boolean(state.data.maintenanceMode);
        const prevNonce = String(state.data.maintenanceUpdatedAt || '');
        const nextMode = Boolean(json.maintenanceMode);
        const nextNonce = String(json.maintenanceUpdatedAt || (nextMode ? 'on' : 'off'));

        if (prevMode !== nextMode || prevNonce !== nextNonce) {
          await loadData(false, { silent: true });
        }
      } catch (e) {}
    }

    function startMaintenanceLiveSync() {
      if (maintLivePollTimerId) {
        clearInterval(maintLivePollTimerId);
      }
      checkAndExpireMaintenanceIfNeeded_();
      maintLivePollTimerId = setInterval(checkMaintenanceLiveStatus_, 30000);
    }

    async function onAdminMaintenanceToggle(checked) {
      const isOn = Boolean(checked);
      const nowTs = Date.now();
      const nonce = String(nowTs);
      maintToggleInFlightUntil_ = nowTs + 4000;

      const sw = document.getElementById('adminMaintenanceSwitch');
      if (sw) {
        sw.disabled = true;
        sw.checked = isOn;
      }

      try {
        local482.setItem(MAINT_ENABLED_KEY, isOn ? '1' : '0');
        local482.setItem(MAINT_SERVER_STATE_KEY, isOn ? '1' : '0');
        if (isOn) {
          local482.setItem(MAINT_STARTED_AT_KEY, String(nowTs));
          local482.removeItem(MAINT_DISMISSED_KEY);
          local482.setItem(MAINT_SEEN_NONCE_KEY, nonce);
        } else {
          local482.removeItem(MAINT_STARTED_AT_KEY);
          if (maintAutoOffTimerId) {
            clearTimeout(maintAutoOffTimerId);
            maintAutoOffTimerId = null;
          }
        }
      } catch (e) {}

      if (state.data) {
        state.data.maintenanceMode = isOn;
        state.data.maintenanceStartedAt = isOn ? nowTs : 0;
        state.data.maintenanceUpdatedAt = nonce;
      }
      if (isOn) {
        scheduleMaintenanceAutoOff_();
      }
      renderMaintenanceBanner();

      try {
        if (state.apiUrl && isAdminUser()) {
          const actor = getCurrentTgActor();
          const res = await fetch(state.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              action: 'admin_set_maintenance',proof46:shield46.proof,
              initData: tg && tg.initData ? tg.initData : '',
              enabled: isOn,
              startedAt: isOn ? nowTs : 0,
              updatedAt: nonce,
              adminTgId: actor.id,
              adminTgUsername: actor.username
            })
          });
          const json = await res.json();
          if (json && json.ok && typeof json.maintenanceMode === 'boolean' && state.data) {
            state.data.maintenanceMode = json.maintenanceMode;
            if (json.maintenanceStartedAt) {
              state.data.maintenanceStartedAt = Number(json.maintenanceStartedAt) || (isOn ? nowTs : 0);
            }
            if (json.maintenanceUpdatedAt) {
              state.data.maintenanceUpdatedAt = String(json.maintenanceUpdatedAt);
            }
            renderMaintenanceBanner();
          }
        }
      } catch (e) {} finally {
        if (sw) {
          sw.disabled = false;
          sw.checked = getMaintenanceEnabled();
        }
      }

      ensureWheelAudioContext_();
      showToast(isOn ? '🛠️ Тех.работы включены на 2 часа' : '✅ Тех.работы выключены');
    }

    function validateReportBeforeConfirm() {
      const name = document.getElementById('partnerSelect').value;
      if (!name) {
        showToast('⚠️ Выбери своё имя из списка');
        return null;
      }

      const pObj = state.data && state.data.participants.find(p => p.name === name);
      if (isSubmittedToday(pObj)) {
        showToast('⚠️ Отчёт за сегодня уже отправлен!');
        populateSelects(state.data.participants);
        return null;
      }
      if (!canSubmitForParticipant(pObj)) {
        showToast('⛔ Этот профиль привязан к другому Telegram-аккаунту');
        populateSelects(state.data.participants);
        return null;
      }

      const selectedTasks = TASKS.filter(t => (state.counts[t.key] || 0) > 0);
      if (selectedTasks.length === 0) {
        showToast('⚠️ Отметь хотя бы одно действие');
        return null;
      }

      for (const t of selectedTasks) {
        const cnt = state.counts[t.key] || 0;
        if (t.maxPerDay && cnt > t.maxPerDay) {
          showToast(`⚠️ «${t.label}»: максимум ${t.maxPerDay} шт. в день`);
          return null;
        }
      }

      return { name, selectedTasks };
    }

    function submitReport() {
      if (!lastSuccessfulDataSync_) { showToast('Дождись загрузки актуальных данных'); return; }
      const checked = validateReportBeforeConfirm();
      if (!checked) return;

      let totalPts = 0;
      const rowsHtml = checked.selectedTasks.map(t => {
        const cnt = state.counts[t.key] || 0;
        const pts = Number((cnt * t.points).toFixed(1));
        totalPts += pts;
        return `
          <div class="confirm-row">
            <span>${escapeHtml(t.label)} × <strong>${cnt}</strong></span>
            <span class="confirm-pts">+${pts} б.</span>
          </div>
        `;
      }).join('');

      const partnerEl = document.getElementById('confirmPartnerLine');
      const listEl = document.getElementById('confirmItemsList');
      const totalEl = document.getElementById('confirmTotalPoints');

      if (partnerEl) {
        partnerEl.innerHTML = `Участник: <strong>${escapeHtml(checked.name)}</strong> · Дата: <strong>${escapeHtml(getTodayDdMmYyyy())}</strong>`;
      }
      if (listEl) listEl.innerHTML = rowsHtml;
      if (totalEl) totalEl.textContent = `+${Number(totalPts.toFixed(1))} б.`;

      const modal = document.getElementById('confirmReportModal');
      if (modal) modal.classList.add('open');
    }

    function closeConfirmReport() {
      const modal = document.getElementById('confirmReportModal');
      if (modal) modal.classList.remove('open');
    }

    let reportSendInFlight_ = false;
    async function confirmAndSendReport() {
      if (reportSendInFlight_)return;
      if(checking48||!activeDay48||activeDay48!==reportDay48()){closeConfirmReport();showToast(tr48('Дождись проверки отчёта','Wait for the report check','Есеп тексерілгенше күтіңіз'));return}
      const checked = validateReportBeforeConfirm();
      if (!checked) {
        closeConfirmReport();
        return;
      }

      const name = checked.name;
      const btn = document.getElementById('submitBtn');
      const confirmBtn = document.getElementById('confirmSendBtn');
      if (btn) {
        btn.disabled = true;
        btn.textContent = '⏳ Отправка...';
      }
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = '⏳ Отправка...';
      }

      const actor = getCurrentTgActor();
      const tgUser = actor.username || actor.display || (tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user.first_name : '');
      const tgPhotoUrl = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.photo_url)
        ? normalizeAvatarUrl_(tg.initDataUnsafe.user.photo_url)
        : '';

      reportSendInFlight_ = true;
      let pendingKey = '';
      try {
        const day = activeDay48;
        if(day!==new Date(Date.now()+userTzOffset_*3600000).toISOString().slice(0,10)){
          await loadData(false,{silent:true});
          if(reportDay48()!==day)throw Error('Дата изменилась. Проверь черновик');
        }
        pendingKey = 'rakety_pending_report_v22:' + actor.id + ':' + state.apiUrl;
        const items = Object.assign({}, state.counts);
        const fingerprint = JSON.stringify([name, items]);
        let pending = JSON.parse(local482.getItem(pendingKey) || 'null');
        if(pending&&(pending.status!=='unknown'||pending.day!==day||pending.fingerprint!==fingerprint)) throw new Error('Есть неподтверждённый отчёт. Восстанови его исходные значения или обратись к администратору.');
        if (!pending) {
          pending = {id: (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('')), fingerprint, day};
          local482.setItem(pendingKey, JSON.stringify(pending));
        }
        seen48.delete(pending.id);delete pending.status;local482.setItem(pendingKey,JSON.stringify(pending));
        saveReportDraft();
        const res = await fetch(state.apiUrl, {
          signal:typeof window.AbortSignal?.timeout==='function'?AbortSignal.timeout(35000):undefined,
          method: 'POST', headers: {'Content-Type':'text/plain;charset=utf-8'},
          body: JSON.stringify({action:'submit_report', initData:tg && tg.initData ? tg.initData : '', name, items, tgUser, tgUsername:actor.username, tgId:actor.id, photoUrl:tgPhotoUrl, reportRequestId:pending.id, reportDay:pending.day})
        });
        const json = await res.json();
        if (!json.ok) { if (json.reportRejected) local482.removeItem(pendingKey); throw new Error(json.error || 'Ошибка сохранения'); }
        local482.removeItem(pendingKey);issue48="";

        window.pilot45?.receipt(name);closeConfirmReport();
        clearReportDraft(false);
        showToast('🚀 ' + (json.message || 'Отчёт принят!'));
        await loadData(false);
        switchTab('rating');
      } catch (err) {
        showToast('⚠️ Ошибка: ' + err.message);
      } finally {
        reportSendInFlight_ = false;
        closeConfirmReport();try{migrate48()}catch{}
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Отправить отчёт';
        }
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.textContent = '🚀 Подтвердить';
        }
      }
    }

    function openSettings() {
      if (!isOwnerAdminUser()) {
        showToast('⛔ Доступно только главному администратору');
        return;
      }
      document.getElementById('apiUrlInput').value = state.apiUrl;
      service471.settings();document.getElementById('settingsModal').classList.add('open');
    }

    function closeSettings() {
      document.getElementById('settingsModal').classList.remove('open');
    }

    function resetDefaultUrl() {
      document.getElementById('apiUrlInput').value = DEFAULT_API_URL;
    }

    function saveSettings() {
      if (!isAdminUser()) return;
      const url = document.getElementById('apiUrlInput').value.trim() || DEFAULT_API_URL;
      state.apiUrl = url;
      local482.setItem('rakety_api_url', url);
      closeSettings();
      loadData(true);
    }

    function escapeHtml(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    const ADMIN_TG_USERNAME = 'ivan_travel';

