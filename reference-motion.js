(() => {
  const stage=document.querySelector('.rom-stage');
  if(!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tx=0,ty=0,x=0,y=0,scroll=0,frame=0;
  function tick(){
    x+=(tx-x)*.09; y+=(ty-y)*.09;
    stage.style.setProperty('--portrait-x',x.toFixed(2)+'px');
    stage.style.setProperty('--portrait-y',(y+scroll).toFixed(2)+'px');
    if(Math.abs(tx-x)+Math.abs(ty-y)>.08) frame=requestAnimationFrame(tick); else frame=0;
  }
  function run(){if(!frame)frame=requestAnimationFrame(tick);}
  stage.addEventListener('pointermove',e=>{
    const r=stage.getBoundingClientRect();
    tx=((e.clientX-r.left)/r.width-.5)*22; ty=((e.clientY-r.top)/r.height-.5)*15; run();
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{tx=0;ty=0;run();});
  window.addEventListener('scroll',()=>{scroll=Math.min(window.scrollY,stage.offsetHeight)*.12;run();},{passive:true});
})();
