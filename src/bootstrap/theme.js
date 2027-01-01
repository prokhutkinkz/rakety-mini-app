(function(){
var key='rakety_theme_v404';
var themes={
  "classic": [
    "Классическая зелёная",
    "#f5fbf7",
    "#e4f5ea",
    "#16a34a",
    "Светло-зелёный фон без фотографии"
  ],
  "light": [
    "Emerald",
    "#E2F8EF",
    "#E2F8EF",
    "#67DDB3",
    "Доллары и изумруды"
  ],
  "black": [
    "Black Royal",
    "#161719",
    "#161719",
    "#303034",
    "Яхты и Rolls-Royce"
  ],
  "gold": [
    "Gold",
    "#FFF3D4",
    "#FFF3D4",
    "#EAB637",
    "Золото и солнце"
  ],
  "sky": [
    "Diamond",
    "#E4F5FF",
    "#E4F5FF",
    "#61BEFA",
    "Море, самолёты и бриллианты"
  ],
  "ruby": [
    "Ruby",
    "#300817",
    "#300817",
    "#B70D43",
    "Рубины, розы и вино"
  ],
  "winter": [
    "Новогодняя сказка",
    "#102648",
    "#102648",
    "#829DCE",
    "Снег и зимний лес"
  ],
  "christmas": [
    "Рождественское тепло",
    "#FFF0DC",
    "#FFF0DC",
    "#C86539",
    "Санта и расписные пряники"
  ],
  "dark": [
    "Тёмная изумрудная",
    "#10251c",
    "#10251c",
    "#267452",
    "Глубокие зелёные оттенки"
  ]
};
var policy={holiday:true,disabled:[]};try{policy=JSON.parse(local482.getItem('rocketAppearance437')||'null')||policy}catch(e){};if(!Array.isArray(policy.disabled))policy={holiday:true,disabled:[]};window.rocketHoliday437=policy.holiday!==false;window.receiveAppearance437=function(c){policy={holiday:c.holiday!==false,disabled:Array.isArray(c.disabledThemes)?c.disabledThemes.filter(x=>x!=='ruby'):[]};const changed=window.rocketHoliday437!==policy.holiday;window.rocketHoliday437=policy.holiday;if(changed)window.dispatchEvent(new Event('rocket-holiday-change'));try{local482.setItem('rocketAppearance437',JSON.stringify(policy))}catch(e){};apply(document.documentElement.getAttribute('data-rocket-theme'));document.getElementById('rocketThemePicker')?.remove()};function apply(v){if((policy.disabled||[]).includes(v))v='ruby';if(!Object.prototype.hasOwnProperty.call(themes,v))v='light';document.documentElement.setAttribute('data-rocket-theme',v);try{local482.setItem(key,v)}catch(e){}var b=document.getElementById('rocketThemeLabel');if(b)b.textContent=themes[v][0];
try{var t=window.Telegram&&window.Telegram.WebApp;if(t){t.setHeaderColor(themes[v][1]);t.setBackgroundColor(themes[v][2])}}catch(e){}}
window.toggleRocketTheme = function () {
  document.getElementById('rocketThemePicker')?.remove();
  const dialog = document.createElement('dialog');
  dialog.id = 'rocketThemePicker';
  dialog.setAttribute('aria-label','Тема оформления');
  dialog.innerHTML = `
    <div class="rt-panel">
      <div class="rt-art" aria-hidden="true"></div>
      <div class="rt-controls">
        <div class="rt-toolbar">ОФОРМЛЕНИЕ <span class="rt-count"></span>
          <button type="button" class="rt-close" aria-label="Закрыть">×</button>
        </div>
        <h2 class="rt-title" aria-live="polite"></h2>
        <div class="rt-desc"></div>
        <strong>Выберите тему</strong>
        <div class="rt-options"></div>
        <button type="button" class="rt-apply">Применить тему</button>
      </div>
    </div>`;
  const find = selector => dialog.querySelector(selector);
  const keys = Object.keys(themes).filter(k => !(policy.disabled || []).includes(k));
  function preview(k) {
    dialog.dataset.preview = k;
    find('.rt-title').textContent = themes[k][0];
    find('.rt-desc').textContent = themes[k][4];
    find('.rt-count').textContent = [keys.indexOf(k)+1,keys.length].map(n=>String(n).padStart(2,'0')).join(' / ');
    dialog.querySelectorAll('.rt-dot').forEach(dot => dot.setAttribute('aria-pressed',String(dot.value===k)));
  }
  for (const k of keys) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'rt-dot';
    dot.value = k;
    dot.title = themes[k][0];
    dot.setAttribute('aria-label', dot.title);
    dot.style.setProperty('--swatch', themes[k][3]);
    dot.onclick = () => preview(k);
    find('.rt-options').append(dot);
  }
  find('.rt-close').onclick = () => dialog.close();
  find('.rt-apply').onclick = () => { apply(dialog.dataset.preview); dialog.close(); };
  dialog.onclick = e => { if (e.target===dialog) dialog.close(); };
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  preview(document.documentElement.dataset.rocketTheme);
  dialog.showModal();
};
var v='light';try{v=local482.getItem(key)||v}catch(e){}apply(v);document.addEventListener('DOMContentLoaded',function(){apply(document.documentElement.getAttribute('data-rocket-theme'))});})();