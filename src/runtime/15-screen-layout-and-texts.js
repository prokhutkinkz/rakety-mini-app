    // ==================== ПОРЯДОК БЛОКОВ НА ЭКРАНЕ «ЗАДАНИЯ» ====================
    const QUESTS_ORDER_KEY = 'rakety_quests_blocks_order_v1';
    const DEFAULT_QUESTS_BLOCKS = [
      { id: 'wheel', domId: 'quest-block-wheel', title: '🎡 Колесо заданий недели' },
      { id: 'custom', domId: 'quest-block-custom', title: '📋 Задания от команды' },
      { id: 'bosses', domId: 'quest-block-bosses', title: '⚔️ Сражения с боссами' },
      { id: 'defeated', domId: 'quest-block-defeated', title: '🏆 Побеждённые боссы' }
    ];

    function loadQuestsSectionOrder() {
      const validIds = DEFAULT_QUESTS_BLOCKS.map(b => b.id);
      try {
        const raw = recovery475.safe?null:local482.getItem(QUESTS_ORDER_KEY);
        if (!raw) return normalizeProfileOrder435_([...validIds]);
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return normalizeProfileOrder435_([...validIds]);
        const clean = parsed.filter(id => validIds.includes(id));
        validIds.forEach(id => {
          if (!clean.includes(id)) clean.push(id);
        });
        return normalizeProfileOrder435_(clean);
      } catch (e) {
        return normalizeProfileOrder435_([...validIds]);
      }
    }

    function saveQuestsSectionOrder(orderIds) {
      try {
        local482.setItem(QUESTS_ORDER_KEY, JSON.stringify(orderIds));
      } catch (e) {}
    }

    const QUESTS_HIDDEN_KEY = 'rakety_quests_blocks_hidden_v1';

    function loadHiddenQuestsSections() {
      try {
        const raw = local482.getItem(QUESTS_HIDDEN_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch (e) {
        return [];
      }
    }

    function saveHiddenQuestsSections(hiddenIds) {
      try {
        local482.setItem(QUESTS_HIDDEN_KEY, JSON.stringify(Array.from(new Set(hiddenIds))));
      } catch (e) {}
    }

    function applyQuestsSectionOrder() {
      const container = document.getElementById('questsSectionsContainer');
      if (!container) return;
      const orderIds = loadQuestsSectionOrder();
      const hiddenIds = loadHiddenQuestsSections();

      orderIds.forEach(id => {
        const meta = DEFAULT_QUESTS_BLOCKS.find(b => b.id === id);
        if (!meta) return;
        const blockEl = document.getElementById(meta.domId);
        if (blockEl) {
          container.appendChild(blockEl);
          blockEl.style.display = hiddenIds.includes(id) ? 'none' : '';
        }
      });
      renderAdminQuestsOrderManager();
    }

    function toggleQuestsSectionVisibility(blockId) {
      const hiddenIds = loadHiddenQuestsSections();
      const exists = hiddenIds.includes(blockId);
      const nextHidden = exists
        ? hiddenIds.filter(x => x !== blockId)
        : [...hiddenIds, blockId];
      saveHiddenQuestsSections(nextHidden);
      applyQuestsSectionOrder();
      const meta = DEFAULT_QUESTS_BLOCKS.find(b => b.id === blockId);
      const title = meta ? meta.title : blockId;
      showToast(exists ? `👁️ Показан: ${title}` : `🙈 Скрыт: ${title}`);
    }

  
    // ==================== ПОРЯДОК БЛОКОВ НА ЭКРАНЕ «КАБИНЕТ» ====================
    const PROFILE_ORDER_KEY = 'rakety_profile_blocks_order_v1';
    const PROFILE_HIDDEN_KEY = 'rakety_profile_blocks_hidden_v1';
    const DEFAULT_PROFILE_BLOCKS = [
      { id: 'medals', domId: 'profile-block-medals', title: '🏅 Награды' },
      { id: 'breakdown', domId: 'profile-block-breakdown', title: '📊 Детализация по действиям' },
      { id: 'average-comparison', domId: 'profile-block-average-comparison', title: '⚖️ Сравнение со средним по активным' },
      { id: 'seasons', domId: 'profile-block-seasons', title: '📅 История по месяцам' },
      { id: 'rank', domId: 'profile-block-rank', title: '📐 Расчёт ранга' }
    ];

    // Автоматически добавляем в админский список любые новые блоки кабинета.
    // Достаточно поместить их внутрь #profileSectionsContainer с классом profile-section-block.
    function discoverProfileSectionBlocks_() {
      const container = document.getElementById('profileSectionsContainer');
      if (!container) return;
      Array.from(container.querySelectorAll(':scope > .profile-section-block')).forEach(block => {
        if (!block.id) return;
        const id = block.id.replace(/^profile-block-/, '');
        if (DEFAULT_PROFILE_BLOCKS.some(item => item.id === id)) return;
        const heading = block.querySelector('.card-title, .rank-calc-header');
        const title = heading ? String(heading.innerText || heading.textContent || '').replace(/\s+/g, ' ').trim() : '';
        DEFAULT_PROFILE_BLOCKS.push({ id, domId: block.id, title: title || id });
      });
    }

    function normalizeProfileOrder435_(ids) {
      const business = ['mwr', 'rank', 'crm'].filter(id => ids.includes(id));
      let i = 0;
      return ids.map(id => business.includes(id) ? business[i++] : id);
    }

    function loadProfileSectionOrder() {
      discoverProfileSectionBlocks_();
      const validIds = DEFAULT_PROFILE_BLOCKS.map(b => b.id);
      try {
        const raw = recovery475.safe?null:local482.getItem(PROFILE_ORDER_KEY);
        if (!raw) return normalizeProfileOrder435_([...validIds]);
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return normalizeProfileOrder435_([...validIds]);
        const clean = parsed.filter(id => validIds.includes(id));
        validIds.forEach(id => {
          if (!clean.includes(id)) clean.push(id);
        });
        return normalizeProfileOrder435_(clean);
      } catch (e) {
        return normalizeProfileOrder435_([...validIds]);
      }
    }

    function saveProfileSectionOrder(orderIds) {
      try {
        local482.setItem(PROFILE_ORDER_KEY, JSON.stringify(orderIds));
      } catch (e) {}
    }

    function loadHiddenProfileSections() {
      try {
        const raw = local482.getItem(PROFILE_HIDDEN_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : [];
      } catch (e) {
        return [];
      }
    }

    function saveHiddenProfileSections(hiddenIds) {
      try {
        local482.setItem(PROFILE_HIDDEN_KEY, JSON.stringify(Array.from(new Set(hiddenIds))));
      } catch (e) {}
    }

    let profileOpen42 = null;
    const profileGroups432 = [
      ['Статистика партнёра', ['seasons','average-comparison','records','breakdown']],
      ['Достижения партнёра', ['medals','achievements','hall']],
      ['Мой бизнес', ['mwr','rank','crm']]
    ];
    let profileGroup432=0;
    function syncProfileMenu42_(){
      if(crm43Owner && crm43Owner!==mwr41Key_()){crm43Data=null;crm43Owner=null;c43('body').hidden=true;c43('list').replaceChildren();c43('editor').replaceChildren();c43('retry').hidden=false;}
      const menu=document.getElementById('profileMenu42');if(!menu)return;
      const hidden=loadHiddenProfileSections(),ids=loadProfileSectionOrder().filter(id=>!hidden.includes(id)&&(id!=='mwr'||!document.getElementById('mwr41Card').hidden)&&(id!=='crm'||!!mwr41Key_()));
      const groups=profileGroups432.map(([title,members])=>[title,ids.filter(id=>members.includes(id))]);
      const extra=ids.filter(id=>!groups.some(g=>g[1].includes(id)));groups[0][1].push(...extra);
      if(!ids.includes(profileOpen42))profileOpen42=null;
      if(profileOpen42)profileGroup432=groups.findIndex(g=>g[1].includes(profileOpen42));
      menu.replaceChildren();
      function choose(id){profileOpen42=id;syncProfileMenu42_();}
      groups.forEach(([title,members],i)=>{if(!members.length)return;const btn=document.createElement('button');btn.type='button';btn.textContent=title;btn.setAttribute('aria-expanded',String(!!profileOpen42&&profileGroup432===i));btn.onclick=()=>{choose(profileOpen42 && profileGroup432===i ? null : members[0]);};menu.append(btn);});
      const sub=document.getElementById('profileSub432');sub.replaceChildren();sub.hidden=true;
      const members=profileOpen42?(groups[profileGroup432]?.[1]||[]):[];
      DEFAULT_PROFILE_BLOCKS.forEach(meta=>{const el=document.getElementById(meta.domId);if(el)el.classList.toggle('profile-folded42',!members.includes(meta.id));});
      document.getElementById('profileBack43').hidden=!profileOpen42;
      document.getElementById('profileBusinessHint').hidden = !(
        members.includes('rank') && document.getElementById('rankCalculatorSection').style.display === 'none'
        && !members.includes('mwr') && !members.includes('crm')
      );
      if(members.includes('crm')&&!crm43Valid())crm43Load();
      if(members.includes('mwr')){const panel=document.getElementById('mwr42Panel');if(panel&&!panel.open)panel.open=true;}

    }
    function applyProfileSectionOrder() {
      const container = document.getElementById('profileSectionsContainer');
      if (!container) return;
      discoverProfileSectionBlocks_();
      const orderIds = loadProfileSectionOrder();
      const hiddenIds = loadHiddenProfileSections();

      orderIds.forEach(id => {
        const meta = DEFAULT_PROFILE_BLOCKS.find(b => b.id === id);
        if (!meta) return;
        const blockEl = document.getElementById(meta.domId);
        if (blockEl) {
          container.appendChild(blockEl);
          blockEl.style.display = hiddenIds.includes(id) ? 'none' : '';
        }
      });
      syncProfileMenu42_();
      renderAdminProfileOrderManager();
    }

    function toggleProfileSectionVisibility(blockId) {
      const hiddenIds = loadHiddenProfileSections();
      const exists = hiddenIds.includes(blockId);
      const nextHidden = exists
        ? hiddenIds.filter(x => x !== blockId)
        : [...hiddenIds, blockId];
      saveHiddenProfileSections(nextHidden);
      applyProfileSectionOrder();
      const meta = DEFAULT_PROFILE_BLOCKS.find(b => b.id === blockId);
      const title = meta ? meta.title : blockId;
      showToast(exists ? `👁️ Показан: ${title}` : `🙈 Скрыт: ${title}`);
    }

    // ==================== РЕДАКТИРОВАНИЕ ВСЕХ ЗАГОЛОВКОВ И ТЕКСТОВ ====================
    const CUSTOM_TEXTS_KEY = 'rakety_custom_texts_v1';
    const CUSTOM_TEXTS_HISTORY_KEY = 'rakety_custom_texts_history_v1';

    const EDITABLE_TEXT_REGISTRY = [
      { id: 'brand_title', label: 'Название бренда (шапка)', selector: '.brand-title', kind: 'text' },
      { id: 'brand_team_sub', label: 'Подзаголовок команды (шапка)', selector: '.brand-team-sub', kind: 'text' },
      { id: 'support_popover_title', label: 'Заголовок окна поддержки', selector: '.support-popover-badge', kind: 'text' },
      { id: 'support_popover_text', label: 'Текст в окне поддержки', selector: '.support-popover-text', kind: 'text' },
      { id: 'support_dm_btn', label: 'Кнопка в окне поддержки', selector: '.support-dm-btn', kind: 'text' },
      { id: 'maint_banner_text', label: 'Текст плашки тех.работ', selector: '#maintenanceBanner > span', kind: 'text' },
      { id: 'report_card_title', label: 'Заголовок карточки отчёта', selector: '#screen-report .card .card-title > span:first-child', kind: 'text' },
      { id: 'report_partner_label', label: 'Подпись выбора участника в отчёте', selector: 'label[for="partnerSelect"]', kind: 'text' },
      { id: 'report_tasks_title', label: 'Заголовок списка действий за сегодня', selector: '#tasksCard .card-title', kind: 'text' },
      { id: 'report_submit_btn', label: 'Кнопка отправки отчёта', selector: '#submitBtn', kind: 'text' },
      { id: 'report_draft_notice', label: 'Текст автосохранения черновика', selector: '#draftNotice', kind: 'text' },
      { id: 'search_placeholder', label: 'Подсказка поиска в рейтинге', selector: '#searchInput', kind: 'placeholder' },
      { id: 'rating_share_btn', label: 'Кнопка «Поделиться топом»', selector: '#ratingShareTopBtn', kind: 'text' },
      { id: 'wheel_title', label: 'Заголовок Колеса заданий', selector: '.wheel-title', kind: 'text' },
      { id: 'wheel_sub', label: 'Описание Колеса заданий', selector: '#wheelSubText', kind: 'text' },
      { id: 'custom_quests_title', label: 'Заголовок «Задания от команды»', selector: '#customQuestsCard .card-title > span:first-child', kind: 'text' },
      { id: 'custom_quests_note', label: 'Подсказка о пятничном созвоне', selector: '#customQuestsCard .admin-note', kind: 'html' },
      { id: 'bosses_card_title', label: 'Заголовок блока «Боссы»', selector: '#quest-block-bosses .card-title > span:first-child', kind: 'text' },
      { id: 'defeated_card_title', label: 'Заголовок блока «Побеждённые боссы»', selector: '#quest-block-defeated .card-title > span:first-child', kind: 'text' },
      { id: 'profile_partner_label', label: 'Подпись «Партнёр» в кабинете', selector: 'label[for="profileSelect"]', kind: 'text' },
      { id: 'profile_medals_title', label: 'Заголовок «Награды»', selector: '#profile-block-medals .card-title > span:first-child', kind: 'text' },
      { id: 'profile_breakdown_title', label: 'Заголовок детализации по действиям', selector: '#profile-block-breakdown .card-title', kind: 'text' },
      { id: 'profile_seasons_title', label: 'Заголовок истории по месяцам', selector: '#profile-block-seasons .card-title', kind: 'text' },
      { id: 'rank_calc_title', label: 'Заголовок «Расчёт ранга»', selector: '#rankCalculatorSection .card-title > span:first-child', kind: 'text' },
      { id: 'rank_calc_desc', label: 'Описание «Расчёт ранга»', selector: '.rank-calc-desc', kind: 'text' },
      { id: 'rank_calc_btn', label: 'Кнопка расчёта плана к рангу', selector: '#openRankPlanModalBtn', kind: 'text' },
      { id: 'stats_summary_title', label: 'Заголовок «Сводка команды»', selector: '#screen-stats .card:first-child .card-title', kind: 'text' },
      { id: 'stats_compare_title', label: 'Заголовок сравнения со средним', selector: '#screen-stats .card:nth-child(2) .card-title', kind: 'text' },
      { id: 'nav_report', label: 'Пункт меню: Отчёт', selector: '#nav-report span:last-child', kind: 'text' },
      { id: 'nav_rating', label: 'Пункт меню: Рейтинг', selector: '#nav-rating span:last-child', kind: 'text' },
      { id: 'nav_quests', label: 'Пункт меню: Задания', selector: '#nav-quests span:last-child', kind: 'text' },
      { id: 'nav_stats', label: 'Пункт меню: Статистика', selector: '#nav-stats span:last-child', kind: 'text' },
      { id: 'nav_profile', label: 'Пункт меню: Кабинет', selector: '#nav-profile span:last-child', kind: 'text' },
      { id: 'nav_admin', label: 'Пункт меню: Админ', selector: '#nav-admin span:last-child', kind: 'text' },
      { id: 'admin_sec0_title', label: 'Админка: заголовок «Технические работы»', selector: '#adminMaintenanceCard .admin-card-header > span > span', kind: 'text' },
      { id: 'admin_sec1_title', label: 'Админка: заголовок «Редактирование партнера»', selector: '#adminPartnerEditCard .admin-card-header > span', kind: 'text' },
      { id: 'admin_sec_badges_title', label: 'Админка: заголовок «Плашки и роли партнёров»', selector: '#adminRoleBadgesCard .admin-card-header > span', kind: 'text' },
      { id: 'admin_sec2_title', label: 'Админка: заголовок «Добавить нового участника»', selector: '[data-admin-sec="admin-sec-2"] .admin-card-header > span', kind: 'text' },
      { id: 'admin_sec_quests_title', label: 'Админка: заголовок «Задания»', selector: '#adminQuestsHubCard .admin-card-header > span', kind: 'text' },
      { id: 'admin_sec_texts_title', label: 'Админка: заголовок «Редактирование заголовков и текстов»', selector: '#adminTextsEditorCard .admin-card-header > span', kind: 'text' },
      { id: 'admin_sec5_title', label: 'Админка: заголовок «Цель команды на месяц»', selector: '#adminTeamActionGoalCard .admin-card-header > div > span:first-child', kind: 'text' }
    ];

    const ORIGINAL_TEXT_DEFAULTS = {};
    let selectedEditableTextId = '';
    let recentChangesPanelOpen = false;

    function cssPathForTextElement_(el) {
      if (el.id) return '#'+CSS.escape(el.id);
      const parts=[]; let node=el;
      while(node && node.nodeType===1 && node!==document.body){
        let part=node.tagName.toLowerCase();
        if(node.parentElement){const same=Array.from(node.parentElement.children).filter(x=>x.tagName===node.tagName); if(same.length>1)part+=':nth-of-type('+(same.indexOf(node)+1)+')';}
        parts.unshift(part); node=node.parentElement;
      }
      return parts.join(' > ');
    }
    function discoverNewEditableTexts_() {
      const existing=new Set(EDITABLE_TEXT_REGISTRY.map(x=>x.selector)); let added=0;
      const candidates=document.querySelectorAll('h1,h2,h3,h4,label,button,a,p,span,small,strong,em,li,div,.card-title,.admin-note,.boss-section-label,.brand-title,.brand-team-sub');
      candidates.forEach(el=>{
        if(!el || el.closest('#adminTextsEditorCard') || el.children.length>0) return;
        const txt=String(window.raw49?.(el)||el.textContent||'').trim().replace(/\s+/g,' ');
        if(txt.length<3 || txt.length>180) return;
        const selector=cssPathForTextElement_(el); if(existing.has(selector)) return;
        const id='auto_text_'+selector.replace(/[^a-z0-9]+/gi,'_').slice(-70);
        if(EDITABLE_TEXT_REGISTRY.some(x=>x.id===id)) return;
        EDITABLE_TEXT_REGISTRY.push({id,label:'Найдено автоматически: '+txt.slice(0,90),selector,kind:'text'});
        existing.add(selector); added++;
      });
      captureOriginalTextDefaults();
      const inp=document.getElementById('adminTextsFilterInput');
      if(inp && inp.value.trim()) onAdminTextsSearchInput();
      showToast(added ? 'Найдено новых элементов: '+added : 'Новых заголовков и текстов не обнаружено');
    }

    function captureOriginalTextDefaults() {
      EDITABLE_TEXT_REGISTRY.forEach(entry => {
        if (ORIGINAL_TEXT_DEFAULTS[entry.id] !== undefined) return;
        const el = document.querySelector(entry.selector);
        if (!el) return;
        if (entry.kind === 'placeholder') {
          ORIGINAL_TEXT_DEFAULTS[entry.id] = el.getAttribute('placeholder') || '';
        } else if (entry.kind === 'html') {
          ORIGINAL_TEXT_DEFAULTS[entry.id] = el.innerHTML || '';
        } else {
          ORIGINAL_TEXT_DEFAULTS[entry.id] = (window.raw49?.(el)||el.textContent || '').trim();
        }
      });
    }

    function loadCustomTextsMap() {
      try {
        const raw = local482.getItem(CUSTOM_TEXTS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function saveCustomTextsMap(map) {
      try {
        local482.setItem(CUSTOM_TEXTS_KEY, JSON.stringify(map || {}));
      } catch (e) {}
    }

    function loadTextChangesHistory() {
      try {
        const raw = local482.getItem(CUSTOM_TEXTS_HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveTextChangesHistory(list) {
      try {
        local482.setItem(CUSTOM_TEXTS_HISTORY_KEY, JSON.stringify((list || []).slice(0, 30)));
      } catch (e) {}
    }

    function recordTextChangeHistory(entry, prevVal, newVal) {
      const list = loadTextChangesHistory();
      list.unshift({
        changeId: `chg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        textId: entry.id,
        label: entry.label,
        prevVal: prevVal,
        newVal: newVal,
        timeLabel: getTodayDdMmYyyy()
      });
      saveTextChangesHistory(list);
    }

    function applyCustomTextsToDom() {
      captureOriginalTextDefaults();
      const customMap = loadCustomTextsMap();
      EDITABLE_TEXT_REGISTRY.forEach(entry => {
        const el = document.querySelector(entry.selector);
        if (!el) return;
        const origVal = ORIGINAL_TEXT_DEFAULTS[entry.id];
        const val = (customMap[entry.id] !== undefined && String(customMap[entry.id]).trim() !== '')
          ? String(customMap[entry.id])
          : origVal;
        if (val === undefined) return;
        if (entry.kind === 'placeholder') {
          el.setAttribute('placeholder', val);
        } else if (entry.kind === 'html') {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      });
      renderSelectedTextEditor();
      if (recentChangesPanelOpen) {
        renderRecentTextChangesPanel();
      }
    }

    function matchesPrefixQuery_(haystack, queryLower) {
      const normText = String(haystack || '')
        .toLowerCase()
        .replace(/ё/g, 'е');
      const words = normText
        .split(/[\s(),.:;«»"\'—–\-/!?]+/)
        .filter(Boolean);
      const qWords = queryLower.split(/\s+/).filter(Boolean);
      if (qWords.length === 0) return true;
      return qWords.every(qw => words.some(w => w.startsWith(qw)) || normText.includes(qw));
    }

    function onAdminTextsSearchInput() {
      captureOriginalTextDefaults();
      const inp = document.getElementById('adminTextsFilterInput');
      const box = document.getElementById('adminTextsSuggestionsBox');
      if (!inp || !box) return;

      const rawQ = String(inp.value || '').trim();
      const q = rawQ.toLowerCase().replace(/ё/g, 'е');
      if (!q) {
        box.style.display = 'none';
        box.innerHTML = '';
        return;
      }

      const customMap = loadCustomTextsMap();
      const matches = EDITABLE_TEXT_REGISTRY.filter(e => {
        const orig = ORIGINAL_TEXT_DEFAULTS[e.id] || '';
        const cur = customMap[e.id] !== undefined ? customMap[e.id] : orig;
        return matchesPrefixQuery_(e.label, q) ||
               matchesPrefixQuery_(orig, q) ||
               matchesPrefixQuery_(cur, q);
      });

      if (matches.length === 0) {
        box.style.display = 'block';
        box.innerHTML = `<div class="text-suggestion-item"><div class="text-suggestion-sub">Нет заголовков или текстов, начинающихся с «${escapeHtml(rawQ)}»</div></div>`;
        return;
      }

      box.style.display = 'block';
      box.innerHTML = matches.map(e => {
        const orig = ORIGINAL_TEXT_DEFAULTS[e.id] || '';
        const cur = customMap[e.id] !== undefined ? customMap[e.id] : orig;
        const isActive = selectedEditableTextId === e.id;
        return `
          <div class="text-suggestion-item ${isActive ? 'is-active' : ''}" onclick="selectEditableText('${escapeJs(e.id)}')">
            <div class="text-suggestion-title">${escapeHtml(e.label)}</div>
            <div class="text-suggestion-sub">Сейчас: ${escapeHtml(cur)}</div>
          </div>
        `;
      }).join('');
    }

    function selectEditableText(textId) {
      const entry = EDITABLE_TEXT_REGISTRY.find(e => e.id === textId);
      if (!entry) return;
      selectedEditableTextId = entry.id;

      const box = document.getElementById('adminTextsSuggestionsBox');
      if (box) {
        box.style.display = 'none';
      }
      const searchInp = document.getElementById('adminTextsFilterInput');
      if (searchInp) {
        searchInp.value = entry.label;
      }

      renderSelectedTextEditor();
      const editInp = document.getElementById('selectedTextValueInput');
      if (editInp) {
        editInp.focus();
      }
    }

    function renderSelectedTextEditor() {
      const panel = document.getElementById('adminSelectedTextEditor');
      if (!panel) return;
      if (!selectedEditableTextId) {
        panel.style.display = 'none';
        panel.innerHTML = '';
        return;
      }

      const entry = EDITABLE_TEXT_REGISTRY.find(e => e.id === selectedEditableTextId);
      if (!entry) {
        panel.style.display = 'none';
        return;
      }

      captureOriginalTextDefaults();
      const customMap = loadCustomTextsMap();
      const orig = ORIGINAL_TEXT_DEFAULTS[entry.id] || '';
      const cur = customMap[entry.id] !== undefined ? customMap[entry.id] : orig;

      panel.style.display = 'block';
      panel.innerHTML = `
        <div class="custom-text-edit-label">
          <span>${escapeHtml(entry.label)}</span>
        </div>
        <input type="text" id="selectedTextValueInput" value="${escapeHtml(cur)}" placeholder="Введи свой текст..." />
        <div class="custom-text-edit-orig">Исходный текст: ${escapeHtml(orig)}</div>
        <button type="button" class="primary-btn" style="margin-top:10px;padding:11px 14px;font-size:13.5px;" onclick="adminSaveSelectedText()">
          💾 Сохранить
        </button>
      `;
    }

    function adminSaveSelectedText() {
      if (!selectedEditableTextId) return;
      const entry = EDITABLE_TEXT_REGISTRY.find(e => e.id === selectedEditableTextId);
      if (!entry) return;
      const inp = document.getElementById('selectedTextValueInput');
      if (!inp) return;

      const newVal = String(inp.value || '').trim();
      if (!newVal) {
        showToast('⚠️ Введи текст перед сохранением');
        return;
      }

      openAdminConfirm({
        title: '💾 Подтверди сохранение заголовка',
        text: `Сохранить новый текст для <strong>${escapeHtml(entry.label)}</strong>:<br><strong>«${escapeHtml(newVal)}»</strong>?`,
        confirmLabel: '💾 Сохранить',
        danger: false,
        onConfirm: async () => {
          captureOriginalTextDefaults();
          const orig = ORIGINAL_TEXT_DEFAULTS[entry.id] || '';
          const map = loadCustomTextsMap();
          const prevVal = map[entry.id] !== undefined ? map[entry.id] : orig;

          if (newVal === orig) {
            delete map[entry.id];
          } else {
            map[entry.id] = newVal;
          }

          saveCustomTextsMap(map);
          recordTextChangeHistory(entry, prevVal, newVal);

          selectedEditableTextId = '';
          const searchInp = document.getElementById('adminTextsFilterInput');
          if (searchInp) searchInp.value = '';
          const suggBox = document.getElementById('adminTextsSuggestionsBox');
          if (suggBox) {
            suggBox.style.display = 'none';
            suggBox.innerHTML = '';
          }
          const editBox = document.getElementById('adminSelectedTextEditor');
          if (editBox) {
            editBox.style.display = 'none';
            editBox.innerHTML = '';
          }

          applyCustomTextsToDom();
          showToast('💾 Сохранено: ' + entry.label);
        }
      });
    }

    function toggleRecentTextChangesPanel() {
      recentChangesPanelOpen = !recentChangesPanelOpen;
      const panel = document.getElementById('adminRecentChangesPanel');
      if (!panel) return;
      if (!recentChangesPanelOpen) {
        panel.style.display = 'none';
        return;
      }
      panel.style.display = 'block';
      renderRecentTextChangesPanel();
    }

    function renderRecentTextChangesPanel() {
      const panel = document.getElementById('adminRecentChangesPanel');
      if (!panel) return;
      const history = loadTextChangesHistory();
      if (history.length === 0) {
        panel.innerHTML = `<div style="color:var(--text-muted);font-size:12px;">Пока нет сохранённых изменений</div>`;
        return;
      }

      panel.innerHTML = history.map(item => `
        <div class="recent-change-item">
          <div class="recent-change-meta">
            <div class="recent-change-title">${escapeHtml(item.label)}</div>
            <div class="recent-change-val">«${escapeHtml(item.prevVal)}» → «${escapeHtml(item.newVal)}»</div>
            <div class="recent-change-time">${escapeHtml(item.timeLabel || '')}</div>
          </div>
          <button type="button" class="boss-del-btn" onclick="undoTextChangeById('${escapeJs(item.changeId)}')">
            ↩️ Отменить
          </button>
        </div>
      `).join('');
    }

    function undoTextChangeById(changeId) {
      const history = loadTextChangesHistory();
      const target = history.find(h => h.changeId === changeId);
      if (!target) return;

      captureOriginalTextDefaults();
      const orig = ORIGINAL_TEXT_DEFAULTS[target.textId] || '';
      const map = loadCustomTextsMap();
      const restoreVal = String(target.prevVal !== undefined ? target.prevVal : orig);

      if (!restoreVal || restoreVal === orig) {
        delete map[target.textId];
      } else {
        map[target.textId] = restoreVal;
      }

      saveCustomTextsMap(map);
      const nextHistory = history.filter(h => h.changeId !== changeId);
      saveTextChangesHistory(nextHistory);
      applyCustomTextsToDom();
      renderRecentTextChangesPanel();
      showToast('↩️ Изменение отменено: ' + target.label);
    }

    function moveProfileSection(blockId, delta) {
      const orderIds = loadProfileSectionOrder();
      const idx = orderIds.indexOf(blockId);
      if (idx === -1) return;
      const targetIdx = idx + Number(delta || 0);
      if (targetIdx < 0 || targetIdx >= orderIds.length) return;

      const tmp = orderIds[idx];
      orderIds[idx] = orderIds[targetIdx];
      orderIds[targetIdx] = tmp;

      saveProfileSectionOrder(orderIds);
      applyProfileSectionOrder();
      showToast(delta < 0 ? '⬆️ Блок поднят выше' : '⬇️ Блок опущен ниже');
    }

