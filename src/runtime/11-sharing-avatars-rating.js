    async function prepareAndShareResult() {
      try {
        const select = document.getElementById('profileSelect');
        const name = select ? select.value : getMyParticipantName();
        const participants = state.data && Array.isArray(state.data.participants) ? state.data.participants : [];
        const p = participants.find(x => x.name === name) || participants.find(x => x.name === getMyParticipantName());
        if (!p) {
          showToast('⚠️ Не удалось найти данные профиля для изображения');
          return;
        }
        lastShareFilePrefix = 'Rakety_Result';
        const overlay = document.getElementById('screenshotOverlay');
        if (!overlay) throw new Error('Не найдено окно изображения');
        await drawResultImage(p);
        overlay.classList.add('open');
      } catch (err) {
        closeScreenshotOverlay();
        showToast('⚠️ Не удалось подготовить изображение профиля: ' + (err && err.message ? err.message : 'неизвестная ошибка'));
      }
    }

    function closeScreenshotOverlay() {
      const overlay = document.getElementById('screenshotOverlay');
      if (overlay) overlay.classList.remove('open');
    }

    function backToMenuFromScreenshot() {
      closeScreenshotOverlay();
      switchTab('report');
    }

    function onScreenshotBackdropClick(event) {
      if (event && event.target && event.target.id === 'screenshotOverlay') {
        closeScreenshotOverlay();
      }
    }

    let lastShareFilePrefix = 'Rakety_Result';

    function downloadScreenshot(canvas=document.getElementById('screenshotCanvas'),prefix=lastShareFilePrefix) {
      if (!canvas || !canvas.width || !canvas.height) {
        showToast('⚠️ Сначала сформируй изображение');
        return;
      }
      const datePart = (state.data && state.data.todayDate) ? state.data.todayDate : getTodayDdMmYyyy();
      const fileName = `${prefix}_${datePart}.png`;
      let blob;
      try {
        // Создаём Blob синхронно: на iPhone вызов navigator.share должен
        // произойти непосредственно в обработчике нажатия, пока активен жест пользователя.
        const dataUrl = canvas.toDataURL('image/png');
        const base64 = dataUrl.split(',')[1] || '';
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        blob = new Blob([bytes], { type: 'image/png' });
      } catch (err) {
        showToast('⚠️ Не удалось подготовить PNG: ' + (err && err.message ? err.message : 'ошибка изображения'));
        return;
      }

      const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (isAppleMobile && typeof navigator.share === 'function' && typeof File === 'function') {
        try {
          const file = new File([blob], fileName, { type: 'image/png' });
          const shareData = { files: [file], title: 'Ракеты — изображение', text: 'Сохранить изображение в Фото' };
          if (typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] })) {
            // Важно: не ставить await до этого вызова — иначе iOS может потерять
            // пользовательский жест и отклонить открытие системного меню.
            navigator.share(shareData).then(() => {
              showToast('✅ Открылось системное меню. Выбери «Сохранить изображение», чтобы добавить фото в галерею.');
            }).catch(err => {
              if (err && err.name === 'AbortError') return;
              openImageSaveFallback_(blob, fileName, true);
            });
            return;
          }
        } catch (err) {
          // Ниже используем резервный способ.
        }
      }

      openImageSaveFallback_(blob, fileName, isAppleMobile);
    }

    function openImageSaveFallback_(blob, fileName, isAppleMobile) {
      const blobUrl = URL.createObjectURL(blob);
      if (isAppleMobile) {
        // Telegram iOS WebView часто блокирует blob:-URL в новом окне.
        // Используем PNG data URL: WebKit отображает его как обычное изображение,
        // которое можно сохранить долгим нажатием, без ошибки скачивания файла.
        try {
          const reader = new FileReader();
          reader.onload = function() {
            const dataUrl = String(reader.result || '');
            const opened = window.open(dataUrl, '_blank');
            if (!opened) {
              const link = document.createElement('a');
              link.href = dataUrl;
              link.target = '_blank';
              link.rel = 'noopener';
              document.body.appendChild(link);
              link.click();
              link.remove();
            }
            showToast('📷 Открой изображение и удерживай палец на нём, затем выбери «Сохранить в Фото».');
          };
          reader.onerror = function() { showToast('Не удалось подготовить изображение для сохранения'); };
          reader.readAsDataURL(blob);
        } catch (e) {
          showToast('Не удалось открыть изображение для сохранения');
        }
      } else {
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        a.rel = 'noopener';
        a.style.position = 'fixed';
        a.style.left = '-9999px';
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast('📥 Скачивание изображения запущено');
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 120000);
    }

    function roundRectPath(ctx, x, y, width, height, radius) {
      const r = Math.min(radius, width / 2, height / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + width, y, x + width, y + height, r);
      ctx.arcTo(x + width, y + height, x, y + height, r);
      ctx.arcTo(x, y + height, x, y, r);
      ctx.arcTo(x, y, x + width, y, r);
      ctx.closePath();
    }


    // ==================== ПРИВЯЗКА ФОТО ИЗ TELEGRAM + ЛОКАЛЬНОЕ ФОТО В ПРИЛОЖЕНИИ (АДМИНЫ) ====================
    const PARTNER_APP_PHOTOS_KEY = 'rakety_partner_app_photos_v1';

    function loadPartnerAppPhotosMap() {
      try {
        const raw = local482.getItem(PARTNER_APP_PHOTOS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function savePartnerAppPhotosMap(map) {
      try {
        local482.setItem(PARTNER_APP_PHOTOS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function getPartnerAppPhotoSrc(partner) {
      if (!partner || !partner.name) return '';
      const key = String(partner.name).trim().toLowerCase();
      const serverMap = (state.data && state.data.partnerAppPhotos && typeof state.data.partnerAppPhotos === 'object')
        ? state.data.partnerAppPhotos
        : null;
      if (serverMap && typeof serverMap[key] === 'string' && serverMap[key].trim()) {
        return serverMap[key].trim();
      }
      const localMap = loadPartnerAppPhotosMap();
      return (typeof localMap[key] === 'string' && localMap[key].trim()) ? localMap[key].trim() : '';
    }

    function setPartnerAppPhotoSrc(partnerName, dataUrlOrEmpty) {
      const key = String(partnerName || '').trim().toLowerCase();
      if (!key) return;
      const map = loadPartnerAppPhotosMap();
      if (dataUrlOrEmpty) {
        map[key] = dataUrlOrEmpty;
      } else {
        delete map[key];
      }
      savePartnerAppPhotosMap(map);
      if (state.data) {
        if (!state.data.partnerAppPhotos || typeof state.data.partnerAppPhotos !== 'object') {
          state.data.partnerAppPhotos = {};
        }
        if (dataUrlOrEmpty) {
          state.data.partnerAppPhotos[key] = dataUrlOrEmpty;
        } else {
          delete state.data.partnerAppPhotos[key];
        }
      }
    }

    function normalizeAvatarUrl_(rawUrl) {
      const s = String(rawUrl || '').trim();
      if (!s) return '';
      if (s.startsWith('data:image/')) return s;
      if (/^http:\/\//i.test(s)) return s.replace(/^http:\/\//i, 'https://');
      if (/^\/\//.test(s)) return 'https:' + s;
      return s;
    }

    function getBoundTgUsernameOnly(participant) {
      if (!participant) return '';
      const candidates = [
        participant.tgUsername,
        participant.telegram,
        participant.tg,
        participant.username,
        participant.tgHandle,
        participant.tgLogin,
        participant.tgUser
      ];
      for (let i = 0; i < candidates.length; i++) {
        const raw = String(candidates[i] || '').trim();
        if (!raw) continue;
        const mUrl = raw.match(/(?:https?:\/\/)?(?:t\.me|telegram\.me)\/([a-zA-Z0-9_]{3,})/i);
        if (mUrl && mUrl[1]) return mUrl[1].toLowerCase();
        const cleaned = raw.replace(/^@+/, '').trim();
        if (!cleaned || /^id:/i.test(cleaned) || /^\d+$/.test(cleaned)) continue;
        if (/^[a-zA-Z0-9_]{3,}$/.test(cleaned)) return cleaned.toLowerCase();
      }
      return '';
    }

    function getCurrentTgUserPhotoUrl_(participant) {
      if (!participant) return '';
      const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
      const webAppPhoto = u && u.photo_url ? normalizeAvatarUrl_(u.photo_url) : '';
      if (!webAppPhoto) return '';
      const actor = getCurrentTgActor();
      const bound = getBoundTg(participant);
      const isMatch = Boolean(
        (actor.username && bound && actor.username === bound) ||
        (actor.id && bound && actor.id === bound) ||
        (participant.name && participant.name === getMyParticipantName())
      );
      return isMatch ? webAppPhoto : '';
    }

    function getAvatarCandidates(partner) {
      if (!partner) return [];
      const list = [];
      const pushUnique = (u) => {
        const norm = normalizeAvatarUrl_(u);
        if (norm && !list.includes(norm)) list.push(norm);
      };

      // 1. Saved in-app photo (server partnerAppPhotos or local storage)
      pushUnique(getPartnerAppPhotoSrc(partner));

      // 2. Explicit photo fields returned from server / sheet
      [partner.photoUrl, partner.avatarUrl, partner.tgPhoto, partner.photo_url, partner.avatar].forEach(pushUnique);

      // 3. Current WebApp user photo_url if matched
      pushUnique(getCurrentTgUserPhotoUrl_(partner));

      // 4. Telegram public userpic endpoints for bound username (works even without submitting a new report!)
      const tgHandle = getBoundTgUsernameOnly(partner);
      if (tgHandle) {
        const enc = encodeURIComponent(tgHandle);
        pushUnique(`https://t.me/i/userpic/320/${enc}.jpg`);
        pushUnique(`https://t.me/i/userpic/160/${enc}.jpg`);
        pushUnique(`https://unavatar.io/telegram/${enc}`);
      }

      return list;
    }

    function getTelegramAvatarSrc(participant) {
      if (!participant) return '';
      const direct = normalizeAvatarUrl_(participant.photoUrl || participant.avatarUrl || participant.tgPhoto || participant.photo_url || '');
      if (direct) return direct;
      const selfPhoto = getCurrentTgUserPhotoUrl_(participant);
      if (selfPhoto) return selfPhoto;
      const appPhoto = getPartnerAppPhotoSrc(participant);
      if (appPhoto) return appPhoto;
      const tgHandle = getBoundTgUsernameOnly(participant);
      if (tgHandle) return `https://t.me/i/userpic/320/${encodeURIComponent(tgHandle)}.jpg`;
      return '';
    }

    function hasTelegramPhoto_(participant) {
      if (!participant) return false;
      const direct = normalizeAvatarUrl_(participant.photoUrl || participant.avatarUrl || participant.tgPhoto || participant.photo_url || '');
      if (direct) return true;
      if (getCurrentTgUserPhotoUrl_(participant)) return true;
      return false;
    }

    function getProfileAvatarSrc(partner) {
      const cands = getAvatarCandidates(partner);
      return cands.length > 0 ? cands[0] : '';
    }

    function handleAvatarImgError_(imgEl, initials) {
      if (!imgEl) return;
      let list = [];
      try {
        list = JSON.parse(imgEl.getAttribute('data-fallbacks') || '[]');
      } catch (e) {
        list = [];
      }
      const nextIdx = Number(imgEl.getAttribute('data-fb-idx') || '0') + 1;
      if (Array.isArray(list) && nextIdx < list.length && list[nextIdx]) {
        imgEl.setAttribute('data-fb-idx', String(nextIdx));
        imgEl.src = list[nextIdx];
        return;
      }
      const parent = imgEl.parentElement;
      if (parent) {
        parent.classList.remove('is-zoomable');
        parent.onclick = null;
        parent.textContent = initials || '👤';
      }
    }

    async function syncPartnerPhotoToServer_(partnerName, photoDataOrUrl) {
      if (!partnerName || !state.apiUrl) return;
      const actor = getCurrentTgActor();
      try {
        await fetch(state.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'save_partner_photo',
              initData: tg && tg.initData ? tg.initData : '',
            name: partnerName,
            photoUrl: photoDataOrUrl || '',
            tgUsername: actor.username,
            tgId: actor.id
          })
        });
      } catch (e) {}
    }

    function syncCurrentUserTgPhotoAutomatically_(participants) {
      if (!Array.isArray(participants) || participants.length === 0) return;
      const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user : null;
      const webAppPhoto = u && u.photo_url ? normalizeAvatarUrl_(u.photo_url) : '';
      const actor = getCurrentTgActor();
      const myName = getMyParticipantName();

      const target = participants.find(p => {
        const b = getBoundTg(p);
        if (actor.username && b === actor.username) return true;
        if (actor.id && b === actor.id) return true;
        if (myName && p.name === myName) return true;
        return false;
      });
      if (!target) return;

      const resolvedPhoto = webAppPhoto || (actor.username ? `https://t.me/i/userpic/320/${encodeURIComponent(actor.username)}.jpg` : '');
      if (!resolvedPhoto) return;

      const existingAppPhoto = getPartnerAppPhotoSrc(target);
      const cacheKey = `rakety_tg_photo_synced_${target.name.toLowerCase()}`;
      const lastSyncedUrl = local482.getItem(cacheKey) || '';

      const isAdminUploadedDataPhoto = Boolean(existingAppPhoto && existingAppPhoto.startsWith('data:image/'));
      if (!isAdminUploadedDataPhoto && (!existingAppPhoto || existingAppPhoto.startsWith('http'))) {
        if (existingAppPhoto !== resolvedPhoto) {
          setPartnerAppPhotoSrc(target.name, resolvedPhoto);
        }
        if (lastSyncedUrl !== resolvedPhoto) {
          local482.setItem(cacheKey, resolvedPhoto);
          syncPartnerPhotoToServer_(target.name, resolvedPhoto);
        }
      }
    }

    function openAvatarLightbox(srcUrl, partnerName) {
      if (!srcUrl) return;
      const modal = document.getElementById('avatarLightboxModal');
      const imgEl = document.getElementById('avatarLightboxImg');
      const nameEl = document.getElementById('avatarLightboxName');
      if (imgEl) imgEl.src = srcUrl;
      if (nameEl) nameEl.textContent = partnerName || '';
      if (modal) modal.classList.add('open');
    }

    function closeAvatarLightbox() {
      const modal = document.getElementById('avatarLightboxModal');
      if (modal) modal.classList.remove('open');
    }

    function onAvatarLightboxBackdropClick(event) {
      if (event && event.target && event.target.id === 'avatarLightboxModal') {
        closeAvatarLightbox();
      }
    }

    function renderProfileAvatarUi(partner) {
      const box = document.getElementById('profileAvatarBox');
      if (!box || !partner) return;
      const initials = getInitialsBadge(partner.name);
      const cands = getAvatarCandidates(partner);
      const srcUrl = cands[0] || '';
      const fbJson = escapeHtml(JSON.stringify(cands));

      box.onclick = null;
      box.classList.remove('is-zoomable');

      if (srcUrl) {
        box.classList.add('is-zoomable');
        box.title = 'Нажми, чтобы увеличить фото';
        box.innerHTML = `<img decoding="async" src="${escapeAttrOrUrl(srcUrl)}" referrerpolicy="no-referrer" data-fb-idx="0" data-fallbacks="${fbJson}" alt="${escapeHtml(partner.name)}" onload="if (!this.naturalWidth) handleAvatarImgError_(this, '${escapeJs(initials)}');" onerror="handleAvatarImgError_(this, '${escapeJs(initials)}');" />`;
        box.onclick = function(e) {
          e.stopPropagation();
          const img = box.querySelector('img');
          const activeSrc = (img && img.getAttribute('src')) || srcUrl;
          openAvatarLightbox(activeSrc, partner.name);
        };
      } else {
        box.removeAttribute('title');
        box.textContent = initials;
      }
    }

    function canSelfSetAppPhoto_(partner) {
      if (!partner) return false;
      if (hasTelegramPhoto_(partner)) return false;
      const myName = getMyParticipantName();
      const actor = getCurrentTgActor();
      const bound = getBoundTg(partner);
      const isSelfByName = Boolean(myName) && partner.name === myName;
      const isSelfByTg = Boolean(
        bound &&
        ((actor.username && bound === actor.username) || (actor.id && bound === actor.id))
      );
      const isUnbound = !bound;
      return Boolean(isSelfByName || isSelfByTg || isUnbound);
    }

    function compressPhotoFileToDataUrl_(file, callback) {
      const reader = new FileReader();
      reader.onload = function() {
        const rawDataUrl = String(reader.result || '');
        if (!rawDataUrl) return;
        const img = new Image();
        img.onload = function() {
          const maxDim = 480;
          const iw = img.naturalWidth || img.width || 1;
          const ih = img.naturalHeight || img.height || 1;
          const scale = Math.min(1, maxDim / Math.max(iw, ih));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(iw * scale));
          c.height = Math.max(1, Math.round(ih * scale));
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, c.width, c.height);
          callback(c.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = function() {
          callback(rawDataUrl);
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    }

    function renderProfileSelfPhotoUi(partner) {
      const slot = document.getElementById('profileSelfPhotoSlot');
      if (!slot || !partner) return;

      const hasTg = hasTelegramPhoto_(partner);
      const canSelf = canSelfSetAppPhoto_(partner);
      const appPhoto = getPartnerAppPhotoSrc(partner);

      if (hasTg || !canSelf) {
        slot.innerHTML = '';
        return;
      }

      slot.innerHTML = `
        <div class="avatar-actions-row">
          <button type="button" class="avatar-mini-btn" onclick="triggerSelfPartnerPhotoUpload('${escapeJs(partner.name)}')">
            📷 Установить фото
          </button>
          ${appPhoto ? `<button type="button" class="avatar-mini-btn" onclick="clearSelfPartnerAppPhoto('${escapeJs(partner.name)}')">🗑️ Удалить</button>` : ''}
        </div>
      `;
    }

    let pendingSelfPhotoTargetName = '';

    function triggerSelfPartnerPhotoUpload(partnerName) {
      if (!state.data) return;
      const targetName = partnerName || (document.getElementById('profileSelect') && document.getElementById('profileSelect').value) || '';
      const p = state.data.participants.find(x => x.name === targetName);
      if (!p) return;
      if (hasTelegramPhoto_(p)) {
        showToast('⛔ У этого профиля есть фото в Telegram — менять его могут только админы');
        return;
      }
      if (!canSelfSetAppPhoto_(p)) {
        showToast('⛔ Установить фото можно только в своём профиле без фото в Telegram');
        return;
      }
      pendingSelfPhotoTargetName = p.name;
      const fileInput = document.getElementById('selfPartnerPhotoFileInput');
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    }

    function onSelfPartnerPhotoFileSelected(event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file || !state.data) return;
      const targetName = pendingSelfPhotoTargetName || (document.getElementById('profileSelect') && document.getElementById('profileSelect').value) || '';
      const p = state.data.participants.find(x => x.name === targetName);
      if (!p || hasTelegramPhoto_(p) || !canSelfSetAppPhoto_(p)) return;

      compressPhotoFileToDataUrl_(file, function(compressedDataUrl) {
        setPartnerAppPhotoSrc(p.name, compressedDataUrl);
        syncPartnerPhotoToServer_(p.name, compressedDataUrl);
        renderRating();
        renderProfile();
        showToast('📷 Фото установлено и сохранено для ' + p.name);
      });
    }

    function clearSelfPartnerAppPhoto(partnerName) {
      if (!state.data) return;
      const targetName = partnerName || (document.getElementById('profileSelect') && document.getElementById('profileSelect').value) || '';
      const p = state.data.participants.find(x => x.name === targetName);
      if (!p || hasTelegramPhoto_(p) || !canSelfSetAppPhoto_(p)) return;
      setPartnerAppPhotoSrc(p.name, '');
      syncPartnerPhotoToServer_(p.name, '');
      renderRating();
      renderProfile();
      showToast('🗑️ Фото удалено');
    }

    function renderAdminPartnerPhotoUi(partner) {
      const secEl = document.getElementById('adminPartnerPhotoSection');
      const statusEl = document.getElementById('adminPartnerPhotoStatus');
      const pickBtn = document.getElementById('adminPickPartnerPhotoBtn');
      const clearBtn = document.getElementById('adminClearPartnerPhotoBtn');
      if (!secEl || !partner) return;

      if (!isAdminUser()) {
        secEl.style.display = 'none';
        return;
      }
      secEl.style.display = 'block';

      const appPhoto = getPartnerAppPhotoSrc(partner);
      const hasCustomPhoto = Boolean(appPhoto && appPhoto.startsWith('data:image/'));

      if (pickBtn) {
        pickBtn.disabled = false;
        pickBtn.textContent = hasCustomPhoto ? '📷 Заменить фото партнёра' : '📷 Установить фото партнёру';
      }
      if (statusEl) {
        statusEl.innerHTML = hasCustomPhoto
          ? `Для участника <strong>${escapeHtml(partner.name)}</strong> задано фото администратором в приложении.`
          : `Вы можете загрузить или заменить фото в приложении для участника <strong>${escapeHtml(partner.name)}</strong>.`;
      }
      if (clearBtn) clearBtn.style.display = hasCustomPhoto ? 'inline-block' : 'none';
    }

    function triggerAdminPartnerPhotoUpload() {
      if (!isAdminUser()) {
        showToast('⛔ Доступно только администраторам');
        return;
      }
      const sel = document.getElementById('adminPartnerSelect');
      const name = sel ? String(sel.value || '').trim() : '';
      if (!name || !state.data) return;
      const p = state.data.participants.find(x => x.name === name);
      if (!p) return;
      const fileInput = document.getElementById('adminPartnerPhotoFileInput');
      if (fileInput) {
        fileInput.value = '';
        fileInput.click();
      }
    }

    function onAdminPartnerPhotoFileSelected(event) {
      if (!isAdminUser()) return;
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file) return;
      const sel = document.getElementById('adminPartnerSelect');
      const name = sel ? String(sel.value || '').trim() : '';
      if (!name || !state.data) return;
      const p = state.data.participants.find(x => x.name === name);
      if (!p) return;

      compressPhotoFileToDataUrl_(file, function(compressed) {
        setPartnerAppPhotoSrc(name, compressed);
        syncPartnerPhotoToServer_(name, compressed);
        renderAdminPartnerPhotoUi(p);
        renderRating();
        renderProfile();
        showToast('📷 Фото сохранено для ' + name);
      });
    }

    function adminClearPartnerAppPhoto() {
      if (!isAdminUser()) return;
      const sel = document.getElementById('adminPartnerSelect');
      const name = sel ? String(sel.value || '').trim() : '';
      if (!name || !state.data) return;
      const p = state.data.participants.find(x => x.name === name);
      if (!p) return;
      setPartnerAppPhotoSrc(name, '');
      syncPartnerPhotoToServer_(name, '');
      renderAdminPartnerPhotoUi(p);
      renderRating();
      renderProfile();
      showToast('🗑️ Фото в приложении удалено');
    }

    function getInitialsBadge(name) {
      const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return '👤';
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    function escapeAttrOrUrl(u) {
      return String(u || '').replace(/"/g, '&quot;');
    }

    function loadCanvasImage(url) {
      return new Promise((resolve) => {
        if (!url) return resolve(null);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = url;
      });
    }

    async function prepareAndShareTopRating() {
      try {
        if (!state.data || !Array.isArray(state.data.participants) || state.data.participants.length === 0) {
          showToast('⚠️ Нет данных рейтинга для выгрузки');
          return;
        }
        lastShareFilePrefix = 'Rakety_Top_Rating';
        const overlay = document.getElementById('screenshotOverlay');
        if (!overlay) throw new Error('Не найдено окно изображения');
        await drawTopRatingImage(state.data.participants);
        overlay.classList.add('open');
      } catch (err) {
        closeScreenshotOverlay();
        showToast('⚠️ Не удалось подготовить изображение рейтинга: ' + (err && err.message ? err.message : 'неизвестная ошибка'));
      }
    }

    // Read the active palette, never the temporary preview in the theme picker.
    async function shareTheme() {
      const root = document.documentElement;
      const css = getComputedStyle(root);
      const id = root.dataset.rocketTheme;
      const paper = css.getPropertyValue('--paper').trim() || '#f5fbf7';
      const ink = css.getPropertyValue('--ink').trim() || '#163022';
      const accent = css.getPropertyValue('--action').trim() || '#13783c';
      const theme = {paper, ink, accent, edge: ink + '38', muted: ink + 'CE', wash: accent + '16'};
      if (['light','sky','gold','black','ruby','winter','christmas'].includes(id)) {
        theme.photo = await Promise.race([
          loadCanvasImage('wallpapers/' + id + '-tall.webp'),
          new Promise(resolve => setTimeout(() => resolve(null), 3000))
        ]);
      }
      return theme;
    }

    function shareCanvas(canvas, w, h, theme) {
      // Keep the entire data area free of photography, even for long names.
      const photo = theme.photo;
      const strip = photo ? Math.round(w * 0.18) : 0;
      const width = w + strip;
      canvas.width = width * 2;
      canvas.height = h * 2;
      const ctx = canvas.getContext('2d');
      ctx.scale(2, 2);
      ctx.fillStyle = theme.paper;
      ctx.fillRect(0, 0, width, h);
      const tint = ctx.createLinearGradient(0, 0, width, h);
      tint.addColorStop(0, theme.accent + '28');
      tint.addColorStop(0.55, theme.accent + '00');
      tint.addColorStop(1, theme.wash);
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, width, h);
      if (photo) {
        const height = h - 40;
        const scale = Math.max(strip / photo.width, height / photo.height);
        ctx.save();
        roundRectPath(ctx, w - 6, 20, strip - 14, height, 20);
        ctx.clip();
        ctx.drawImage(photo, w - 13 + (strip - photo.width * scale) / 2,
          (h - photo.height * scale) / 2, photo.width * scale, photo.height * scale);
        ctx.restore();
      }
      return ctx;
    }

    async function drawTopRatingImage(participantsList) {
        const canvas = document.getElementById('screenshotCanvas');
        const themePromise = shareTheme();
        const topList = (participantsList || []).slice(0, 6);
        const topAvatars = await Promise.all(topList.map(item => loadCanvasImage(getTelegramAvatarSrc(item))));
        const w = 840;
        const h = Math.max(440, 136 + topList.length * 56 + 44);
        const theme = await themePromise;
        const ctx = shareCanvas(canvas, w, h, theme);
        const pad = 20;
        roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = theme.edge;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '800 21px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.ink;
        ctx.fillText('🏆 ТОП РЕЙТИНГ · РАКЕТЫ', 38, 56);

        ctx.textAlign = 'right';
        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.accent;
        ctx.fillText(`ДАТА: ${getTodayDdMmYyyy()}`, w - 38, 54);

        const headerY = 88;
        ctx.font = '700 10px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'left';
        ctx.fillText('УЧАСТНИК', 40, headerY);

        const cols = [
          { key: 'Обучение', label: 'ОБУЧ', x: 325 },
          { key: 'Контент', label: 'КОНТ', x: 377 },
          { key: 'Касание', label: 'КАС', x: 429 },
          { key: 'Предложения', label: 'ПРЕДЛ', x: 481 },
          { key: 'Встреча / Зум', label: 'ВСТР', x: 533 },
          { key: 'Вывел на трёшку', label: 'ВЫВЕЛ', x: 585 },
          { key: 'Провёл трёшку', label: 'ПРОВЁЛ', x: 637 },
          { key: 'Регистрация', label: 'РЕГ', x: 689 }
        ];

        ctx.textAlign = 'center';
        cols.forEach(c => ctx.fillText(c.label, c.x, headerY));

        ctx.textAlign = 'right';
        ctx.fillStyle = theme.accent;
        ctx.fillText('БАЛЛЫ', w - 40, headerY);

        ctx.strokeStyle = theme.edge;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(38, 98);
        ctx.lineTo(w - 38, 98);
        ctx.stroke();

        topList.forEach((p, idx) => {
          const rowY = 108 + idx * 54;
          const rowH = 46;
          roundRectPath(ctx, 36, rowY, w - 72, rowH, 13);
          ctx.fillStyle = idx === 0 ? theme.wash : 'rgba(255, 255, 255, 0.1)';
          ctx.fill();
          ctx.strokeStyle = theme.edge;
          ctx.lineWidth = 1;
          ctx.stroke();

          const midY = rowY + rowH / 2 + 4;
          const medalPrefix = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : `${p.rank}`));
          const avImg = topAvatars[idx];
          let textStartX = 48;
          if (avImg) {
            const avR = 14;
            const avCx = 58;
            const avCy = rowY + rowH / 2;
            ctx.save();
            ctx.beginPath();
            ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
            ctx.clip();
            const iw = avImg.naturalWidth || avImg.width || 1;
            const ih = avImg.naturalHeight || avImg.height || 1;
            const sc = (avR * 2) / Math.min(iw, ih);
            ctx.drawImage(avImg, avCx - (iw * sc) / 2, avCy - (ih * sc) / 2, iw * sc, ih * sc);
            ctx.restore();
            ctx.strokeStyle = theme.accent;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
            ctx.stroke();
            textStartX = 78;
          }
          const nameLabel = `${medalPrefix} ${String(p.name || '').trim()}`;

          ctx.textAlign = 'left';
          ctx.font = '700 13px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
          ctx.fillStyle = theme.ink;
          let clippedName = nameLabel;
          const maxNameW = 285 - textStartX;
          while (ctx.measureText(clippedName).width > maxNameW && clippedName.length > 2) {
            clippedName = clippedName.slice(0, -2) + '…';
          }
          ctx.fillText(clippedName, textStartX, midY);

          ctx.textAlign = 'center';
          ctx.font = '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
          cols.forEach(c => {
            const val = getActionValue(p.actions, c.key);
            ctx.fillStyle = val > 0 ? theme.ink : theme.muted;
            ctx.fillText(String(val), c.x, midY, 48);
          });

          ctx.textAlign = 'right';
          ctx.font = '800 14px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
          ctx.fillStyle = idx === 0 ? theme.accent : theme.accent;
          ctx.fillText(`${Number(p.totalPoints || 0)} б.`, w - 48, midY, 70);
        });

        ctx.textAlign = 'center';
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.muted;
        ctx.fillText('Полная статистика действий топ-участников · Команда «Ракеты» 🚀', w / 2, h - 41);

    }

    async function drawResultImage(p) {
        const canvas = document.getElementById('screenshotCanvas');
        const themePromise = shareTheme();
        const avatarImg = await loadCanvasImage(getProfileAvatarSrc(p));
        const w = 640;
        const h = 400;
        const theme = await themePromise;
        const ctx = shareCanvas(canvas, w, h, theme);
        const pad = 22;
        roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, 24);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = theme.edge;
        ctx.stroke();

        // Top header bar inside frame
        ctx.textAlign = 'left';
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.ink;
        ctx.fillText('🚀 РАКЕТЫ', 44, 62);

        ctx.textAlign = 'right';
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.accent;
        const dateLabel = getTodayDdMmYyyy();
        ctx.fillText(`ИТОГИ ЗА МЕСЯЦ · ${dateLabel}`, w - 44, 60);

        // Horizontal divider
        ctx.strokeStyle = theme.edge;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(44, 78);
        ctx.lineTo(w - 44, 78);
        ctx.stroke();

        // LEFT COLUMN: Avatar + Rank number + Full Name + Points pill
        const leftCenterX = 175;

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        ctx.fillStyle = theme.paper;
        ctx.beginPath();
        ctx.arc(leftCenterX, 148, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (avatarImg) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(leftCenterX, 148, 43, 0, Math.PI * 2);
          ctx.clip();
          const iw = avatarImg.naturalWidth || avatarImg.width || 1;
          const ih = avatarImg.naturalHeight || avatarImg.height || 1;
          const side = Math.max(iw, ih);
          const scale = 86 / Math.min(iw, ih);
          const dw = iw * scale;
          const dh = ih * scale;
          ctx.drawImage(avatarImg, leftCenterX - dw / 2, 148 - dh / 2, dw, dh);
          ctx.restore();

          ctx.strokeStyle = theme.accent;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(leftCenterX, 148, 43, 0, Math.PI * 2);
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.font = '800 13px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
          ctx.fillStyle = theme.accent;
          ctx.fillText(String(p.rank), leftCenterX, 207);
        } else {
          ctx.textAlign = 'center';
          ctx.font = '800 36px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
          ctx.fillStyle = theme.accent;
          ctx.fillText(String(p.rank), leftCenterX, 161);
        }

        ctx.font = '700 11px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.muted;
        ctx.fillText('НОМЕР В РЕЙТИНГЕ', leftCenterX, 225);

        // Full Name (auto-fit font size so long names never clip or overlap)
        const displayName = String(p.name || 'Партнёр').trim();
        let nameFontSize = 22;
        ctx.font = `800 ${nameFontSize}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
        while (ctx.measureText(displayName).width > 245 && nameFontSize > 14) {
          nameFontSize -= 1;
          ctx.font = `800 ${nameFontSize}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
        }
        ctx.fillStyle = theme.ink;
        ctx.fillText(displayName, leftCenterX, 256, 245);

        // Points summary pill
        const ptsValue = Number((Number(p.totalPoints || 0)).toFixed(1));
        const ptsText = points482(ptsValue);
        ctx.font = '800 17px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        const pillW = Math.max(150, ctx.measureText(ptsText).width + 34);
        const pillH = 36;
        roundRectPath(ctx, leftCenterX - pillW / 2, 274, pillW, pillH, 18);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
        ctx.fill();
        ctx.strokeStyle = theme.edge;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = theme.ink;
        ctx.fillText(ptsText, leftCenterX, 298);

        // Vertical separator between Left & Right columns
        ctx.strokeStyle = theme.edge;
        ctx.beginPath();
        ctx.moveTo(318, 96);
        ctx.lineTo(318, 332);
        ctx.stroke();

        // Calculate total monthly actions across non-reserve action columns
        const rawActions = p.actions || {};
        let totalMonthActions = 0;
        Object.keys(rawActions).forEach(k => {
          const trimmed = String(k || '').trim();
          const isReserve = /^резерв(\s*\d*)?(\b|\s*\()/i.test(trimmed);
          const isWheelCol = /^🎡?\s*колесо\s*фортуны$/i.test(trimmed);
          if (!isReserve && !isWheelCol) {
            totalMonthActions += Number(rawActions[k]) || 0;
          }
        });
        totalMonthActions = Number(totalMonthActions.toFixed(1));

        // Calculate all earned awards (boss medals + wheel & quest awards)
        const allAwards = typeof getAllPartnerAwards === 'function'
          ? getAllPartnerAwards(p)
          : (typeof computePartnerBossAwards === 'function' ? computePartnerBossAwards(p) : []);
        const totalAwardsCount = allAwards.reduce((acc, item) => acc + (Number(item.count) || 0), 0);
        const totalBossMedals = allAwards
          .filter(item => !String(item.key || '').startsWith('monthly_cat_') && item.key !== 'wheel_weekly_bonus' && item.key !== 'custom_quest_award')
          .reduce((acc, item) => acc + (Number(item.count) || 0), 0);
        const totalCategoryAwards = allAwards
          .filter(item => String(item.key || '').startsWith('monthly_cat_'))
          .reduce((acc, item) => acc + (Number(item.count) || 0), 0);
        const hasWheelAward = allAwards.some(item => item.key === 'wheel_weekly_bonus');
        const hasQuestAward = allAwards.some(item => item.key === 'custom_quest_award');

        let awardsSummaryText = 'Пока нет наград';
        if (totalAwardsCount > 0) {
          const parts = [];
          if (totalBossMedals > 0) parts.push(`за боссов: ×${totalBossMedals}`);
          if (totalCategoryAwards > 0) parts.push(`категории месяца: ×${totalCategoryAwards}`);
          if (hasWheelAward) parts.push('колесо');
          if (hasQuestAward) parts.push('задания');
          awardsSummaryText = `${totalAwardsCount} (${parts.join(', ')})`;
        }

        // RIGHT COLUMN: 2 crisp cards — Total Month Actions & All Earned Awards
        const rightX = 338;
        const cardW = w - rightX - 44;
        const cardH = 108;

        // Card 1: Total actions for the month
        roundRectPath(ctx, rightX, 102, cardW, cardH, 16);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.fill();
        ctx.strokeStyle = theme.edge;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '26px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.ink;
        ctx.fillText('⚡', rightX + 16, 144);

        ctx.font = '800 26px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.ink;
        ctx.fillText(`${totalMonthActions}`, rightX + 56, 142);

        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.accent;
        ctx.fillText('ВСЕХ ДЕЙСТВИЙ ЗА МЕСЯЦ', rightX + 56, 164);

        ctx.font = '500 11px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.muted;
        ctx.fillText('Суммарно по всем активностям', rightX + 18, 192);

        // Card 2: All earned awards
        roundRectPath(ctx, rightX, 222, cardW, cardH, 16);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
        ctx.fill();
        ctx.strokeStyle = theme.edge;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.font = '26px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.ink;
        ctx.fillText('🏅', rightX + 16, 264);

        ctx.font = '800 24px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.accent;
        ctx.fillText(`${totalAwardsCount}`, rightX + 56, 262);

        ctx.font = '700 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.accent;
        ctx.fillText('ПОЛУЧЕННЫХ НАГРАД', rightX + 56, 284);

        let subAwardFont = 11;
        ctx.font = `600 ${subAwardFont}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
        while (ctx.measureText(awardsSummaryText).width > cardW - 34 && subAwardFont > 9) {
          subAwardFont -= 1;
          ctx.font = `600 ${subAwardFont}px -apple-system, BlinkMacSystemFont, Inter, sans-serif`;
        }
        ctx.fillStyle = theme.muted;
        ctx.fillText(awardsSummaryText, rightX + 18, 312, cardW - 34);

        // Bottom footer line
        ctx.textAlign = 'center';
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
        ctx.fillStyle = theme.muted;
        ctx.fillText('Команда «Ракеты» · Двигаемся к цели каждый день 🚀', w / 2, h - 36);

    }

    function escapeJs(s) {
      return String(s || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    }


