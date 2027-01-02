// Character-grid effects, written for this site: blob field, glitch reel, pixel transitions, camera.
(() => {
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision mediump float;
uniform vec2 res,mouse,texSize;uniform float t,cell,img,sharp,glitch,light,shade;uniform sampler2D tex;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bit(float m,float i){return mod(floor(m/exp2(i)),2.);}
float glyph(float v,vec2 f){
  vec2 s=floor(f*3.);float i=s.y*3.+s.x;
  float m=v<.12?0.:v<.28?16.:v<.45?130.:v<.62?186.:v<.8?495.:511.;
  vec2 q=fract(f*3.);return bit(m,i)*step(q.x,.8)*step(q.y,.8);
}
float blobs(vec2 p){
  float v=0.,s=t*.16;
  for(int k=0;k<9;k++){float n=float(k);
    vec2 c=vec2(.5+.52*sin(s*(.6+hash(vec2(n,1.))) +n*2.1),(.5+.55*cos(s*(.5+hash(vec2(n,2.)))+n*1.3))*res.y/res.x);
    vec2 d=p-c;v+=(.006+.008*hash(vec2(n,3.)))/max(dot(d,d),.0005);}
  vec2 d=p-mouse;v+=.006/max(dot(d,d),.0008);
  return v;
}
vec2 cover(vec2 uv){
  float a=res.x/res.y,b=texSize.x/texSize.y;
  if(a>b)uv.y=(uv.y-.5)*b/a+.5;else uv.x=(uv.x-.5)*a/b+.5;
  return uv;
}
void main(){
  vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float row=floor(fc.y/(cell*3.));
  float jump=step(1.-glitch*.6,hash(vec2(row,floor(t*14.))));
  fc.x+=jump*(hash(vec2(row,7.))-.5)*res.x*.25*glitch;
  vec2 id=floor(fc/cell),f=fract(fc/cell),mid=(id+.5)*cell;
  vec3 bg=mix(vec3(.11),vec3(.97,.95,.91),light),ink=mix(vec3(.97,.95,.91),vec3(.07),light);
  float v=blobs(mid/res.x);
  vec3 field=mix(bg,ink,glyph(.5,f)*(1.-smoothstep(.85,1.05,v))*(.09+.06*hash(id+floor(t*3.))));
  vec3 col=field;
  if(img>0.){
    vec2 px=mix(mid,fc,sharp);vec2 uv=cover(px/res);float o=glitch*.03;
    vec3 c=vec3(texture2D(tex,uv+vec2(o,0.)).r,texture2D(tex,uv).g,texture2D(tex,uv-vec2(o,0.)).b);
    float l=dot(c,vec3(.299,.587,.114));
    float lv=mix(l,1.-l,light);
    vec3 asc=mix(bg,mix(c*1.25,ink,light),glyph(lv,f));
    vec3 pic=mix(asc,c,sharp);
    pic*=mix(1.,mix(.72,.13,smoothstep(.25,.75,fc.y/res.y)),shade);
    col=mix(field,pic,img);
  }
  gl_FragColor=vec4(col,1.);
}`;

function makeFx(canvas) {
  const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = Object.fromEntries(['res', 'mouse', 'texSize', 't', 'cell', 'img', 'sharp', 'glitch', 'light', 'shade'].map(n => [n, gl.getUniformLocation(prog, n)]));
  return (t, o = {}) => {
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const src = o.source, sw = src && (src.videoWidth || src.naturalWidth), sh = src && (src.videoHeight || src.naturalHeight);
    if (sw) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    gl.uniform2f(u.res, w, h);
    gl.uniform2f(u.texSize, sw || 1, sh || 1);
    gl.uniform2f(u.mouse, ...(o.mouse || [-9, -9]));
    gl.uniform1f(u.t, t / 1000);
    gl.uniform1f(u.cell, Math.round((o.cell || 7) * dpr));
    gl.uniform1f(u.img, sw ? o.img ?? 1 : 0);
    gl.uniform1f(u.sharp, o.sharp || 0);
    gl.uniform1f(u.glitch, o.glitch || 0);
    gl.uniform1f(u.light, o.light || 0);
    gl.uniform1f(u.shade, o.shade || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

// run a draw loop only while the canvas is on screen
function loop(canvas, frame) {
  let seen = false, last = 0;
  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(canvas);
  requestAnimationFrame(function tick(t) {
    if (seen && t - last > 40) { frame(t); last = t; }
    requestAnimationFrame(tick);
  });
}
const load = url => {
  if (/\.(mp4|webm)$/i.test(url)) {
    const v = Object.assign(document.createElement('video'), { src: url, muted: true, loop: true, playsInline: true, preload: 'auto' });
    return v;
  }
  return Object.assign(new Image(), { src: url });
};

// hero: blob field, then each reel item breaks in with a glitch. Add video clips to REEL to play them here.
const REEL = ['assets/images/om-portrait.webp', 'assets/work/aio-0.webp', 'assets/work/aio-4.webp'];
const field = $('#field'), hero = field && makeFx(field);
if (hero) {
  let mouse;
  field.parentElement.addEventListener('pointermove', e => { const r = field.getBoundingClientRect(); mouse = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width]; });
  if (calm) {
    const still = () => hero(4000);
    still(); addEventListener('resize', still);
  } else {
    const items = REEL.map(load), BLOB = 4200, ITEM = 2400, total = BLOB + ITEM * items.length;
    let playing;
    loop(field, t => {
      const at = t % total, i = at < BLOB ? -1 : (at - BLOB) / ITEM | 0, local = i < 0 ? at : (at - BLOB) % ITEM;
      const source = items[i];
      if (source !== playing) { playing?.pause?.(); source?.play?.().catch(() => {}); playing = source; }
      const edge = Math.min(local, (i < 0 ? BLOB : ITEM) - local);
      const glitch = Math.max(0, 1 - edge / 380);
      hero(t, { mouse, source, glitch, shade: 1, sharp: i < 0 ? 0 : Math.min(1, Math.max(0, (local - 450) / 600)) });
    });
  }
} else field?.parentElement.classList.add('dots');

// about: the portrait starts as characters and resolves as you scroll
const cover = $('.cover');
if (cover && !calm) {
  const c = Object.assign(document.createElement('canvas'), { className: 'ascii' });
  c.setAttribute('aria-hidden', 'true');
  const fx = makeFx(c);
  if (fx) {
    const source = cover.querySelector('img'); source.loading = 'eager';
    cover.insertBefore(c, source.nextSibling);
    loop(c, t => {
      const r = cover.getBoundingClientRect(), k = Math.min(1, Math.max(0, 1 - r.top / innerHeight));
      c.style.opacity = k > .96 ? 0 : 1;
      fx(t, { source, cell: 6, sharp: Math.max(0, (k - .45) / .5), glitch: k > .45 && k < .7 ? .5 : 0 });
    });
  }
}

// contact: same grid over the visitor's own camera. Frames stay in the browser.
const cam = $('#cam'), open = $('#cam-open');
if (cam && open) {
  const video = Object.assign(document.createElement('video'), { muted: true, playsInline: true });
  const fx = makeFx(cam.querySelector('canvas'));
  let stream, raf, light = 0;
  const stop = () => { cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); stream = null; };
  open.addEventListener('click', async () => {
    const note = $('#cam-note');
    try {
      if (!fx) throw new Error('webgl');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    } catch { note.textContent = 'Camera is not available here. Allow camera access and try again.'; return; }
    note.textContent = '';
    video.srcObject = stream; await video.play();
    cam.showModal();
    (function tick(t) { fx(t || 0, { source: video, cell: +$('#cam-cell').value, light }); raf = requestAnimationFrame(tick); })();
  });
  cam.addEventListener('close', stop);
  $$('[data-tone]').forEach(b => b.addEventListener('click', () => {
    light = +b.dataset.tone;
    $$('[data-tone]').forEach(x => x.setAttribute('aria-pressed', x === b));
  }));
}

if (calm) return;

// square-block transition, used on first load and between sections
function pixels(color, done) {
  const c = document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'pixels' }));
  c.setAttribute('aria-hidden', 'true');
  const x = c.getContext('2d'), w = c.width = innerWidth, h = c.height = innerHeight;
  const size = Math.ceil(w / (w < 700 ? 10 : 24)), cols = Math.ceil(w / size), rows = Math.ceil(h / size);
  const seeds = Array.from({ length: cols * rows }, Math.random);
  let start;
  requestAnimationFrame(function step(t) {
    start ??= t;
    const k = (t - start) / 900;
    x.clearRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) {
      const s = seeds[r * cols + i], odd = (r + i) % 2;
      if (k > .45 + s * .55) continue;
      x.fillStyle = k > s * .35 + odd * .12 && k < .5 + s * .3 && (odd || s > .7) ? '#3a3a3a' : color;
      x.fillRect(i * size, r * size, size + 1, size + 1);
    }
    if (k < 1) requestAnimationFrame(step); else { c.remove(); done?.(); }
  });
}

function counter(light, time, done) {
  const el = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'loader', className: 'mono' + (light ? ' light' : '') }));
  el.setAttribute('aria-hidden', 'true');
  let start;
  requestAnimationFrame(function step(t) {
    start ??= t;
    const k = Math.min(1, (t - start) / time);
    el.textContent = Math.round(k * 100) + '%';
    if (k < 1) requestAnimationFrame(step); else done(el);
  });
}

// intro: count up, show the mark, break into blocks
window.intro = done => counter(false, 1000, el => {
  el.classList.add('mark'); el.textContent = 'AIO';
  setTimeout(() => { el.remove(); done(); pixels('#0b0b0b'); }, 450);
});

let busy = false;
addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]:not(.skip)');
  const target = a && document.getElementById(a.hash.slice(1));
  if (!target || busy || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); busy = true;
  counter(true, 450, el => {
    history.pushState(null, '', a.hash);
    target.scrollIntoView({ behavior: 'instant' });
    target.tabIndex = -1; target.focus({ preventScroll: true });
    el.remove(); pixels('#f7f2e8', () => busy = false);
  });
});
})();
