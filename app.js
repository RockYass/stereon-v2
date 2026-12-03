(function(){
'use strict';
var S=window.STEREON_STATIONS||[];
var $=function(i){return document.getElementById(i)};
var aud=$('aud'),cur=0,playing=false;
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

// Reloj
function tick(){$('clockEl').textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:false})}
tick();setInterval(tick,5000);

// Visualizador
for(var i=0;i<24;i++){var b=document.createElement('div');b.className='vb paused';$('viz').appendChild(b)}
function bars(on){document.querySelectorAll('.vb').forEach(function(b){b.classList.toggle('paused',!on)})}


// Visualizador real (Web Audio). Solo se activa si el stream permite CORS; si no, queda la animacion simple.
var AC=window.AudioContext||window.webkitAudioContext,ctx=null,an=null,vizReal=false,vizRaf=0,corsOK={};
function probeCors(url){
  if(url in corsOK) return Promise.resolve(corsOK[url]);
  var ab=window.AbortController?new AbortController():null;
  var t=setTimeout(function(){ab&&ab.abort()},6000);
  return fetch(url,{mode:'cors',signal:ab?ab.signal:undefined}).then(function(r){
    clearTimeout(t);try{ab&&ab.abort()}catch(e){}
    return (corsOK[url]=r.ok);
  }).catch(function(){clearTimeout(t);return (corsOK[url]=false)});
}
function setupViz(){
  if(!AC||ctx) return;
  try{
    ctx=new AC();var src=ctx.createMediaElementSource(aud);
    an=ctx.createAnalyser();an.fftSize=128;an.smoothingTimeConstant=.78;
    src.connect(an);an.connect(ctx.destination);
  }catch(e){ctx=null;an=null}
}
function drawViz(){
  if(!vizReal||!an) return;
  var d=new Uint8Array(an.frequencyBinCount),b=document.querySelectorAll('.vb'),n=b.length,sum=0;
  an.getByteFrequencyData(d);
  for(var i=0;i<n;i++){var v=d[Math.floor(i*(d.length*0.7)/n)];sum+=v;b[i].style.height=Math.max(2,Math.round(v/255*22))+'px'}
  vizRaf=requestAnimationFrame(drawViz);
}
function startViz(){
  if(!an||!ctx) return;
  ctx.resume&&ctx.resume();
  var tries=0;
  (function chk(){
    if(!playing) return;
    var d=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(d);
    var s=0;for(var i=0;i<d.length;i++)s+=d[i];
    if(s>0){vizReal=true;$('viz').classList.add('real');cancelAnimationFrame(vizRaf);drawViz();window.STEREON_VIZ_STATE='real'}
    else if(++tries<12) setTimeout(chk,500);
    else window.STEREON_VIZ_STATE='fallback-zero';
  })();
}
function stopViz(){vizReal=false;cancelAnimationFrame(vizRaf);$('viz').classList.remove('real');document.querySelectorAll('.vb').forEach(function(b){b.style.height=''})}

// UI del boton play
function setUI(st){
  var btn=$('playBtn');
  if(st==='playing'){btn.textContent='⏸';btn.classList.remove('paused-state');bars(true);$('plrTrack').textContent='En vivo';}
  else if(st==='loading'){btn.textContent='⏳';btn.classList.remove('paused-state');$('plrTrack').textContent='Conectando...';}
  else if(st==='error'){btn.textContent='▶';btn.classList.add('paused-state');bars(false);$('plrTrack').textContent='No se pudo conectar. Toca play para reintentar.';}
  else{btn.textContent='▶';btn.classList.add('paused-state');bars(false);}
  if('mediaSession' in navigator) navigator.mediaSession.playbackState=(st==='playing')?'playing':'paused';
}

function abs(u){return new URL(u,location.href).href}
function setMeta(){
  if(!('mediaSession' in navigator)||!window.MediaMetadata) return;
  var s=S[cur];
  navigator.mediaSession.metadata=new MediaMetadata({title:s.name+' '+s.freq,artist:'STEREON',album:s.genre,
    artwork:[{src:abs(s.logo),sizes:'512x512',type:'image/png'}]});
}
if('mediaSession' in navigator){
  var h=function(n,f){try{navigator.mediaSession.setActionHandler(n,f)}catch(e){}};
  h('play',function(){play()});h('pause',function(){pause()});h('stop',function(){pause()});
  h('previoustrack',function(){pick((cur-1+S.length)%S.length,true)});
  h('nexttrack',function(){pick((cur+1)%S.length,true)});
}

function play(){
  setUI('loading');
  var url=S[cur].url;
  stopViz();
  var go=function(){
    aud.src=url;aud.load();
    var p=aud.play();
    if(p&&p.catch)p.catch(function(){setUI('error')});
  };
  if(window.STEREON_VISUALIZER===false||!AC){go();setMeta();return}
  // El elemento solo se marca crossOrigin si el stream respondio con CORS (si no, el audio saldria mudo)
  probeCors(url).then(function(ok){
    if(ok){aud.crossOrigin='anonymous';setupViz()}
    go();
  });
  setMeta();
}
function pause(){stopViz();aud.pause();aud.removeAttribute('src');aud.load();setUI('paused');}
$('playBtn').onclick=function(){ if(playing) pause(); else play(); };
aud.addEventListener('playing',function(){playing=true;setUI('playing');startViz()});
aud.addEventListener('pause',function(){if(!aud.getAttribute('src'))return;playing=false;setUI('paused')});
aud.addEventListener('waiting',function(){if(playing)$('playBtn').textContent='⏳'});
aud.addEventListener('error',function(){if(!aud.getAttribute('src'))return;playing=false;setUI('error')});
$('volSl').oninput=function(){var v=this.value;aud.volume=v/100;this.style.background='linear-gradient(to right,var(--rock) '+v+'%,var(--bhi) '+v+'%)'};
$('prevBtn').onclick=function(){pick((cur-1+S.length)%S.length,true)};
$('nextBtn').onclick=function(){pick((cur+1)%S.length,true)};

// Seleccion de emisora
function pick(i,autoplay){
  cur=i;var s=S[i];
  document.documentElement.style.setProperty('--acc',s.accent);
  $('plrImg').src=s.logo;$('avatarImg').src=s.logo;
  $('plrName').textContent=s.name;$('plrFreq').textContent=s.freq;
  var bi=$('mainBanner');bi.style.opacity=0;bi.onload=function(){bi.style.opacity=1};bi.src=s.banner;
  try{localStorage.setItem('stereon.last',s.id)}catch(e){}
  renderList();renderQS();renderMM();
  if(autoplay) play(); else setMeta();
}

// Lista + busqueda
function renderList(){
  var q=$('q').value.trim().toLowerCase(),h='',n=0;
  S.forEach(function(s,i){
    var hay=(s.name+' '+s.freq+' '+s.genre+' '+s.place+' '+(s.estado||'')).toLowerCase();
    if(q&&hay.indexOf(q)<0)return;n++;
    h+='<button class="sc'+(i===cur?' ast':'')+'" data-i="'+i+'"><div class="slo"><img src="'+esc(s.logo)+'" alt=""></div>'
     +'<div class="smeta"><div class="sttl">'+esc(s.name)+' '+esc(s.freq)+'</div><div class="sgen">'+esc(s.genre)+(s.estado?' · '+esc(s.estado):'')+'</div></div>'
     +'<span class="ltag">'+(i===cur&&playing?'▶ sonando':'')+'</span></button>';
  });
  if(!q){h+='<div class="sc" style="opacity:.6;cursor:default"><div class="slo ph">TU<br>RADIO</div><div class="smeta"><div class="sttl">Tu emisora aquí</div><div class="sgen">Próximamente</div></div></div>'}
  if(q&&!n)h='<div class="empty">No hay emisoras que coincidan con "'+esc($('q').value)+'"</div>';
  $('stList').innerHTML=h;$('cnt').textContent=S.length+(S.length===1?' emisora':' emisoras');
}
$('stList').addEventListener('click',function(e){var b=e.target.closest('.sc[data-i]');if(b)pick(+b.dataset.i,true)});
$('q').addEventListener('input',renderList);
aud.addEventListener('playing',renderList);aud.addEventListener('pause',renderList);

// Nosotros
function renderQS(){
  var s=S[cur];
  var dir=s.director?'<div class="dir-block"><div class="lbl">🎙 Director</div><div style="font-family:var(--FT);font-size:17px">'+esc(s.director)+'</div>'+(s.alias?'<div style="color:var(--rock);font-family:var(--FM);font-size:13px;margin-top:2px">"'+esc(s.alias)+'"</div>':'')+'</div>':'';
  $('qsContent').innerHTML='<div class="info-card"><h3 style="color:'+esc(s.accent)+'">🌴 Quiénes somos</h3>'
   +'<div style="font-family:var(--FT);font-size:18px;color:'+esc(s.accent)+';margin-bottom:2px">'+esc(s.name)+' '+esc(s.freq)+'</div>'
   +'<div class="cnt" style="margin-bottom:12px">📍 '+esc(s.place)+(s.estado?' · Estado '+esc(s.estado):'')+'</div>'
   +'<p>'+esc(s.intro)+'</p><p>'+esc(s.body)+'</p>'+dir
   +'<p>Desde hoy y hasta que Dios nos lo permita, estaremos aquí para hacer de cada momento una experiencia musical inolvidable.</p>'
   +'<div style="text-align:center;padding-top:10px;border-top:1px solid var(--bhi)"><div style="font-family:var(--FT);color:var(--yass);letter-spacing:2px;font-size:14px">¡Gracias por ser parte de la familia!</div><div class="cnt" style="margin-top:5px">'+esc(s.closing)+'</div></div></div>'
   +'<button class="bigbtn" id="qsPlay">📻 ESCUCHAR '+esc(s.name.toUpperCase())+'</button><div style="height:10px"></div>';
  $('qsPlay').onclick=function(){go('radio');play()};
}
function renderMM(){
  var s=S[cur];
  $('mmContent').innerHTML='<div class="info-card" style="text-align:center"><div style="font-size:34px">🎬</div><h3 style="color:'+esc(s.accent)+';margin-top:8px">Media de '+esc(s.name)+'</h3><p class="cnt" style="line-height:1.6">Aún no hay contenido.<br>Aquí irán videos, podcasts y transmisiones.</p></div>';
}

// Batacazo Hipico (datos en stations.js, sin inventar nada)
function renderBata(){
  var b=window.STEREON_BATACAZO||{},h='<div class="info-card"><h3 style="color:var(--yass)">🏇 Batacazo Hípico</h3>';
  var rs=b.carreras||[];
  if(!rs.length&&!b.nota){h+='<p class="cnt" style="line-height:1.6">Todavía no hay datos de la jornada.<br>Vuelve pronto.</p>'}
  else{
    if(b.hipodromo||b.fecha)h+='<div class="lbl">'+esc(b.hipodromo)+(b.hipodromo&&b.fecha?' · ':'')+esc(b.fecha)+'</div>';
    if(b.nota)h+='<p>'+esc(b.nota)+'</p>';
    rs.forEach(function(r){h+='<div class="race"><b>Carrera '+esc(r.n)+'</b><br>'+esc((r.ejemplares||[]).join(' · '))+'</div>'});
  }
  $('bataContent').innerHTML=h+'</div><div class="empty">Juega con responsabilidad. Solo mayores de edad.</div>';
}

// Chat: sin mensajes falsos
function renderChat(){
  var u=window.STEREON_CHAT_URL,p=$('panel-chat');
  if(u&&/^https:\/\//.test(u)){var pg=window.STEREON_CHAT_PAGE||u;p.innerHTML='<div class="chatbar"><span>Si el chat no carga aquí:</span><a href="'+esc(pg)+'" target="_blank" rel="noopener">Abrir chat en pantalla completa ↗</a></div><iframe class="chatf" src="'+esc(u)+'" title="Chat" allow="clipboard-write"></iframe>'}
  else p.innerHTML='<div class="pscroll"><div class="info-card" style="text-align:center"><div style="font-size:34px">💬</div><h3 style="margin-top:8px">Chat en vivo</h3><p class="cnt" style="line-height:1.6">Próximamente.<br>Aquí podrás saludar y dedicar canciones.</p></div></div>';
}

// Navegacion
function go(t){
  document.querySelectorAll('.panel').forEach(function(p){p.classList.toggle('active',p.id==='panel-'+t)});
  document.querySelectorAll('.nb').forEach(function(b){b.classList.toggle('active',b.dataset.tab===t)});
}
document.querySelector('.bnav').addEventListener('click',function(e){var b=e.target.closest('.nb');if(b)go(b.dataset.tab)});

// Conexion
function net(){$('offl').classList.toggle('show',!navigator.onLine)}
addEventListener('online',net);addEventListener('offline',net);net();

// Inicio
var last='';try{last=localStorage.getItem('stereon.last')||''}catch(e){}
var li=S.findIndex(function(s){return s.id===last});
renderBata();renderChat();$('volSl').oninput.call($('volSl'));
pick(li>=0?li:0,false);
if(location.hash.length>1)go(location.hash.slice(1));
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(function(){});
})();
