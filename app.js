(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const WORLDS = { laut: 'Dunia Laut', darat: 'Satwa Darat', angkasa: 'Luar Angkasa', ilmu: 'Sains & Alam' };
  const ICONS = {
    youtube: '<svg viewBox="0 0 24 24"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24"><path d="M16.6 2h-3.4v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.3 6.3 0 1 0 5.4 6.3V8.6a8 8 0 0 0 4.7 1.5V6.7a4.7 4.7 0 0 1-4.7-4.7z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5.4"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.1" cy="6.9" r="1.25"/></svg>',
    facebook: '<svg viewBox="0 0 24 24"><path d="M14 8V6c0-.9.6-1.1 1-1.1h2.6V1H14C10.3 1 9.5 3.7 9.5 5.5V8H7v4h2.5v11h4.5V12h3.3l.4-4z"/></svg>',
    threads: '<svg viewBox="0 0 24 24" fill="none"><path d="M17.9 9c-.8-3.9-3.2-6-6.8-6C6 3 3.4 6.6 3.4 12s2.7 9 7.9 9c3.9 0 7.2-2.1 7.2-6 0-3.1-2.5-5.3-6.5-5.3-2.9 0-4.5 1.4-4.5 3.5 0 2 1.7 3.2 3.9 3.2 3.5 0 5.2-2.8 5.2-6.3 0-2.8-1.7-4.4-4.5-4.4-1.6 0-2.9.6-3.8 1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const PLAY = '<i class="pl" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></i>';

  /* ---------- CINEMATIC PRELOADER ---------- */
  function initPreloader() {
    const pre = $('#preloader'), bar = $('#preBar'), pct = $('#prePct');
    if (!pre) return;
    const preLogo = $('.pre-logo', pre);
    if (preLogo) preLogo.innerHTML = `${esc(CONFIG.brand.prefix)}<i>${esc(CONFIG.brand.highlight)}</i>`;
    if (RM) { pre.remove(); return; }
    let p = 0;
    const start = performance.now();
    const step = now => {
      const elapsed = now - start;
      p = Math.min(100, Math.round((elapsed / 820) * 100));
      if (bar) bar.style.transform = `scaleX(${p / 100})`;
      if (pct) pct.textContent = String(p).padStart(2, '0') + '%';
      if (p < 100) requestAnimationFrame(step);
      else setTimeout(() => pre.classList.add('done'), 140);
    };
    requestAnimationFrame(step);
    /* Fail-safe dismiss */
    setTimeout(() => pre.classList.add('done'), 1800);
  }

  /* ---------- PROCEDURAL AMBIENT SOUNDSCAPE (WEB AUDIO API) ---------- */
  const soundBtn = $('#soundBtn'), soundTxt = $('.sound-txt', soundBtn);
  let audioCtx = null, soundOn = false, currentEnv = 'laut';
  let masterGain = null, oceanGain = null, forestGain = null, spaceGain = null, chimeTimer = null;

  function buildAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.0001;
    masterGain.connect(audioCtx.destination);

    /* Shared 3-second seamless pink noise buffer */
    const sr = audioCtx.sampleRate, len = sr * 3;
    const buf = audioCtx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.04;
      b6 = w * 0.115926;
    }

    /* OCEAN LAYER: deep underwater low-pass swell + warm sub-pad */
    oceanGain = audioCtx.createGain();
    oceanGain.gain.value = 1;
    oceanGain.connect(masterGain);

    const oNoise = audioCtx.createBufferSource();
    oNoise.buffer = buf; oNoise.loop = true;
    const oFilter = audioCtx.createBiquadFilter();
    oFilter.type = 'lowpass'; oFilter.frequency.value = 210; oFilter.Q.value = 1.2;
    const oLfo = audioCtx.createOscillator();
    oLfo.frequency.value = 0.11;
    const oLfoGain = audioCtx.createGain();
    oLfoGain.gain.value = 95;
    oLfo.connect(oLfoGain); oLfoGain.connect(oFilter.frequency);
    oNoise.connect(oFilter); oFilter.connect(oceanGain);
    oNoise.start(); oLfo.start();

    [55, 82.41, 110].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const og = audioCtx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      og.gain.value = i === 0 ? 0.06 : 0.025;
      osc.connect(og); og.connect(oceanGain);
      osc.start();
    });

    /* FOREST LAYER: soft breeze canopy rustle + gentle air shimmer */
    forestGain = audioCtx.createGain();
    forestGain.gain.value = 0.0001;
    forestGain.connect(masterGain);

    const fNoise = audioCtx.createBufferSource();
    fNoise.buffer = buf; fNoise.loop = true;
    const fFilter = audioCtx.createBiquadFilter();
    fFilter.type = 'bandpass'; fFilter.frequency.value = 680; fFilter.Q.value = 0.85;
    const fLfo = audioCtx.createOscillator();
    fLfo.frequency.value = 0.17;
    const fLfoGain = audioCtx.createGain();
    fLfoGain.gain.value = 260;
    fLfo.connect(fLfoGain); fLfoGain.connect(fFilter.frequency);
    const fVol = audioCtx.createGain(); fVol.gain.value = 0.45;
    fNoise.connect(fFilter); fFilter.connect(fVol); fVol.connect(forestGain);
    fNoise.start(); fLfo.start();

    /* SPACE LAYER: ethereal cosmic fifth drone + stardust shimmer */
    spaceGain = audioCtx.createGain();
    spaceGain.gain.value = 0.0001;
    spaceGain.connect(masterGain);

    [65.41, 98.0, 130.81, 196.0].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const sg = audioCtx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      sg.gain.value = i < 2 ? 0.045 : 0.015;
      osc.connect(sg); sg.connect(spaceGain);
      osc.start();
    });

    /* Occasional gentle nature/cosmic harmonic */
    chimeTimer = setInterval(() => {
      if (!soundOn || !audioCtx || audioCtx.state !== 'running' || document.hidden) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = 'sine';
      if (currentEnv === 'laut') {
        const base = [146.8, 174.6, 220][Math.floor(Math.random() * 3)];
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 0.88, now + 2.8);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.028, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
        osc.connect(g); g.connect(oceanGain);
        osc.start(now); osc.stop(now + 3.3);
      } else if (currentEnv === 'angkasa') {
        const base = [392, 523.25, 659.25, 783.99][Math.floor(Math.random() * 4)];
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.005, now + 3.4);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.022, now + 1.1);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        osc.connect(g); g.connect(spaceGain);
        osc.start(now); osc.stop(now + 3.7);
      } else {
        const base = [1318, 1567, 1760, 2093][Math.floor(Math.random() * 4)];
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.08, now + 0.14);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.014, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc.connect(g); g.connect(forestGain);
        osc.start(now); osc.stop(now + 0.5);
      }
    }, 4200);
    return true;
  }

  function setSoundEnv(world) {
    currentEnv = world === 'darat' ? 'darat' : world === 'angkasa' ? 'angkasa' : 'laut';
    const labels = { laut: 'Suara: Laut', darat: 'Suara: Rimba', angkasa: 'Suara: Angkasa' };
    if (soundOn && soundTxt) soundTxt.textContent = labels[currentEnv];
    if (!audioCtx || !oceanGain || !forestGain || !spaceGain) return;
    const now = audioCtx.currentTime;
    [oceanGain, forestGain, spaceGain].forEach(g => g.gain.cancelScheduledValues(now));
    oceanGain.gain.setTargetAtTime(currentEnv === 'laut' ? 1 : 0.0001, now, 0.45);
    forestGain.gain.setTargetAtTime(currentEnv === 'darat' ? 1 : 0.0001, now, 0.45);
    spaceGain.gain.setTargetAtTime(currentEnv === 'angkasa' ? 1 : 0.0001, now, 0.45);
  }

  if (soundBtn) {
    soundBtn.addEventListener('click', async () => {
      if (!audioCtx && !buildAudio()) return;
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      soundOn = !soundOn;
      soundBtn.setAttribute('aria-pressed', String(soundOn));
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(soundOn ? 0.55 : 0.0001, now, 0.35);
      const labels = { laut: 'Suara: Laut', darat: 'Suara: Rimba', angkasa: 'Suara: Angkasa' };
      soundTxt.textContent = soundOn ? labels[currentEnv] : 'Suara: Off';
      setSoundEnv(currentEnv);
    });
  }

  /* ---------- BRANDING & SOCIALS ---------- */
  function initBranding() {
    const b = CONFIG.brand;
    $('#brandLogo').innerHTML = `<b>${esc(b.prefix)}<i>${esc(b.highlight)}</i></b><small>${esc(b.subtitle)}</small>`;
    $('#heroTag').textContent = b.tagline;
    $('#footBrand').textContent = b.fullName;
    $('#domain').textContent = b.domain;
    $('#yr').textContent = new Date().getFullYear();

    const yt = CONFIG.socials.youtube;
    const ytNav = $('#ytNav');
    if (yt) { ytNav.href = yt; ytNav.classList.add('on'); }

    const names = { tiktok: 'TikTok', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', threads: 'Threads' };
    const activeSocials = ['youtube', 'tiktok', 'instagram', 'facebook', 'threads'].filter(k => /^https:\/\//i.test(CONFIG.socials[k] || ''));

    const rail = $('#rail');
    rail.hidden = !activeSocials.length;
    if (activeSocials.length) {
      rail.innerHTML = activeSocials.map(k =>
        `<a href="${esc(CONFIG.socials[k])}" target="_blank" rel="noopener noreferrer" title="Ikuti di ${names[k]}" aria-label="Ikuti di ${names[k]}">${ICONS[k]}</a>`
      ).join('') + `<span class="vt">Ikuti ${esc(b.fullName)}</span>`;
    }
    $('#footSocial').innerHTML = activeSocials.map(k =>
      `<a href="${esc(CONFIG.socials[k])}" target="_blank" rel="noopener noreferrer">${ICONS[k]}${names[k]}</a>`
    ).join('');

    const cBtns = [];
    if (CONFIG.whatsapp) {
      cBtns.push(`<a class="btn solid" href="https://wa.me/${esc(CONFIG.whatsapp)}?text=${encodeURIComponent(`Halo ${b.fullName}, saya ingin berdiskusi tentang kerjasama.`)}" target="_blank" rel="noopener noreferrer">WhatsApp <em>›</em></a>`);
    }
    if (CONFIG.email) {
      cBtns.push(`<a class="btn" href="mailto:${esc(CONFIG.email)}?subject=${encodeURIComponent(`Kerjasama ${b.fullName}`)}">${esc(CONFIG.email)} <em>›</em></a>`);
    }
    if (yt) {
      cBtns.push(`<a class="btn" href="${esc(yt)}" target="_blank" rel="noopener noreferrer">Saluran YouTube <em>▶</em></a>`);
    }
    $('#contact').innerHTML = cBtns.join('');
  }

  /* ---------- NAVIGATION & DRAWER ---------- */
  const nav = $('#nav'), burger = $('#burger'), drawer = $('#drawer');
  const onNavScroll = () => nav.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onNavScroll, { passive: true });
  onNavScroll();

  const setDrawer = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setDrawer(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', drawer).forEach(a => a.addEventListener('click', () => setDrawer(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { setDrawer(false); closeModal(); } });

  const glide = el => {
    if (!el) return;
    el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  };

  /* ---------- HERO CAROUSEL, WEBGL LIVING CRITTERS & HOTSPOTS ---------- */
  const sc = $('#scenes'), prog = $('#progress');
  let scenes = [], tabs = [], cur = -1, raf = null, t0 = 0, paused = RM;
  const critters = [];
  let look = 0, lookS = 0;

  /* Anatomically measured joints for fg-laut.png (sea turtle) & fg-darat.png (Sumatran tiger) */
  const RIGS = {
    laut: {
      ar: 0.597,
      limbs: [
        { poly: [[0, 0], [.24, .14], [.28, .44], [.24, .53], [.04, .42], [0, .2]], p: [.26, .44], r: [.03, .34], top: 0 },
        { poly: [[.52, .48], [.64, .48], [.96, .8], [.96, 1], [.76, 1], [.52, .68]], p: [.56, .54], r: [.03, .42], top: 1 },
        { poly: [[.82, .48], [1, .46], [1, .72], [.84, .72]], p: [.84, .5], r: [.02, .2], top: 0 }
      ],
      pose(t) {
        const f = t * 1.28;
        const st = Math.sin(f + .38 * Math.sin(f));
        return [.22 * st + .03, -.26 * st - .02, .14 * Math.sin(f * .7 + 1.2), 0];
      }
    },
    darat: {
      ar: 0.9204,
      limbs: [
        { poly: [[.79, .32], [.92, .44], [1, .62], [1, .78], [.84, .78], [.79, .56]], p: [.81, .45], r: [.04, .32], top: 0 }
      ],
      pose(t) {
        return [.15 * Math.sin(t * 1.05) + .06 * Math.sin(t * 2.3 + .8), 0, 0, 0];
      }
    }
  };

  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.66+.5;gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D T,M;uniform float ar,t,sea,lk,bl;uniform vec4 J[4];uniform vec2 L[4];
  vec4 tx(vec2 p){vec2 u=vec2(p.x,p.y/ar);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return texture2D(T,u);}
  float mk(vec2 p,float i){vec2 u=vec2(p.x,p.y/ar);if(u.x<.002||u.y<.002||u.x>.998||u.y>.998)return 0.;return texture2D(M,vec2((i+u.x)/4.,u.y)).r;}
  vec2 bend(vec2 p,vec4 j,vec2 l){vec2 d=p-j.xy;float a=-j.z*smoothstep(l.x,l.y*1.2,length(d))*1.15;float c=cos(a),s=sin(a);return j.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y);}
  vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
  vec2 turtleBody(vec2 p){
    vec2 h=(p-vec2(.34,.33*ar))/vec2(.16,.18);float w=1.-smoothstep(.35,1.,length(h));
    float a=(.028*sin(t*.7)+lk*.08)*w;vec2 o=vec2(.4,.38*ar),d=p-o;float c=cos(a),s=sin(a);
    return o+vec2(c*d.x-s*d.y,s*d.x+c*d.y);
  }
  vec2 tigerBody(vec2 p){
    vec2 h=(p-vec2(.18,.20*ar))/vec2(.20,.21);float w=1.-smoothstep(.4,1.,length(h));
    float a=(.028*sin(t*.55)-lk*.065)*w;vec2 o=vec2(.21,.36*ar),d=p-o;float c=cos(a),s=sin(a);
    p=o+vec2(c*d.x-s*d.y,s*d.x+c*d.y);
    p.x+=.005*sin(t*.55+.5)*w;
    vec2 b=(p-vec2(.50,.42*ar))/vec2(.24,.18);float bw=1.-smoothstep(.2,1.,length(b));
    p-=(p-vec2(.50,.38*ar))*vec2(.010,.038)*bw*(.5+.5*sin(t*1.55));
    for(int i=0;i<2;i++){
      vec2 e=i==0?vec2(.123,.168*ar):vec2(.232,.168*ar);
      vec2 q=(p-e)/vec2(.024,.019);
      float k=1.-smoothstep(.45,1.,length(q));
      p.y-=k*bl*.020;
    }
    return p;
  }
  void main(){
    vec2 p=vec2(v.x,v.y*ar);vec4 lo=vec4(0.),hi=vec4(0.);float cut=0.;
    vec2 bp=sea>.5?turtleBody(p):tigerBody(p);
    for(int i=0;i<4;i++){
      if(J[i].x<0.)continue;
      float f=float(i);vec2 q=bend(p,J[i],L[i]);
      vec4 c=tx(q)*smoothstep(.12,.52,mk(q,f));
      if(J[i].w>.5)hi=over(c,hi);else lo=over(c,lo);
      cut=max(cut,smoothstep(.5,.88,mk(bp,f)));
    }
    vec4 o=over(hi,over(tx(bp)*(1.-cut),lo));
    if(sea>.5){
      vec2 k=p*12.5;
      float w=sin(k.x+t*.85+sin(k.y*1.25+t*.65)*1.5)+sin(k.y*1.35-t*.75+sin(k.x*.9-t*.45)*1.6);
      float g=pow(1.-min(abs(w)*.75,1.),4.);
      o.rgb+=o.rgb*g*.55*smoothstep(ar*.9,0.,p.y);
    }else{
      float sun=sin(p.x*9.+t*.35)*sin(p.y*7.-t*.25);
      o.rgb+=o.rgb*max(0.,sun)*.09*smoothstep(ar*.85,0.,p.y);
    }
    gl_FragColor=o;
  }`;

  function bringToLife(el, s) {
    const rig = RIGS[s.world], box = $('.critter', el);
    if (!rig || !box || RM) return;
    const im = new Image();
    im.onload = () => {
      try {
        if (!el.isConnected) return;
        const cv = document.createElement('canvas');
        const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
        if (!gl) return;
        const sh = (ty, code) => {
          const o = gl.createShader(ty); gl.shaderSource(o, code); gl.compileShader(o);
          if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o));
          return o;
        };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
        gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link');
        gl.useProgram(pr);

        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const at = gl.getAttribLocation(pr, 'a');
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

        const tex = (unit, imgData, pm) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgData);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        };
        tex(0, im, true);

        const mc = document.createElement('canvas'); mc.width = 640; mc.height = 128;
        const m = mc.getContext('2d'); m.fillStyle = '#000'; m.fillRect(0, 0, 640, 128); m.fillStyle = '#fff';
        rig.limbs.forEach((l, i) => {
          m.save(); m.beginPath(); m.rect(i * 160, 0, 160, 128); m.clip(); m.beginPath();
          l.poly.forEach(([x, y], n) => m[n ? 'lineTo' : 'moveTo']((i + x) * 160, y * 128));
          m.fill(); m.restore();
        });
        tex(1, mc, false);

        const u = n => gl.getUniformLocation(pr, n);
        gl.uniform1i(u('T'), 0); gl.uniform1i(u('M'), 1);
        gl.uniform1f(u('ar'), rig.ar); gl.uniform1f(u('sea'), s.world === 'laut' ? 1 : 0);
        const Lv = new Float32Array(8); rig.limbs.forEach((l, i) => Lv.set(l.r, i * 2));
        gl.uniform2fv(u('L'), Lv);
        const U = { t: u('t'), J: u('J'), lk: u('lk'), bl: u('bl') }, J = new Float32Array(16).fill(-1);

        const c = {
          el, cv, gl,
          draw(t) {
            const w = Math.round(Math.min(820, cv.clientWidth));
            const h = Math.round(w * rig.ar);
            if (!w || !h) return;
            if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
            const a = rig.pose(t);
            rig.limbs.forEach((l, i) => J.set([l.p[0], l.p[1] * rig.ar, a[i], l.top], i * 4));
            const b = t % 4.6, bl = b < .24 ? Math.sin((b / .24) * Math.PI) : 0;
            gl.uniform4fv(U.J, J); gl.uniform1f(U.t, t); gl.uniform1f(U.lk, lookS); gl.uniform1f(U.bl, bl);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
          }
        };
        box.appendChild(cv);
        c.draw(0.5);
        box.classList.add('live');
        critters.push(c);
      } catch {
        /* Fallback silently to CSS-animated <img> (e.g. strict file:// WebGL policy) */
      }
    };
    im.src = s.fg;
  }

  let lastLive = 0;
  function liveTick(n) {
    requestAnimationFrame(liveTick);
    if (document.hidden || scrollY > innerHeight * .95) return;
    if (n - lastLive < 32) return; /* smooth 30fps cap for cool, low-GPU animation */
    lastLive = n;
    lookS += (look - lookS) * .1;
    for (const c of critters) if (c.el.classList.contains('on')) c.draw(n / 1000);
  }
  if (!RM) requestAnimationFrame(liveTick);

  function renderScenes() {
    sc.replaceChildren();
    prog.replaceChildren();

    CONFIG.scenes.forEach((s, i) => {
      const words = s.headline.split(' ');
      const motes = RM ? '' : Array.from({ length: 22 }, () =>
        `<i style="left:${(Math.random() * 100).toFixed(1)}%;animation-duration:${(10 + Math.random() * 14).toFixed(1)}s;animation-delay:-${(Math.random() * 14).toFixed(1)}s;opacity:${(.22 + Math.random() * .6).toFixed(2)};transform:scale(${(.5 + Math.random()).toFixed(2)})"></i>`
      ).join('');

      const fr = s.free || {};
      const fstyle = `--fx:${fr.x};--fb:${fr.b};--fw:${fr.w};--ar:${fr.ar};--fxm:${fr.mx || fr.x};--fbm:${fr.mb || fr.b};--fwm:${fr.mw || fr.w};`;
      const hotspotsHTML = (s.hotspots || []).map(h => `
        <div class="hs" style="--hx:${esc(h.x)};--hy:${esc(h.y)}">
          <button class="hs-pin" type="button" aria-label="${esc(h.title)}">+</button>
          <div class="hs-card">
            <span class="hs-sci">${esc(h.sci)}</span>
            <strong>${esc(h.title)}</strong>
            <p>${esc(h.text)}</p>
            ${h.stat ? `<span class="hs-stat">${esc(h.stat)}</span>` : ''}
          </div>
        </div>`).join('');

      const el = document.createElement('div');
      el.className = 'scene';
      el.dataset.world = s.world;
      el.setAttribute('role', 'group');
      el.setAttribute('aria-roledescription', 'slide');
      el.setAttribute('aria-label', `${i + 1} dari ${CONFIG.scenes.length}: ${s.label}`);
      el.innerHTML = `
        <div class="fallback" aria-hidden="true"></div>
        <img class="bg" src="${esc(s.bg)}" alt="">
        <div class="shade"></div>
        <div class="motes" aria-hidden="true">${motes}</div>
        <div class="stage">
          <div class="titles">
            <span class="eyebrow">${esc(s.eyebrow)}</span>
            <h2 class="headline" aria-label="${esc(s.headline)}">${words.map(w => `<span class="w"><span>${esc(w)}</span></span>`).join('')}</h2>
          </div>
        </div>
        <div class="fg" style="${fstyle}">
          <div class="critter"><img src="${esc(s.fg)}" alt=""></div>
          <div class="hotspots">${hotspotsHTML}</div>
        </div>`;
      sc.appendChild(el);
      bringToLife(el, s);

      /* Hotspot tap toggle for mobile & pause autoplay on hover */
      $$('.hs', el).forEach(hs => {
        $('.hs-pin', hs).addEventListener('click', e => {
          e.stopPropagation();
          const wasOpen = hs.classList.contains('open');
          $$('.hs.open', el).forEach(x => x.classList.remove('open'));
          hs.classList.toggle('open', !wasOpen);
        });
        hs.addEventListener('mouseenter', () => { cancelAnimationFrame(raf); });
        hs.addEventListener('mouseleave', () => { if (!paused) restart(); });
      });

      const b = document.createElement('button');
      b.setAttribute('role', 'tab');
      const shortNames = { laut: 'Laut', darat: 'Darat', angkasa: 'Angkasa' };
      b.innerHTML = `<span>0${i + 1} — ${esc(shortNames[s.world] || s.world)}</span><span class="bar"><i></i></span>`;
      b.addEventListener('click', () => { go(i); restart(); });
      prog.appendChild(b);
    });

    document.addEventListener('click', () => $$('.hs.open').forEach(x => x.classList.remove('open')));

    scenes = $$('.scene');
    tabs = $$('button', prog);
    fitHeads();
    go(0);
    setPaused(paused);
  }

  function fitHeads() {
    const rail = $('#rail');
    const railW = innerWidth > 760 && !rail.hidden ? innerWidth - rail.offsetLeft + 24 : 0;
    const max = innerWidth > 760
      ? Math.min(innerWidth * .84, 1460, innerWidth - railW * 2)
      : innerWidth - 44;
    $$('.headline').forEach(h => {
      h.style.fontSize = '';
      const cs = parseFloat(getComputedStyle(h).fontSize);
      const wMax = Math.max(...$$('.w > span', h).map(x => x.getBoundingClientRect().width), 0) || h.scrollWidth;
      const total = innerWidth > 760 ? h.scrollWidth : wMax;
      if (total > max && total > 0) h.style.fontSize = (cs * max / total).toFixed(1) + 'px';
    });
    layoutHero();
  }

  function layoutHero() {
    const safeTop = prog.offsetTop + prog.offsetHeight + 18;
    scenes.forEach(el => {
      const fg = $('.fg', el), box = $('.titles', el), head = $('.headline', el);
      el.classList.remove('lifted');
      if (!fg || !box) return;
      fg.style.width = '';
      const top = box.offsetTop, headH = head.offsetHeight, bottom = top + box.offsetHeight;
      const overlap = headH * (innerWidth > 760 ? .18 : .06);
      let fgTop = fg.offsetTop;
      const minFgTop = safeTop + box.offsetHeight - overlap;
      if (fgTop < minFgTop) {
        const h = fg.offsetHeight;
        const nh = Math.max(h * .65, h - (minFgTop - fgTop));
        if (h > 0) fg.style.width = (fg.offsetWidth * nh / h).toFixed(1) + 'px';
        fgTop = fg.offsetTop;
      }
      const lift = Math.min(0, Math.max(safeTop - top, fgTop + overlap - bottom));
      el.style.setProperty('--lift', lift.toFixed(1) + 'px');
      if (lift < -1) el.classList.add('lifted');
    });
  }

  function go(i) {
    i = (i + scenes.length) % scenes.length;
    if (i === cur) return;
    scenes.forEach((s, k) => {
      s.classList.toggle('on', k === i);
      if (k === i) {
        $$('.bg,.fallback,.fg,.titles,.headline .w>span,.stage .eyebrow', s).forEach(n => {
          n.style.animation = 'none';
          n.offsetWidth;
          n.style.animation = '';
        });
      }
    });
    tabs.forEach((t, k) => {
      t.classList.toggle('on', k === i);
      t.setAttribute('aria-selected', k === i);
      $('.bar i', t).style.transform = k < i ? 'scaleX(1)' : 'scaleX(0)';
    });
    const s = CONFIG.scenes[i];
    $('#caption').textContent = s.caption || '';
    $('#heroCta').dataset.world = s.world;
    setSoundEnv(s.world);
    cur = i;
    t0 = performance.now();
  }

  function tick(now) {
    const p = Math.min(1, (now - t0) / CONFIG.autoplayMs);
    const bar = $('.bar i', tabs[cur]);
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (p >= 1) go(cur + 1);
    raf = requestAnimationFrame(tick);
  }
  function restart() {
    cancelAnimationFrame(raf);
    t0 = performance.now();
    if (!paused && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function setPaused(p) {
    paused = p;
    $('#pause').setAttribute('aria-label', p ? 'Lanjutkan putaran otomatis' : 'Jeda putaran otomatis');
    $('#pauseIco').innerHTML = p
      ? '<path d="M7 5l12 7-12 7z"/>'
      : '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';
    if (p) cancelAnimationFrame(raf); else restart();
  }

  $('#prev').addEventListener('click', () => { go(cur - 1); restart(); });
  $('#next').addEventListener('click', () => { go(cur + 1); restart(); });
  $('#pause').addEventListener('click', () => setPaused(!paused));
  $('#heroCta').addEventListener('click', e => {
    e.preventDefault();
    const w = $('#heroCta').dataset.world;
    glide(document.getElementById(`dunia-${w}`) || $('#dunia'));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancelAnimationFrame(raf); else if (!paused) restart(); });
  addEventListener('resize', () => { clearTimeout(window.__fh); window.__fh = setTimeout(fitHeads, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeads);

  /* Hero touch swipe */
  let touchX = null;
  $('.hero').addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  $('.hero').addEventListener('touchend', e => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) { go(cur + (dx < 0 ? 1 : -1)); restart(); }
    touchX = null;
  });

  /* Hero desktop mouse parallax */
  if (!RM && matchMedia('(pointer:fine)').matches) {
    let mx = 0, my = 0, pend = false;
    $('.hero').addEventListener('mousemove', e => {
      mx = e.clientX / innerWidth - .5;
      look = mx;
      my = e.clientY / innerHeight - .5;
      if (!pend) {
        pend = true;
        requestAnimationFrame(() => {
          pend = false;
          const s = scenes[cur];
          if (!s) return;
          $('.stage', s).style.transform = `translate3d(${mx * -14}px, ${my * -10}px, 0)`;
          const fg = $('.fg', s);
          if (fg && innerWidth > 760) fg.style.translate = `${mx * -26}px ${my * -16}px`;
          $('.motes', s).style.transform = `translate3d(${mx * 10}px, ${my * 8}px, 0)`;
        });
      }
    });
  }

  /* ---------- MARQUEE ---------- */
  function renderMarquee() {
    const mk = CONFIG.marquee || [];
    $('#marq').innerHTML = [...mk, ...mk].map(t => `<span>${esc(t)}<i>✦</i></span>`).join('');
  }

  /* ---------- 01: FEATURED DOCUMENTARY ---------- */
  const fmtDate = d => {
    if (!d) return '';
    const x = new Date(d);
    return isNaN(x) ? d : x.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  function renderFeatured() {
    const f = CONFIG.featured;
    if (!f) return;
    const meta = [
      ['Kategori', f.category],
      ['Dunia', WORLDS[f.world] || f.world],
      ['Durasi', f.duration],
      ['Tanggal', fmtDate(f.date)]
    ].filter(m => m[1]);

    $('#featured').innerHTML = `
      <article class="feat">
        <div class="feat-media">
          <img src="${esc(f.thumb)}" alt="${esc(f.title)}" loading="lazy">
          <span class="badge">Tayangan Terbaru</span>
          <span class="code">${esc(f.id)}</span>
        </div>
        <div class="feat-body">
          <span class="eyebrow">${esc(WORLDS[f.world] || f.world)}</span>
          <h3 class="display">${esc(f.title)}${f.subtitle ? `<br><span class="muted" style="font-size:.58em">${esc(f.subtitle)}</span>` : ''}</h3>
          <div class="meta-row">${meta.map(m => `<span>${m[0]} <b>${esc(m[1])}</b></span>`).join('')}</div>
          <p>${esc(f.synopsis)}</p>
          <a class="btn" href="${esc(f.youtube)}" data-vid-preview="featured">Tonton Dokumenter <em>▶</em></a>
        </div>
      </article>`;

    const featBtn = $('[data-vid-preview="featured"]');
    if (featBtn && !CONFIG.directYoutube) {
      featBtn.addEventListener('click', e => {
        e.preventDefault();
        openModal({
          title: `${f.title} — ${f.subtitle}`,
          world: f.world,
          date: f.date,
          dur: f.duration,
          thumb: f.thumb,
          youtube: f.youtube,
          desc: f.synopsis
        });
      });
    }
  }

  /* ---------- 02: THREE WORLDS ---------- */
  function renderWorlds() {
    const entries = Object.entries(CONFIG.worlds);
    const totalRoman = entries.length === 3 ? 'III' : 'II';
    $('#worlds').innerHTML = entries.map(([k, w], i) => `
      <article class="world rv ${i === 1 ? 'd1' : i === 2 ? 'd2' : ''}" data-world="${k}" id="dunia-${k}">
        <div class="wbg">
          <img src="${esc(w.img)}" alt="" loading="lazy">
          <img class="wfg" src="${esc(w.fg)}" alt="" loading="lazy">
        </div>
        <span class="wnum">${esc(w.no)} / ${totalRoman}</span>
        <span class="eyebrow">Eksplorasi</span>
        <h3 class="display">${esc(w.title).replace('Dunia ', 'Dunia<br>')}</h3>
        <p>${esc(w.text)}</p>
        <div class="chips">${w.cats.map(c => `<button class="chip" data-w="${k}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
        <a href="#dokumentari" class="btn all" data-w="${k}">Semua ${esc(WORLDS[k])} <em>›</em></a>
      </article>`).join('');

    $$('#worlds .chip').forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.w, b.dataset.c)));
    $$('#worlds .all').forEach(b => b.addEventListener('click', e => { e.preventDefault(); applyFilter(b.dataset.w, ''); }));
    $$('[data-world-link]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      glide(document.getElementById(`dunia-${a.dataset.worldLink}`) || $('#dunia'));
    }));
  }

  /* ---------- UPCOMING SCHEDULE WITH LIVE COUNTDOWN ---------- */
  const upcomingData = (CONFIG.upcoming || []).map(item => ({
    ...item,
    targetMs: Date.now() + (item.offsetHours || 24) * 3600000
  }));

  function renderUpcoming() {
    const fmt = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const cardHTML = x => `
      <article class="up-card" data-world="${esc(x.world)}">
        <div class="up-image ${x.format === 'Dokumenter' ? 'long' : ''}">
          <img src="${esc(x.thumb)}" alt="${esc(x.title)}" loading="lazy">
        </div>
        <div class="up-body">
          <div class="up-meta">${esc(x.format)} · ${esc(WORLDS[x.world] || x.world)}</div>
          <h4>${esc(x.title)}</h4>
          <time>${fmt.format(new Date(x.targetMs))} WIB</time>
          <span class="up-count" data-at="${x.targetMs}"></span>
        </div>
      </article>`;

    $('#upcomingLong').innerHTML = upcomingData.filter(x => x.format === 'Dokumenter').map(cardHTML).join('');
    $('#upcomingShort').innerHTML = upcomingData.filter(x => x.format !== 'Dokumenter').map(cardHTML).join('');
    updateCountdowns();
    setInterval(updateCountdowns, 15000);
  }

  function updateCountdowns() {
    $$('[data-at]').forEach(el => {
      const ms = Number(el.dataset.at) - Date.now();
      if (ms <= 0) { el.textContent = 'Sudah tayang sekarang'; return; }
      const mins = Math.ceil(ms / 60000);
      const d = Math.floor(mins / 1440);
      const h = Math.floor((mins % 1440) / 60);
      const m = mins % 60;
      el.textContent = 'Tayang dalam ' + (d ? `${d}h ` : '') + (h ? `${h}j ` : '') + `${m} mnt`;
    });
  }

  /* ---------- 03: LIBRARY (STREAMING SHELVES + GRID + 3D LIVING CARDS) ---------- */
  const LIB = (CONFIG.videos || []).map((v, idx) => {
    const d = v.date ? new Date(v.date) : null;
    const ts = d && !isNaN(d) ? d.getTime() : 0;
    return { ...v, ts, ord: idx, month: v.date ? v.date.slice(0, 7) : '' };
  });

  const state = { w: 'semua', f: 'semua', month: '', cat: '', shelf: '', q: '', sort: 'baru' };
  const monthName = k => k ? new Date(k + '-15').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : 'Arsip sebelumnya';
  const dayName = v => v.ts ? new Date(v.ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '';

  const SHELVES = [
    ['angkasa', 'Planet & Tata Surya', 'angkasa', v => v.world === 'angkasa' && !v.long],
    ['laut-dalam', 'Penghuni Laut Dalam & Samudra', 'laut', v => v.world === 'laut' && !v.long],
    ['rimba', 'Satwa Rimba & Reptilia', 'darat', v => v.world === 'darat' && !v.long],
    ['sains', 'Sains & Fenomena Alam', 'ilmu', v => v.world === 'ilmu' && !v.long]
  ];

  function initLibControls() {
    const count = w => LIB.filter(v => !w || v.world === w).length;
    $$('[data-n]').forEach(e => { e.textContent = count(e.dataset.n === 'semua' ? '' : e.dataset.n); });

    const months = [...new Set(LIB.map(v => v.month).filter(Boolean))].sort().reverse();
    $('#month').innerHTML = '<option value="">Semua bulan</option>' + months.map(m => `<option value="${m}">${monthName(m)}</option>`).join('');

    $$('#seg button').forEach(b => b.addEventListener('click', () => { state.w = b.dataset.w; state.cat = state.shelf = ''; refreshLib(); }));
    $$('#fmt button').forEach(b => b.addEventListener('click', () => { state.f = b.dataset.f; refreshLib(); }));
    $('#topicTag').addEventListener('click', () => { state.cat = state.shelf = ''; refreshLib(); });
    $('#month').addEventListener('change', e => { state.month = e.target.value; refreshLib(); });
    $('#sort').addEventListener('change', e => { state.sort = e.target.value; refreshLib(); });
    let qt;
    $('#q').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); refreshLib(); }, 150); });
    $('#libReset').addEventListener('click', () => {
      Object.assign(state, { w: 'semua', f: 'semua', cat: '', shelf: '', q: '', month: '' });
      $('#q').value = '';
      $('#month').value = '';
      refreshLib();
    });
    $$('[data-tw]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      applyFilter(a.dataset.tw, '');
    }));
  }

  function applyFilter(w, c) {
    Object.assign(state, { w, cat: c, shelf: '', q: '', month: '', f: 'semua' });
    $('#q').value = '';
    $('#month').value = '';
    refreshLib();
    glide($('#dokumentari'));
  }

  function syncControls() {
    $$('#seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === state.w));
    $$('#fmt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === state.f));
    $$('#worlds .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === state.w && b.dataset.c === state.cat));
    const tag = state.cat || (SHELVES.find(s => s[0] === state.shelf)?.[1] || '');
    const t = $('#topicTag');
    t.hidden = !tag;
    t.innerHTML = tag ? `${esc(tag)} <i aria-hidden="true">✕</i>` : '';
  }

  const isRecent = v => v.ts && Date.now() - v.ts < 86400000 * 4;
  const shortCard = v => `
    <a class="vs" data-world="${v.world}" data-vid="${esc(v.id)}" href="${esc(v.youtube)}" target="_blank" rel="noopener noreferrer">
      <span class="vt"><img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">${PLAY}${isRecent(v) ? '<em>Baru</em>' : ''}</span>
      <strong>${esc(v.title)}</strong>
      <small>${esc([WORLDS[v.world], dayName(v)].filter(Boolean).join(' · '))}</small>
    </a>`;

  const longCard = v => `
    <a class="vs long" data-world="${v.world}" data-vid="${esc(v.id)}" href="${esc(v.youtube)}" target="_blank" rel="noopener noreferrer">
      <span class="vt"><img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">${PLAY}${isRecent(v) ? '<em>Baru</em>' : ''}${v.dur ? `<span class="dur">${esc(v.dur)}</span>` : ''}</span>
      <strong>${esc(v.title)}</strong>
      <small>${esc([WORLDS[v.world], dayName(v)].filter(Boolean).join(' · '))}</small>
    </a>`;

  const gridDocCard = v => `
    <a class="card" data-world="${v.world}" data-vid="${esc(v.id)}" href="${esc(v.youtube)}" target="_blank" rel="noopener noreferrer">
      <div class="thumb"><img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">${PLAY}${v.dur ? `<span class="dur">${esc(v.dur)}</span>` : ''}</div>
      <span class="cat">${esc(WORLDS[v.world])}</span>
      <h4>${esc(v.title)}</h4>
      <span class="sub">${esc(dayName(v))}</span>
    </a>`;

  function shelfHTML(id, title, tone, list, cardFn) {
    if (!list.length) return '';
    return `
      <section class="shx rv in" data-tone="${tone}" aria-label="${esc(title)}">
        <div class="shx-h">
          <h3>${esc(title)}</h3>
          <i>${list.length}</i>
          ${id && list.length > 3 ? `<button class="all" data-shelf="${id}">Lihat semua</button>` : ''}
          <button class="ar" data-dir="-1" aria-label="Geser kiri">‹</button>
          <button class="ar" data-dir="1" aria-label="Geser kanan">›</button>
        </div>
        <div class="shx-t">${list.map(cardFn).join('')}</div>
      </section>`;
  }

  let railAbort = new AbortController();
  function renderRails() {
    railAbort.abort();
    railAbort = new AbortController();

    const box = $('#rails'), w = state.w;
    const ok = v => w === 'semua' || v.world === w;
    const all = LIB.filter(ok).sort((a, b) => b.ts - a.ts || a.ord - b.ord);
    const top = all[0];
    if (!top) { box.innerHTML = ''; return; }

    const longs = all.filter(v => v.long);
    const freshShorts = all.filter(v => !v.long && v.id !== top.id);

    box.innerHTML = `
      <a class="spot ${top.long ? 'long' : ''} rv in" data-world="${top.world}" data-vid="${esc(top.id)}" href="${esc(top.youtube)}" target="_blank" rel="noopener noreferrer">
        <img class="spot-bg" src="${esc(top.thumb)}" alt="">
        <span class="vt"><img src="${esc(top.thumb)}" alt="${esc(top.title)}"></span>
        <span>
          <b>Video Terbaru</b>
          <h3>${esc(top.title)}</h3>
          <small>${esc([WORLDS[top.world], dayName(top), top.dur].filter(Boolean).join(' · '))}</small>
          <span class="go"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>Tonton Sekarang</span>
        </span>
      </a>`
      + shelfHTML('', 'Baru Terbit', w === 'semua' ? '' : w, freshShorts.slice(0, 10), shortCard)
      + shelfHTML('dok', 'Dokumenter Penuh', w === 'semua' ? '' : w, longs, longCard)
      + SHELVES.map(([id, title, tone, pred]) => shelfHTML(id, title, tone, all.filter(pred), shortCard)).join('');

    /* Arrow buttons + mouse drag-to-scroll */
    $$('.shx-t', box).forEach(track => {
      const [btnL, btnR] = $$('.ar', track.parentNode);
      const paintArrows = () => {
        if (!btnL || !btnR) return;
        btnL.disabled = track.scrollLeft < 8;
        btnR.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
        const noScroll = track.scrollWidth <= track.clientWidth + 8;
        btnL.hidden = btnR.hidden = noScroll;
      };
      track.addEventListener('scroll', paintArrows, { passive: true });
      new ResizeObserver(paintArrows).observe(track);
      paintArrows();

      let sx = 0, sl = 0, dragging = false;
      track.addEventListener('pointerdown', e => {
        if (e.pointerType !== 'mouse' || e.button) return;
        dragging = true; sx = e.clientX; sl = track.scrollLeft;
      });
      addEventListener('pointermove', e => {
        if (!dragging || !track.isConnected) return;
        if (Math.abs(e.clientX - sx) > 6) track.classList.add('drag');
        if (track.classList.contains('drag')) track.scrollLeft = sl - (e.clientX - sx);
      }, { signal: railAbort.signal, passive: true });
      addEventListener('pointerup', () => {
        if (dragging) { dragging = false; setTimeout(() => track.classList.remove('drag'), 30); }
      }, { signal: railAbort.signal });
      track.addEventListener('dragstart', e => e.preventDefault());
    });
  }

  $('#rails').addEventListener('click', e => {
    const ar = e.target.closest('.ar');
    if (ar) {
      const t = $('.shx-t', ar.closest('.shx'));
      t.scrollBy({ left: Number(ar.dataset.dir) * t.clientWidth * .78, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    const sh = e.target.closest('[data-shelf]');
    if (sh) {
      if (sh.dataset.shelf === 'dok') state.f = 'dok';
      else state.shelf = sh.dataset.shelf;
      refreshLib();
      glide($('.lib-panel'));
    }
  });

  function refreshLib() {
    syncControls();
    const isRails = state.f === 'semua' && !state.cat && !state.shelf && !state.q && !state.month && state.sort === 'baru';
    $('#rails').hidden = !isRails;
    $('#libGrid').hidden = isRails;

    if (isRails) {
      renderRails();
      watchMobileLit();
      return;
    }

    const shelfPred = state.shelf ? SHELVES.find(s => s[0] === state.shelf)?.[3] : null;
    const terms = state.q.split(/\s+/).filter(Boolean);
    const list = LIB.filter(v =>
      (state.w === 'semua' || v.world === state.w) &&
      (!state.cat || v.topic === state.cat) &&
      (!shelfPred || shelfPred(v)) &&
      (!state.month || v.month === state.month) &&
      (!terms.length || terms.every(k => [v.title, v.topic, v.desc, WORLDS[v.world]].join(' ').toLowerCase().includes(k)))
    );

    const cmp = state.sort === 'az'
      ? (a, b) => a.title.localeCompare(b.title, 'id')
      : state.sort === 'lama'
        ? (a, b) => a.ts - b.ts || b.ord - a.ord
        : (a, b) => b.ts - a.ts || a.ord - b.ord;
    list.sort(cmp);

    const longs = state.f === 'shorts' ? [] : list.filter(v => v.long);
    const shorts = state.f === 'dok' ? [] : list.filter(v => !v.long);

    $('#shelfLong').hidden = !longs.length;
    $('#shelfShort').hidden = !shorts.length;
    $('#libEmpty').hidden = !!(longs.length + shorts.length);
    $('#nLong').textContent = longs.length;
    $('#nShort').textContent = shorts.length;
    $('#grid').innerHTML = longs.map(gridDocCard).join('');

    let lastM = null, shHTML = '';
    shorts.forEach(v => {
      if (state.sort !== 'az' && v.month !== lastM) {
        lastM = v.month;
        shHTML += `<h5 class="mon">${esc(monthName(v.month))}</h5>`;
      }
      shHTML += shortCard(v);
    });
    $('#gridShort').innerHTML = shHTML;
    watchMobileLit();
  }

  /* 3D Living Cards tilt on desktop + center-screen highlight on mobile */
  if (!RM && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const area = $('#dokumentari');
    let activeCard = null;
    const clearTilt = () => { if (activeCard) { activeCard.classList.remove('tilt'); activeCard.style.cssText = ''; activeCard = null; } };
    area.addEventListener('pointermove', e => {
      const card = e.target.closest('.vs, .spot');
      const vt = card && $('.vt', card);
      if (vt !== activeCard) clearTilt();
      if (!vt) return;
      activeCard = vt;
      const b = vt.getBoundingClientRect();
      const x = clamp((e.clientX - b.left) / b.width);
      const y = clamp((e.clientY - b.top) / b.height);
      vt.classList.add('tilt');
      vt.style.cssText = `--rx:${((.5 - y) * 14).toFixed(1)}deg;--ry:${((x - .5) * 18).toFixed(1)}deg;--gx:${(x * 100).toFixed(0)}%;--gy:${(y * 100).toFixed(0)}%`;
    }, { passive: true });
    area.addEventListener('pointerleave', clearTilt);
  }

  let litIO = null;
  function watchMobileLit() {
    if (RM || matchMedia('(hover:hover)').matches || !('IntersectionObserver' in window)) return;
    litIO = litIO || new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-42% -49% -42% -49%' });
    litIO.disconnect();
    $$('#dokumentari .vs').forEach(c => litIO.observe(c));
  }

  /* Video Preview Modal */
  const modal = $('#vModal');
  function openModal(v) {
    $('#vModalMedia').innerHTML = `<img src="${esc(v.thumb)}" alt="${esc(v.title)}">`;
    $('#vModalWorld').textContent = WORLDS[v.world] || v.world;
    $('#vModalTitle').textContent = v.title;
    $('#vModalMeta').textContent = [v.topic, fmtDate(v.date), v.dur].filter(Boolean).join(' · ');
    $('#vModalDesc').textContent = v.desc || 'Dokumenter sinematik dari arsip LensaAlam.';
    $('#vModalLink').href = v.youtube || CONFIG.socials.youtube || '#';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));

  $('#dokumentari').addEventListener('click', e => {
    if (CONFIG.directYoutube) return;
    const link = e.target.closest('[data-vid]');
    if (!link) return;
    const v = LIB.find(x => x.id === link.dataset.vid);
    if (!v) return;
    e.preventDefault();
    openModal(v);
  });

  /* ---------- 04: INTERACTIVE ECOSYSTEM STRATA DEPTH/ALTITUDE GAUGE ---------- */
  function initStrata() {
    const st = $('.strata');
    if (!st) return;
    if ($('#anAngkasa')) $('#anAngkasa').src = CONFIG.worlds.angkasa.fg;
    $('#anDarat').src = CONFIG.worlds.darat.fg;
    $('#anLaut').src = CONFIG.worlds.laut.fg;

    const gauge = $('.gauge', st), bands = $$('.band', st), readout = $('.gauge em', st);
    const update = () => {
      const b = st.getBoundingClientRect();
      if (b.top > innerHeight || b.bottom < 0) return;
      const k = clamp((innerHeight * .55 - b.top) / b.height);
      gauge.style.setProperty('--k', k.toFixed(4));
      const f = clamp(k * bands.length - .5, 0, bands.length - 1);
      const i = Math.floor(f);
      const bandA = bands[i], bandB = bands[Math.min(i + 1, bands.length - 1)];
      if (bandA.dataset.space === '1') {
        const km = Math.max(1, Math.round(150000 * Math.pow(1 - (f - i), 2)));
        readout.textContent = km >= 1000 ? `+${Math.round(km / 1000)} rb km` : `+${km} km`;
      } else {
        const A = Number(bandA.dataset.m);
        const B = Number(bandB.dataset.m);
        const val = Math.round(A + (B - A) * (f - i));
        readout.textContent = (val > 0 ? '+' : val < 0 ? '−' : '') + Math.abs(val).toLocaleString('id-ID') + ' m';
      }
      const activeIdx = Math.min(bands.length - 1, Math.floor(k * bands.length));
      bands.forEach((band, idx) => band.classList.toggle('now', idx === activeIdx));
    };
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }

  /* ---------- 05: COLLAB CARD POINTER GLOW ---------- */
  $$('.collab-grid > div').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--x', `${e.clientX - r.left}px`);
      card.style.setProperty('--y', `${e.clientY - r.top}px`);
    }, { passive: true });
  });

  /* ---------- LIVING NATURE CANVAS (FISH, BUBBLES, SUNBEAMS, LEAVES, FIREFLIES) ---------- */
  function initLivingCanvas() {
    if (RM) return;
    const bgEl = $('#natureBg'), fx = $('#natureFx'), g = fx.getContext('2d');
    if (!g) return;
    const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const rnd = (a, b) => a + Math.random() * (b - a);

    const FISH = [
      { h: .21, back: '#12406f', mid: '#3f8fc4', belly: '#dcebee', fin: '#e9b93a', tail: '#f0c23c', mark: 'stripe' },
      { h: .34, back: '#c98a12', mid: '#dcb53a', belly: '#fff0b4', fin: '#e8ac20', tail: '#f6dc82', mark: 'butterfly' },
      { h: .27, back: '#b8420f', mid: '#d86a2a', belly: '#ffb565', fin: '#e2621a', tail: '#ef7d28', mark: 'clown' },
      { h: .30, back: '#0f2f86', mid: '#2a5cb0', belly: '#5b98ea', fin: '#1c49ab', tail: '#f3cb35', mark: 'tang' },
      { h: .23, back: '#4a5c60', mid: '#9fb4b4', belly: '#f0f4ee', fin: '#8ba0a0', tail: '#7f9594', mark: 'silver' }
    ];

    function fishSprite(f) {
      const W = 320, H = 210, c = mkc(W, H), ctx = c.getContext('2d');
      const cy = H / 2, x0 = 76, x1 = 300, L = x1 - x0, h = f.h * L;
      const body = () => {
        ctx.beginPath();
        ctx.moveTo(x1, cy + 2);
        ctx.bezierCurveTo(x1 - L * .1, cy - h * .62, x1 - L * .32, cy - h, x1 - L * .52, cy - h * .93);
        ctx.bezierCurveTo(x1 - L * .76, cy - h * .8, x0 + L * .1, cy - h * .26, x0, cy - h * .2);
        ctx.lineTo(x0, cy + h * .2);
        ctx.bezierCurveTo(x0 + L * .1, cy + h * .26, x1 - L * .74, cy + h * .86, x1 - L * .5, cy + h * .94);
        ctx.bezierCurveTo(x1 - L * .3, cy + h, x1 - L * .09, cy + h * .6, x1, cy + 2);
        ctx.closePath();
      };
      /* Tail */
      const tw = L * .27, th = h * .95 + 14;
      ctx.save(); ctx.globalAlpha = .9; ctx.fillStyle = f.tail;
      ctx.beginPath();
      ctx.moveTo(x0 + 8, cy - h * .16);
      ctx.quadraticCurveTo(x0 - tw * .35, cy - th * .45, x0 - tw, cy - th);
      ctx.quadraticCurveTo(x0 - tw * .55, cy - th * .3, x0 - tw * .5, cy);
      ctx.quadraticCurveTo(x0 - tw * .55, cy + th * .3, x0 - tw, cy + th);
      ctx.quadraticCurveTo(x0 - tw * .35, cy + th * .45, x0 + 8, cy + h * .16);
      ctx.fill(); ctx.restore();

      /* Body */
      ctx.save(); body(); ctx.clip();
      const grad = ctx.createLinearGradient(0, cy - h, 0, cy + h);
      grad.addColorStop(0, f.back); grad.addColorStop(.45, f.mid); grad.addColorStop(.85, f.belly); grad.addColorStop(1, f.belly);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      if (f.mark === 'clown') {
        [[x1 - L * .25, 20], [x1 - L * .55, 22]].forEach(([bx, bw]) => {
          ctx.fillStyle = 'rgba(20,10,6,.85)'; ctx.fillRect(bx - bw / 2 - 3, 0, bw + 6, H);
          ctx.fillStyle = '#ecece4'; ctx.fillRect(bx - bw / 2, 0, bw, H);
        });
      }
      if (f.mark === 'stripe') {
        ctx.strokeStyle = f.tail; ctx.lineWidth = h * .18;
        ctx.beginPath(); ctx.moveTo(x1 - L * .14, cy - h * .3); ctx.quadraticCurveTo(x1 - L * .5, cy - h * .6, x0 - 6, cy); ctx.stroke();
      }
      ctx.restore();

      /* Eye */
      const ex = x1 - L * .12, ey = cy - h * .17;
      ctx.fillStyle = '#e8dfa8'; ctx.beginPath(); ctx.arc(ex, ey, 6.2, 0, 7); ctx.fill();
      ctx.fillStyle = '#06080a'; ctx.beginPath(); ctx.arc(ex, ey, 3.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.6, ey - 1.8, 1.4, 0, 7); ctx.fill();
      return c;
    }

    function depthCopy(src, k, tint) {
      const s = k > .85 ? .36 : k > .55 ? .62 : .85;
      const c = mkc(Math.max(1, src.width * s), Math.max(1, src.height * s)), ctx = c.getContext('2d');
      ctx.drawImage(src, 0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = k * .7;
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, c.width, c.height);
      return c;
    }

    const LEAF = [
      ['#2f6b2c', '#7fb34a', '#cfe08a', .36],
      ['#48742a', '#a9b944', '#ecdf86', .30],
      ['#8a5a1c', '#cf9336', '#f4cf78', .34],
      ['#1f5a35', '#4f9a58', '#a9d59a', .48]
    ];
    function leafSprite([dark, mid, lite, k]) {
      const W = 180, H = 120, c = mkc(W, H), ctx = c.getContext('2d');
      const cy = 60, x0 = 20, x1 = 170, L = x1 - x0, h = k * L * .58;
      ctx.beginPath(); ctx.moveTo(x0, cy);
      ctx.quadraticCurveTo(x0 + L * .45, cy - h, x1, cy);
      ctx.quadraticCurveTo(x0 + L * .45, cy + h, x0, cy);
      ctx.closePath();
      const q = ctx.createLinearGradient(0, cy - h, 0, cy + h);
      q.addColorStop(0, lite); q.addColorStop(.5, mid); q.addColorStop(1, dark);
      ctx.fillStyle = q; ctx.fill();
      ctx.strokeStyle = 'rgba(245,250,200,.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(8, cy + 4); ctx.lineTo(x1 - 6, cy); ctx.stroke();
      return c;
    }

    const FT = FISH.map(fishSprite).map(c => [.4, .7, .98].map(k => depthCopy(c, k, '#16627f')));
    const LT = LEAF.map(leafSprite).map(c => [depthCopy(c, .25, '#23402c'), depthCopy(c, .75, '#1d3a2a')]);
    const tmp = mkc(140, 120), tg = tmp.getContext('2d');

    let W = 0, H = 0, small = false, vy = 0, lastY = scrollY, last = 0, fishes = [], bubs = [], leaves = [];
    const setup = () => {
      const nw = innerWidth, nh = innerHeight;
      if (nw === W && Math.abs(nh - H) < 120) return;
      W = nw; H = nh;
      fx.width = nw; fx.height = nh;
      small = W <= 760;
      const k = small ? .45 : 1;
      bubs = Array.from({ length: Math.round(18 * k) }, () => ({ x: rnd(0, W * .46), y: rnd(0, H), r: rnd(1.5, small ? 4 : 6), s: rnd(14, 38), p: rnd(0, 6) }));
      leaves = Array.from({ length: Math.round(14 * k) }, (_, i) => {
        const z = Math.random();
        return { x: rnd(W * .56, W), y: rnd(0, H), fly: i % 3 === 0, z, l: (small ? .7 : 1) * (18 + z * z * 38), s: 16 + z * 28, p: rnd(0, 6.28), q: rnd(0, 6.28), w: rnd(.5, 1.1), k: i % LEAF.length };
      }).sort((a, b) => a.z - b.z);
      fishes = Array.from({ length: small ? 4 : 8 }, (_, i) => {
        const z = [.8, .35, .95, .6, .45, .7, .3, .65][i];
        const d = i % 3 === 0 ? -1 : 1;
        return { k: i % FISH.length, z, x: rnd(0, W * .44), y: rnd(H * .12, H * .85), l: (small ? .6 : 1) * (36 + z * 76), s: (12 + z * 22) * rnd(.85, 1.15), d, f: d, p: rnd(0, 6.28), v: 1, dart: 0 };
      }).sort((a, b) => a.z - b.z);
    };
    setup();
    addEventListener('resize', setup);

    const step = n => {
      requestAnimationFrame(step);
      if (document.hidden || scrollY < innerHeight * .7) { last = n; lastY = scrollY; return; }
      if (n - last < 33) return; /* 30fps ambient background = ultra low CPU/GPU */
      const dt = Math.min(.05, (n - last) / 1000); last = n; const t = n / 1000;
      const dy = scrollY - lastY; lastY = scrollY;
      vy += (clamp(dy, -70, 70) - vy) * .16;

      g.clearRect(0, 0, W, H);

      /* Underwater light shafts on left */
      for (let i = 0; i < 2; i++) {
        const x = W * (.10 + i * .18) + Math.sin(t * .22 + i * 2) * W * .04;
        const a = .014 + .005 * Math.sin(t * .5 + i);
        const gr = g.createLinearGradient(0, 0, 0, H * .85);
        gr.addColorStop(0, `rgba(150,225,255,${a})`); gr.addColorStop(1, 'rgba(150,225,255,0)');
        g.fillStyle = gr;
        g.beginPath(); g.moveTo(x - 28, -2); g.lineTo(x + 28, -2); g.lineTo(x - W * .04 + 90, H * .85); g.lineTo(x - W * .04 - 50, H * .85); g.fill();
      }

      /* Swimming procedural fish (lightweight 8-slice) */
      for (const f of fishes) {
        if (Math.random() < dt * .05) f.dart = 1;
        f.dart *= 1 - dt * 1.1;
        f.v = .75 + .3 * Math.sin(t * .4 + f.p) + f.dart * 1.8 + Math.min(1.4, Math.abs(vy) * .035);
        if (f.d > 0 && f.x > W * (.4 + .08 * Math.sin(f.p * 5))) f.d = -1;
        else if (f.d < 0 && f.x < -f.l * .9) f.d = 1;
        f.f += (f.d - f.f) * Math.min(1, dt * 2.5);
        f.x += f.f * f.s * f.v * dt;
        f.y += Math.sin(t * .5 + f.p) * f.s * .15 * dt - vy * (.03 + f.z * .09);
        if (f.y < -f.l) f.y = H + f.l * .8;
        if (f.y > H + f.l) f.y = -f.l * .8;
        f.ph = (f.ph || f.p) + dt * (4 + f.v * 3);

        const im = FT[f.k][f.z > .62 ? 0 : f.z > .32 ? 1 : 2];
        const l = f.l, ih = l * im.height / im.width, N = 8, sw = im.width / N, dw = l / N;
        g.save();
        g.translate(f.x, f.y);
        g.scale((f.f < 0 ? -1 : 1) * Math.max(.18, Math.abs(f.f)), 1);
        g.rotate(clamp(vy * .007, -.25, .25) + Math.sin(t * .5 + f.p) * .06);
        g.globalAlpha = (.48 + f.z * .34) * clamp((W * .54 - f.x) / (W * .08));
        tg.clearRect(0, 0, tmp.width, tmp.height);
        for (let i = 0; i < N; i++) {
          const u = i / (N - 1), amp = Math.pow(1 - u, 1.7) * l * .07 + l * .005;
          const yy = Math.sin(f.ph + u * 4.2) * amp;
          tg.drawImage(im, i * sw, 0, Math.min(sw + 1, im.width - i * sw), im.height, 4 + i * dw, ih * .65 - ih / 2 + yy, dw + .8, ih);
        }
        g.drawImage(tmp, 0, 0, Math.ceil(l + 8), Math.ceil(ih * 1.3), -l / 2 - 4, -ih * .65, Math.ceil(l + 8), Math.ceil(ih * 1.3));
        g.restore();
      }

      /* Bubbles on left */
      g.lineWidth = 1.1;
      for (const b of bubs) {
        b.y -= b.s * dt + vy * (.09 + b.r * .03);
        b.x += Math.sin(t * 1.2 + b.p) * .35;
        if (b.y < -12) { b.y = H + 10; b.x = rnd(0, W * .46); }
        if (b.y > H + 14) b.y = -10;
        g.strokeStyle = 'rgba(200,242,255,.4)'; g.fillStyle = 'rgba(170,230,250,.08)';
        g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); g.stroke();
      }

      /* Leaves & fireflies on right */
      for (const l of leaves) {
        if (l.fly) {
          l.x += Math.sin(t * .6 + l.p) * .5; l.y += Math.cos(t * .5 + l.p) * .35 - vy * .07;
          const a = .25 + .6 * Math.max(0, Math.sin(t * 1.6 + l.p));
          g.fillStyle = `rgba(236,240,150,${a * .22})`; g.beginPath(); g.arc(l.x, l.y, 7, 0, 7); g.fill();
          g.fillStyle = `rgba(244,246,180,${a})`; g.beginPath(); g.arc(l.x, l.y, 1.9, 0, 7); g.fill();
        } else {
          const sway = Math.sin(t * l.w + l.p);
          l.y += l.s * (1.05 - .5 * Math.abs(sway)) * dt - vy * (.06 + l.z * .13);
          l.x += (Math.cos(t * l.w + l.p) * 24 * l.z - 4) * dt;
          const im = LT[l.k][l.z > .35 ? 0 : 1], fl = Math.cos(t * l.w * 1.3 + l.q), ih = l.l * im.height / im.width;
          g.save(); g.translate(l.x, l.y); g.rotate(sway * .75 + l.q);
          g.transform(1, 0, .25 * Math.sin(t * l.w + l.q), Math.sign(fl || 1) * (.2 + .8 * Math.abs(fl)), 0, 0);
          g.globalAlpha = .48 + l.z * .42; g.drawImage(im, -l.l / 2, -ih / 2, l.l, ih); g.restore();
        }
        if (l.y > H + 40) { l.y = -36; l.x = rnd(W * .56, W); }
        if (l.y < -42) l.y = H + 34;
      }
    };
    requestAnimationFrame(step);
  }

  /* ---------- LIGHTWEIGHT NATIVE-SCROLL CHOREOGRAPHY ---------- */
  function initScrollEffects() {
    const bar = $('#scrollBar'), hero = $('.hero'), foot = $('.foot-big');
    const mls = $$('.ml');
    const worldEls = $$('#worlds .world');

    let ticking = false;
    const paint = () => {
      ticking = false;
      const y = scrollY, H = innerHeight, max = Math.max(1, document.documentElement.scrollHeight - H);
      bar.style.transform = `scaleX(${clamp(y / max).toFixed(4)})`;

      /* Manifesto headline stroke-to-fill */
      if (!RM) {
        mls.forEach(l => {
          const t = l.getBoundingClientRect().top;
          if (t < H && t > -200) l.style.setProperty('--f', clamp((H * .88 - t) / (H * .42)).toFixed(3));
        });
      }

      /* Hero subtle scroll fade */
      if (!RM && y < H * 1.2) {
        const p = clamp(y / Math.max(1, hero.offsetHeight));
        sc.style.opacity = (1 - p * .45).toFixed(3);
      }

      /* Footer horizontal slide */
      if (!RM && foot && y > max - H * 1.1) {
        const k = clamp((max - y - H * .04) / (H * .5));
        foot.style.transform = `translate3d(${(k * 16).toFixed(2)}%, 0, 0)`;
        foot.style.opacity = (1 - k * .65).toFixed(3);
      }
    };

    const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick, { passive: true });
    paint();

    /* IntersectionObserver reveals + active nav link */
    if (!RM && 'IntersectionObserver' in window) {
      document.documentElement.classList.add('motion');
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('in');
        else if (e.boundingClientRect.top > innerHeight * .98) e.target.classList.remove('in');
      }), { threshold: [0, .1], rootMargin: '0px 0px -8% 0px' });
      $$('.rv').forEach(el => io.observe(el));

      const menuLinks = $$('#menu a');
      const so = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.id, key = id === 'dunia-laut' ? 'dunia' : id;
        menuLinks.forEach(a => a.classList.toggle('active', a.dataset.sec === key));
        if (id === 'dunia-darat') setSoundEnv('darat');
        else if (id === 'dunia-laut') setSoundEnv('laut');
        else if (id === 'dunia-angkasa') setSoundEnv('angkasa');
      }), { rootMargin: '-45% 0px -50% 0px' });
      ['utama', 'dunia-laut', 'dunia-darat', 'dunia-angkasa', 'dokumentari', 'tentang', 'kerjasama'].forEach(id => {
        const el = document.getElementById(id);
        if (el) so.observe(el);
      });

      /* Animated count-up for About tally stats */
      const tallyEl = $('.tally');
      if (tallyEl) {
        const tio = new IntersectionObserver(es => {
          if (!es.some(e => e.isIntersecting)) return;
          tio.disconnect();
          $$('i[data-n]', tallyEl).forEach(el => {
            const target = parseInt(el.textContent, 10) || 0;
            const st = performance.now();
            const tickN = now => {
              const pr = clamp((now - st) / 950);
              const eased = 1 - Math.pow(1 - pr, 3);
              el.textContent = Math.round(target * eased);
              if (pr < 1) requestAnimationFrame(tickN);
            };
            requestAnimationFrame(tickN);
          });
        }, { threshold: 0.35 });
        tio.observe(tallyEl);
      }
    } else {
      $$('.rv').forEach(el => el.classList.add('in'));
    }
  }

  /* ---------- BOOT ---------- */
  initPreloader();
  initBranding();
  renderScenes();
  renderMarquee();
  renderFeatured();
  renderWorlds();
  renderUpcoming();
  initLibControls();
  refreshLib();
  initStrata();
  initLivingCanvas();
  initScrollEffects();
})();
