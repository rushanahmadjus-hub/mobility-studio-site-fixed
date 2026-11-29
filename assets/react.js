/* Condition-reactive figure.
   Selecting a concern (home page chips) or opening a condition guide makes the stick figure
   highlight the affected area and play a gentle movement for it. Illustration only.
   Public API:  window.TMSC.set(['Back pain','Neck pain'])  (home page, called by the chips) */
(function(){
var NS='http://www.w3.org/2000/svg',RM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- poses: [neck, mid, hip] torso, arms [shoulder, elbow, hand], legs [hip, knee, foot] ---------- */
var BASE={t:[[50,30],[50,48],[50,66]],l:[[50,34],[42,50],[40,64]],r:[[50,34],[58,50],[60,64]],ll:[[50,66],[45,88],[44,110]],rl:[[50,66],[55,88],[56,110]]};
function head(p){
  if(p.h)return[p.t[0][0]+p.h[0],p.t[0][1]+p.h[1]];
  var dx=p.t[0][0]-p.t[1][0],dy=p.t[0][1]-p.t[1][1],L=Math.sqrt(dx*dx+dy*dy)||1;
  return[p.t[0][0]+dx/L*12,p.t[0][1]+dy/L*12];
}
function P(o){var p={},k;for(k in BASE)p[k]=BASE[k];for(k in o)p[k]=o[k];return flat(p)}
function flat(p){var h=head(p);return[].concat(p.t[0],p.t[1],p.t[2],p.l[0],p.l[1],p.l[2],p.r[0],p.r[1],p.r[2],p.ll[0],p.ll[1],p.ll[2],p.rl[0],p.rl[1],p.rl[2],h)}
function unf(a){var g=function(i){return[[a[i],a[i+1]],[a[i+2],a[i+3]],[a[i+4],a[i+5]]]};return{t:g(0),l:g(6),r:g(12),ll:g(18),rl:g(24),h:[a[30],a[31]]}}
var REST=flat(BASE);

/* highlight anchors: functions of the current pose returning [x,y] */
function mid(a,b){return[(a[0]+b[0])/2,(a[1]+b[1])/2]}
var A={
  lowback:function(p){return mid(p.t[1],p.t[2])},
  upback:function(p){return[p.t[0][0],p.t[0][1]+7]},
  neck:function(p){return[p.t[0][0],p.t[0][1]]},
  head:function(p){return p.h},
  rshoulder:function(p){return[p.r[0][0]+5,p.r[0][1]]},
  lknee:function(p){return p.ll[1]},rknee:function(p){return p.rl[1]},
  lankle:function(p){return p.ll[2]},rankle:function(p){return p.rl[2]},
  hip:function(p){return p.t[2]},
  lthigh:function(p){return mid(p.ll[0],p.ll[1])},rthigh:function(p){return mid(p.rl[0],p.rl[1])},
  torso:function(p){return p.t[1]}
};

/* ---------- one movement per condition. dur = seconds for one loop, frames loop back to the first ---------- */
var M={
 'Back pain':{area:'lower back',dur:6.4,hl:[[A.lowback,9]],f:[REST,
   P({t:[[57,31],[54,48],[50,66]],r:[[57,35],[67,24],[71,10]],l:[[57,35],[48,50],[46,64]]}),REST,
   P({t:[[43,31],[46,48],[50,66]],l:[[43,35],[33,24],[29,10]],r:[[43,35],[52,50],[54,64]]})]},
 'Neck pain':{area:'neck',dur:6,hl:[[A.neck,8]],f:[REST,P({h:[7,-11]}),REST,P({h:[-7,-11]})]},
 'Headaches':{area:'head and temples',dur:5.2,hl:[[A.head,11]],f:[REST,
   P({l:[[50,34],[35,28],[43,17]],r:[[50,34],[65,28],[57,17]]}),
   P({l:[[50,34],[35,27],[43,14]],r:[[50,34],[65,27],[57,14]],h:[0,-12]}),
   P({l:[[50,34],[35,28],[43,17]],r:[[50,34],[65,28],[57,17]]})]},
 'Shoulder pain':{area:'shoulder',dur:6,hl:[[A.rshoulder,8]],f:[REST,
   P({r:[[50,34],[64,34],[78,34]]}),P({r:[[50,34],[60,18],[62,4]]}),REST]},
 'Knee pain':{area:'knees',dur:5.6,hl:[[A.lknee,7],[A.rknee,7]],f:[REST,
   P({t:[[50,42],[50,58],[50,74]],ll:[[50,74],[40,92],[44,110]],rl:[[50,74],[60,92],[56,110]],l:[[50,46],[40,60],[42,72]],r:[[50,46],[60,60],[58,72]]}),REST]},
 'Hip pain':{area:'hips',dur:6.4,hl:[[A.hip,10]],f:[REST,
   P({rl:[[50,66],[61,86],[72,104]],t:[[49,30],[49.5,48],[50,66]]}),REST,
   P({ll:[[50,66],[39,86],[28,104]],t:[[51,30],[50.5,48],[50,66]]})]},
 'Sciatica':{area:'lower back, hip and leg',dur:6,hl:[[A.lowback,8],[A.hip,7],[A.lknee,6],[A.rknee,6]],f:[REST,
   P({rl:[[50,66],[60,76],[56,92]],l:[[50,34],[44,48],[46,58]]}),REST,
   P({ll:[[50,66],[40,76],[44,92]],r:[[50,34],[56,48],[54,58]]})]},
 'Sports injury':{area:'knees and ankles',dur:3.6,hl:[[A.lknee,6],[A.rknee,6],[A.lankle,5],[A.rankle,5]],f:[
   P({t:[[50,29],[50,47],[50,65]],rl:[[50,65],[58,79],[56,95]],l:[[50,33],[44,46],[52,52]],r:[[50,33],[56,46],[46,40]]}),
   P({t:[[50,30],[50,48],[50,66]],l:[[50,34],[42,48],[44,60]],r:[[50,34],[58,48],[56,60]]}),
   P({t:[[50,29],[50,47],[50,65]],ll:[[50,65],[42,79],[44,95]],r:[[50,33],[56,46],[48,52]],l:[[50,33],[44,46],[54,40]]}),
   P({t:[[50,30],[50,48],[50,66]],l:[[50,34],[42,48],[44,60]],r:[[50,34],[58,48],[56,60]]})]},
 'Post-surgery recovery':{area:'the area being rehabilitated',dur:8,hl:[[A.torso,12]],f:[REST,
   P({l:[[50,34],[40,44],[34,54]],r:[[50,34],[60,44],[66,54]],t:[[50,29],[50,47],[50,66]]}),REST]},
 'Poor posture':{area:'upper back and shoulders',dur:6.4,hl:[[A.upback,9]],f:[REST,
   P({l:[[50,34],[38,42],[44,52]],r:[[50,34],[62,42],[56,52]],t:[[50,28],[50,47],[50,66]]}),REST,
   P({l:[[50,34],[38,42],[44,52]],r:[[50,34],[62,42],[56,52]],t:[[50,28],[50,47],[50,66]]})]},
 'Improve strength':{area:'legs, hips and core',dur:5.6,hl:[[A.lthigh,7],[A.rthigh,7],[A.hip,7]],f:[REST,
   P({t:[[50,42],[50,58],[50,74]],ll:[[50,74],[38,92],[44,110]],rl:[[50,74],[62,92],[56,110]],l:[[50,46],[43,56],[48,52]],r:[[50,46],[57,56],[52,52]]}),REST]},
 'Improve flexibility':{area:'back and hamstrings',dur:7.2,hl:[[A.lowback,8],[A.lthigh,6],[A.rthigh,6]],f:[REST,
   P({l:[[50,34],[44,18],[46,2]],r:[[50,34],[56,18],[54,2]],t:[[50,28],[50,47],[50,66]]}),
   P({t:[[50,44],[50,56],[50,66]],h:[0,10],l:[[50,46],[46,76],[44,100]],r:[[50,46],[54,76],[56,100]]}),REST]}
};
var SLUG={'back-pain':'Back pain','neck-pain':'Neck pain','headaches':'Headaches','shoulder-pain':'Shoulder pain','knee-pain':'Knee pain','hip-pain':'Hip pain','sciatica':'Sciatica','sports-injury':'Sports injury'};

/* ---------- drawing ---------- */
function el(n,a,p){var e=document.createElementNS(NS,n),k;for(k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function build(cls){
  var s=el('svg',{viewBox:'0 -10 100 130','aria-hidden':'true',focusable:'false','class':cls});
  el('line',{x1:14,y1:113,x2:86,y2:113,'class':'gnd'},s);
  var hg=el('g',{'class':'hls'},s);
  var g=el('g',{fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round'},s);
  var w=[6,5,5,5,5],paths=w.map(function(x){return el('path',{'stroke-width':x},g)});
  var hd=el('circle',{r:8.5,fill:'currentColor',stroke:'none'},s);
  return{svg:s,paths:paths,hd:hd,hg:hg,hls:[],names:[],list:[],vis:true,cur:REST.slice(),from:REST.slice(),b0:0,mi:0,t0:0};
}
function hlEl(f,i){
  while(f.hls.length<=i){var h=el('circle',{'class':'hl-halo'},f.hg),r=el('circle',{'class':'hl-ring'},f.hg);f.hls.push([h,r])}
  return f.hls[i];
}
function ease(x){return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
function lerp(a,b,w){var o=new Array(a.length),i;for(i=0;i<a.length;i++)o[i]=a[i]+(b[i]-a[i])*w;return o}
function draw(f,a,now){
  var p=unf(a),L=function(q){return'M'+q[0][0].toFixed(1)+' '+q[0][1].toFixed(1)+'L'+q[1][0].toFixed(1)+' '+q[1][1].toFixed(1)+'L'+q[2][0].toFixed(1)+' '+q[2][1].toFixed(1)};
  f.paths[0].setAttribute('d',L(p.t));f.paths[1].setAttribute('d',L(p.l));f.paths[2].setAttribute('d',L(p.r));f.paths[3].setAttribute('d',L(p.ll));f.paths[4].setAttribute('d',L(p.rl));
  f.hd.setAttribute('cx',p.h[0].toFixed(1));f.hd.setAttribute('cy',p.h[1].toFixed(1));
  var i;
  for(i=0;i<f.hls.length;i++){f.hls[i][0].style.display=f.hls[i][1].style.display=i<f.list.length?'':'none'}
  f.list.forEach(function(h,i){
    var pt=h[0](p),e=hlEl(f,i),ph=RM?.3:(now*.8+i*.17)%1;
    e[0].setAttribute('cx',pt[0]);e[0].setAttribute('cy',pt[1]);e[0].setAttribute('r',(h[1]*1.3*(RM?.9:.85+.1*Math.sin(now*3+i))).toFixed(2));
    e[1].setAttribute('cx',pt[0]);e[1].setAttribute('cy',pt[1]);e[1].setAttribute('r',(h[1]*1.3*(.7+.9*ph)).toFixed(2));
    e[1].style.opacity=RM?.6:(.75*(1-ph)).toFixed(2);
  });
  f.cur=a;
}
function frameAt(m,u){var K=m.f.length,s=u/m.dur*K,i=Math.floor(s)%K,x=ease(s-Math.floor(s));return lerp(m.f[i],m.f[(i+1)%K],x)}

/* ---------- per-figure state ---------- */
function setNames(f,names,now){
  f.names=names.filter(function(n){return M[n]});
  var seen={},list=[];
  f.names.forEach(function(n){M[n].hl.forEach(function(h){var k=h[0]+'';if(!seen[k]){seen[k]=1;list.push(h)}})});
  f.list=list.slice(0,6);
  f.from=f.cur.slice();f.b0=now;f.mi=0;f.t0=now;
  if(f.onchange)f.onchange(f);
  if(RM||!f.names.length){if(f.names.length)draw(f,M[f.names[0]].f[1],0);}
}
function tick(f,now){
  if(!f.names.length)return;
  var m=M[f.names[f.mi%f.names.length]],u=now-f.t0;
  if(u>=m.dur){f.mi=(f.mi+1)%f.names.length;f.t0+=m.dur;m=M[f.names[f.mi]];u=now-f.t0;if(u<0||u>=m.dur){f.t0=now;u=0}}
  var a=frameAt(m,u),w=Math.min(1,(now-f.b0)/.7);
  if(w<1)a=lerp(f.from,a,ease(w));
  draw(f,a,now);
}

var figs=[],raf=0;
function loop(){
  raf=0;var now=performance.now()/1000,any=false;
  figs.forEach(function(f){if(f.names.length&&f.vis){any=true;tick(f,now)}});
  if(any&&!RM)raf=requestAnimationFrame(loop);
}
function kick(){if(!RM&&!raf)raf=requestAnimationFrame(loop)}
function register(f){
  figs.push(f);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){f.vis=es[es.length-1].isIntersecting;if(f.vis)kick()}).observe(f.svg);
}
function areas(names){var u=[];names.forEach(function(n){if(M[n]&&u.indexOf(M[n].area)<0)u.push(M[n].area)});return u.join(', ')}

/* ---------- home page: hero figure + figure beside the recommendations ---------- */
var hero=null,box=null;
function initHome(){
  var old=document.querySelector('.copy>.pose-fig');
  if(old){hero=build('pose-fig cond');old.parentNode.insertBefore(hero.svg,old.nextSibling);register(hero);
    hero.onchange=function(f){var on=f.names.length>0;f.svg.classList.toggle('on',on);old.classList.toggle('pf-off',on);
      if(old.pauseAnimations){if(on)old.pauseAnimations();else old.unpauseAnimations()}}}
  var rec=document.querySelector('#goals .rec');
  if(rec){
    var wrap=document.createElement('div');wrap.className='figbox';
    box=build('cfig');
    var cap=document.createElement('p');cap.className='figcap';cap.setAttribute('aria-live','polite');
    wrap.appendChild(box.svg);wrap.appendChild(cap);rec.insertBefore(wrap,rec.firstChild);register(box);
    box.onchange=function(f){var on=f.names.length>0;wrap.classList.toggle('on',on);
      cap.innerHTML=on?'<strong>Highlighting:</strong> '+areas(f.names)+'<br><span>Illustration only, not exercise advice.</span>':''};
  }
}
window.TMSC={set:function(names){var now=performance.now()/1000;[hero,box].forEach(function(f){if(f)setNames(f,names,now)});kick()},moves:M};

/* ---------- condition guide pages ---------- */
function initPage(){
  var file=location.pathname.split('/').pop().replace(/\.html$/,''),name=SLUG[file],ph=document.querySelector('.ph1');
  if(!name||!ph)return;
  var f=build('cfig cfig-page');ph.classList.add('has-fig');ph.appendChild(f.svg);register(f);
  setNames(f,[name],performance.now()/1000);kick();
}

function init(){initHome();initPage()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
