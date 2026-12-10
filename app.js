(function(){
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root=document.documentElement;
  root.classList.add('js');

  // theme
  var saved=null;try{saved=localStorage.getItem('rm-theme')}catch(e){}
  if(saved)root.dataset.theme=saved;
  var tb=document.getElementById('theme');
  function paintBtn(){tb.textContent=root.dataset.theme==='light'?'☾':'☀';tb.setAttribute('aria-label','Switch to '+(root.dataset.theme==='light'?'dark':'light')+' theme')}
  tb.addEventListener('click',function(){root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('rm-theme',root.dataset.theme)}catch(e){}paintBtn();});
  paintBtn();

  // count-up (same ease-out cubic as the dashboard)
  function count(el){
    var to=parseFloat(el.dataset.to),dec=+el.dataset.dec||0,pre=el.dataset.pre||'',suf=el.dataset.suf||'';
    var fin=pre+to.toFixed(dec)+suf;
    if(RM){el.textContent=fin;return}
    var t0=performance.now(),D=1400;
    (function step(t){var k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);
      el.textContent=k<1?pre+(to*e).toFixed(dec)+suf:fin;if(k<1)requestAnimationFrame(step)})(t0);
  }
  document.querySelectorAll('[data-to]').forEach(function(el){el.textContent=(el.dataset.pre||'')+'0'+(el.dataset.suf||'')});

  // reveal + bars rise + counters on scroll
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting)return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-to]').forEach(count);
    if(e.target.matches('[data-to]'))count(e.target);
    io.unobserve(e.target);
  })},{threshold:0,rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll('.rv,.tl,.panel,.vchart').forEach(function(el,i){
    if(el.classList.contains('rv')&&!el.style.getPropertyValue('--d'))el.style.setProperty('--d',((i%4)*0.07)+'s');
    io.observe(el);
  });
  document.querySelectorAll('.vb').forEach(function(v,i){v.style.setProperty('--k',i)});
  document.querySelectorAll('.fill').forEach(function(f,i){f.style.setProperty('--d',(i*0.09)+'s')});

  // cursor spotlight on cards
  document.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  // active nav link
  var links=[].slice.call(document.querySelectorAll('.links a'));
  var so=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting)links.forEach(function(a){a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id)})
  })},{rootMargin:'-45% 0px -50% 0px'});
  document.querySelectorAll('main section[id]').forEach(function(s){so.observe(s)});

  // copy email
  var cp=document.getElementById('copy');
  if(cp)cp.addEventListener('click',function(){
    var done=function(){var o=cp.textContent;cp.textContent='Copied ✓';setTimeout(function(){cp.textContent=o},1600)};
    if(navigator.clipboard)navigator.clipboard.writeText('rupammlk9@gmail.com').then(done,done);else done();
  });

  // ember particles (skipped for reduced motion; pauses when tab hidden)
  var cv=document.getElementById('embers');
  if(RM||!cv)return;
  var ctx=cv.getContext('2d'),W,H,P=[],N=matchMedia('(max-width:700px)').matches?26:48,raf;
  function size(){var d=Math.min(devicePixelRatio||1,2);W=cv.width=innerWidth*d;H=cv.height=innerHeight*d;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'}
  function mk(init){return{x:Math.random()*W,y:init?Math.random()*H:H+10,r:(Math.random()*1.8+.6)*(W/innerWidth),v:Math.random()*.5+.15,s:Math.random()*Math.PI*2,a:Math.random()*.5+.25}}
  size();for(var i=0;i<N;i++)P.push(mk(true));
  addEventListener('resize',size);
  function frame(t){
    ctx.clearRect(0,0,W,H);
    var light=root.dataset.theme==='light';
    for(var i=0;i<P.length;i++){var p=P[i];
      p.y-=p.v;p.x+=Math.sin(t/1400+p.s)*.35;
      if(p.y<-10)P[i]=mk(false);
      var tw=.5+.5*Math.sin(t/500+p.s);
      ctx.beginPath();ctx.fillStyle='rgba(255,'+(light?60:90+Math.round(tw*60))+',20,'+(p.a*(.4+.6*tw)*(light?.55:1))+')';
      ctx.shadowColor='rgba(255,48,8,.8)';ctx.shadowBlur=light?0:8;
      ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
    }
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);
  document.addEventListener('visibilitychange',function(){if(document.hidden)cancelAnimationFrame(raf);else raf=requestAnimationFrame(frame)});
})();
