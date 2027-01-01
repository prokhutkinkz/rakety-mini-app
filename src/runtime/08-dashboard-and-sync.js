    // ==================== ЦЕЛЬ КОМАНДЫ НА МЕСЯЦ И НАСТРОЙКА ПЛАШКИ ====================
    const TEAM_ACTION_GOAL_KEY = 'rakety_team_action_goal_v1';
    const BANNER_METRICS_KEY = 'rakety_banner_metrics_v1';

    const BANNER_METRIC_OPTIONS = [
      { id: 'action_done', label: 'Выполнено по действию' },
      { id: 'active_count', label: 'Активных участников' },
      { id: 'action_goal', label: 'Цель на месяц' },
      { id: 'team_points', label: 'Баллы команды' },
      { id: 'progress_bar', label: 'Шкала прогресса' }
    ];

    function getDefaultBannerMetrics() {
      return ['action_done', 'active_count', 'action_goal', 'progress_bar'];
    }

    function loadSelectedBannerMetrics() {
      try {
        const raw = local482.getItem(BANNER_METRICS_KEY);
        if (!raw) return getDefaultBannerMetrics();
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return getDefaultBannerMetrics();
        const validIds = new Set(BANNER_METRIC_OPTIONS.map(m => m.id));
        const clean = parsed.filter(id => validIds.has(id));
        return clean.length > 0 ? clean : getDefaultBannerMetrics();
      } catch (e) {
        return getDefaultBannerMetrics();
      }
    }

    function saveSelectedBannerMetrics(metricIds) {
      try {
        const validIds = new Set(BANNER_METRIC_OPTIONS.map(m => m.id));
        const clean = Array.from(new Set((metricIds || []).filter(id => validIds.has(id))));
        local482.setItem(BANNER_METRICS_KEY, JSON.stringify(clean.length > 0 ? clean : getDefaultBannerMetrics()));
      } catch (e) {}
    }

    function getDefaultTeamActionGoal() {
      return {
        actionKey: 'Предложения',
        targetCount: 100
      };
    }

    function loadTeamActionGoal() {
      try {
        const raw = local482.getItem(TEAM_ACTION_GOAL_KEY);
        if (!raw) return getDefaultTeamActionGoal();
        const parsed = JSON.parse(raw);
        const validKeys = new Set(TASKS.map(t => t.key));
        const actionKey = (parsed && validKeys.has(parsed.actionKey)) ? parsed.actionKey : 'Предложения';
        const numTarget = Number(parsed && parsed.targetCount);
        const targetCount = (!isNaN(numTarget) && numTarget > 0) ? numTarget : 100;
        return { actionKey, targetCount };
      } catch (e) {
        return getDefaultTeamActionGoal();
      }
    }

    function saveTeamActionGoal(goalObj) {
      try {
        local482.setItem(TEAM_ACTION_GOAL_KEY, JSON.stringify({
          actionKey: goalObj.actionKey,
          targetCount: Number(goalObj.targetCount) || 100
        }));
      } catch (e) {}
    }

    function getTeamTotalForAction(actionKey, participantsList) {
      const list = Array.isArray(participantsList) ? participantsList : ((state.data && state.data.participants) || []);
      const sum = list.reduce((acc, p) => acc + getActionValue(p.actions, actionKey), 0);
      return Number(sum.toFixed(1));
    }

    function renderAdminBannerMetricsSelector() {
      const grid = document.getElementById('adminBannerMetricsGrid');
      if (!grid) return;
      const selected = loadSelectedBannerMetrics();
      grid.innerHTML = BANNER_METRIC_OPTIONS.map(opt => {
        const checked = selected.includes(opt.id);
        return `
          <label class="banner-metric-chip ${checked ? 'is-selected' : ''}" style="margin-bottom:0;">
            <span>${escapeHtml(opt.label)}${opt.ownerOnly ? " · только главный" : ""}</span>
            <input type="checkbox" value="${escapeHtml(opt.id)}" ${checked ? 'checked' : ''} onchange="onBannerMetricCheckboxChange()" />
          </label>
        `;
      }).join('');
    }

    function onBannerMetricCheckboxChange() {
      const grid = document.getElementById('adminBannerMetricsGrid');
      if (!grid) return;
      const checkedBoxes = Array.from(grid.querySelectorAll('input[type="checkbox"]:checked'));
      const ids = checkedBoxes.map(cb => cb.value);
      if (ids.length === 0) {
        showToast('⚠️ Выбери хотя бы один показатель для плашки');
        renderAdminBannerMetricsSelector();
        return;
      }
      saveSelectedBannerMetrics(ids);
      renderAdminBannerMetricsSelector();
      renderTeamActionGoalBanner();
    }

    function populateTeamGoalActionSelect() {
      const sel = document.getElementById('adminTeamGoalActionSelect');
      if (!sel) return;
      const goal = loadTeamActionGoal();
      sel.innerHTML = TASKS.map(t => (
        `<option value="${escapeHtml(t.key)}">${escapeHtml(t.label)} (+${t.points} б.)</option>`
      )).join('');
      sel.value = goal.actionKey;
      renderAdminTeamActionGoalUi();
      renderAdminBannerMetricsSelector();
    }

    function renderAdminTeamActionGoalUi() {
      const sel = document.getElementById('adminTeamGoalActionSelect');
      const inp = document.getElementById('adminTeamGoalTargetInput');
      const pill = document.getElementById('adminTeamGoalActionPill');
      const goal = loadTeamActionGoal();
      const selectedKey = (sel && sel.value) ? sel.value : goal.actionKey;
      const taskObj = TASKS.find(t => t.key === selectedKey) || TASKS[0];
      if (pill && taskObj) pill.textContent = taskObj.label;
      if (inp) {
        inp.value = String(selectedKey === goal.actionKey ? goal.targetCount : goal.targetCount);
      }
    }

    async function adminSaveTeamActionGoal() {
      const sel = document.getElementById('adminTeamGoalActionSelect');
      const inp = document.getElementById('adminTeamGoalTargetInput');
      const actionKey = sel ? String(sel.value || '').trim() : 'Предложения';
      const targetRaw = String(inp ? inp.value : '').replace(',', '.').trim();
      const targetCount = Number(targetRaw);

      if (!actionKey || isNaN(targetCount) || targetCount <= 0) {
        showToast('⚠️ Выбери действие и введи цель больше 0');
        return;
      }

      const grid = document.getElementById('adminBannerMetricsGrid');
      if (grid) {
        const ids = Array.from(grid.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
        if (ids.length > 0) saveSelectedBannerMetrics(ids);
      }

      saveTeamActionGoal({ actionKey, targetCount });
      if (state.data) {
        state.data.teamGoalAction = actionKey;
        state.data.teamGoalTarget = targetCount;
        state.data.bannerMetrics = loadSelectedBannerMetrics();
      }
      renderTeamActionGoalBanner();
      renderAdminTeamActionGoalUi();
      renderAdminBannerMetricsSelector();

      try {
        if (state.apiUrl && isAdminUser()) {
          await callAdminAction('admin_set_team_action_goal', {
            actionKey,
            targetCount,
            bannerMetrics: loadSelectedBannerMetrics()
          });
        }
      } catch (e) {}

      const taskObj = TASKS.find(t => t.key === actionKey);
      showToast(`🎯 Сохранено: ${taskObj ? taskObj.label : actionKey} (${targetCount})`);
    }

    function renderTeamActionGoalBanner() {
      if (!state.data) return;
      const bannerEl = document.querySelector('.team-banner');
      if (!bannerEl) return;

      const serverAction = String(state.data.teamGoalAction || '').trim();
      const serverTarget = Number(state.data.teamGoalTarget);
      let goal = loadTeamActionGoal();
      const validKeys = new Set(TASKS.map(t => t.key));
      if (serverAction && validKeys.has(serverAction) && !isNaN(serverTarget) && serverTarget > 0) {
        goal = { actionKey: serverAction, targetCount: serverTarget };
        saveTeamActionGoal(goal);
      }

      if (Array.isArray(state.data.bannerMetrics) && state.data.bannerMetrics.length > 0) {
        saveSelectedBannerMetrics(state.data.bannerMetrics);
      }

      const selectedMetrics = loadSelectedBannerMetrics();
      const taskObj = TASKS.find(t => t.key === goal.actionKey) || { key: goal.actionKey, label: goal.actionKey };
      const rawLabel = String(taskObj.label || goal.actionKey).trim();
      const doneCount = getTeamTotalForAction(goal.actionKey, state.data.participants || []);
      const targetCount = Math.max(1, Number(goal.targetCount) || 100);
      const pct = Math.max(0, Math.min(100, Math.round((doneCount / targetCount) * 100)));
      const totalPts = Number(state.data.teamTotalPoints || 0);

      const statBlocks = [];
      if (selectedMetrics.includes('action_done')) {
        statBlocks.push({ val: String(doneCount), lbl: 'Выполнено командой' });
      }
      if (selectedMetrics.includes('active_count')) {
        statBlocks.push({ val: `${state.data.activeCount??'—'}/${state.data.totalCount??'—'}`, lbl: 'Активных' });
      }
      if (selectedMetrics.includes('action_goal')) {
        statBlocks.push({ val: String(targetCount), lbl: 'Цель команды' });
      }
      if (selectedMetrics.includes('team_points')) {
        statBlocks.push({ val: String(totalPts), lbl: 'Баллы команды' });
      }

      if (statBlocks.length === 0) {
        statBlocks.push({ val: String(doneCount), lbl: 'Выполнено командой' });
      }

      const titleHtml = `<div class="team-banner-heading">${escapeHtml(rawLabel)}</div>`;
      const topHtml = statBlocks.map((b, i) => (
        `${i > 0 ? '<div class="divider-v"></div>' : ''}<div class="team-stat"><div class="team-stat-val">${escapeHtml(b.val)}</div><div class="team-stat-lbl">${escapeHtml(b.lbl)}</div></div>`
      )).join('');

      const hasProgressBar = selectedMetrics.includes('progress_bar');
      const progressHtml = hasProgressBar ? `
        <div class="team-progress-wrap">
          <div class="team-progress-meta">
            <span id="teamBannerGoalProgressTitle">${escapeHtml(`${doneCount} из ${targetCount} · ${rawLabel}`)}</span>
            <span id="teamBannerGoalPct">${pct}%</span>
          </div>
          <div class="team-progress-track">
            <div class="team-progress-fill" id="teamBannerGoalFill" style="width:${pct}%"></div>
          </div>
        </div>
      ` : '';

      bannerEl.innerHTML = `${titleHtml}<div class="team-banner-top">${topHtml}</div>${progressHtml}`;
    }

    // v21: read-only startup preview; never restore cached authorization or business state.
    const STARTUP_PREVIEW_KEY_ = 'rakety_startup_preview_v21';
    const STARTUP_PREVIEW_TTL_ = 30 * 60 * 1000;
    function startupPreviewScope_() {
      const actor = getCurrentTgActor();
      return actor.id && state.apiUrl && tg && tg.initData ? JSON.stringify([actor.id, state.apiUrl]) : '';
    }
    function saveStartupPreview_(json) {
      try {
        const scope = startupPreviewScope_();
        if (!scope) return;
        const values = [json.teamTotalPoints, json.activeCount, json.totalCount].map(Number);
        if (!values.every(Number.isFinite)) return;
        local482.setItem(STARTUP_PREVIEW_KEY_, JSON.stringify({scope, at: Date.now(), values}));
      } catch (_) {}
    }
    function showStartupPreview_() {
      try {
        const scope = startupPreviewScope_();
        const snap = JSON.parse(local482.getItem(STARTUP_PREVIEW_KEY_) || 'null');
        if (!scope || !snap || snap.scope !== scope || !Number.isFinite(snap.at) ||
            Date.now() < snap.at || Date.now() - snap.at > STARTUP_PREVIEW_TTL_ ||
            !Array.isArray(snap.values) || snap.values.length !== 3 || !snap.values.every(Number.isFinite)) {
          local482.removeItem(STARTUP_PREVIEW_KEY_);
          return false;
        }
        const banner = document.querySelector('.team-banner');
        if (!banner) return false;
        banner.innerHTML = `<div class="team-banner-heading">Последние сохранённые данные</div>
          <div class="team-banner-top"><div class="team-stat"><div class="team-stat-val">${snap.values[0]}</div><div class="team-stat-lbl">Баллы команды</div></div>
          <div class="divider-v"></div><div class="team-stat"><div class="team-stat-val">${snap.values[1]}/${snap.values[2]}</div><div class="team-stat-lbl">Активных</div></div></div>`;
        document.getElementById('syncStatus').textContent = 'Сохранённые данные · обновляем…';
        return true;
      } catch (_) { return false; }
    }
    function turboStore29_(json){try{const scope=startupPreviewScope_();if(!scope||!window.indexedDB)return;const values=[json.teamTotalPoints,json.activeCount,json.totalCount].map(Number);if(!values.every(Number.isFinite))return;const r=indexedDB.open('rakety_turbo29',1);r.onupgradeneeded=()=>r.result.createObjectStore('preview');r.onsuccess=()=>{const db=r.result;const tx=db.transaction('preview','readwrite');tx.objectStore('preview').put({scope,at:Date.now(),values},'latest');tx.oncomplete=tx.onabort=()=>db.close();};}catch(_){}}
    function turboRestore29_(){try{if(!window.indexedDB||startupPreviewVisible_)return;const r=indexedDB.open('rakety_turbo29',1);r.onupgradeneeded=()=>r.result.createObjectStore('preview');r.onsuccess=()=>{const db=r.result;const tx=db.transaction('preview','readonly');const q=tx.objectStore('preview').get('latest');q.onsuccess=()=>{const v=q.result;if(!state.data&&!startupPreviewVisible_&&v&&v.scope===startupPreviewScope_()&&Date.now()>=v.at&&Date.now()-v.at<STARTUP_PREVIEW_TTL_){try{local482.setItem(STARTUP_PREVIEW_KEY_,JSON.stringify(v));startupPreviewVisible_=showStartupPreview_();openInstantPreview376_();}catch(_){}}};tx.oncomplete=tx.onabort=()=>db.close();};}catch(_){}}
    let startupPreviewVisible_ = false;
    // Only the aggregate preview is restored; never hydrate permissions or business state.
    let instantPreviewTimer376_ = null;
    function openInstantPreview376_() {
      if (!startupPreviewVisible_ || lastSuccessfulDataSync_ || !activeDataLoads_) return;
      if (instantPreviewTimer376_ !== null) return;
      instantPreviewTimer376_ = setTimeout(() => {
        instantPreviewTimer376_ = null;
        if (startupPreviewVisible_ && !lastSuccessfulDataSync_ && activeDataLoads_) {
          document.getElementById('syncStatus').textContent = 'Сохранённые данные · синхронизация…';
          setSplashVisible(false);
        }
      }, Math.max(0, 2200 - (performance.now() - splashShownAt_)));
    }
    let retryDelayV23_=2000, retryTimerV23_=null, versionCheckV23_=0;
    function scheduleRetryV23_(){
      if(retryTimerV23_ || document.hidden || navigator.onLine===false)return;
      retryTimerV23_=setTimeout(()=>{retryTimerV23_=null;if(document.hidden||navigator.onLine===false)return;if(activeDataLoads_||reportSendInFlight_||document.querySelector('#confirmReportModal.open,#adminConfirmModal.open,#settingsModal.open')||(typeof wheelState!=='undefined'&&wheelState.spinning)){scheduleRetryV23_();return;}loadData(false,{silent:true});},retryDelayV23_);
      retryDelayV23_=Math.min(120000,retryDelayV23_*2);
    }
    window.addEventListener('online',()=>{retryDelayV23_=2000;scheduleRetryV23_();});
    window.addEventListener('offline',()=>{document.getElementById('syncStatus').textContent='Нет связи';});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!lastSuccessfulDataSync_)scheduleRetryV23_();});
    const CLIENT_RELEASE_VERSION = 49.5;
    const CLIENT_BUILD479 = '49.5';
    async function checkVersionV23_(){
      if(Date.now()-versionCheckV23_<600000)return;
      versionCheckV23_=Date.now();
      try {
        const u=new URL(state.apiUrl);u.searchParams.set('action','app_version');
        const r=await fetch(u,{cache:'no-store'});const j=await r.json();
        const latest=Number(j.version);if(!j.ok||!Number.isFinite(latest)||latest<1)return;
        let button=document.getElementById('updateV23');
        if(latest<=CLIENT_RELEASE_VERSION){if(button)button.remove();return;}
        const anchor=document.getElementById('syncStatus');if(!anchor)return;
        if(!button){button=document.createElement('button');button.id='updateV23';button.className='secondary-btn';anchor.insertAdjacentElement('afterend',button);}
        button.textContent='Доступно обновление v'+latest;
        button.onclick=()=>{if(reportSendInFlight_||activeDataLoads_||!confirm('Перезагрузить приложение? Несохранённые изменения могут быть потеряны.'))return;const target=new URL(location.href);target.searchParams.set('app_rev',String(latest));location.replace(target.href);};
      }catch(_){versionCheckV23_=0;}
    }
    let deltaRawV25_=null, deltaHashesV25_=null, deltaScopeV25_='';
    async function fetchMainV25_(url, silent){
      const zoneRev=zoneRevision481;
      const scope=url+'|'+String(getCurrentTgActor().id||'');
      const u=new URL(url);u.searchParams.set('delta','1');
      if(silent && deltaScopeV25_===scope && deltaHashesV25_)u.searchParams.set('hashes',JSON.stringify(deltaHashesV25_));
      let j=await turboFetch29_({action:'main_data',initData:tg && tg.initData ? tg.initData : '',background:!!silent,hashes:deltaScopeV25_===scope && deltaHashesV25_ ? deltaHashesV25_ : {},includeTimezone:true},true); if(service471.paused||!shield46.inspect(j))return {access46:true}; if(!j.shield46){shield46.display({access:'blocked',error:j.error||'Обновление сервера. Повтори вход через минуту.'});return {access46:true}}bossBook48.receive(j.book48);monthArt47.receive(j.bossArt47); window.pilot45?.receive(j.pilot45);if(j.control40)receiveControl40_(j.control40); turbo29_.server=j.turboProfile||null; const tz=j.timezoneOffset; if(zoneRev===zoneRevision481&&!savingZone481&&tz!==undefined&&tz!==null){userTzOffset_=Number(tz);try{local482.setItem('rakety_tz_offset',String(userTzOffset_));}catch(_){}const label=document.getElementById('menuTimezoneLabel');if(label)label.textContent=tzLabel_(userTzOffset_)+' · '+tzCityLabel_(userTzOffset_);}
      if(j.delta){
        const base=deltaScopeV25_===scope?deltaRawV25_:null, full={};
        if(j.protocol!==1)throw new Error('Несовместимый протокол синхронизации');
        for(const k of Object.keys(j.hashes)){if(Object.prototype.hasOwnProperty.call(j.changed,k))full[k]=j.changed[k];else if(base&&deltaHashesV25_[k]===j.hashes[k])full[k]=base[k];else {deltaRawV25_=null;deltaHashesV25_=null;return fetchMainV25_(url,false);}}
        deltaRawV25_=JSON.parse(JSON.stringify(full));deltaHashesV25_=j.hashes;deltaScopeV25_=scope;full.partnerPermissions=j.partnerPermissions||{};full.myAdmin56=j.myAdmin56;full.catalog57=j.catalog57;full.spin49=j.spin49;full.newYearGreeting493=j.newYearGreeting493||null;return full;
      }
      deltaRawV25_=null;deltaHashesV25_=null;return j;
    }
    let activeDataLoads_ = 0;
    let coreLoadPromise30_=null;
    let lastSuccessfulDataSync_ = 0;
    // Personal daily coach. Only aggregate activity vectors enter the local model.
    const COFFEE46='Слушай, я сейчас развиваю проект, связанный с путешествиями, и мне очень хочется с тобой поделиться. Как насчёт кофе на этой неделе? Заодно расскажу, чем меня так увлекла эта идея.';
    const dailyCoach = (() => {
      const el = key => document.getElementById('coach'+key);
      const box = el('45');
      let owner='', minutes=30, marks=[], extra=null, busy=false, request=0;
      let mode={enabled:true,chat:true,business:true,general:false,invite:''};
      const dialog=el('Chat'), log=el('Log');
      let turn=0;
      function clearChat(){
        scene='help';stage='';history=[];pending=false;hints=false;el('Example').textContent='';
        turn++;log.replaceChildren();el('Ask').value='';el('Online').checked=false;el('Send').disabled=false;
        if(dialog.open)dialog.close();
      }
      function configure(config){
        const x=config.coach46||{};
        const next={enabled:x.enabled!==false,chat:x.chat!==false,business:x.business!==false,
          general:x.general===true && config.coachReady46===true,invite:String(x.invite||'').trim()};
        if(JSON.stringify(next)!==JSON.stringify(mode)) clearChat();
        mode=next;
        if(!mode.business){request++;busy=false;extra=null;}
        refresh();
      }
      function bubble(text,mine=false){
        const p=document.createElement('p');p.textContent=text;
        if(mine)p.className='mine';
        else if(scene==='help'&&text&&text!=='Жду ответ…'&&document.getElementById('speak54').checked)window.guide47?.reply(text);
        else if(history.length&&scene!=='help')window.gym54?.speak(text);
        log.append(p);while(log.children.length>40)log.firstElementChild.remove();
        log.scrollTop=log.scrollHeight;return p;
      }
      // Capture interface copy before personal records are rendered.
      const pages = {report:'Отчёт',rating:'Рейтинг',quests:'Задания',team:'Команда',profile:'Кабинет',admin:'Админ'};
      const normalize = text => text.toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\d]+/gu,' ').trim();
      const labels = [];
      const reader = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT);
      while(reader.nextNode()){
        const node=reader.currentNode;
        if(node.closest('script,style,svg,textarea,#coachChat')) continue;
        const section=node.closest('[id^="screen-"]');
        const page=section?.id.slice(7);
        const card=node.closest('.admin-card,.card,.modal,details,.quest-sec');
        const heading=card?.querySelector('.card-title,summary,.admin-card-header,h3')?.textContent.trim().split('\n')[0] || '';
        const path=[pages[page] || (node.closest('.header')?'Верхнее меню':'Ракеты'),heading.slice(0,65)].filter(Boolean).join(' → ');
        const fragments=[node.title,node.getAttribute('aria-label'),node.getAttribute('placeholder')];
        for(const child of node.childNodes)if(child.nodeType===3)fragments.push(child.data);
        for(const fragment of fragments){
          const label=fragment?.trim().replace(/\s+/g,' ');
          if(!label||!/[а-яa-z]/i.test(label))continue;
          labels.push({node,page,path,label,key:normalize(label)});
        }
      }
      const guide = typeof appGuide53==='function'?appGuide53():[];
      function currentControls(){
        const rows=[];
        const selector='button,summary,label,.card-title,.admin-card-header,[aria-label],[placeholder]';
        for(const node of document.querySelectorAll(selector)){
          if(node.closest('#coachChat,#coachLog,[contenteditable=true],.rank-name,option'))continue;
          const page=node.closest('[id^="screen-"]')?.id.slice(7);
          const title=node.closest('.admin-card,.card,.modal,details')?.querySelector('.card-title,summary');
          const path=[pages[page]||'Верхнее меню',title?.textContent.trim().split('\n')[0].slice(0,65)].filter(Boolean).join(' → ');
          for(const label of [node.getAttribute('aria-label'),node.getAttribute('placeholder'),node.matches('input,textarea,select')?'':node.textContent.trim()]){
            if(!label||label.length>160)continue;
            rows.push({node,page,label,path,key:normalize(label)});
          }
        }
        return rows;
      }
      function findHelp(q){const insight=window.pilot45?.answer(q,identity());if(insight)return insight;
        const normalized=normalize(q);
        const words=normalized.split(' ').filter(w=>w.length>1&&!['какие','какая','какой','какую','есть','подскажи','пожалуйста','расскажи','означает','значит','где','как','что','мне','это','можно','такое','найти','для','по','на','об','или','чтобы','открыть','почему','приложении','пользоваться','кнопка','кнопку'].includes(w));
        const phrase=words.join(' ');
        const answer=guide.find(([pattern])=>pattern.test(q.toLowerCase().replace(/ё/g,'е')))?.[1];
        if(!phrase || /^(мой план|почему такой план|позвать на кофе|привет|что умеешь)$/.test(normalized))return answer||help(q);
        if(answer)return answer;
        const admin=isAdminUser();
        const results=[];
        const seen=new Set();
        for(const entry of labels.concat(currentControls())){
          const {node,page,path,label,key}=entry;
          if(page==='admin'&&(!admin||node.closest('.admin-card')?.style.display==='none'))continue;
          if(seen.has(path+key))continue;
          const matches=words.filter(w=>key.includes(w));
          if(!matches.length||matches.length<Math.ceil(words.length/2))continue;
          const score=(key===phrase?100:0)+(key.includes(phrase)?20:0)+10*matches.length-0.01*key.length;
          seen.add(path+key);
          results.push({score,label,path,node});
        }
        results.sort((a,b)=>b.score-a.score);
        if(/мой план|балл|как начать|приглас|ранг|почему такой план/.test(normalized))return help(q);
        if(!results.length)return help(q);
        const lines=results.slice(0,3).map(({label,path,node})=>{
          const action=node.closest('button,a,summary')?'Нажми':node.matches('input,textarea,label')?'Заполни поле':'Найди';
          return path+'\n'+action+' «'+label.slice(0,175)+(label.length>175?'…':'')+'».';
        });
        return lines.join('\n\n');
      }
      let scene='help', hints=false, stage='', history=[];
      const situations={
        start:['Привет! О чём хотел поговорить?', 'Привет! Помню, ты любишь путешествовать. Я участвую в закрытом клубе MWR Life. Как ты обычно планируешь поездки?'],
        invite:['А зачем встречаться? Я сейчас ничего покупать не собираюсь.', 'Понимаю. Я хотел показать, как устроена платная подписка клуба и его партнёрская программа. Решать на встрече ничего не нужно. Тебе вообще интересно это обсудить?'],
        explain:['Я и сам бронирую поездки. Чем мне может быть полезен ваш клуб?', 'А что для тебя важнее в поездках — выбор отелей или итоговая стоимость? Можем сравнить одну поездку на одинаковых условиях с учётом цены подписки.'],
        cost:['Я редко путешествую. Зачем мне платить за подписку, если она может не окупиться?', 'Согласен, при редких поездках подписка может не подойти. Давай сверим актуальный тариф, продление и расходы на твоём примере. Что думаешь?'],
        partner:['А мне обязательно приглашать людей? Я не хочу ничего навязывать друзьям.', 'Понимаю. Давай отдельно посмотрим условия подписки и партнёрской программы. Я как партнёр могу получить вознаграждение за рекомендацию. Что тебе интереснее узнать?'],
        time:['На этой неделе я занят. На длинную презентацию времени точно нет.', 'Понимаю. Если интересно, можем созвониться на 10 минут во вторник или четверг на следующей неделе. Тебе удобно или лучше отложить?'],
        materials:['Сначала хочу изучить условия сам. Что именно ты пришлёшь?', 'Могу прислать официальные условия подписки, стоимость продления и правила партнёрской программы. Удобно получить их здесь?'],
        pressure:['Мне некомфортно, когда торопят или обещают гарантированный результат. Давай без этого.', 'Согласен, я поторопился. Выгода зависит от твоих поездок и условий подписки. Хочешь проверить всё на конкретном примере?'],
        stop:['Спасибо, но я решил отказаться. Прошу больше не предлагать.', 'Спасибо, что сказал прямо. Уважаю твоё решение, тему закрыли. Хорошего дня!']
      };
      function controls(){
        const choosing=stage==='choose';
        el('Levels').hidden=!choosing;
        el('Form').hidden=choosing;
        el('Log').hidden=choosing;
        const voice=document.getElementById('voiceBar54');
        if(voice)voice.hidden=scene!=='help'&&(!window.gym54?.playing()||choosing||stage==='end');
        el('Review').disabled=pending;
        el('HintToggle').disabled=pending;
        el('Use').disabled=pending;
        const training=scene!=='help'&&!choosing;
        el('Cloud').hidden=training||!mode.general;
        el('Chips').hidden=training||choosing;
        el('Practice').hidden=!training;
        el('Hint').hidden=!training||!hints||stage==='end';
        el('HintToggle').textContent=hints?'Выключить подсказку':'Включить подсказку';
        el('HintToggle').setAttribute('aria-pressed',String(hints));
        el('HintToggle').hidden=stage==='end';
        el('Review').textContent=stage==='end'?'Ещё раз':'Разбор';
        el('Ask').disabled=stage==='end';
        el('Send').disabled=stage==='end'||pending||choosing;
        el('Ask').placeholder=training?'Твоя реплика…':'Напиши вопрос…';
        for(const tab of el('Modes').children)tab.setAttribute('aria-pressed',String(tab.dataset.scene===scene));
        if(!el('Hint').hidden){
          if(stage==='role'){el('Example').textContent=window.gym54.roleExample();}
          else if(stage==='start'&&topic==='coffee'){
            el('Example').textContent='Хочу показать тебе, как устроена платная подписка в закрытом клубе путешественников MWR Life и чем занимается партнёр. Удобно обсудить за кофе минут 15?';
          }else if(stage==='start'&&history.length){
            el('Example').textContent='Я сейчас участвую в закрытом клубе путешественников MWR Life. Как насчёт кофе на неделе? За 15 минут покажу, как устроены подписка и партнёрство.';
          }else el('Example').textContent=stage==='start'&&scene==='explain'
            ?'MWR Life — закрытый клуб путешественников с платной подпиской. Я участвую в партнёрской программе. Как часто ты путешествуешь?'
            :situations[stage][1];
        }
        log.scrollTop=log.scrollHeight;
      }
      function startScene(next){
        turn++;
        window.gym54?.reset(next);
        scene=next;stage=next==='invite'?'choose':'start';hints=false;history=[];pending=false;level=1;topic='';
        log.replaceChildren();
        el('Ask').value='';el('Online').checked=false;
        if(scene==='help')bubble('Что хочешь найти в «Ракетах»? Напиши название кнопки или задай вопрос. Тренажёр диалогов — вкладки «Встреча» и «О клубе».');
        else{
          bubble(scene==='invite'?'Предложи знакомому короткую встречу о клубе. Я сыграю собеседника.':'Расскажи о MWR Life и выясни, подходит ли мне подписка. Я сыграю собеседника.');
          bubble(scene==='invite'?situations.start[0]:'Слышал про ваш клуб путешественников. Это турагентство?');
        }
        controls();
      }
      function review(){
        if(stage==='stop'){
          bubble('Разбор · После прямого отказа уместно поблагодарить человека и завершить беседу. Не предлагай новую дату без его инициативы.');
          stage='end';controls();return;
        }
        const text=history.join(' ');
        const notes=[
          [/[?]/.test(text),'Задал вопрос','Спроси о планах собеседника на поездки.'],
          [/понима|соглас|уважа|спасибо/.test(text),'Учёл позицию собеседника','Сначала признай сомнение собеседника.'],
          [/подпис|платн/.test(text),'Упомянул подписку','Уточни, что подписка платная.'],
          [/партнер|вознагражд/.test(text),'Упомянул партнёрство','Расскажи о своей роли партнёра и возможном вознаграждении.']
        ];
        const strengths=notes.filter(x=>x[0]).map(x=>x[1]);
        const advice=notes.filter(x=>!x[0]).map(x=>x[2]);
        bubble('Разбор · '+history.length+' реплик'+(strengths.length?'\n✓ '+strengths.join(' · '):'')+'\n'+(advice.slice(0,2).join(' ')||'Закрепи только тот следующий шаг, на который человек согласился.'));
        stage='end';controls();
      }
      let level=1,topic='',pending=false;
      const used=new Map();
      function pickReply(key,options){
        const index=used.get(key)??Math.floor(Math.random()*options.length);
        used.set(key,(index+1)%options.length);
        return options[index];
      }
      const social=typeof socialReplies53==='function'?socialReplies53():[];
      const challenges={
        invite:['А о чём конкретно хочешь поговорить?','Звучит любопытно. Что именно ты хочешь показать?','Можно сначала в двух словах? Я стараюсь заранее понимать цель встречи.'],
        explain:['Я обычно бронирую сам. В чём разница?','А что я получу как участник клуба?','Можешь показать на примере моей поездки?'],
        cost:['Я езжу раз в год. Как понять, стоит ли мне оплачивать подписку?','Сколько нужно платить за участие и за продление?','А если я несколько месяцев никуда не поеду, что будет с оплатой?','Есть ли ещё расходы помимо самой подписки?'],
        partner:['Ты получишь вознаграждение, если я подключусь?','Меня интересуют поездки. Мне придётся приглашать других людей?','Чем отличается участник клуба от партнёра?','А что нужно делать в рамках партнёрской программы?'],
        time:['На этой неделе у меня аврал. Когда ещё можем поговорить?','На час меня точно не хватит. Есть короткий вариант?','Вечера заняты. Можно на следующей неделе в обед?'],
        materials:['Сначала пришли условия, хочу спокойно почитать. Что можешь отправить?','Хочу сам посмотреть тарифы и правила отмены. Есть официальная информация?'],
        proof:['Я уже видел похожие предложения. Как проверим, есть ли выгода именно для меня?','Если у отеля другая политика отмены, сравнение нечестное. Как ты это учтёшь?','Мне нужны конкретные цифры. Сможем сравнить одну и ту же бронь вместе со всеми платежами?'],
        pressure:['Не хочу решать на эмоциях. Я могу спокойно всё обдумать?','Обещания гарантированной выгоды меня смущают. От чего зависит результат?'],
        stop:['Спасибо, но я решил отказаться. Прошу больше не предлагать.','Я всё обдумал. Мне это не подходит, давай закроем тему.']
      };
      situations.proof=['Как сравним условия?','Давай возьмём один отель, одинаковые даты, номер и условия отмены. Сравним итог с налогами и стоимостью подписки. Если выгоды нет, так и скажем.'];
      function practice(q){
        const text=q.toLowerCase().replace(/ё/g,'е').trim();
        history.push(text);
        const all=history.join(' ');
        const question=/\?|давай|удобно|сможешь|предлагаю/.test(text);
        const meeting=/встре|кофе|созвон|зум|zoom|минут|увидим|пообща|чай\b/.test(text);
        const when=/вторник|среду|четверг|пятниц|понедельник|суббот|воскресен|завтра|сегодня|недел|\d+:\d+|в \d+|когда удобно|выходны|вечером|обед/.test(text);
        const club=/клуб|mwr|подпис|партнерск|проект|бизнес/.test(text);
        const offer=/показать|расскажу|поделит|предложени|приглаша|заработ/.test(text);
        const respect=/понима|уважа|хорошо|ладно|спасибо|закр(ы|о)|не буду|договорились|без проблем/.test(text);
        const push=/гарантирую|точно окуп|без риск|легкие деньги|обязан|только сегодня|ты должен|100%|гарантированный доход/.test(text)&&!/не гарантир|не обязан|не должен/.test(text);
        function reply(line){bubble(line);controls();}
        function advance(next){stage=next;reply(pickReply(next,challenges[next]));}
        function finish(line){bubble(line);review();}
        if(stage==='stop')return finish(respect&&!meeting&&!question?'Спасибо, что услышал. До связи!':'Я уже отказался. Пожалуйста, не возвращайся к этому предложению.');
        if(push)return advance(stage==='pressure'?'stop':'pressure');
        if(/отработать отказ|сыграй отказ|давай закончим/.test(text))return advance('stop');
        if(/до свидания|пока[!. ]*$|до встречи|хорошего дня/.test(text)&&!meeting)return finish('Спасибо за разговор! До связи.');
        const small=social.find(([re])=>re.test(text));
        if(small&&(!meeting||/любишь кофе|есть минут|чем занимаешься/.test(text))&&(!club||/слышал|знаешь|состоишь|пользовал/.test(text))&&!(stage==='time'&&when)){
          topic=/занят|занимаешься|работ/.test(text)?'work':'travel';
          return reply(pickReply(small[0].source,small[1]));
        }
        if(/^(а ты|а у тебя|и ты|а сам)[?!. ]*$/.test(text))return reply(topic==='travel'?'Мне нравится путешествовать, но не всегда хватает времени.':'Я сегодня на работе до вечера. А ты что планируешь?');
        if(/что смущает|чего боишься|какие сомнения|почему нет|почему не хочешь/.test(text))return reply(stage==='time'?'Просто много дел. Начал бы с короткого звонка.':'Боюсь заплатить за то, чем потом не воспользуюсь.');
        if(stage==='start'&&topic==='coffee'&&/просто|поболтать|увидеть/.test(text))return reply('Тогда давай подберём время. Ты когда свободен?');
        if(stage==='start'&&club){
          const line=window.gym54?.react();
          if(line){stage='role';return reply(line);}
        }
        if(stage==='role'){
          if(/не знаю|неважно|не важно|без разницы/.test(text))return advance('stop');
          if(level===2)return advance('proof');
          return advance(level===0?'time':'cost');
        }
        if(stage==='start'||stage==='pressure'){
          if(!club&&!offer&&!meeting&&!/путешеств|отпуск|поездк/.test(text))return reply(pickReply('clarify',['Расскажи чуть подробнее, что ты имеешь в виду?','Не совсем понял. Можешь привести пример?','А что ты сам об этом думаешь?']));
          if(!club&&meeting){topic='coffee';return reply(level===0?'Кофе звучит заманчиво! Есть повод или просто поболтаем?':'А что хочешь обсудить на встрече?');}
          if(scene==='explain')return advance('explain');
          if(level===0&&meeting&&when&&club)return finish('Да, давай! Напиши точное место или пришли ссылку на звонок.');
          if(level===0&&club)return advance('time');
          if(level===2&&club)return advance('proof');
          return advance(club&&meeting?'cost':'invite');
        }
        if(stage==='invite'||stage==='explain'){
          if(!/клуб|mwr|подпис|путешеств|партнер/.test(all))return reply('Понял про встречу. А какая у неё тема?');
          return advance(level===0?'time':'cost');
        }
        if(stage==='proof'){
          if(!/сравн|отел|провер|пример|расчет|дат[ыау]/.test(text))return advance('stop');
          return advance('cost');
        }
        if(stage==='cost'){
          if(!/подпис|плат|стоим|тариф|цен|сравн|выгод|окуп|редк|доллар|тенге|\d/.test(text))return reply('Можешь пояснить, за что конкретно я плачу?');
          return advance('partner');
        }
        if(stage==='partner'){
          if(!/партнер|участи|приглаша|рекоменд|услови|вознагражд|получу|не нужно|не надо/.test(text))return level===2?advance('stop'):reply('А как связаны подписка и партнёрская программа?');
          return advance(scene==='invite'?'time':'materials');
        }
        if(stage==='time'){
          if(when&&(meeting||question))return finish('Давай сверим время. Пришли приглашение, я подтвержу после проверки календаря.');
          if(/присл|ссыл|материал/.test(text))return advance('materials');
          return level===2&&!respect?advance('stop'):reply('Когда именно и на сколько минут?');
        }
        if(stage==='materials'){
          if(/пришл|отправ|скин|ссыл|услови|тариф/.test(text))return finish('Да, присылай сюда. Сначала изучу условия, потом напишу сам.');
          return advance('stop');
        }
      }
      for(const button of el('Levels').querySelectorAll('button')){
        button.onclick=()=>{
          level=Number(button.value);
          el('Levels').hidden=true;
          stage='start';
          log.replaceChildren();
          bubble(['Лёгкий · знакомый открыт к встрече','Средний · собеседник сомневается','Сложный · собеседнику нужны доказательства'][level]+'\nНачни разговор своими словами.');
          controls();
          el('Ask').focus();
        };
      }
      for(const tab of el('Modes').children)tab.onclick=()=>{if(scene!==tab.dataset.scene)startScene(tab.dataset.scene);};
      el('HintToggle').onclick=()=>{hints=!hints;controls();};
      el('Use').onclick=()=>{
        const field=el('Ask');
        field.value=[field.value,el('Example').textContent].filter(Boolean).join(' ').slice(0,800);
        field.focus();
      };
      el('Review').onclick=()=>stage==='end'?startScene(scene):review();
      function help(q){
        const text=q.toLowerCase().replace(/ё/g,'е');
        const topics=[
          [/кофе|пригла|написать|сообщени|позвать/,mode.invite||COFFEE46],
          [/возраж|отказ|неинтерес|не интересно/,'Если человек отказывается, поблагодари за прямой ответ. Можно сказать «Понимаю, спасибо, что сказал. Тогда просто увидимся за кофе, без разговоров о проекте».'],
          [/план|сегодня|начать|делать|совет/,[el('Focus').textContent,...[...el('Steps').querySelectorAll('input:not(:checked)')].map(x=>'• '+x.nextElementSibling.textContent)].join('\n')+(el('Steps').querySelector('input:not(:checked)')?'':'\nВсе пункты выполнены!')],
          [/почему|сравнени|рекоменд/,el('Why').textContent],
          [/crm|срм|контакт|баз[ауе] клиент/,'Открой «Кабинет», выбери свою карточку, затем «Мой бизнес» → «Личная CRM». В контакте можно указать следующее касание и даты прошлых разговоров.'],
          [/ранг|плеч|ветк|калькулятор|квалификац/,'В «Кабинете» выбери себя и открой «Мой бизнес». В MWR Life внеси ветки слева и справа. В разделе «Расчёт ранга» выбери текущий ранг, цель и дату.'],
          [/балл|сколько.*касан|сколько.*встреч/,'Баллы за действия по форме отчёта\n'+TASKS.map(t=>t.label+' — '+t.points).join('\n')],
          [/отчет|отчит|сдать|отправи/,'На вкладке «Отчёт» укажи количество выполненных действий и нажми «Отправить отчёт». Если отчёт уже принят, повторная отправка за этот день закрыта. Галочки наставника отчёт не отправляют.'],
          [/рейтин|место|топ/,'Во вкладке «Рейтинг» найди имя партнёра. Для сохранения топа открой изображение рейтинга и нажми «Скачать».'],
          [/тем[ауые]|оформлен|фон/,'Открой верхнее меню и выбери тему оформления. После предпросмотра примени её. Тема также задаёт оформление сохраняемых картинок.'],
          [/награ|достижен|медал|рекорд|статистик/,'Открой «Кабинет» и выбери партнёра. Под карточкой есть «Статистика партнёра» и «Достижения партнёра». Личные рекорды находятся в статистике.'],
          [/привет|что умеешь|помощь/,'Помогу с планом, приглашением на кофе, отчётом, баллами, CRM, рейтингом и расчётом ранга.']
        ];
        return topics.find(([re])=>re.test(text))?.[1] || (mode.general?'В справке нет точного ответа. Для другого вопроса выбери «Общий вопрос» и отправь его отдельно.':'В справке нет точного ответа. Попробуй спросить про отчёт, CRM, ранг или приглашение на кофе. Общие вопросы пока отключены.');
      }
      async function ask(q,cloud=false){
        const me=identity();
        if(!q||!dialog.open||!mode.chat||!me||owner!==me.key+'|'+me.date||el('Send').disabled)return;
        bubble(q,true);
        const ticket=++turn;
        pending=true;
        controls();
        const typing=bubble('');
        typing.className='typing53';
        typing.setAttribute('aria-label','Печатает…');
        typing.innerHTML='<i></i><i></i><i></i>';
        log.scrollTop=log.scrollHeight;
        await new Promise(resolve=>setTimeout(resolve,2000));
        if(ticket!==turn||!dialog.open)return;
        typing.remove();pending=false;controls();
        if(scene!=='help'){practice(q);return;}
        if(window.pilot45?.lookup(q))return;
        if(!cloud||!mode.general){bubble(findHelp(q));return;}
        const id=++turn;
        el('Send').disabled=true;
        const wait=bubble('Жду ответ…');
        try{
          const r=await postAppAction_('coach_question46',{question:q});
          if(turn===id){wait.textContent=r.answer||'Нет ответа. Попробуй позже.';if(document.getElementById('speak54').checked)guide47.reply(wait.textContent);}
        }catch(e){if(turn===id)wait.textContent='Не удалось получить ответ. '+String(e.message||'').slice(0,120);}
        finally{if(turn===id){el('Send').disabled=false;log.scrollTop=log.scrollHeight;}}
      }
      el('Form').onsubmit=e=>{
        e.preventDefault();const q=el('Ask').value.trim();
        if(!q||el('Send').disabled)return;
        const cloud=el('Online').checked;
        el('Online').checked=false;el('Ask').value='';ask(q,cloud);
      };
      for(const q of ['Мой план','Где CRM?','Как сдать отчёт?','Колесо','Боссы']){
        const b=document.createElement('button');b.type='button';b.textContent=q;
        b.onclick=()=>ask(q);el('Chips').append(b);
      }
      el('Open').onclick=e=>{
        e.preventDefault();e.stopPropagation();refresh();
        if(box.hidden||!mode.chat)return;
        dialog.showModal();
        startScene('help');
      };
      el('Close').onclick=clearChat;
      dialog.addEventListener('cancel',e=>{e.preventDefault();clearChat();});
      function identity() {
        if(!mode.enabled)return null;
        if(!lastSuccessfulDataSync_ || !Array.isArray(state.data?.participants)) return null;
        const actor=getCurrentTgActor();
        if(!actor.id) return null;
        const matches=state.data.participants.filter(p=>{
          const bound=getBoundTg(p);
          return bound && (bound===actor.id || bound===actor.username);
        });
        if(matches.length!==1) return null;
        const now=new Date(Date.now()+userTzOffset_*3600000);
        const date=now.toISOString().slice(0,10);
        const p=matches[0];
        return {p,date,hour:now.getUTCHours(),key:'rocket_coach45_'+actor.id+'_'+encodeURIComponent(p.name)};
      }
      function save(me) {
        try {local482.setItem(me.key,JSON.stringify({date:me.date,minutes,marks}));} catch {}
      }
      function vector(p) {
        return ['Касание','Предложения','Встреча / Зум','Регистрация'].map(k=>{
          const v=getActionValue(p.actions,k);
          return Number.isFinite(v)?Math.max(0,v):0;
        });
      }
      // Distance-weighted k-nearest-neighbours regression, excluding the current person.
      // Estimate the downstream activity at each stage using only upstream features.
      function predict(me, data, step) {
        if(me[step]<3) return null;
        const near=[];
        for(const v of data){
          if(v[step]<3) continue;
          let dist=0;
          for(let j=0;j<=step;j++) dist+=(Math.log1p(v[j])-Math.log1p(me[j]))**2;
          dist=Math.sqrt(dist/(step+1));
          if(dist<=1.1) near.push({dist,rate:Math.min(1,v[step+1]/v[step])});
        }
        if(near.length<4) return null;
        const group=near.sort((a,b)=>a.dist-b.dist).slice(0,7);
        let sum=0,weights=0;
        for(const v of group){
          const weight=1/(.3+v.dist);
          sum+=weight*v.rate;weights+=weight;
        }
        return sum/weights;
      }
      function recommend(p) {
        const v=vector(p), others=state.data.participants.filter(item=>item!==p).map(vector);
        const names=['Предложения на 10 касаний','Встречи на 10 предложений','Регистрации на 10 встреч'];
        let step=-1,score=.1,why='';
        for(let i=0;i<3;i++){
          const rate=predict(v,others,i);
          if(rate===null || !rate) continue;
          const actual=v[i+1]/v[i], gap=(rate-actual)*v[i]/(v[i]+4);
          if(gap>score){
            step=i;score=gap;
            why=names[i]+' · у тебя '+(actual*10).toFixed(1).replace('.',',')+
              ', ориентир по похожей активности — '+(rate*10).toFixed(1).replace('.',',')+
              '. Модель сравнила твои действия за месяц с похожими отчётами команды. Результат показывает соотношение действий за месяц.';
          }
        }
        if(step<0){
          step=!v[0]?3:!v[1]?0:!v[2]?1:!v[3]?2:3;
          why='По текущим отчётам нет надёжного сравнения с похожими участниками или заметного отставания. План составлен по твоим действиям за месяц. Если этап ещё пуст, начни с него.';
        }
        if(extra?.due>0){
          why='В CRM есть запланированные на сегодня или просроченные контакты. Сначала выполни договорённости. '+why;
        }
        return {v,step,why};
      }
      function updateCount(){
        const inputs=[...el('Steps').querySelectorAll('input')];
        const done=inputs.filter(x=>x.checked).length;
        el('Count').textContent=done+' / '+inputs.length;
        el('Done').textContent=done===inputs.length?'План выполнен! Отметки сохранены на этом устройстве.':'Отметки сохраняются на устройстве. Отчёт сдаётся отдельно.';
      }
      function render(){
        const me=identity();
        const key=me?me.key+'|'+me.date:'';
        if(owner!==key){
          clearChat();owner=key;request++;busy=false;extra=null;marks=[];minutes=30;box.open=false;
          el('Steps').replaceChildren();
          for(const k of ['Private','Hi','Focus','Stats','Why','Sample','Done','Count'])el(k).textContent='';
          if(me)try{
            const last=JSON.parse(local482.getItem(me.key)||'{}');
            if([15,30,60].includes(last.minutes))minutes=last.minutes;
            if(last.date===me.date && Array.isArray(last.marks))marks=last.marks;
          }catch{}
        }
        box.hidden=!me;
        el('Open').hidden=!mode.chat;
        el('Cloud').hidden=scene!=='help'||!mode.general;
        el('More').hidden=!mode.business;
        if(!me)return;
        const {p,hour}=me;
        const {v,step,why}=recommend(p);
        const greeting=hour<5?'Доброй ночи':hour<12?'Доброе утро':hour<18?'Добрый день':'Добрый вечер';
        el('Hi').textContent=greeting+', '+p.name+'!';
        el('Stats').textContent='За месяц · касания '+v[0]+' · предложения '+v[1]+' · встречи '+v[2]+' · регистрации '+v[3]+'.'+
          (isSubmittedToday(p)?' Отчёт за сегодня принят.':'');
        const focus=['Перейти к предложениям','Договориться о встрече','Обсудить итоги встреч','Начать новые диалоги'][step];
        el('Focus').textContent=(extra?.due?'Вернуться к контактам CRM':focus)+' · '+minutes+' мин';
        el('Why').textContent=why;
        for(const b of el('Time').children)b.setAttribute('aria-pressed',String(+b.value===minutes));
        el('Steps').replaceChildren();
        const add=(id,text)=>{
          const label=document.createElement('label'),check=document.createElement('input'),span=document.createElement('span');
          check.type='checkbox';check.checked=marks.includes(id);span.textContent=text;
          check.onchange=()=>{
            if(owner!==key)return;
            marks=marks.filter(x=>x!==id);if(check.checked)marks.push(id);
            save(me);updateCount();
          };
          label.append(check,span);el('Steps').append(label);
        };
        window.pilot45?.mentor(me,add,mode);const units=minutes/15;
        if(extra?.due){
          const qty=Math.min(extra.due,units);
          add('due'+qty,'CRM · '+qty+(qty===1?' контакт':' контакта')+'. Начни с самых ранних договорённостей.');
        }
        const count=units*2;
        const tips=[
          'Предложи встретиться за кофе тем, кому интересно узнать о партнёрском проекте.',
          'Предложи на выбор два времени для короткого созвона.',
          'После встречи уточни, какие вопросы остались и нужен ли следующий шаг.',
          'Пригласи знакомых на кофе. Скажи, что хочешь рассказать о своём проекте в сфере путешествий.'
        ];
        const n=Math.max(1,Math.floor(Math.min(count,step===3?count:v[step])));
        add('focus'+step+'-'+n,n+(n===1?' диалог':n<5?' диалога':' диалогов')+'. '+tips[step]);
        el('Sample').textContent=[
          mode.invite||COFFEE46,
          'Давай выберем время для кофе? Мне удобно в четверг после работы или в субботу утром. А тебе когда лучше?',
          'Спасибо за встречу! Интересно, что тебе запомнилось из нашего разговора о проекте. Остались вопросы?',
          mode.invite||COFFEE46
        ][step];
        if(minutes>=30) add('prep'+step,[
          'Подумай, почему ты выбрал этот проект и что тебе в нём нравится.',
          'Запиши три вопроса о целях собеседника для первой встречи.',
          'Подготовь ответ на самый частый вопрос со встречи.',
          'Подготовь короткую историю о том, как ты пришёл в команду.'
        ][step]);
        add('next','Зафиксируй итоги и дату следующего контакта для тех, кто согласился продолжить.');
        updateCount();
        el('More').disabled=busy;
        el('More').textContent=busy?'Проверяю данные…':extra?'Обновить CRM и «Мой бизнес»':'Учесть CRM и «Мой бизнес»';
        el('Private').textContent=extra?.note||'';
      }
      function rankSummary(d){
        if(!d || !Array.isArray(d.rows) || (!d.rank&&!d.rows.length))return 'Заполни данные в разделе «Мой бизнес», чтобы увидеть цель.';
        const index=mwrRanks.findIndex(x=>x[0]===d.rank);
        if(index<0 && d.rank && d.rank!=='Без ранга')return 'Проверь текущий ранг в разделе «Мой бизнес».';
        const rank=mwrRanks[index+1];
        if(!rank)return 'В калькуляторе уже выбран высший ранг.';
        const m=mwr42Metrics(d.rows,rank);
        const missing=['РК — '+Math.max(0,rank[1]-m.reg)+' б.'];
        if(rank[2])missing.push('ДК '+Math.max(0,rank[2]-m.bin)+' б.');
        if(m.personal<2)missing.push('личных приглашений '+(2-m.personal));
        return (window.pilot45?.forecast(d,rank,m)||'')+'Цель — '+rank[0]+'. Осталось по внесённым веткам · '+missing.join(', ').replace(/\.$/,'')+'.'+
          (!d.active?' Проверь активность бизнеса.':'')+' Квалификацию подтверди в MWR Life.'+
          (d.legacy?.left||d.legacy?.right||d.left||d.right?' Старые итоги без веток не учтены.':'');
      }
      async function enrich(){
        const me=identity();
        if(!mode.business||!me||busy||owner!==me.key+'|'+me.date)return;
        const id=++request;
        busy=true;refresh();
        const [crm,rank]=await Promise.allSettled(['get_crm43','get_mwr42'].map(async action=>postAppAction_(action,{})));
        if(id!==request)return;
        const current=identity();
        if(!current||current.key!==me.key||current.date!==me.date){refresh();return;}
        busy=false;
        let due=0,summary='CRM пока недоступна.',target='Данные о ранге пока недоступны.';
        if(crm.status==='fulfilled' && Array.isArray(crm.value?.rows)){
          due=crm.value.rows.filter(x=>x?.next && x.next<=me.date && !['клиент','партнёр','отказ'].includes(String(x.status||'').trim().toLowerCase())).length;
          summary='CRM · контактов на сегодня и просроченных — '+due+'.';
        }
        if(rank.status==='fulfilled')try{target=rankSummary(rank.value.data);}catch{}
        extra={due,note:summary+'\n'+target};refresh();
      }
      function refresh(){
        try{render();}catch{box.hidden=true;}
      }
      for(const value of [15,30,60]){
        const b=document.createElement('button');b.type='button';b.value=value;b.textContent=value+' мин';
        b.onclick=()=>{const me=identity();if(me && owner===me.key+'|'+me.date){minutes=value;save(me);}refresh();};
        el('Time').append(b);
      }
      el('More').onclick=enrich;
      box.addEventListener('toggle',()=>{if(box.open)refresh();});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
      return {refresh,configure,online:()=>mode.enabled&&mode.chat&&mode.general};
    })();

    async function loadData(notify, options) {
      if (activeDataLoads_ > 0) return coreLoadPromise30_;
      activeDataLoads_++;
      coreLoadPromise30_=loadDataInternal_(notify, options);
      try { return await coreLoadPromise30_; }
      finally { activeDataLoads_--; coreLoadPromise30_=null; }
    }
    async function loadDataInternal_(notify, options) {
      const silentBackground = Boolean(options && options.silent);
      const statusEl = document.getElementById('syncStatus');
      if (!silentBackground) {
        statusEl.textContent = startupPreviewVisible_ ? 'Сохранённые данные · обновляем…' : 'Синхронизация...';
      }
      const showSplash = !silentBackground && !state.data;
      if (silentBackground) {
        stopSplashRocketSpaceSound_();
      }
      if (showSplash) {
        setSplashVisible(true, 'Выходим на орбиту и загружаем приложение...');
        openInstantPreview376_();
      }
      const safetyTimer = setTimeout(() => {
        if (showSplash) { const el = document.getElementById('splashStatusText'); if (el) el.textContent = 'Сервер отвечает дольше обычного…'; }
      }, 6000);
      const splashEscapeTimer = setTimeout(() => { if (showSplash) setSplashVisible(false); }, 30000);

      try {
        const actorForTimezone = getCurrentTgActor();
        const getUrl = actorForTimezone.username ? state.apiUrl + (state.apiUrl.includes('?') ? '&' : '?') + 'tgUsername=' + encodeURIComponent(actorForTimezone.username) : state.apiUrl;
        if(service471.paused){recovery475.complete(false);return}recovery475.request();const bossEpochAtFetch494=bossStoreEpoch494_;const mainRequest = fetchMainV25_(getUrl,silentBackground);
        mainRequest.catch(() => {});
        const json = await mainRequest;recovery475.response();if(service471.paused||json.access46){recovery475.complete(false);return}
        if (!json.ok) throw new Error(json.error || 'Ошибка ответа сервера');

        const localSocials = loadPartnerSocialsMap();
        const serverSocials = (json.partnerSocials && typeof json.partnerSocials === 'object') ? json.partnerSocials : {};
        const mergedSocials = Object.assign({}, serverSocials);
        Object.keys(localSocials).forEach(k => {
          const sObj = (serverSocials[k] && typeof serverSocials[k] === 'object') ? serverSocials[k] : {};
          const lObj = (localSocials[k] && typeof localSocials[k] === 'object') ? localSocials[k] : {};
          mergedSocials[k] = {
            instagram: String(sObj.instagram || lObj.instagram || '').trim(),
            whatsapp: String(sObj.whatsapp || lObj.whatsapp || '').trim()
          };
        });
        json.partnerSocials = mergedSocials;
        if (Array.isArray(json.participants)) {
          json.participants.forEach(p => {
            const pKey = normalizePartnerSocialKey_(p && p.name);
            const entry = (pKey && mergedSocials[pKey]) ? mergedSocials[pKey] : null;
            if (entry) {
              if (!p.instagram && entry.instagram) p.instagram = entry.instagram;
              if (!p.whatsapp && entry.whatsapp) p.whatsapp = entry.whatsapp;
            }
          });
        }
        const localAppPhotos = loadPartnerAppPhotosMap();
        const serverAppPhotos = (json.partnerAppPhotos && typeof json.partnerAppPhotos === 'object') ? json.partnerAppPhotos : {};
        const mergedAppPhotos = Object.assign({}, localAppPhotos, serverAppPhotos);
        json.partnerAppPhotos = mergedAppPhotos;
        if (Array.isArray(json.participants)) {
          json.participants.forEach(p => {
            const k = String(p && p.name || '').trim().toLowerCase();
            if (!p.photoUrl && k && mergedAppPhotos[k]) {
              p.photoUrl = mergedAppPhotos[k];
            }
          });
        }

        applyAdminStreakOverridesToParticipants_(json);
        state.data = json;
        syncAdminVisibility();

        // Сводим локальную и серверную историю месяцев. Дату сравниваем как дату,
        // а не строкой (строковое сравнение dd.MM.yyyy давало неверный приоритет).
        const localArchiveBeforeMerge = loadSeasonArchive();
        const serverArchive = (json.seasonArchive && typeof json.seasonArchive === 'object') ? json.seasonArchive : {};
        const mergedArchive = {};
        const archiveKeys = new Set([...Object.keys(serverArchive), ...Object.keys(localArchiveBeforeMerge)]);
        const seasonSnapshotTime_ = (snap) => {
          const value = String(snap && snap.savedAt || '').trim();
          let m = value.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
          if (m) return Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
          const parsed = Date.parse(value);
          return Number.isFinite(parsed) ? parsed : 0;
        };
        archiveKeys.forEach(monthKey => {
          if (!/^\d{4}-\d{2}$/.test(String(monthKey))) return;
          const localSnap = localArchiveBeforeMerge[monthKey];
          const serverSnap = serverArchive[monthKey];
          const chosen = !localSnap ? serverSnap : (!serverSnap ? localSnap :
            (seasonSnapshotTime_(serverSnap) >= seasonSnapshotTime_(localSnap) ? serverSnap : localSnap));
          if (chosen && Array.isArray(chosen.entries)) mergedArchive[monthKey] = chosen;
        });
        saveSeasonArchive(mergedArchive);
        json.seasonArchive = mergedArchive;

        if(!bossStoreWrite494_&&bossEpochAtFetch494===bossStoreEpoch494_){
          if(validBossStore494_(json.bossStore))acceptBossStore494_(json.bossStore);
          else state.badBoss475=true;
        }
        json.bossStore=state.bossStore;

        // Архив, который раньше существовал только в local482 администратора,
        // теперь переносится в общую таблицу даже без смены месяца.
        seasonArchiveAck374_ = archiveSignature374_(serverArchive);
        // A single deferred writer handles migration and current-month snapshots.
        if (hasAdminPermission('quests_hub')) syncSeasonArchiveToServer_();
        recovery475.run('Уведомления',()=>initAdminNotificationForm_());
    recovery475.run('Уведомления',()=>initAdminBotMessageForm_());
        recovery475.run('Расписание',()=>renderTeamSchedule());
        if (!document.getElementById('adminScheduleDate').value) recovery475.run('Расписание',()=>adminResetScheduleForm());

        // Сектора колеса едины для всех устройств: используем серверный список.
        try {
          if(typeof json.spin49?.task==='string'&&typeof json.spin49.reward==='string'&&json.spin49.weekKey===getMondayWeekKey()&&!wheelState.spinning){
            const saved=getCurrentWeekSpinRecord();
            if(!saved?.done||json.spin49.done&&Number(json.spin49.credited481||0)>=Number(saved.credited481||0)||saved?.task!==json.spin49.task)saveWheelSpinRecord({...json.spin49,spunAt:saved?.task===json.spin49.task?saved.spunAt:json.spin49.weekKey});
          }
          const serverWheelSectors = Array.isArray(json.wheelSectors) ? json.wheelSectors.filter(x=>x&&typeof x.task==='string'&&typeof x.reward==='string'&&typeof x.id==='string') : [];
          const wheelMigrationKey = 'rakety_wheel_sectors_server_migrated_v1';
          if (serverWheelSectors.length >= 2) {
            recovery475.validate('admin_save_wheel_sectors',{sectors:serverWheelSectors});
            wheelState.sectors = serverWheelSectors;
            saveWheelSectorsLocal_(serverWheelSectors);
          } else if (!recovery475.safe && hasAdminPermission('quests_hub') && local482.getItem(wheelMigrationKey) !== '1') {
            const legacyWheelSectors = loadWheelSectors();
            if (legacyWheelSectors.length >= 2) {
              const savedWheel = await callAdminAction('admin_save_wheel_sectors', { sectors: legacyWheelSectors });
              wheelState.sectors = Array.isArray(savedWheel.wheelSectors) ? savedWheel.wheelSectors : legacyWheelSectors;
              saveWheelSectorsLocal_(wheelState.sectors);
            }
            local482.setItem(wheelMigrationKey, '1');
          }
          recovery475.run('Колесо',()=>updateWheelUiState());
          renderAdminWheelManager();
        } catch (wheelSyncError) {recovery475.error('Колесо',wheelSyncError);
          console.warn('Не удалось синхронизировать сектора колеса:', wheelSyncError);
        }

        // Однократно переносим старые локальные задания каждого устройства
        // в общий серверный список. Задания с одинаковым id не дублируются.
        try {
          const migrationKey = 'rakety_custom_quests_server_migrated_v2';
          if (!recovery475.safe && hasAdminPermission('quests_hub') && local482.getItem(migrationKey) !== '1') {
            const legacyQuests = (() => {
              try {
                const parsed = JSON.parse(local482.getItem(CUSTOM_QUESTS_KEY) || '[]');
                return Array.isArray(parsed) ? parsed : [];
              } catch (e) {
                return [];
              }
            })();
            const serverQuests = Array.isArray(json.customQuests) ? json.customQuests : [];
            if (legacyQuests.length > 0) {
              const mergedQuests = serverQuests.slice();
              const knownIds = new Set(mergedQuests.map(q => String(q && q.id || '')));
              legacyQuests.forEach(q => {
                const id = String(q && q.id || '');
                if (id && !knownIds.has(id)) {
                  mergedQuests.push(q);
                  knownIds.add(id);
                }
              });
              if (mergedQuests.length !== serverQuests.length) {
                await saveCustomQuests(mergedQuests);
                json.customQuests = state.data.customQuests;
              }
            }
            // Флаг ставится только после успешной миграции (или если переносить нечего).
            local482.setItem(migrationKey, '1');
          }
        } catch (migrationError) {
          console.warn('Не удалось перенести старые задания на сервер:', migrationError);
        }

        syncCurrentUserTgPhotoAutomatically_(json.participants);
        syncMaintenanceFromServerData(json);
        syncMonthlySeasonLifecycle(json);
        // Monthly and weekly boss periods are managed by the server.
        ensureBossStore();

        statusEl.textContent = `Обновлено: ${json.updatedAt}`;

        populateSelects(json.participants);
        recovery475.run('Рейтинг',()=>renderRating());
        recovery475.run('Задания',()=>renderQuests());
        recovery475.run('Кабинет',()=>renderStats());
        recovery475.run('Кабинет',()=>renderProfile());
        recovery475.run('Колесо',()=>updateWheelUiState());
        recovery475.run('Звук',()=>updateSoundMenuUi_());
        renderMaintenanceBanner();
        recovery475.run('Цель команды',()=>renderTeamActionGoalBanner());
        recovery475.run('Цель команды',()=>populateTeamGoalActionSelect());
        recovery475.run('Боссы',()=>{checkAndQueueBossVictories();syncBossVictories494_();});
        recovery475.run('Уведомления',()=>checkAndShowNewAwardPopups());
        if (typeof applyCustomTextsToDom === 'function') recovery475.run('Тексты',()=>applyCustomTextsToDom());
        saveStartupPreview_(json); turboStore29_(json);
        startupPreviewVisible_ = false;
        lastSuccessfulDataSync_ = Date.now();recovery475.run('Черновики',migrate48);
        window.newYear493?.offer(json.newYearGreeting493);
        recovery475.complete(true);
        recovery475.run('Наставник',()=>dailyCoach.refresh());
        recovery475.run('Наставник',()=>window.guide47?.ready());
        retryDelayV23_=2000;
        checkVersionV23_(json);
        if (notify) showToast('✅ Данные обновлены из таблицы');
      } catch (err) {
        recovery475.error('Загрузка данных',err);
        statusEl.textContent = startupPreviewVisible_ ? 'Сохранённые данные · нет связи' : 'Ошибка подключения';
        if(!state.data&&!shield46.info){
          shield46.display({access:'blocked',error:'Проверь соединение и открой приложение через Telegram.'});
        }
        scheduleRetryV23_();
        if (!silentBackground || !state.data) showToast('⚠️ Не удалось загрузить данные: ' + err.message);
      } finally {
        clearTimeout(safetyTimer);
        clearTimeout(splashEscapeTimer);
        if (showSplash) {
          setSplashVisible(false);
        }
      }
    }


