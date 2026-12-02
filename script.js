(function(){
  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  $('yr').textContent=new Date().getFullYear();

  /* Loader */
  var loader=$('loader');
  document.body.classList.add('lock');
  function hideLoader(){loader.classList.add('done');document.body.classList.remove('lock')}
  var t0=Date.now();
  addEventListener('load',function(){setTimeout(hideLoader,Math.max(0,1500-(Date.now()-t0)))});
  setTimeout(hideLoader,3500);

  /* Nav, progress, back to top */
  var nav=$('nav'),bar=$('progress'),top=$('toTop');
  function onScroll(){
    var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
    nav.classList.toggle('solid',y>40);
    bar.style.width=(h>0?y/h*100:0)+'%';
    top.classList.toggle('show',y>700);
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  top.addEventListener('click',function(){scrollTo({top:0,behavior:'smooth'})});

  /* Mobile menu */
  var burger=$('burger'),menu=$('menu');
  function setMenu(o){menu.classList.toggle('open',o);burger.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);document.body.classList.toggle('lock',o)}
  burger.addEventListener('click',function(){setMenu(!menu.classList.contains('open'))});
  menu.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

  /* Reveal on scroll */
  var els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
    els.forEach(function(el,i){el.style.transitionDelay=(i%4)*80+'ms';io.observe(el)});
    /* Active nav link */
    var links=[].slice.call(menu.querySelectorAll('a:not(.btn)'));
    var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle('act',l.getAttribute('href')==='#'+e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});
    links.forEach(function(l){var s=document.querySelector(l.getAttribute('href'));if(s)so.observe(s)});
  }else{els.forEach(function(el){el.classList.add('in')})}

  /* Hero bubbles */
  var c=$('bubbles'),ctx=c.getContext('2d'),W,H,bs=[];
  function size(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight}
  function mk(){return{x:Math.random()*W,y:H+Math.random()*H,r:4+Math.random()*18,v:.25+Math.random()*.7,s:Math.random()*6}}
  size();for(var i=0;i<(W<600?14:32);i++){bs.push(mk());bs[i].y=Math.random()*H}
  addEventListener('resize',size);
  function draw(t){
    ctx.clearRect(0,0,W,H);
    bs.forEach(function(b){
      b.y-=b.v;b.x+=Math.sin(t/900+b.s)*.4;
      if(b.y<-30){Object.assign(b,mk());b.y=H+20}
      ctx.beginPath();ctx.arc(b.x,b.y,b.r,0,6.283);
      ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.28)';ctx.lineWidth=1.5;ctx.stroke();
    });
    if(!reduce)requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  /* 3D tilt on hero tooth */
  var art=$('heroArt'),tooth=$('tooth');
  if(fine&&!reduce){
    art.addEventListener('mousemove',function(e){
      var r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      tooth.style.transform='rotateY('+x*28+'deg) rotateX('+(-y*22)+'deg)';
    });
    art.addEventListener('mouseleave',function(){tooth.style.transform=''});
  }

  /* Card spotlight + tilt */
  document.querySelectorAll('.tilt').forEach(function(card){
    card.addEventListener('mousemove',function(e){
      var r=card.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      card.style.setProperty('--mx',x+'px');card.style.setProperty('--my',y+'px');
      if(fine&&!reduce)card.style.transform='perspective(800px) rotateX('+((y/r.height-.5)*-6)+'deg) rotateY('+((x/r.width-.5)*6)+'deg) translateY(-6px)';
    });
    card.addEventListener('mouseleave',function(){card.style.transform=''});
  });

  /* Magnetic buttons + ripple */
  document.querySelectorAll('.btn').forEach(function(b){
    if(b.classList.contains('magnet')&&fine&&!reduce){
      b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.transform='translate('+(e.clientX-r.left-r.width/2)*.25+'px,'+(e.clientY-r.top-r.height/2)*.35+'px)'});
      b.addEventListener('mouseleave',function(){b.style.transform=''});
    }
    b.addEventListener('click',function(e){
      var r=b.getBoundingClientRect(),d=Math.max(r.width,r.height),s=document.createElement('span');
      s.className='rip';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
      b.appendChild(s);setTimeout(function(){s.remove()},600);
    });
  });

  /* Custom cursor (desktop) */
  var cur=$('cursor');
  if(fine&&!reduce){
    var cx=0,cy=0,tx=0,ty=0;
    addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY;cur.classList.add('on')});
    (function loop(){cx+=(tx-cx)*.18;cy+=(ty-cy)*.18;cur.style.transform='translate('+cx+'px,'+cy+'px)';requestAnimationFrame(loop)})();
    document.querySelectorAll('a,button,summary,.card').forEach(function(el){
      el.addEventListener('mouseenter',function(){cur.classList.add('big')});
      el.addEventListener('mouseleave',function(){cur.classList.remove('big')});
    });
  }

  /* Before / after slider */
  var ba=$('ba'),rg=$('baRange');
  rg.addEventListener('input',function(){ba.style.setProperty('--pos',rg.value+'%')});
  if(!reduce){
    var seen=false;
    new IntersectionObserver(function(es,o){
      if(es[0].isIntersecting&&!seen){seen=true;var v=50,dir=1,n=0;
        var iv=setInterval(function(){v+=dir*2;if(v>=80)dir=-1;if(v<=20&&dir===-1){dir=1}n++;ba.style.setProperty('--pos',v+'%');rg.value=v;if(n>55){clearInterval(iv);ba.style.setProperty('--pos','50%');rg.value=50}},22);o.disconnect()}
    },{threshold:.6}).observe(ba);
  }

  /* FAQ: one open at a time */
  var ds=document.querySelectorAll('details');
  ds.forEach(function(d){d.addEventListener('toggle',function(){if(d.open)ds.forEach(function(o){if(o!==d)o.open=false})})});

  /* Appointment form -> WhatsApp */
  var day=$('fDay'),toast=$('toast');
  day.min=new Date().toISOString().split('T')[0];
  function say(m){toast.textContent=m;toast.classList.add('show');setTimeout(function(){toast.classList.remove('show')},2800)}
  $('sendBtn').addEventListener('click',function(){
    var n=$('fName').value.trim(),p=$('fPhone').value.trim(),err=$('formErr');
    if(n.length<2){err.textContent='Please enter your name.';$('fName').focus();return}
    if(p.replace(/\D/g,'').length<10){err.textContent='Please enter a valid phone number.';$('fPhone').focus();return}
    err.textContent='';
    var msg='Hello Khawaja Dental Clinic, I would like to book an appointment.\nName: '+n+'\nPhone: '+p+'\nTreatment: '+$('fService').value+(day.value?'\nPreferred day: '+day.value:'');
    window.open('https://wa.me/923161621030?text='+encodeURIComponent(msg),'_blank');
    say('Opening WhatsApp with your details');
  });
})();