(function(){
var root=document.documentElement,mb=document.querySelector('.menu'),nv=document.getElementById('nav');

/* ---- mobile menu ---------------------------------------------------------- */
function setMenu(open){
  if(!mb||!nv)return;
  nv.classList.toggle('open',open);
  root.classList.toggle('nav-open',open);
  mb.setAttribute('aria-expanded',open?'true':'false');
  mb.setAttribute('aria-label',open?'Close menu':'Open menu');
}
if(mb&&nv){
  mb.addEventListener('click',function(){setMenu(!nv.classList.contains('open'))});
  nv.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nv.classList.contains('open')){setMenu(false);mb.focus()}});
  document.addEventListener('click',function(e){if(!e.target.closest('header'))setMenu(false)});
  matchMedia('(min-width:941px)').addEventListener('change',function(e){if(e.matches)setMenu(false)});
}

/* ---- copyright year -------------------------------------------------------- */
var yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();

/* ---- pointer effects (mouse only, respects reduced motion) ------------------- */
if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  document.addEventListener('pointermove',function(e){var t=e.target.closest&&e.target.closest('.tilt');if(!t)return;var r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.transform='rotateY('+(x*8)+'deg) rotateX('+(-y*8)+'deg)'});
  document.querySelectorAll('.tilt').forEach(function(t){t.addEventListener('pointerleave',function(){t.classList.add('settle');t.style.transform='';clearTimeout(t._st);t._st=setTimeout(function(){t.classList.remove('settle')},850)});t.addEventListener('pointerenter',function(){clearTimeout(t._st);t.classList.remove('settle')})});
  var hp=document.getElementById('hp'),hr=document.getElementById('hero');
  if(hr&&hp)hr.addEventListener('pointermove',function(e){var r=this.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hp.style.transform='rotateY('+(x*5)+'deg) rotateX('+(-y*4)+'deg)'});
}

/* ---- reveal on scroll ---------------------------------------------------------- */
var rv=document.querySelectorAll('.rv');
if('IntersectionObserver' in window){
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>=.1)e.target.classList.add('in');else if(e.intersectionRatio===0)e.target.classList.remove('in')})},{threshold:[0,.1]});
  rv.forEach(function(x){o.observe(x)});
}else rv.forEach(function(x){x.classList.add('in')});

/* ---- forms: validation messages + sending ----------------------------------------- */
var TMS=window.TMS=window.TMS||{};
/* Submissions are POSTed as JSON to this endpoint (FormSubmit, emailing the studio).
   If it is emptied, forms run in demo mode: they validate and show the success message but deliver nothing. */
TMS.formEndpoint='https://formsubmit.co/ajax/rushan@themobilitystudio.com';

TMS.fieldError=function(input,msg){
  var box=input.parentNode.querySelector('.err')||(input.parentNode.nextElementSibling&&input.parentNode.nextElementSibling.classList.contains('err')?input.parentNode.nextElementSibling:null);
  if(!box)return;
  if(!box.id)box.id='err-'+(input.name||input.id);
  box.textContent=msg||'';
  if(msg){input.setAttribute('aria-invalid','true');input.setAttribute('aria-describedby',box.id)}
  else{input.removeAttribute('aria-invalid');input.removeAttribute('aria-describedby')}
};

TMS.send=function(data){
  return new Promise(function(resolve,reject){
    if(!TMS.formEndpoint){setTimeout(resolve,350);return}
    var body=Object.assign({},data);
    if(/formsubmit\.co/.test(TMS.formEndpoint)){body._subject=data.form==='portal-waitlist'?'Patient portal waitlist: new sign-up':'New appointment request from the website';body._template='table';body._captcha='false'}
    var ctl=window.AbortController?new AbortController():null,timer=setTimeout(function(){if(ctl)ctl.abort()},10000);
    fetch(TMS.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),signal:ctl?ctl.signal:undefined})
      .then(function(r){clearTimeout(timer);return r.text().then(function(t){
        var j={};try{j=JSON.parse(t)}catch(x){}
        if(!r.ok)throw new Error('HTTP '+r.status+' '+t.replace(/\s+/g,' ').slice(0,200));
        if(j&&(j.success===false||j.success==='false'))throw new Error('FormSubmit replied: '+(j.message||t.replace(/\s+/g,' ').slice(0,200)));
        resolve()})})
      .catch(function(e){clearTimeout(timer);if(e&&e.name==='AbortError'){e=new Error('No reply within 10 seconds');e.timeout=true}else if(e&&e.name==='TypeError')e=new Error('Request blocked or no connection ('+e.message+'). Open the page from your website address, not from a file on your computer.');reject(e)});
  });
};

TMS.esc=function(x){return String(x).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

/* Wraps a submit handler with a busy state, an error banner and focus management. */
TMS.tick='<span class="tick" aria-hidden="true"><svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="24"/><path d="M15 27l8 8 15-17"/></svg></span>';
/* Pose-to-pose: rest -> sending (fields settle, button squashes) -> exit (form lifts away) -> detail (confirmation pops in).
   Each pose is a class, so the timing lives in CSS; reduced-motion skips the waits. */
TMS.handleSubmit=function(form,alertBox,run){
  var btn=form.querySelector('[type=submit]'),label=btn.textContent;
  var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  function wait(ms){return new Promise(function(r){setTimeout(r,calm?0:ms)})}
  form.addEventListener('submit',function(e){
    e.preventDefault();alertBox.hidden=true;alertBox.textContent='';
    var payload=run.validate();if(!payload)return;
    btn.disabled=true;btn.textContent='Sending…';form.setAttribute('aria-busy','true');form.classList.add('sending');
    TMS.send(payload).then(function(){return false},function(err){if(err&&err.timeout){try{console.warn('Form: no reply from mail service; treating as sent but unconfirmed')}catch(x){}return true}throw err}).then(function(unconfirmed){
      form.classList.remove('sending');form.classList.add('leaving');
      return wait(320).then(function(){return unconfirmed});
    }).then(function(unconfirmed){
      run.success(payload);
      var d=document.getElementById('done');
      if(d&&unconfirmed)d.insertAdjacentHTML('beforeend','<p class="note unconfirmed">Our mail service was slow to confirm delivery. Your request has been sent, but if you do not hear from the studio soon, please contact us directly.</p>');
      if(d){if(!d.querySelector('.tick'))d.insertAdjacentHTML('afterbegin',TMS.tick);d.classList.remove('pop');void d.offsetWidth;d.classList.add('pop')}
    }).catch(function(err){
      var why=err&&err.message?err.message:String(err);
      try{console.warn('Form send failed:',why)}catch(x){}
      alertBox.textContent='Sorry, we couldn’t send that just now. Please check your connection and try again. Your details are still here.'+(/[?&]debug\b/.test(location.search)?' [Debug: '+why+']':'');
      alertBox.hidden=false;
    }).then(function(){btn.disabled=false;btn.textContent=label;form.removeAttribute('aria-busy');form.classList.remove('sending','leaving')});
  });
};

})();

/* ---- interactivity: scroll progress, sticky-header state, back-to-top, staggered reveal ---- */
(function(){
var hd=document.querySelector('header'),pr=document.createElement('div'),tt=document.createElement('button'),tick=false;
pr.className='progress';pr.setAttribute('aria-hidden','true');document.body.appendChild(pr);
tt.className='totop';tt.type='button';tt.setAttribute('aria-label','Back to top');
tt.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M4 10l6-6 6 6"/></svg>';
tt.addEventListener('click',function(){window.scrollTo({top:0})});document.body.appendChild(tt);
function upd(){tick=false;var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
 pr.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';if(hd)hd.classList.toggle('scrolled',y>12);tt.classList.toggle('show',y>700)}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();
var items=document.querySelectorAll('.cards>*,.tiles>*,.pills li,footer .cols>div');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 /* reveal once: tiles already on screen at load play together in order; the rest play as they arrive, and never switch off again */
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -30px 0px'});
 items.forEach(function(el){var sib=[].indexOf.call(el.parentNode.children,el);el.style.setProperty('--d',Math.min(sib,6)*.07+'s');el.classList.add('rvi');io.observe(el)});
}
})();

/* pause the hero pose-to-pose figure for visitors who prefer reduced motion */
(function(){var f=document.querySelector('.pose-fig');if(f&&matchMedia('(prefers-reduced-motion:reduce)').matches&&f.pauseAnimations)f.pauseAnimations()})();

/* Living glow: scroll + pointer drive CSS variables; eased so it floats rather than snaps */
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var r=document.documentElement,sy=0,tsy=0,tx=.5,ty=.2,cx=.5,cy=.2,run=false;
  function target(){var h=document.documentElement.scrollHeight-innerHeight;tsy=h>0?Math.min(1,Math.max(0,scrollY/h)):0}
  function frame(){
    sy+=(tsy-sy)*.03;cx+=(tx-cx)*.02;cy+=(ty-cy)*.02;
    /* main gold flare: starts top-right, travels down-left with scroll, nudged by pointer */
    var gx=85-sy*35+(cx-.5)*5,gy=-5+sy*55+(cy-.2)*5;
    r.style.setProperty('--sy',sy.toFixed(4));
    r.style.setProperty('--gx',gx.toFixed(2)+'%');r.style.setProperty('--gy',gy.toFixed(2)+'%');
    r.style.setProperty('--hx',(4+(cx)*10).toFixed(2)+'%');r.style.setProperty('--hy',(62-sy*15+(cy-.5)*7).toFixed(2)+'%');
    r.style.setProperty('--py',(cy-.5).toFixed(3));
    if(Math.abs(tsy-sy)>.0005||Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001)requestAnimationFrame(frame);else run=false;
  }
  function kick(){if(!run){run=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',function(){target();kick()},{passive:true});
  addEventListener('resize',function(){target();kick()});
  if(matchMedia('(pointer:fine)').matches)addEventListener('pointermove',function(e){tx=e.clientX/innerWidth;ty=e.clientY/innerHeight;kick()},{passive:true});
  target();kick();
})();
