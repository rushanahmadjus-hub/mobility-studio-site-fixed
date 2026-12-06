/* Theme: Auto (follows local sunrise and sunset) / Light / Dark. Saved in localStorage. */
(function(){
var root=document.documentElement,KEY='ms-theme',MODES=['auto','light','dark'];
/* Consent gate: the theme choice and location are only saved if the visitor allowed 'Preferences' (see consent.js). */
function allowed(){try{var o=JSON.parse(localStorage.getItem('ms-consent'));return !!(o&&o.prefs&&o.v&&Date.now()-o.ts<365*864e5)}catch(e){return false}}
function saved(){if(!allowed())return 'auto';try{var v=localStorage.getItem(KEY);return MODES.indexOf(v)>-1?v:'auto'}catch(e){return 'auto'}}
function store(v){if(!allowed())return;try{localStorage.setItem(KEY,v)}catch(e){}}
/* ---- sunrise / sunset (NOAA solar-position maths, computed in the browser) ---- */
var LOC_KEY='ms-loc',D=Math.PI/180;
/* Optional: set the studio's own coordinates here, e.g. {lat:12.97,lng:77.59}, to use them when the visitor's location is unknown. */
var SITE_LOC=null;
var TZ={'Asia/Calcutta':[22.57,88.36],'Asia/Kolkata':[22.57,88.36],'Asia/Dubai':[25.2,55.27],'Asia/Singapore':[1.35,103.82],'Asia/Tokyo':[35.68,139.69],'Asia/Hong_Kong':[22.32,114.17],'Asia/Shanghai':[31.23,121.47],'Asia/Karachi':[24.86,67.01],'Asia/Dhaka':[23.81,90.41],'Asia/Colombo':[6.93,79.86],'Asia/Kathmandu':[27.7,85.32],'Asia/Bangkok':[13.75,100.5],'Asia/Jakarta':[-6.2,106.85],'Asia/Manila':[14.6,120.98],'Asia/Seoul':[37.57,126.98],'Asia/Riyadh':[24.71,46.68],'Asia/Jerusalem':[31.77,35.22],'Europe/London':[51.51,-0.13],'Europe/Dublin':[53.35,-6.26],'Europe/Paris':[48.86,2.35],'Europe/Berlin':[52.52,13.4],'Europe/Madrid':[40.42,-3.7],'Europe/Rome':[41.9,12.5],'Europe/Amsterdam':[52.37,4.9],'Europe/Moscow':[55.76,37.62],'Europe/Istanbul':[41.01,28.98],'Africa/Cairo':[30.04,31.24],'Africa/Lagos':[6.52,3.38],'Africa/Johannesburg':[-26.2,28.05],'Africa/Nairobi':[-1.29,36.82],'America/New_York':[40.71,-74.01],'America/Chicago':[41.88,-87.63],'America/Denver':[39.74,-104.99],'America/Los_Angeles':[34.05,-118.24],'America/Toronto':[43.65,-79.38],'America/Vancouver':[49.28,-123.12],'America/Mexico_City':[19.43,-99.13],'America/Sao_Paulo':[-23.55,-46.63],'America/Argentina/Buenos_Aires':[-34.6,-58.38],'Australia/Sydney':[-33.87,151.21],'Australia/Melbourne':[-37.81,144.96],'Australia/Perth':[-31.95,115.86],'Pacific/Auckland':[-36.85,174.76]};
function loadLoc(){if(!allowed())return null;try{var o=JSON.parse(localStorage.getItem(LOC_KEY));if(o&&isFinite(o.lat)&&isFinite(o.lng))return o}catch(e){}return null}
function saveLoc(o){if(!allowed())return;try{localStorage.setItem(LOC_KEY,JSON.stringify(o))}catch(e){}}
function guessLoc(){
  var z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  if(TZ[z])return{lat:TZ[z][0],lng:TZ[z][1]};
  var off=-new Date().getTimezoneOffset()/60;           /* hours east of UTC */
  return{lat:30,lng:Math.max(-180,Math.min(180,off*15))};
}
function where(){return loadLoc()||SITE_LOC||guessLoc()}
function sunElevation(ms,lat,lng){
  var jd=ms/86400000+2440587.5,T=(jd-2451545)/36525;
  var L0=(280.46646+T*(36000.76983+0.0003032*T))%360,M=357.52911+T*(35999.05029-0.0001537*T),e=0.016708634-T*(0.000042037+1.267e-7*T);
  var Mr=M*D,C=Math.sin(Mr)*(1.914602-T*(0.004817+1.4e-5*T))+Math.sin(2*Mr)*(0.019993-0.000101*T)+Math.sin(3*Mr)*0.000289;
  var om=125.04-1934.136*T,lam=(L0+C-0.00569-0.00478*Math.sin(om*D))*D;
  var eps=(23+(26+(21.448-T*(46.815+T*(0.00059-T*0.001813)))/60)/60+0.00256*Math.cos(om*D))*D;
  var decl=Math.asin(Math.sin(eps)*Math.sin(lam));
  var y=Math.pow(Math.tan(eps/2),2),L0r=L0*D;
  var eq=4/D*(y*Math.sin(2*L0r)-2*e*Math.sin(Mr)+4*e*y*Math.sin(Mr)*Math.cos(2*L0r)-0.5*y*y*Math.sin(4*L0r)-1.25*e*e*Math.sin(2*Mr));
  var utcMin=((ms/60000)%1440+1440)%1440,tst=((utcMin+eq+4*lng)%1440+1440)%1440,H=(tst/4-180)*D,la=lat*D;
  var cz=Math.sin(la)*Math.sin(decl)+Math.cos(la)*Math.cos(decl)*Math.cos(H);
  return 90-Math.acos(Math.max(-1,Math.min(1,cz)))/D;
}
function byTime(){var l=where();return sunElevation(Date.now(),l.lat,l.lng)>-0.833?'light':'dark'}  /* light between sunrise and sunset */
function askLocation(cb){
  if(!allowed()||!navigator.geolocation)return;
  navigator.geolocation.getCurrentPosition(function(p){saveLoc({lat:p.coords.latitude,lng:p.coords.longitude});cb&&cb()},function(){},{maximumAge:864e5,timeout:8000});
}
/* use precise location silently if the visitor has already allowed it */
try{if(allowed()&&!loadLoc()&&navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'geolocation'}).then(function(r){if(r.state==='granted')askLocation(function(){apply(root.getAttribute('data-theme-mode')||'auto')})})}catch(e){}
function apply(mode){
  var eff=mode==='auto'?byTime():mode;
  root.setAttribute('data-theme',eff);root.setAttribute('data-theme-mode',mode);
  var m=document.querySelector('meta[name="theme-color"]');
  if(m)m.setAttribute('content',eff==='dark'?'#232321':'#efeadc');
  var b=document.getElementById('theme-toggle');
  if(b){
    var label={auto:'Auto',light:'Light',dark:'Dark'}[mode];
    b.querySelector('.tt').textContent=label;
    b.setAttribute('aria-label','Theme: '+label+(mode==='auto'?' ('+eff+' now)':'')+'. Activate to change.');
    b.setAttribute('data-mode',mode);
  }
}
apply(saved());
var ICON='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var ICONS={
  auto:ICON+'<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
  light:ICON+'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  dark:ICON+'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
};
document.addEventListener('DOMContentLoaded',function(){
  var bar=document.querySelector('header .bar');if(!bar)return;
  var b=document.createElement('button');b.type='button';b.id='theme-toggle';b.className='theme-toggle';
  b.innerHTML='<span class="ti"></span><span class="tt"></span>';
  var anchor=bar.querySelector('.menu');
  bar.insertBefore(b,anchor||bar.querySelector('.btn'));
  function paint(){apply(root.getAttribute('data-theme-mode')||'auto');b.querySelector('.ti').innerHTML=ICONS[b.getAttribute('data-mode')]}
  b.addEventListener('click',function(){
    var cur=root.getAttribute('data-theme-mode')||'auto';
    var next=MODES[(MODES.indexOf(cur)+1)%MODES.length];store(next);apply(next);paint();
    var ic=b.querySelector('.ti');ic.classList.remove('spin');void ic.offsetWidth;ic.classList.add('spin');
    if(next==='auto'&&!loadLoc())askLocation(function(){apply('auto');paint()});
  });
  paint();
  document.addEventListener('tms-consent',function(){
    /* Preferences withdrawn: forget saved theme, fall back to Auto (time-zone estimate). Granted: keep the current look and save it. */
    if(allowed()){store(root.getAttribute('data-theme-mode')||'auto')}else{apply('auto')}
    paint();
  });
  setInterval(function(){if((root.getAttribute('data-theme-mode')||'auto')==='auto'){apply('auto');paint()}},60000);
});
})();
