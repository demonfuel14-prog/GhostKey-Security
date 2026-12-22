const nav=document.getElementById('mainNav'),menu=document.getElementById('mobileMenu');
if(nav&&menu){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}))}
const views={
token:{title:'Token investigation',subtitle:'Inspect authority and ownership signals',label:'TOKEN MINT ADDRESS',address:'7xK...mN4',chart:'OWNERSHIP DISTRIBUTION',left:'LARGEST TOKEN ACCOUNTS',right:'CONCENTRATION',metrics:[['01 / MINT AUTHORITY','Revoked','Sample token setting'],['02 / TOP 10 ACCOUNTS','38.4%','Illustrative concentration'],['03 / PAIR LIQUIDITY','$184.2K','Sample market snapshot']],signals:[['Mint authority','INSPECT','watch'],['Freeze authority','VERIFY','watch'],['Holder accounts','REVIEW','watch']],line:'M0 122 C42 111 54 90 91 100 S147 112 177 73 S230 52 266 78 S327 55 358 60 S411 30 445 42 S492 20 520 13'},
wallet:{title:'Wallet investigation',subtitle:'Review public balance and signature activity',label:'PUBLIC WALLET ADDRESS',address:'9aF...3uQ',chart:'PUBLIC WALLET ACTIVITY',left:'RECENT SIGNATURES',right:'SAMPLED HISTORY',metrics:[['01 / OBSERVED BALANCE','12.84 SOL','Illustrative balance'],['02 / SIGNATURES','25','Maximum sample shown'],['03 / ACCOUNT STATE','Active','Example account state']],signals:[['Public balance','LOOK UP','good'],['Recent signatures','REVIEW','watch'],['Account owner','IDENTIFY','watch']],line:'M0 108 C31 108 42 72 72 83 S112 119 144 92 S179 42 210 56 S254 30 283 55 S328 79 356 52 S397 31 426 46 S488 26 520 34'},
market:{title:'Market investigation',subtitle:'Review available pair and liquidity data',label:'TOKEN MINT OR PAIR ADDRESS',address:'7xK...mN4',chart:'MARKET ACTIVITY',left:'AVAILABLE PAIR DATA',right:'MARKET CONTEXT',metrics:[['01 / INDEXED PAIRS','03','Illustrative sample'],['02 / LIQUIDITY','$184.2K','Sample pool depth'],['03 / 24H VOLUME','$62.7K','Sample market volume']],signals:[['Pair liquidity','REVIEW','watch'],['24-hour volume','COMPARE','watch'],['Liquidity lock','VERIFY','watch']],line:'M0 92 C27 78 44 111 76 101 S119 50 151 67 S190 105 220 87 S261 44 291 61 S330 18 361 41 S408 72 438 48 S488 29 520 20'},
holders:{title:'Holder investigation',subtitle:'Explore largest token-account balances',label:'TOKEN MINT ADDRESS',address:'7xK...mN4',chart:'LARGEST TOKEN ACCOUNTS',left:'ACCOUNT RANKING',right:'SUPPLY SNAPSHOT',metrics:[['01 / LARGEST ACCOUNTS','20','Sample accounts'],['02 / TOP 10 SHARE','38.4%','Illustrative concentration'],['03 / HOLDER CONTEXT','Review','Not beneficial owners']],signals:[['Largest accounts','INSPECT','watch'],['Concentration','REVIEW','watch'],['Owner identity','UNKNOWN','watch']],line:'M0 18 C35 21 51 29 82 34 S121 40 151 47 S187 53 216 61 S260 68 291 76 S333 79 365 90 S415 91 446 103 S488 110 520 121'}
};
const tabs=[...document.querySelectorAll('.workspace-tab')],line=document.getElementById('previewLine'),area=document.getElementById('previewArea'),dot=document.getElementById('previewDot');
function setText(id,value){const el=document.getElementById(id);if(el)el.textContent=value}
function selectView(key){const v=views[key];if(!v)return;tabs.forEach(t=>{const active=t.dataset.view===key;t.classList.toggle('active',active);t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1});setText('previewTitle',v.title);setText('previewSubtitle',v.subtitle);setText('previewAddressLabel',v.label);setText('previewAddress',v.address+' ↗');setText('previewChartTitle',v.chart);setText('chartLeftLabel',v.left);setText('chartRightLabel',v.right);
const metrics=document.getElementById('previewMetrics');if(metrics)metrics.innerHTML=v.metrics.map(m=>'<article class="preview-metric"><span>'+m[0]+'</span><b>'+m[1]+'</b><small>'+m[2]+'</small><i class="metric-shine"></i></article>').join('');
const signals=document.getElementById('previewSignals');if(signals)signals.innerHTML=v.signals.map(s=>'<div class="signal-row"><span>'+s[0]+'</span><b class="signal-'+s[2]+'">'+s[1]+'</b></div>').join('');
if(line){line.setAttribute('d',v.line);line.style.strokeDasharray='720';line.style.strokeDashoffset='720';requestAnimationFrame(()=>{line.style.transition='stroke-dashoffset 850ms cubic-bezier(.2,.75,.25,1)';line.style.strokeDashoffset='0'})}if(area)area.setAttribute('d',v.line+' L520 170 L0 170Z');const endpoint=v.line.match(/520 ([0-9.]+)/);if(dot)dot.setAttribute('cy',endpoint?endpoint[1]:'20')}
tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>selectView(tab.dataset.view));tab.addEventListener('keydown',event=>{if(!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;event.preventDefault();let next=index;if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%tabs.length;else next=(index-1+tabs.length)%tabs.length;tabs[next].focus();selectView(tabs[next].dataset.view)})});
document.querySelectorAll('.faq-question').forEach(button=>button.addEventListener('click',()=>{const item=button.closest('.faq-item');if(!item)return;const open=item.classList.toggle('open');button.setAttribute('aria-expanded',String(open))}));
const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if('IntersectionObserver'in window&&!reduceMotion){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
const orbStage=document.getElementById('orbStage'),orbSystem=document.getElementById('orbSystem');
if(orbStage&&orbSystem&&!reduceMotion){
 let targetX=0,targetY=0,currentX=0,currentY=0,frame=0;
 const paint=()=>{
  currentX+=(targetX-currentX)*.075;
  currentY+=(targetY-currentY)*.075;
  orbSystem.style.setProperty('--pointer-x',currentX.toFixed(2)+'deg');
  orbSystem.style.setProperty('--pointer-y',currentY.toFixed(2)+'deg');
  if(Math.abs(targetX-currentX)>.015||Math.abs(targetY-currentY)>.015){frame=requestAnimationFrame(paint)}
  else{frame=0;currentX=targetX;currentY=targetY}
 };
 const aim=event=>{
  const rect=orbStage.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width-.5;
  const y=(event.clientY-rect.top)/rect.height-.5;
  targetX=x*7;
  targetY=-y*5;
  if(!frame)frame=requestAnimationFrame(paint);
 };
 const reset=()=>{
  targetX=0;targetY=0;
  if(!frame)frame=requestAnimationFrame(paint);
 };
 orbStage.addEventListener('pointermove',aim,{passive:true});
 orbStage.addEventListener('pointerleave',reset,{passive:true});
 orbStage.addEventListener('pointercancel',reset,{passive:true});
}

const canvas=document.getElementById('particleField'),ctx=canvas&&canvas.getContext?canvas.getContext('2d',{alpha:true}):null;
if(canvas&&ctx&&!reduceMotion){let w=0,h=0,dpr=1,particles=[],raf=0,active=!document.hidden;const pointer={x:-1000,y:-1000};function resize(){const box=canvas.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,1.5);w=box.width;h=box.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const count=Math.max(28,Math.min(75,Math.floor(w/15)));particles=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.16,vy:(Math.random()-.5)*.15,r:Math.random()*1.2+.35,a:Math.random()*.35+.12}))}
function draw(){if(!active)return;ctx.clearRect(0,0,w,h);for(let i=0;i<particles.length;i++){const p=particles[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0)p.x=w;if(p.x>w)p.x=0;if(p.y<0)p.y=h;if(p.y>h)p.y=0;const dx=p.x-pointer.x,dy=p.y-pointer.y,dist=Math.sqrt(dx*dx+dy*dy);if(dist<120&&dist>0){p.x+=dx/dist*.13;p.y+=dy/dist*.13}ctx.beginPath();ctx.fillStyle='rgba(145,237,207,'+p.a+')';ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();for(let j=i+1;j<particles.length;j++){const q=particles[j],x=p.x-q.x,y=p.y-q.y,d=x*x+y*y;if(d<6800){ctx.beginPath();ctx.strokeStyle='rgba(112,205,187,'+(1-Math.sqrt(d)/82)*.12+')';ctx.lineWidth=.6;ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}}raf=requestAnimationFrame(draw)}
function onVisibility(){active=!document.hidden;if(active&&!raf)draw();else if(!active){cancelAnimationFrame(raf);raf=0}}
canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();pointer.x=e.clientX-r.left;pointer.y=e.clientY-r.top});canvas.addEventListener('pointerleave',()=>{pointer.x=-1000;pointer.y=-1000});window.addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',onVisibility);resize();if(active)draw()}


// Motion pass: restrained, purposeful movement layered onto the existing trailer.
(function(){
 const motion=window.anime;
 const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(typeof motion!=='function'||reduce)return;
 const hero=document.querySelector('.hero');
 const orb=document.querySelector('.orb-system');
 const rings=document.querySelectorAll('.orb-ring');
 const floatCards=document.querySelectorAll('.float-card');
 if(hero){
  motion.timeline({easing:'easeOutCubic'})
   .add({targets:'.hero-copy .eyebrow',opacity:[0,1],translateY:[12,0],duration:650})
   .add({targets:'.hero-copy h1',opacity:[0,1],translateY:[24,0],duration:850},'-=420')
   .add({targets:'.hero-copy .hero-lead',opacity:[0,1],translateY:[15,0],duration:650},'-=520')
   .add({targets:'.hero-copy .hero-actions, .hero-copy .hero-assurances',opacity:[0,1],translateY:[12,0],duration:600,delay:motion.stagger(100)},'-=420')
   .add({targets:'.hero-visual',opacity:[0,1],translateY:[20,0],duration:950},'-=800');
 }
 if(orb&&rings.length){
  motion({targets:rings[0],rotateZ:360,duration:52000,easing:'linear',loop:true});
  motion({targets:rings[1],rotateZ:-360,duration:68000,easing:'linear',loop:true});
  motion({targets:rings[2],rotateY:360,duration:82000,easing:'linear',loop:true});
  motion({targets:orb,scale:[.985,1],duration:1800,direction:'alternate',easing:'easeInOutSine',loop:true});
 }
 if(floatCards.length){
  motion({targets:floatCards,opacity:[0,1],translateY:[18,0],scale:[.97,1],delay:motion.stagger(180,{start:550}),duration:850,easing:'easeOutCubic'});
 }
 // Animate chart traces only when the interactive workspace enters view.
 const chart=document.querySelector('.preview-chart');
 if(chart&&'IntersectionObserver'in window){
  const chartObserver=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){
    const trace=document.querySelector('#previewLine');
    if(trace){const length=trace.getTotalLength();trace.style.strokeDasharray=length;trace.style.strokeDashoffset=length;motion({targets:trace,strokeDashoffset:[length,0],duration:1450,easing:'easeInOutSine'});}
    chartObserver.disconnect();
   }
  },{threshold:.35});
  chartObserver.observe(chart);
 }
 // Give each feature row a clean, single entrance as it scrolls into view.
 const featureObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  motion({targets:entry.target,opacity:[0,1],translateY:[22,0],duration:720,easing:'easeOutCubic'});
  featureObserver.unobserve(entry.target);
 }),{threshold:.16});
 document.querySelectorAll('.feature-card').forEach(card=>{card.style.opacity='0';featureObserver.observe(card)});
})();
