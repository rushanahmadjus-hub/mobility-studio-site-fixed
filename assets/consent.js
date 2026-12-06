/* Consent and privacy choices: DPDP Act 2023 (India) + GDPR / ePrivacy.
   - Nothing optional is stored until the visitor chooses. Accept and Reject have equal prominence.
   - Global Privacy Control / Do Not Track are treated as "reject optional".
   - Choice is stored in localStorage under 'ms-consent' (a strictly necessary record of the choice itself),
     can be changed or withdrawn at any time from the "Privacy choices" tab, and is re-requested after 12 months
     or when NOTICE_VERSION changes.
   - Optional category today: Preferences (theme choice, approximate location for sunrise/sunset).
     There are no analytics or advertising tools on this site. If you add any later, register it with
     TMS.consent.on('analytics', fn) and add a toggle to CATS below. */
(function(){
var KEY='ms-consent',NOTICE_VERSION='1.1',MAX_AGE=365*864e5;
var CONTACT='rushan@themobilitystudio.com';
var root=document.documentElement;
var TMS=window.TMS=window.TMS||{};

/* ---- categories ----------------------------------------------------------- */
var CATS=[
 {id:'necessary',required:true},
 {id:'prefs',required:false}
];

/* ---- text (English + Hindi: DPDP Rules require notice in English or an Eighth Schedule language) ---- */
var T={
 en:{
  lang:'English',tab:'Privacy choices',
  title:'Your privacy choices',
  intro:'We use only a small amount of storage on your device to make this site work and to remember your preferences. We do not use advertising or analytics cookies and we do not track you across other websites. Choose what you are comfortable with. You can change this at any time.',
  accept:'Accept all',reject:'Reject optional',save:'Save my choices',manage:'Choose',close:'Close',
  tabs:['Cookies and storage','Your data rights'],
  nec:'Strictly necessary',necD:'Remembers your privacy choice and, within a single browser tab, the goals or reason you picked so the booking form can be pre-filled. Needed for the site to work, so it cannot be switched off. Cleared when you close the tab (the privacy choice itself is kept for up to 12 months).',
  pref:'Preferences',prefD:'Saves your light, dark or auto display setting, and, if your browser allows, your approximate location so that Auto mode can follow local sunrise and sunset. Your location stays on your device and is never sent to us. If this is off, the site uses your time zone to estimate and forgets your theme when you leave.',
  always:'Always on',on:'On',off:'Off',
  adv:'Analytics and advertising',advD:'Not used on this site. If this ever changes, we will ask you first.',
  status:'Your current choice: ',stNone:'not yet made',stAll:'all optional storage allowed',stNo:'optional storage rejected',stCustom:'custom',
  recorded:'Recorded on ',ver:'(notice version ',
  gpc:'Your browser is sending a Global Privacy Control or Do Not Track signal, so optional storage is off by default.',
  withdrawn:'Saved. You can change this any time from the "Privacy choices" tab.',
  rightsIntro:'Under the Digital Personal Data Protection Act, 2023 (India) and, where it applies, the GDPR, you can ask us to do the following. Select an option to open a ready-made email to the studio. We respond within the timelines set by law (and aim to acknowledge within 30 days).',
  rights:[
   ['Get a summary of my data','Access request','Please give me a summary of the personal data The Mobility Studio holds about me and how it is being processed.'],
   ['Correct or update my data','Correction request','Please correct or update the personal data you hold about me. Details of what to change: '],
   ['Erase my data','Erasure request','Please erase the personal data you hold about me, unless you are legally required to keep it.'],
   ['Withdraw my consent','Withdrawal of consent','I withdraw my consent for the processing of my personal data. Please stop processing it for the relevant purpose and erase it unless the law requires you to keep it.'],
   ['Nominate someone','Nomination request','I wish to nominate another person to exercise my rights in the event of my death or incapacity. Nominee name and contact: '],
   ['Raise a grievance','Grievance','I would like to raise a grievance about how my personal data is handled. Details: ']
  ],
  rightsNote:'Please write from the email address or phone number you used with us so we can confirm it is you. We may ask for proof of identity.',
  more:'Read the full privacy notice',gov:'If you are not satisfied, you may complain to the Data Protection Board of India, or, if you are in the EU/UK, to your local data protection authority.',
  label:'Privacy and cookie consent',
  bannerTitle:'Your privacy matters'
 },
 hi:{
  lang:'हिन्दी',tab:'गोपनीयता विकल्प',
  title:'आपके गोपनीयता विकल्प',
  intro:'यह साइट चलाने और आपकी पसंद याद रखने के लिए हम आपके डिवाइस पर थोड़ी-सी जानकारी सहेजते हैं। हम विज्ञापन या एनालिटिक्स कुकीज़ का उपयोग नहीं करते और अन्य वेबसाइटों पर आपको ट्रैक नहीं करते। जो आपको ठीक लगे वह चुनें। आप इसे कभी भी बदल सकते हैं।',
  accept:'सभी स्वीकार करें',reject:'वैकल्पिक अस्वीकार करें',save:'मेरे विकल्प सहेजें',manage:'चुनें',close:'बंद करें',
  tabs:['कुकीज़ और स्टोरेज','आपके डेटा अधिकार'],
  nec:'अत्यावश्यक',necD:'आपका गोपनीयता विकल्प याद रखता है और एक ही ब्राउज़र टैब में आपके चुने हुए लक्ष्य या कारण, ताकि बुकिंग फ़ॉर्म पहले से भरा जा सके। साइट के काम करने के लिए ज़रूरी है, इसलिए बंद नहीं किया जा सकता। टैब बंद करने पर हट जाता है (गोपनीयता विकल्प 12 महीने तक रखा जाता है)।',
  pref:'पसंद',prefD:'आपकी लाइट, डार्क या ऑटो डिस्प्ले सेटिंग सहेजता है और, यदि आपका ब्राउज़र अनुमति दे, तो आपका अनुमानित स्थान, ताकि ऑटो मोड स्थानीय सूर्योदय और सूर्यास्त के अनुसार चले। आपका स्थान आपके डिवाइस पर ही रहता है और हमें कभी नहीं भेजा जाता। बंद होने पर साइट आपके टाइम ज़ोन से अनुमान लगाती है और थीम याद नहीं रखती।',
  always:'हमेशा चालू',on:'चालू',off:'बंद',
  adv:'एनालिटिक्स और विज्ञापन',advD:'इस साइट पर उपयोग नहीं होता। भविष्य में ऐसा हुआ तो पहले आपसे पूछेंगे।',
  status:'आपका वर्तमान विकल्प: ',stNone:'अभी चुना नहीं गया',stAll:'सभी वैकल्पिक स्टोरेज की अनुमति',stNo:'वैकल्पिक स्टोरेज अस्वीकृत',stCustom:'अनुकूलित',
  recorded:'दर्ज किया गया: ',ver:'(सूचना संस्करण ',
  gpc:'आपका ब्राउज़र Global Privacy Control या Do Not Track संकेत भेज रहा है, इसलिए वैकल्पिक स्टोरेज डिफ़ॉल्ट रूप से बंद है।',
  withdrawn:'सहेजा गया। आप इसे कभी भी "गोपनीयता विकल्प" टैब से बदल सकते हैं।',
  rightsIntro:'डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 (भारत) और जहाँ लागू हो वहाँ GDPR के अंतर्गत आप हमसे निम्न अनुरोध कर सकते हैं। किसी विकल्प पर क्लिक करने पर स्टूडियो के लिए तैयार ईमेल खुलेगा। हम कानून द्वारा तय समय-सीमा में उत्तर देते हैं (और 30 दिनों के भीतर पावती देने का प्रयास करते हैं)।',
  rights:[
   ['मेरे डेटा का सारांश पाएँ','Access request','कृपया मुझे उस व्यक्तिगत डेटा का सारांश दें जो The Mobility Studio के पास मेरे बारे में है और उसका उपयोग कैसे हो रहा है।'],
   ['मेरा डेटा सुधारें या अपडेट करें','Correction request','कृपया मेरे बारे में आपके पास मौजूद व्यक्तिगत डेटा सुधारें या अपडेट करें। क्या बदलना है: '],
   ['मेरा डेटा मिटाएँ','Erasure request','कृपया मेरे बारे में आपके पास मौजूद व्यक्तिगत डेटा मिटा दें, जब तक कि कानूनन उसे रखना आवश्यक न हो।'],
   ['मेरी सहमति वापस लें','Withdrawal of consent','मैं अपने व्यक्तिगत डेटा के प्रसंस्करण के लिए अपनी सहमति वापस लेता/लेती हूँ। कृपया संबंधित उद्देश्य के लिए इसे प्रसंस्कृत करना बंद करें और कानूनन आवश्यक न होने पर इसे मिटा दें।'],
   ['किसी को नामित करें','Nomination request','मैं अपनी मृत्यु या अक्षमता की स्थिति में अपने अधिकारों के प्रयोग के लिए किसी अन्य व्यक्ति को नामित करना चाहता/चाहती हूँ। नामित व्यक्ति का नाम और संपर्क: '],
   ['शिकायत दर्ज करें','Grievance','मैं अपने व्यक्तिगत डेटा के संचालन के बारे में शिकायत दर्ज करना चाहता/चाहती हूँ। विवरण: ']
  ],
  rightsNote:'कृपया उसी ईमेल पते या फ़ोन नंबर से लिखें जो आपने हमें दिया था, ताकि हम आपकी पहचान की पुष्टि कर सकें। हम पहचान का प्रमाण माँग सकते हैं।',
  more:'पूरी गोपनीयता सूचना पढ़ें',gov:'यदि आप संतुष्ट नहीं हैं, तो आप भारतीय डेटा संरक्षण बोर्ड में शिकायत कर सकते हैं, या EU/UK में होने पर अपने स्थानीय डेटा संरक्षण प्राधिकरण में।',
  label:'गोपनीयता और कुकी सहमति',
  bannerTitle:'आपकी गोपनीयता महत्वपूर्ण है'
 }
};

/* ---- state ------------------------------------------------------------------ */
function gpc(){try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'}catch(e){return false}}
function read(){
  try{
    var o=JSON.parse(localStorage.getItem(KEY));
    if(!o||typeof o!=='object')return null;
    if(o.v!==NOTICE_VERSION||!o.ts||Date.now()-o.ts>MAX_AGE)return null;
    return o;
  }catch(e){return null}
}
function write(prefs){
  var o={v:NOTICE_VERSION,ts:Date.now(),necessary:true,prefs:!!prefs,gpc:gpc()};
  try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}
  state=o;return o;
}
var state=read();
var listeners={};
function lang(){var l=null;try{l=localStorage.getItem('ms-consent-lang')}catch(e){}
  if(l&&T[l])return l;
  return /^hi\b/i.test(navigator.language||'')?'hi':'en'}
var L=lang();

/* ---- public API (also used by theme.js through the 'tms-consent' event) ---- */
TMS.consent={
  get:function(c){if(c==='necessary')return true;return !!(state&&state[c])},
  decided:function(){return !!state},
  open:function(){openPanel()},
  on:function(c,fn){(listeners[c]=listeners[c]||[]).push(fn);if(TMS.consent.get(c))try{fn(true)}catch(e){}}
};
function emit(){
  CATS.forEach(function(c){if(c.required)return;(listeners[c.id]||[]).forEach(function(fn){try{fn(TMS.consent.get(c.id))}catch(e){}})});
  try{document.dispatchEvent(new CustomEvent('tms-consent',{detail:{prefs:TMS.consent.get('prefs')}}))}catch(e){}
}
/* when preferences are not allowed, erase what they stored */
function purge(){
  try{localStorage.removeItem('ms-theme');localStorage.removeItem('ms-loc')}catch(e){}
}
function apply(prefs){
  write(prefs);
  if(!prefs)purge();
  emit();
}

/* ---- DOM helpers ------------------------------------------------------------- */
function el(tag,attrs,html){var e=document.createElement(tag);if(attrs)for(var k in attrs)e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var banner,panel,tabBtn,lastFocus,live;
var base=(function(){var s=document.querySelector('script[src$="consent.js"]');return s?s.getAttribute('src').replace(/assets\/consent\.js$/,''):''})();
var privacyHref=base+'privacy.html';

/* ---- floating tab ---------------------------------------------------------------- */
function buildTab(){
  tabBtn=el('button',{type:'button',class:'cx-tab','aria-haspopup':'dialog'},'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg><span></span>');
  tabBtn.addEventListener('click',openPanel);
  document.body.appendChild(tabBtn);
  live=el('div',{class:'cx-live',role:'status','aria-live':'polite'});document.body.appendChild(live);
}

/* ---- banner (first visit) ----------------------------------------------------------- */
function buildBanner(){
  var t=T[L];
  banner=el('div',{class:'cx-banner glass',role:'dialog','aria-modal':'false','aria-labelledby':'cx-bt','aria-describedby':'cx-bd'});
  banner.innerHTML='<h2 id="cx-bt" class="cx-h">'+t.bannerTitle+'</h2><p id="cx-bd">'+t.intro+' <a href="'+privacyHref+'">'+t.more+'</a>.</p>'+
   '<div class="cx-row"><button type="button" class="btn cx-btn" data-a="accept">'+t.accept+'</button><button type="button" class="btn cx-btn" data-a="reject">'+t.reject+'</button><button type="button" class="cx-link" data-a="manage">'+t.manage+'</button></div>'+
   '<button type="button" class="cx-lang" data-a="lang"></button>';
  banner.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a');
    if(a==='accept'){apply(true);hideBanner(true)}
    else if(a==='reject'){apply(false);hideBanner(true)}
    else if(a==='manage'){openPanel()}
    else if(a==='lang'){toggleLang()}
  });
  document.body.appendChild(banner);
  paintBanner();
}
function paintBanner(){
  if(!banner)return;var t=T[L];
  banner.querySelector('#cx-bt').textContent=t.bannerTitle;
  banner.querySelector('#cx-bd').innerHTML=t.intro+' <a href="'+privacyHref+'">'+t.more+'</a>.';
  var bs=banner.querySelectorAll('.cx-btn');bs[0].textContent=t.accept;bs[1].textContent=t.reject;
  banner.querySelector('.cx-link').textContent=t.manage;
  banner.querySelector('.cx-lang').textContent=T[L==='en'?'hi':'en'].lang;
  banner.querySelector('.cx-lang').setAttribute('lang',L==='en'?'hi':'en');
  banner.setAttribute('aria-label',t.label);
}
function hideBanner(announce){
  if(banner){banner.remove();banner=null}
  if(announce&&live){live.textContent=T[L].withdrawn}
  if(tabBtn)tabBtn.focus();
}
function toggleLang(){
  L=L==='en'?'hi':'en';try{localStorage.setItem('ms-consent-lang',L)}catch(e){}
  paintBanner();paintTab();if(panel)renderPanel();
}
function paintTab(){if(tabBtn){tabBtn.querySelector('span').textContent=T[L].tab;tabBtn.setAttribute('aria-label',T[L].tab)}}

/* ---- panel ---------------------------------------------------------------------------- */
var panelTab=0,draftPrefs=false;
function openPanel(){
  if(panel){return}
  lastFocus=document.activeElement;
  draftPrefs=state?!!state.prefs:false;panelTab=0;
  panel=el('div',{class:'cx-overlay'});
  panel.addEventListener('mousedown',function(e){if(e.target===panel)closePanel()});
  document.body.appendChild(panel);
  root.classList.add('cx-lock');
  renderPanel();
  var f=panel.querySelector('[role="tab"][aria-selected="true"]');if(f)f.focus();
}
function closePanel(){
  if(!panel)return;panel.remove();panel=null;root.classList.remove('cx-lock');
  var back=(lastFocus&&document.contains(lastFocus))?lastFocus:tabBtn;if(back&&back.focus)back.focus();
}
function trap(e){
  if(e.key==='Escape'){e.preventDefault();closePanel();return}
  if(e.key!=='Tab')return;
  var f=[].filter.call(panel.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]'),function(n){return n.offsetParent!==null});
  if(!f.length)return;var a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
  else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
}
function stText(t){
  if(!state)return t.stNone;
  return state.prefs?t.stAll:t.stNo;
}
function renderPanel(){
  var t=T[L],keepFocus=document.activeElement&&document.activeElement.getAttribute&&document.activeElement.getAttribute('data-f');
  var h='<div class="cx-dlg glass" role="dialog" aria-modal="true" aria-labelledby="cx-t" lang="'+L+'">';
  h+='<div class="cx-top"><h2 id="cx-t" class="cx-h">'+t.title+'</h2><div class="cx-top-r"><button type="button" class="cx-lang" data-a="lang" lang="'+(L==='en'?'hi':'en')+'">'+T[L==='en'?'hi':'en'].lang+'</button><button type="button" class="cx-x" data-a="close" aria-label="'+t.close+'">&times;</button></div></div>';
  h+='<div class="cx-tabs" role="tablist" aria-label="'+t.title+'">';
  t.tabs.forEach(function(n,i){h+='<button type="button" role="tab" id="cxt'+i+'" aria-controls="cxp'+i+'" aria-selected="'+(panelTab===i)+'" tabindex="'+(panelTab===i?0:-1)+'" data-a="tab" data-i="'+i+'">'+n+'</button>'});
  h+='</div>';
  /* tab 0 */
  h+='<div class="cx-pane" role="tabpanel" id="cxp0" aria-labelledby="cxt0"'+(panelTab===0?'':' hidden')+'>';
  h+='<p>'+t.intro+'</p>';
  if(gpc())h+='<p class="cx-gpc">'+t.gpc+'</p>';
  h+='<p class="cx-st"><strong>'+t.status+'</strong>'+stText(t)+(state?'. '+t.recorded+new Date(state.ts).toLocaleDateString(L==='hi'?'hi-IN':'en-IN',{day:'numeric',month:'long',year:'numeric'})+' '+t.ver+state.v+').':'.')+'</p>';
  h+=cat('necessary',t.nec,t.necD,true,true);
  h+=cat('prefs',t.pref,t.prefD,draftPrefs,false);
  h+='<div class="cx-cat cx-na"><div class="cx-ch"><h3>'+t.adv+'</h3><span class="cx-pill">'+t.off+'</span></div><p>'+t.advD+'</p></div>';
  h+='<div class="cx-row cx-sticky"><button type="button" class="btn cx-btn" data-a="pAccept">'+t.accept+'</button><button type="button" class="btn cx-btn" data-a="pReject">'+t.reject+'</button><button type="button" class="btn cx-btn cx-save" data-a="pSave">'+t.save+'</button></div>';
  h+='<p class="cx-more"><a href="'+privacyHref+'">'+t.more+'</a></p></div>';
  /* tab 1 */
  h+='<div class="cx-pane" role="tabpanel" id="cxp1" aria-labelledby="cxt1"'+(panelTab===1?'':' hidden')+'>';
  h+='<p>'+t.rightsIntro+'</p><ul class="cx-rights">';
  t.rights.forEach(function(r,i){
    var href='mailto:'+CONTACT+'?subject='+encodeURIComponent('Privacy: '+r[1])+'&body='+encodeURIComponent(r[2]+'\n\n');
    h+='<li><a class="cx-r" href="'+href+'"><span>'+esc(r[0])+'</span><span aria-hidden="true">&rarr;</span></a></li>';
  });
  h+='</ul><p class="note">'+t.rightsNote+'</p><p class="note">'+t.gov+'</p><p class="cx-more"><a href="'+privacyHref+'">'+t.more+'</a></p></div>';
  h+='</div>';
  panel.innerHTML=h;
  panel.onclick=function(e){
    var b=e.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a');
    if(a==='close')closePanel();
    else if(a==='lang')toggleLang();
    else if(a==='tab'){panelTab=+b.getAttribute('data-i');renderPanel();var s=panel.querySelector('[role="tab"][aria-selected="true"]');if(s)s.focus()}
    else if(a==='pAccept'){apply(true);saved()}
    else if(a==='pReject'){apply(false);saved()}
    else if(a==='pSave'){apply(draftPrefs);saved()}
  };
  panel.onchange=function(e){if(e.target.id==='cx-prefs'){draftPrefs=e.target.checked;var s=panel.querySelector('.cx-sw-t');if(s)s.textContent=draftPrefs?t.on:t.off}};
  panel.onkeydown=function(e){
    if(e.target.getAttribute&&e.target.getAttribute('role')==='tab'&&(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Home'||e.key==='End')){
      e.preventDefault();var n=e.key==='Home'?0:e.key==='End'?1:1-panelTab;panelTab=n;renderPanel();var s=panel.querySelector('[role="tab"][aria-selected="true"]');if(s)s.focus();
    }else trap(e);
  };
}
function cat(id,name,desc,on,locked){
  var t=T[L];
  var sw=locked?'<span class="cx-pill">'+t.always+'</span>':
   '<label class="cx-sw" for="cx-'+id+'"><input type="checkbox" id="cx-'+id+'"'+(on?' checked':'')+'><span class="cx-knob" aria-hidden="true"></span><span class="cx-sw-t">'+(on?t.on:t.off)+'</span></label>';
  return '<div class="cx-cat"><div class="cx-ch"><h3>'+name+'</h3>'+sw+'</div><p>'+desc+'</p></div>';
}
function saved(){
  if(live)live.textContent=T[L].withdrawn;
  if(banner)hideBanner(false);
  closePanel();
}

/* ---- boot -------------------------------------------------------------------------------- */
function boot(){
  buildTab();paintTab();
  if(!state){
    /* GPC / DNT: optional storage stays off until the visitor opts in; still show the banner so they can. */
    buildBanner();
  }
  /* footer link */
  var fl=document.querySelectorAll('[data-cx-open]');
  [].forEach.call(fl,function(a){a.addEventListener('click',function(e){e.preventDefault();openPanel()})});
  /* open via #privacy-choices */
  if(location.hash==='#privacy-choices')openPanel();
  window.addEventListener('hashchange',function(){if(location.hash==='#privacy-choices')openPanel()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
