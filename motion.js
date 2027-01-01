/* Cinematic motion for the portfolio */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.querySelector('.rom-stage');
  const sculpture = document.querySelector('.rom-sculpture');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function startSculpture() {
    if (!stage || !sculpture) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'rom-gl-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return;
    const vertex = `
      attribute vec3 position;
      attribute vec3 normal;
      uniform mat3 rotation;
      uniform float aspect;
      varying vec3 N;
      varying vec3 P;
      void main() {
        vec3 p = rotation * position;
        N = rotation * normal;
        P = p;
        float z = p.z - 9.0;
        gl_Position = vec4(p.x * 2.75, p.y * 2.75 * aspect, -1.002 * z - 0.2002, -z);
      }`;
    const fragment = `
      precision mediump float;
      varying vec3 N;
      varying vec3 P;
      void main() {
        vec3 n = normalize(N);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(vec3(0.0, 0.0, 9.0) - P);
        vec3 l = normalize(vec3(-0.6, 0.9, 1.4));
        vec3 r = reflect(-v, n);
        float diffuse = max(dot(n, l), 0.0);
        float spec = pow(max(dot(n, normalize(l + v)), 0.0), 32.0);
        float strip = pow(max(0.0, 1.0 - abs(r.y * 1.8 - 0.28)), 12.0);
        float edge = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        vec3 bronze = vec3(0.36, 0.12, 0.055) * (0.4 + diffuse);
        vec3 color = bronze + vec3(0.95, 0.48, 0.24) * strip * 0.8
          + vec3(1.0, 0.83, 0.65) * spec * 1.2 + vec3(0.75, 0.29, 0.12) * edge * 0.5;
        gl_FragColor = vec4(color, 1.0);
      }`;
    function shader(type, source) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
      return s;
    }
    const vs = shader(gl.VERTEX_SHADER, vertex), fs = shader(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const add = (a,b) => a.map((v,i) => v+b[i]);
    const sub = (a,b) => a.map((v,i) => v-b[i]);
    const mul = (a,k) => a.map(v => v*k);
    const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
    const norm = a => mul(a, 1/Math.hypot(...a));
    const center = t => [(2+.73*Math.cos(3*t))*Math.cos(2*t), (2+.73*Math.cos(3*t))*Math.sin(2*t), .73*Math.sin(3*t)];
    function point(t,u) {
      const c = center(t), tangent = norm(sub(center(t+.0001),center(t-.0001)));
      const n = norm(cross(tangent,[0,0,1])), b = norm(cross(tangent,n));
      const a = 1.5*t, nn = add(mul(n,Math.cos(a)),mul(b,Math.sin(a)));
      const bb = add(mul(b,Math.cos(a)),mul(n,-Math.sin(a)));
      return add(c,add(mul(nn,.36*Math.cos(u)),mul(bb,.18*Math.sin(u))));
    }
    const positions = [], normals = [], indices = [], rows = 240, cols = 32;
    for (let i=0;i<=rows;i++) for (let j=0;j<=cols;j++) {
      const t=i/rows*Math.PI*2, u=j/cols*Math.PI*2, p=point(t,u);
      const dt=sub(point(t+.0001,u),point(t-.0001,u)), du=sub(point(t,u+.0001),point(t,u-.0001));
      positions.push(...p); normals.push(...norm(cross(dt,du)));
      if(i<rows && j<cols) { const k=i*(cols+1)+j; indices.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2); }
    }
    function attribute(name, data) {
      const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      const loc=gl.getAttribLocation(program,name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
    }
    attribute('position',positions); attribute('normal',normals);
    const ib=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    const rot=gl.getUniformLocation(program,'rotation'), aspect=gl.getUniformLocation(program,'aspect');
    gl.enable(gl.DEPTH_TEST); gl.clearColor(0,0,0,0);
    let px=0, py=0, x=0, y=0, visible=true, frame=0, start=performance.now(), scroll=0;
    function resize() {
      const r=sculpture.getBoundingClientRect(), d=Math.min(window.devicePixelRatio || 1,1.6);
      canvas.width=Math.max(1,Math.round(r.width*d)); canvas.height=Math.max(1,Math.round(r.width*850/900*d));
      gl.viewport(0,0,canvas.width,canvas.height); gl.uniform1f(aspect,canvas.width/canvas.height);
    }
    function rotation(a,b,c) {
      const A=Math.cos(a), B=Math.sin(a), C=Math.cos(b), D=Math.sin(b), E=Math.cos(c), F=Math.sin(c);
      return new Float32Array([E*C,F*C,-D, E*D*B-F*A,F*D*B+E*A,C*B, E*D*A+F*B,F*D*A-E*B,C*A]);
    }
    function draw(now) {
      frame=0;
      if (!visible || document.hidden) return;
      x+=(px-x)*.065; y+=(py-y)*.065;
      const t=reduce.matches ? 0 : (now-start)/1000;
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(rot,false,rotation(.53+y*.35+scroll*.35,-.42+Math.sin(t*.55)*.32+x*.5,-.24+Math.sin(t*.32)*.12));
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
      if(!reduce.matches) frame=requestAnimationFrame(draw);
    }
    function resume() { if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw); }
    sculpture.appendChild(canvas); resize();
    sculpture.classList.add('has-gl');
    stage.addEventListener('pointermove',e=>{
      const r=stage.getBoundingClientRect();
      px=clamp((e.clientX-r.left)/r.width*2-1,-1,1); py=clamp((e.clientY-r.top)/r.height*2-1,-1,1);
      stage.style.setProperty('--light-x',((px+1)*50)+'%'); stage.style.setProperty('--light-y',((py+1)*50)+'%');
    },{passive:true});
    stage.addEventListener('pointerleave',()=>{px=0;py=0;});
    window.addEventListener('scroll',()=>{scroll=clamp(window.scrollY/stage.offsetHeight,0,1);},{passive:true});
    window.addEventListener('resize',()=>{resize();resume();},{passive:true});
    document.addEventListener('visibilitychange',resume);
    reduce.addEventListener('change',resume);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)resume();}).observe(stage);
    resume();
  }

  function startShowcase() {
    const grid=document.querySelector('.rom-showcase-grid');
    if(!grid) return;
    const wrap=document.createElement('div'), sticky=document.createElement('div'), progress=document.createElement('div');
    wrap.className='motion-showcase'; sticky.className='motion-sticky'; progress.className='motion-progress';
    progress.setAttribute('aria-hidden','true'); progress.innerHTML='<span></span>';
    grid.parentNode.insertBefore(wrap,grid); wrap.appendChild(sticky); sticky.appendChild(grid); sticky.appendChild(progress);
    function update() {
      const active=window.innerWidth>850 && !reduce.matches;
      wrap.classList.toggle('is-pinned',active);
      if(!active) {grid.style.transform='';return;}
      const distance=Math.max(0,grid.scrollWidth-sticky.clientWidth);
      wrap.style.height=(window.innerHeight+distance*1.35)+'px';
      const r=wrap.getBoundingClientRect(), travel=wrap.offsetHeight-sticky.offsetHeight;
      const p=clamp((window.innerHeight*.12-r.top)/Math.max(1,travel),0,1);
      grid.style.transform='translate3d('+(-distance*p)+'px,0,0)';
      progress.firstElementChild.style.transform='scaleX('+p+')';
    }
    return update;
  }

  const ticker=document.querySelector('.rom-disciplines');
  if(ticker) {
    const track=document.createElement('div'), run=document.createElement('div');
    track.className='motion-ticker-track'; run.className='motion-ticker-run';
    while(ticker.firstChild) run.appendChild(ticker.firstChild);
    const copy=run.cloneNode(true); copy.setAttribute('aria-hidden','true');
    track.append(run,copy); ticker.appendChild(track);
  }
  const progress=document.createElement('div');
  progress.className='rom-scroll-progress'; progress.setAttribute('aria-hidden','true');
  document.body.appendChild(progress);
  const showcaseUpdate=startShowcase();
  const targets=document.querySelectorAll('.section-head, .rom-work-card, .skill-card, .cert-card, .edu-card, .journey-item');
  if('IntersectionObserver' in window && !reduce.matches) {
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('motion-in');observer.unobserve(e.target);}});
    },{threshold:.12});
    targets.forEach((el,i)=>{el.classList.add('motion-ready');el.style.setProperty('--motion-delay',(i%3)*85+'ms');observer.observe(el);});
  }
  let pending=false;
  function update() {
    const max=document.documentElement.scrollHeight-window.innerHeight;
    progress.style.transform='scaleX('+(max>0?window.scrollY/max:0)+')';
    showcaseUpdate?.(); pending=false;
  }
  function queue() {if(!pending){pending=true;requestAnimationFrame(update);}}
  window.addEventListener('scroll',queue,{passive:true}); window.addEventListener('resize',queue,{passive:true});
  reduce.addEventListener('change',queue);
  startSculpture(); update();
})();
