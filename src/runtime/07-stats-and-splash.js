    function renderStats() {
      if (!state.data) return;
      const participants = state.data.participants || [];
      const activeList = participants.filter(p => (Number(p.totalPoints) || 0) > 0 || (p.lastDate && String(p.lastDate).trim() !== ''));
      const activeCount = activeList.length;

      const avgPoints = activeCount > 0
        ? (activeList.reduce((s, p) => s + (Number(p.totalPoints) || 0), 0) / activeCount).toFixed(1)
        : '0.0';

      const bossGoalStats = Number(state.data.bossHp || state.data.goalPoints) || 1000;
      const goalPct = bossGoalStats > 0
        ? Math.min(100, Math.round((Number(state.data.teamTotalPoints || 0) / bossGoalStats) * 100))
        : 0;

      document.getElementById('teamStatsKpis').innerHTML = `
        <div class="kpi-box">
          <div class="kpi-val">${state.data.teamTotalPoints} б.</div>
          <div class="kpi-lbl">Всего баллов у команды</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${activeCount} из ${participants.length}</div>
          <div class="kpi-lbl">Активных участников</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${avgPoints} б.</div>
          <div class="kpi-lbl">Средний балл на активного</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${goalPct}%</div>
          <div class="kpi-lbl">Прогресс к цели тура</div>
        </div>
      `;

      const profileSel = document.getElementById('profileSelect');
      const selectedName = profileSel ? profileSel.value : '';
      const partner = participants.find(p => p.name === selectedName) || participants[0];
      if (!partner) return;

      const visibleTasks = TASKS.filter(t => !/^резерв(\s*\d*)?$/i.test(t.label));
      const rowsHtml = visibleTasks.map(t => {
        const pVal = getActionValue(partner.actions, t.key);
        const activeSum = activeList.reduce((acc, item) => acc + getActionValue(item.actions, t.key), 0);
        const avgVal = activeCount > 0 ? activeSum / activeCount : 0;

        let badge = '<span class="badge-mid">В норме 🟡</span>';
        if (pVal > avgVal) badge = '<span class="badge-ok">Опережает 🚀</span>';
        else if (pVal < avgVal) badge = '<span class="badge-low">Нужно поднажать 🔴</span>';

        return `
          <div class="stat-card">
            <div>
              <div class="stat-name">${escapeHtml(t.label)}</div>
              <div class="stat-sub">${badge}</div>
            </div>
            <div class="stat-vals">
              <div>Вы: ${pVal}</div>
              <div style="color:var(--text-muted);font-size:11px;">Среднее: ${avgVal.toFixed(1)} (всего: ${activeSum})</div>
            </div>
          </div>
        `;
      }).join('');

      document.getElementById('statsComparisonList').innerHTML = rowsHtml;
    }

    let splashRaf = null;
    let splashCleanup = null;
    const pref472=document.getElementById('introChoice472');
pref472.value=dawn472.classic?'classic':'movie';
pref472.onchange=()=>{try{local482.setItem('rocketIntro472',pref472.value);showToast('Заставка изменится при следующем запуске')}catch{showToast('Не удалось сохранить выбор')}};
let endDawn472=null;
function playDawn472(splash){
 const film=document.getElementById('film472');
 const start=splashShownAt_, cfg=dawn472;
 let ready=false,done=false,url='',playing=false,finish=0,base=0,poster=cfg.still;
 splash.classList.add('orbital472');
 splash.classList.toggle('still472',poster);
 const fallback=()=>{
   poster=true;playing=false;film.pause();film.style.opacity='0';splash.classList.add('still472');
 };
 const release=()=>{
   cfg.controller.abort();cfg.clip=null;film.pause();film.removeAttribute('src');film.load();
   if(url)URL.revokeObjectURL(url);
 };
 endDawn472=()=>{ready=true};
 if(cfg.clip)cfg.clip.then(blob=>{
   if(done||poster)return;
   if(!blob){fallback();return}
   film.muted=true;film.src=url=URL.createObjectURL(blob);
   film.play().then(()=>{
     if(done||poster){film.pause();return}
     playing=true;film.style.opacity='1';
   }).catch(fallback)
 });
 const tick=now=>{
   const elapsed=Math.max(0,now-start);
   if(!poster&&((!playing&&elapsed>1550)||elapsed>4750||film.error))fallback();
   const played=playing?film.currentTime:0;
   if(played>=2.73||film.ended){film.pause();playing=false;poster=true;splash.classList.add('still472');if(film.ended)film.style.opacity='0'}
   const canOpen=poster?elapsed>=(cfg.still?350:2140):played>=2.49;
   if(!finish&&((ready&&canOpen)||service471.paused||shield46.gate?.open||elapsed>=30000)){
     finish=now;base=splashProgressValue_;
   }
   if(!finish){
     const track=Math.min(1,elapsed/2700);
     splashProgressValue_=78*track+18*(1-Math.exp(-Math.max(0,elapsed-2700)/2800));
   }else{
     const u=Math.min(1,(now-finish)/(cfg.still?125:320));
     splashProgressValue_=base+(100-base)*u*(2-u);
   }
   updateSplashBar(splashProgressValue_);
   if(splashProgressValue_>=100){
     done=true;endDawn472=null;splashProgressRaf_=null;splash.classList.add('hidden');
     setTimeout(release,400);return
   }
   splashProgressRaf_=requestAnimationFrame(tick);
 };
 splashProgressRaf_=requestAnimationFrame(tick);
}

    let splashShownAt_ = 0;
    let splashHideTimer_ = null;

    function updateSplashBar(pct) {
      const bar = document.getElementById('splashProgressBar');
      if (bar) {
        bar.style.width = Math.max(0, Math.min(100, Number(pct) || 0)) + '%';
      }
    }

    let splashProgressRaf_ = null;
    let splashProgressValue_ = 0;
    function setSplashVisible(visible, text) {
      const splash = document.getElementById('splashScreen');
      const sub = document.getElementById('splashStatusText');
      if(endDawn472){if(!visible)endDawn472();return}
      if (text && sub) sub.textContent = text;
      if (!splash) return;
      if (visible) {
        clearTimeout(splashHideTimer_); splashHideTimer_ = null;
        if (splashProgressRaf_ !== null) cancelAnimationFrame(splashProgressRaf_);
        splashShownAt_ = performance.now(); splashProgressValue_ = 0;
        updateSplashBar(0); splash.classList.remove('hidden');
        if(!dawn472.classic){playDawn472(splash);return}
        const tick = now => {
          const elapsed = Math.max(0, now - splashShownAt_);
          splashProgressValue_ = elapsed <= 2200 ? 82 * elapsed / 2200 : 82 + 14 * (1 - Math.exp(-(elapsed-2200)/3000));
          updateSplashBar(splashProgressValue_);
          splashProgressRaf_ = requestAnimationFrame(tick);
        };
        splashProgressRaf_ = requestAnimationFrame(tick);
        startSplashCanvas();
        if (!state.data) startSplashRocketSpaceSound_();
      } else {
        if (splash.classList.contains('hidden') || splashHideTimer_ !== null) return;
        const remaining = Math.max(0, 2200 - (performance.now() - splashShownAt_));
        splashHideTimer_ = setTimeout(() => {
          if (splashProgressRaf_ !== null) cancelAnimationFrame(splashProgressRaf_);
          const from = splashProgressValue_, started = performance.now();
          const finish = now => {
            const t = Math.min(1, Math.max(0,(now-started)/550));
            updateSplashBar(from + (100-from)*t);
            if (t < 1) { splashProgressRaf_ = requestAnimationFrame(finish); return; }
            splashProgressRaf_ = null; splashHideTimer_ = null;
            stopSplashRocketSpaceSound_(); splash.classList.add('hidden');
            if (splashRaf !== null) { cancelAnimationFrame(splashRaf); splashRaf = null; }
            if (typeof splashCleanup === 'function') { splashCleanup(); splashCleanup = null; }
          };
          splashProgressRaf_ = requestAnimationFrame(finish);
        }, remaining);
      }
    }

    function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, rot) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = (i % 2 === 0) ? outerR : innerR;
        const ang = (i * Math.PI) / spikes - Math.PI / 2;
        const x = Math.cos(ang) * r;
        const y = Math.sin(ang) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Local drawing coordinates let the portrait and wordmark follow both splash renderers.
    function drawFrostPilot(ctx, r) {
      ctx.save();
      ctx.scale(r/16,r/16);
      ctx.beginPath();ctx.arc(0,0,16,0,Math.PI*2);ctx.clip();
      function oval(x,y,a,b,color,angle=0) {
        ctx.fillStyle=color;ctx.beginPath();
        ctx.ellipse(x,y,a,b,angle,0,Math.PI*2);ctx.fill();
      }
      oval(0,16,16,8,'#be1029');
      oval(0,5,11.8,12,'#cee5fa');
      oval(0,6,10.6,10.8,'#fcffff');
      for(const side of [-1,1]){
        oval(side*9,2,3,5,'#fff');
        oval(side*8,7,3.8,4.6,'#eff9ff');
      }
      oval(0,-.8,9.3,8.5,'#ffb578');
      oval(0,-1.7,8,6.7,'#ffd3a1');
      oval(0,-9,10.5,6.4,'#c00428');
      oval(-1,-10,8.8,4.8,'#f82935');
      oval(8,-9.6,3.2,5.5,'#dc0724',-.7);
      oval(11.4,-6,2.8,2.8,'#fff');
      oval(-.6,-6.7,10.7,2.35,'#fff',-.06);
      for(const side of [-1,1]){
        oval(side*6.4,1.9,2.4,1.8,'#ff856a');
        oval(side*3.9,-2.8,2.5,1.1,'#fff',side*-.19);
        oval(side*3.8,-.4,1.28,1.68,'#301d29');
        oval(side*3.8-.35,-.95,.43,.48,'#fff');
      }
      oval(0,6,3.2,2.8,'#782438');
      oval(0,7.6,2,.95,'#ff6e73');
      for(const side of [-1,1]) oval(side*3.7,4.5,5,2.35,'#fff',side*.28);
      oval(0,2.2,2.4,1.9,'#f56c50');
      oval(-.5,1.6,.9,.55,'#ffbc99');
      ctx.restore();
    }

    function drawMwrMark(ctx,y,width) {
      ctx.save();ctx.translate(0,y);ctx.scale(width/120,width/120);
      const blue=ctx.createLinearGradient(-60,0,60,0);
      blue.addColorStop(0,'#103453');blue.addColorStop(.4,'#186ca1');blue.addColorStop(1,'#093256');
      ctx.fillStyle=blue;ctx.fillRect(-60,-21,120,42);
      ctx.fillStyle='#fff';
      ctx.font='900 29px Arial, sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';
      ctx.translate(-55,0);ctx.scale(62/ctx.measureText('MWR').width,1);ctx.fillText('MWR',0,10);
      ctx.restore();
      ctx.save();ctx.translate(0,y);ctx.scale(width/120,width/120);
      // Script lettering and underline, independent of installed cursive fonts.
      ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=2.8;
      ctx.stroke(new Path2D('M4 13 Q24 -20 36 -16 Q23 -9 7 12 Q24 6 36 15 M21 4 L29 -4 M27 1 L36 -4 M30 9 Q44 -20 53 -16 Q48 -7 33 0 L43 -3 M41 0 Q54 -4 52 -7 Q50 -10 44 -4 Q37 5 54 -3'));
      ctx.beginPath();ctx.arc(32,-8,1.8,0,Math.PI*2);ctx.fillStyle='#fff';ctx.fill();
      ctx.restore();
    }

    function startSplashCanvas() {
      document.querySelector('.orbit-brand').hidden = !window.OrbitEngine;
      if (!window.OrbitEngine) return startClassicSplash();
      const {gsap, Vector3, Matrix4} = window.OrbitEngine;
      const canvas = document.getElementById('splashCanvas');
      const c = canvas.getContext('2d');
      if (!c) return;
      if (splashCleanup) splashCleanup();
      const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const PI = Math.PI, tau = PI * 2, {cos, sin} = Math;
      const flight = {rise:0, roll:-.52, pitch:.04, burn:.18};
      const sequence = gsap.timeline({paused:true})
        .to(flight,{burn:1,duration:.38,ease:'power2.out'},0)
        .to(flight,{rise:1,duration:2.55,ease:'power1.inOut'},0)
        .to(flight,{roll:.37,pitch:.42,duration:2.65,ease:'sine.inOut'},0);
      let w,h,size,sky,scale;
      const stars = Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()]);
      function gradient(g,colors) {
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
        return g;
      }
      function haze(ctx,x,y,r,color) {
        ctx.fillStyle=gradient(ctx.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']);
        ctx.fillRect(x-r,y-r,2*r,2*r);
      }
      function resize() {
        w=canvas.clientWidth||innerWidth; h=canvas.clientHeight||innerHeight;
        scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1900000/(w*h)));
        canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
        c.setTransform(scale,0,0,scale,0,0);
        size=Math.min(w/375,h/730,1.55);
        sky=document.createElement('canvas');
        sky.width=canvas.width;sky.height=canvas.height;
        const b=sky.getContext('2d');
        b.scale(scale,scale);
        b.fillStyle=gradient(b.createLinearGradient(0,0,0,h),['#02091c','#082445','#12517b','#051427']);
        b.fillRect(0,0,w,h);
        haze(b,w*.16,h*.44,h*.48,'#138b9f70');
        haze(b,w*.95,h*.33,h*.44,'#4c45b066');
        for(let i=0;i<580;i++){
          b.fillStyle='rgba(216,244,255,'+Math.random()*.7+')';
          b.fillRect(Math.random()*w,Math.random()*h*.8,1,1);
        }
        // Curved planetary limb with a thin atmospheric light and cloud belts.
        const R=Math.max(w*.94,h*.84), x=w*.66, y=h*.695+R;
        b.fillStyle=gradient(b.createRadialGradient(x,y,R-h*.22,x,y,R+h*.12),
          ['#02091b','#03132b','#07345e','#1a86ae','#86eeff','#1a93ff44','#106cff00']);
        b.fillRect(0,h*.54,w,h*.46);
        const limb=()=>b.arc(x,y,R,0,tau);
        b.beginPath();limb();b.fillStyle=gradient(b.createRadialGradient(x,y,R-h*.16,x,y,R),
          ['#020918','#051327','#09264c','#0a5385','#6ee6ff']);b.fill();
        b.strokeStyle='#b4faff';b.lineWidth=1.6;b.stroke();
        b.save();b.clip();
        for(let j=0;j<90;j++){
          let u=Math.random()*w, v=Math.random()**2*.14*h;
          for(let i=0;i<24;i++){
            u+=Math.random()*6;v+=(Math.random()-.5)*4;
            const z=y-Math.sqrt(Math.max(0,R*R-(u-x)**2))+v;
            b.fillStyle='rgba(209,247,255,'+(.105*Math.max(0,1-v/(h*.13)))+')';
            b.beginPath();b.ellipse(u,z,Math.random()*10,Math.random()*2,(u-x)/R,0,tau);b.fill();
          }
        }
        b.restore();
        haze(b,x,h*.696,85*size,'#ff994599');
        haze(b,x,h*.696,31*size,'#ffe9a8ff');
        haze(b,x,h*.696,12*size,'#ffffffff');
        b.save();b.translate(x,h*.696);b.scale(1,.03);haze(b,0,0,134*size,'#fff5baff');b.restore();
        if (quiet) draw(performance.now());
      }
      const matrix=new Matrix4(), tilt=new Matrix4();
      function project(x,y,z) {
        const v=new Vector3(x,y,z).applyMatrix4(matrix);
        return v.multiplyScalar(520/(520-v.z));
      }
      function ellipse(x,y,a,b,color) {
        c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();
      }
      function paintRocket(t,holiday) {
        const {roll,pitch,burn}=flight;
        matrix.makeRotationZ(pitch).multiply(tilt.makeRotationY(roll));
        const metal=['#28516a','#adc8d5','#fcffff','#d8e7ed','#829cb7','#374967','#93ecff'];
        const enamel=holiday?['#6a102c','#ff4956','#cf1437','#590d27','#ee7275']:
          ['#024351','#2cf6ce','#00a78d','#02304a','#78fff2'];
        const gold=['#89551a','#ffffc4','#fbb842','#9d5121','#ffe69b'];
        const across=(r,colors)=>gradient(c.createLinearGradient(-r,0,r,0),colors);
        c.save();c.rotate(pitch);
        // Exhaust, expanding vapour and incandescent particles trail the engine.
        c.globalCompositeOperation='lighter';
        for(let i=0;i<31;i++){
          const a=(i*.618+t*.88)%1, side=sin(i*37);
          c.globalAlpha=(1-a)*.34;
          haze(c,side*a*66,82+a*200*burn,12+a*48,'#8ebaca99');
        }
        c.globalAlpha=1;
        haze(c,0,90,64,'#ff6a2199');
        c.globalCompositeOperation='source-over';
        const len=(95+8*sin(t*53))*burn;
        for(let i=0;i<3;i++){
          const r=15-i*4, l=len*(1-i*.22);
          c.fillStyle=gradient(c.createLinearGradient(0,74,0,82+l),i===0?['#fff8df','#ff881e','#ff5614ce','#ff470000']:['#f5feff','#fffde8','#ffed9cdd','#ffd66600']);
          c.beginPath();c.moveTo(-r,74);c.quadraticCurveTo(-r*.76,104,sin(t*28)*3,82+l);
          c.quadraticCurveTo(r*.76,104,r,74);c.fill();
        }
        for(let i=0;i<35;i++){
          const a=(i*.73+t*1.72)%1;
          c.fillStyle='rgba(255,201,110,'+(1-a)+')';
          c.fillRect(sin(i*22.2)*(12+36*a),78+a*174*burn,1,2+a*6);
        }
        c.restore();
        const fins=[0,PI,PI/2,-PI/2].map(angle=>{
          const pts=[[18,6],[42,47],[46,85],[34,68],[17,56]].map(([r,y])=>project(r*cos(angle),y,r*sin(angle)));
          return pts;
        }).sort((a,b)=>a[1].z-b[1].z);
        function fin(p) {
          const g=c.createLinearGradient(p[0].x,p[0].y,p[2].x,p[2].y);
          c.fillStyle=gradient(g,enamel);c.beginPath();p.forEach(v=>c.lineTo(v.x,v.y));c.closePath();c.fill();
          c.strokeStyle='#c2fbff99';c.lineWidth=.8;c.stroke();
        }
        fins.slice(0,3).forEach(fin);
        c.save();c.rotate(pitch);
        c.fillStyle=across(16,['#182331','#567384','#11283e','#789eb4']);
        c.beginPath();c.moveTo(-10,54);c.lineTo(-16,77);c.lineTo(16,77);c.lineTo(10,54);c.fill();
        ellipse(0,77,16,3,'#ffdb93');
        ellipse(0,76,13,2,'#ffffed');
        c.beginPath();c.moveTo(0,-110);
        c.bezierCurveTo(-27,-76,-33,1,-17,61);
        c.quadraticCurveTo(0,69,17,61);c.bezierCurveTo(33,1,27,-76,0,-110);
        c.fillStyle=across(27,metal);c.fill();c.clip();
        c.fillStyle=across(20,enamel);c.fillRect(-28,-111,56,41);
        for(const [y,n,col] of [[-71,3,gold],[34,11,enamel],[47,3,gold],[56,10,enamel]]){
          c.fillStyle=across(24,col);c.fillRect(-29,y,58,n);
        }
        for(const y of [-54,23]){c.fillStyle='#15364b44';c.fillRect(-28,y,56,.8)}
        drawMwrMark(c,6,44);
        const dx=16*sin(roll);
        c.translate(dx,-26);c.scale(1.19*cos(roll),1.19);
        ellipse(0,0,16,16,'#2d475b');ellipse(0,0,14.7,14.7,across(15,gold));
        ellipse(0,0,12,12,gradient(c.createLinearGradient(-6,-12,6,12),['#adffff','#127dac','#082441','#020b20']));
        if(holiday) drawFrostPilot(c,12);
        else ellipse(-4,-6,4,1.6,'#edffffbd');
        c.restore();
        // The near fin turns edge-on as the rocket rolls.
        const near=fins[3];
        const root=project(0,18,20);
        c.beginPath();c.moveTo(root.x,root.y);
        c.lineTo(near[1].x-3,near[1].y);c.lineTo(near[2].x,near[2].y);
        c.lineTo(near[1].x+3,near[1].y);c.closePath();
        c.fillStyle=gradient(c.createLinearGradient(near[1].x-3,0,near[1].x+3,0),enamel);
        c.fill();
        if(holiday) {
          for(let j=0;j<2;j++) {
            c.beginPath();
            const lamps=[];
            for(let i=0;i<=36;i++){
              const a=i/36*PI+roll;
              const p=project(24*cos(a),20+j*11+3*sin(2*a+.25),24*sin(a));
              if(p.z<0)continue;
              c.lineTo(p.x,p.y);if(i%4===0)lamps.push(p);
            }
            c.strokeStyle='#81541d';c.lineWidth=1.3;c.stroke();
            lamps.forEach((p,i)=>{
              const tone=['#ff4141','#ffdf49','#13efb8'][i%3];
              haze(c,p.x,p.y,5+2*sin(t*6+i),tone);ellipse(p.x,p.y,1.5,1.5,'#fffad4');
            });
          }
        }
      }
      function draw(now) {
        const t=quiet?1.55:Math.max(0,(now-splashShownAt_)/1000);
        sequence.time(Math.min(2.65,t));
        c.drawImage(sky,0,0,w,h);
        const holiday=window.rocketHoliday437;
        for(const [u,v,k] of stars){
          if(holiday){
            const x=u*w+sin(t*.94+v*58)*9, y=((v+t*(.036+.064*k))%1)*h*.82;
            c.globalAlpha=(.4+.46*k)*Math.min(1,y/32,(h*.82-y)/50);
            ellipse(x,y,.6+k*k*1.7,.6+k*k*1.7,'#ebfaff');
          } else {
            const x=u*w, y=v*h*.72;
            const pulse=.68+.23*sin(t*(1.4+k)+v*80);
            c.globalAlpha=pulse;
            if(k>.9){
              haze(c,x,y,6+3*pulse,'#81c9ff59');
              c.fillStyle='#dcf6ff';
              c.fillRect(x-3.5,y-.4,7,.8);c.fillRect(x-.4,y-4,.8,8);
            }
            ellipse(x,y,.45+k*.72,.45+k*.72,'#e3faff');
          }
        }
        c.globalAlpha=1;
        c.save();
        const lift=flight.rise;
        c.translate(w*.5+size*(lift*lift*58-20),h*(.565-.178*lift)+size*3*sin(t*3));
        c.scale(size*1.12,size);
        paintRocket(t,holiday);
        c.restore();
      }
      function refreshHoliday() { draw(performance.now()); }
      function frame(now) {
        draw(now);
        splashRaf=requestAnimationFrame(frame);
      }
      splashCleanup=()=>{
        cancelAnimationFrame(splashRaf);sequence.kill();
        window.removeEventListener('resize',resize);
        window.removeEventListener('rocket-holiday-change',refreshHoliday);
        sky=null;
      };
      resize();
      window.addEventListener('resize',resize,{passive:true});
      if(quiet) window.addEventListener('rocket-holiday-change',refreshHoliday);
      else frame(performance.now());
    }

    function startClassicSplash() {
      const canvas = document.getElementById('splashCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (splashRaf) cancelAnimationFrame(splashRaf);
      if (typeof splashCleanup === 'function') splashCleanup();

      let w = 0;
      let h = 0;

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth || window.innerWidth;
        h = canvas.clientHeight || window.innerHeight;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resize();
      window.addEventListener('resize', resize, { passive: true });

      const stars = Array.from({ length: 85 }, (_, idx) => ({
        x: Math.random(),
        y: Math.random() * 0.88,
        r: idx % 5 === 0 ? 4.2 + Math.random() * 3.2 : 0.9 + Math.random() * 1.9,
        isFourPoint: idx % 5 === 0,
        phase: Math.random() * Math.PI * 2,
        speed: 1.4 + Math.random() * 2.6,
        hue: idx % 3 === 0 ? '110, 231, 183' : (idx % 3 === 1 ? '125, 211, 252' : '253, 230, 138')
      }));

      // Dedicated twinkling star glints around the top title block
      const headerSparkles = Array.from({ length: 18 }, (_, i) => ({
        ax: -0.52 + (i / 17) * 1.04 + (Math.random() - 0.5) * 0.06,
        ay: (i % 2 === 0 ? -0.45 : 0.45) + (Math.random() - 0.5) * 0.25,
        size: i % 3 === 0 ? 5.2 + Math.random() * 2.4 : 2.6 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        freq: 2.2 + Math.random() * 2.8,
        isStar: i % 2 === 0,
        color: i % 3 === 0 ? '253, 230, 138' : (i % 3 === 1 ? '167, 243, 208' : '186, 230, 253')
      }));

      const sparks = [];
      const rocketTrail = [];
      const t0 = performance.now();

      function drawHeaderCosmicTitle(now, t) {
        const centerX = w * 0.5;
        const baseTopY = Math.max(54, Math.min(92, h * 0.11));

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Static Line 1: РАКЕТЫ (no gradient sweep or glow pulse on text)
        const titleFontSize = Math.max(26, Math.min(36, Math.round(w * 0.082)));
        ctx.font = `900 ${titleFontSize}px -apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif`;
        const titleText = 'РАКЕТЫ';
        const titleMetrics = ctx.measureText(titleText);
        const titleHalfW = Math.max(64, titleMetrics.width * 0.56);

        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#a7f3d0';
        ctx.fillText(titleText, centerX, baseTopY);

        // Static Line 2: Oksana Akimova’s Team right below РАКЕТЫ (no gradient sweep or glow pulse)
        const subY = baseTopY + titleFontSize * 0.96;
        const subFontSize = Math.max(13, Math.min(18, Math.round(w * 0.041)));
        ctx.font = `700 ${subFontSize}px -apple-system, BlinkMacSystemFont, 'SF Pro Display', Inter, sans-serif`;
        const subText = 'Oksana Akimova’s Team';
        const subHalfW = Math.max(88, ctx.measureText(subText).width * 0.54);

        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#e2f8ee';
        ctx.fillText(subText, centerX, subY);

        // Twinkling star glints sparkling around the text
        const blockMidY = (baseTopY + subY) * 0.5;
        const spanX = Math.max(titleHalfW, subHalfW) + 18;
        const spanY = Math.max(24, (subY - baseTopY) * 0.85 + 14);

        for (let i = 0; i < headerSparkles.length; i++) {
          const sp = headerSparkles[i];
          const sx = centerX + sp.ax * spanX;
          const sy = blockMidY + sp.ay * spanY;
          const rawWave = 0.5 + 0.5 * Math.sin(t * sp.freq + sp.phase);
          const alpha = Math.pow(rawWave, 1.6);
          if (alpha < 0.06) continue;

          const scale = 0.55 + 0.65 * rawWave;
          ctx.shadowColor = `rgba(${sp.color}, ${alpha.toFixed(2)})`;
          ctx.shadowBlur = 10 * rawWave;
          ctx.fillStyle = `rgba(${sp.color}, ${Math.min(1, alpha * 1.15).toFixed(2)})`;

          if (sp.isStar) {
            drawStarShape(ctx, sx, sy, 4, sp.size * scale, sp.size * 0.32 * scale, t * 1.1 + sp.phase);
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1.1, sp.size * 0.42 * scale), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
      }

      function draw(now) {
        const t = (now - t0) * 0.001;
        ctx.clearRect(0, 0, w, h);

        const bgGrad = ctx.createRadialGradient(w * 0.62, h * 0.28, 24, w * 0.5, h * 0.45, Math.max(w, h) * 0.82);
        bgGrad.addColorStop(0, '#1e3c72');
        bgGrad.addColorStop(0.45, '#0c1c3a');
        bgGrad.addColorStop(1, '#040814');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        const neb1 = ctx.createRadialGradient(w * 0.76, h * 0.26, 10, w * 0.76, h * 0.26, Math.min(w, h) * 0.42);
        neb1.addColorStop(0, 'rgba(52, 211, 153, 0.24)');
        neb1.addColorStop(0.55, 'rgba(56, 189, 248, 0.12)');
        neb1.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = neb1;
        ctx.fillRect(0, 0, w, h);

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const sx = ((s.x + t * 0.012) % 1) * w;
          const sy = s.y * h;
          const pulse = 0.45 + 0.55 * Math.sin(t * s.speed + s.phase);
          ctx.fillStyle = `rgba(${s.hue}, ${pulse.toFixed(2)})`;
          if (s.isFourPoint) {
            drawStarShape(ctx, sx, sy, 4, s.r, s.r * 0.36, t * 0.4 + s.phase);
          } else {
            ctx.beginPath();
            ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        const earthR = Math.min(w, h) * 0.32;
        const earthX = w * 0.26;
        const earthY = h * 0.84;
        const earthRot = t * 0.35;

        const atmo = ctx.createRadialGradient(earthX, earthY, earthR * 0.92, earthX, earthY, earthR * 1.24);
        atmo.addColorStop(0, 'rgba(110, 231, 183, 0.35)');
        atmo.addColorStop(0.55, 'rgba(56, 189, 248, 0.16)');
        atmo.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = atmo;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR * 1.24, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR, 0, Math.PI * 2);
        ctx.clip();

        const oceanGrad = ctx.createRadialGradient(
          earthX + earthR * 0.25,
          earthY - earthR * 0.35,
          earthR * 0.1,
          earthX,
          earthY,
          earthR * 1.15
        );
        oceanGrad.addColorStop(0, '#38bdf8');
        oceanGrad.addColorStop(0.55, '#0e5a8a');
        oceanGrad.addColorStop(1, '#072642');
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(earthX - earthR, earthY - earthR, earthR * 2, earthR * 2);

        const continents = [
          { baseAng: 0.35, yFactor: -0.35, rx: 0.44, ry: 0.24, tilt: -0.25, col: '#6ee7b7' },
          { baseAng: 1.65, yFactor: 0.12, rx: 0.36, ry: 0.28, tilt: 0.18, col: '#4ade80' },
          { baseAng: 3.1, yFactor: -0.1, rx: 0.42, ry: 0.22, tilt: -0.15, col: '#86efac' },
          { baseAng: 4.65, yFactor: 0.25, rx: 0.32, ry: 0.2, tilt: 0.25, col: '#34d399' }
        ];

        for (let i = 0; i < continents.length; i++) {
          const c = continents[i];
          const ang = c.baseAng + earthRot;
          const x = earthX + Math.sin(ang) * earthR * 0.58;
          const y = earthY + c.yFactor * earthR;
          const cosA = Math.cos(ang);
          if (cosA > -0.35) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(c.tilt);
            ctx.globalAlpha = Math.max(0.25, Math.min(0.95, (cosA + 0.35) / 1.1));
            ctx.fillStyle = c.col;
            ctx.beginPath();
            ctx.ellipse(0, 0, earthR * c.rx * Math.max(0.2, cosA), earthR * c.ry, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        ctx.fillStyle = 'rgba(240, 249, 255, 0.55)';
        ctx.beginPath();
        ctx.ellipse(
          earthX + Math.sin(earthRot * 1.3 + 0.9) * earthR * 0.45,
          earthY - earthR * 0.52,
          earthR * 0.24,
          earthR * 0.065,
          -0.2,
          0,
          Math.PI * 2
        );
        ctx.fill();

        if(window.rocketHoliday437){ctx.save();ctx.fillStyle='#edf8ff';ctx.beginPath();ctx.moveTo(earthX-earthR,earthY-earthR);ctx.lineTo(earthX+earthR,earthY-earthR);for(let i=20;i>=0;i--){const x=earthX-earthR+2*earthR*i/20;ctx.lineTo(x,earthY-earthR*.53+Math.sin(i*1.7+earthRot)*earthR*.055);}ctx.closePath();ctx.fill();ctx.restore();}
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.72)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(earthX, earthY, earthR - 1.5, -Math.PI * 0.65, Math.PI * 0.05);
        ctx.stroke();

        ctx.restore();

        const rocketX = w * 0.5 + Math.cos(t * 1.45) * Math.min(w, h) * 0.035;
        const rocketY = h * 0.45 + Math.sin(t * 2.1) * Math.min(w, h) * 0.025;
        const rocketTilt = -0.58 + Math.sin(t * 1.85) * 0.16;

        ctx.save();
        ctx.translate(rocketX, rocketY);
        ctx.rotate(t * 0.55);
        const logoRingR = Math.min(w, h) * 0.21;
        const ringGrad = ctx.createLinearGradient(-logoRingR, -logoRingR, logoRingR, logoRingR);
        ringGrad.addColorStop(0, 'rgba(167, 243, 208, 0.92)');
        ringGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.45)');
        ringGrad.addColorStop(1, 'rgba(110, 231, 183, 0.85)');
        ctx.strokeStyle = ringGrad;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(0, 0, logoRingR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(110, 231, 183, 0.24)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, logoRingR * 1.12, -0.4, 2.2);
        ctx.stroke();
        ctx.restore();

        const radAngle = rocketTilt;
        const tailX = rocketX - Math.cos(radAngle) * 44;
        const tailY = rocketY - Math.sin(radAngle) * 44;
        rocketTrail.push({ x: tailX, y: tailY });
        if (rocketTrail.length > 28) rocketTrail.shift();

        for (let i = 1; i < rocketTrail.length; i++) {
          const ratio = i / rocketTrail.length;
          ctx.strokeStyle = `rgba(110, 231, 183, ${(ratio * 0.58).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.5, ratio * 7.5);
          ctx.beginPath();
          ctx.moveTo(rocketTrail[i - 1].x, rocketTrail[i - 1].y);
          ctx.lineTo(rocketTrail[i].x, rocketTrail[i].y);
          ctx.stroke();
        }

        if (Math.random() < 0.75) {
          sparks.push({
            x: tailX + (Math.random() - 0.5) * 20,
            y: tailY + (Math.random() - 0.5) * 20,
            vx: -Math.cos(radAngle) * (1.4 + Math.random() * 2.0) + (Math.random() - 0.5) * 0.9,
            vy: -Math.sin(radAngle) * (1.4 + Math.random() * 2.0) + (Math.random() - 0.5) * 0.9,
            life: 1,
            size: 1.8 + Math.random() * 2.8
          });
        }

        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 0.032;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.fillStyle = `rgba(167, 243, 208, ${(sp.life * 0.88).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(rocketX, rocketY);
        ctx.rotate(rocketTilt + Math.PI / 2);
        const rScale = Math.max(1.45, Math.min(2.15, Math.min(w, h) / 235));
        ctx.scale(rScale, rScale);

        const flameFlicker = 1 + Math.sin(now * 0.035) * 0.22;
        const flameGrad = ctx.createLinearGradient(0, 18, 0, 50 * flameFlicker);
        flameGrad.addColorStop(0, '#ecfdf5');
        flameGrad.addColorStop(0.4, '#6ee7b7');
        flameGrad.addColorStop(0.85, '#10b981');
        flameGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(-11, 18);
        ctx.quadraticCurveTo(-15, 33 * flameFlicker, -5, 45 * flameFlicker);
        ctx.quadraticCurveTo(0, 37 * flameFlicker, 5, 45 * flameFlicker);
        ctx.quadraticCurveTo(15, 33 * flameFlicker, 11, 18);
        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#0f2942';

        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.moveTo(-11, 6);
        ctx.quadraticCurveTo(-24, 13, -20, 23);
        ctx.lineTo(-10, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(11, 6);
        ctx.quadraticCurveTo(24, 13, 20, 23);
        ctx.lineTo(10, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const bodyGrad = ctx.createLinearGradient(-13, -28, 13, 19);
        bodyGrad.addColorStop(0, '#ecfdf5');
        bodyGrad.addColorStop(0.55, window.rocketHoliday437?'#f7d8d5':'#a7f3d0');
        bodyGrad.addColorStop(1, window.rocketHoliday437?'#b82f43':'#34d399');
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.quadraticCurveTo(15, -14, 12, 19);
        ctx.lineTo(-12, 19);
        ctx.quadraticCurveTo(-15, -14, 0, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6ee7b7';
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.quadraticCurveTo(9, -21, 10.5, -16);
        ctx.lineTo(-10.5, -16);
        ctx.quadraticCurveTo(-9, -21, 0, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(0, -4, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(-2, -6, 2.1, 0, Math.PI * 2);
        ctx.fill();

        drawMwrMark(ctx,7.5,21);
        if(window.rocketHoliday437){
          ctx.save();ctx.translate(0,-4);drawFrostPilot(ctx,6.2);ctx.restore();
          ctx.save();ctx.lineCap='round';ctx.strokeStyle='#e7c56a';ctx.lineWidth=2;for(let j=0;j<1;j++){const y=13;ctx.beginPath();ctx.moveTo(-11,y);ctx.quadraticCurveTo(0,y+7,11,y-1);ctx.stroke();for(let i=0;i<5;i++){const x=-10+i*5;ctx.fillStyle=['#ff6868','#ffe399','#7affbd','#9bdcff'][(i+j)%4];ctx.globalAlpha=.7+.3*Math.sin(t*3+i+j);ctx.beginPath();ctx.arc(x,y+3*(1-Math.abs(x)/11),1.5,0,Math.PI*2);ctx.fill();}}ctx.globalAlpha=1;ctx.strokeStyle='#fff4e8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-16);ctx.lineTo(10,-16);ctx.stroke();ctx.restore();}
        ctx.restore();
        if(window.rocketHoliday437){ctx.save();ctx.fillStyle='#eaf7ff';for(let i=0;i<32;i++){const x=((i*.618+t*.012)%1)*w,y=((i*.371+t*(.035+i%3*.01))%1)*h;ctx.globalAlpha=.35+(i%4)*.13;ctx.beginPath();ctx.arc(x,y,1+i%3*.6,0,Math.PI*2);ctx.fill();}ctx.restore();}
        drawHeaderCosmicTitle(now, t);

        splashRaf = requestAnimationFrame(draw);
      }

      splashRaf = requestAnimationFrame(draw);
      splashCleanup = () => {
        window.removeEventListener('resize', resize);
      };
    }

