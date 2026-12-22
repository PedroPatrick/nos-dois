'use strict';
const $=(s,r=document)=>r.querySelector(s),LS='nosdois';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const P={m:{n:'Ele',de:'dele'},f:{n:'Ela',de:'dela'}};
let cfg=load(LS,null),me,ot,T,KEY,BT;

/* ---------- criptografia: tudo deriva do segredo do casal ---------- */
const te=new TextEncoder(),td=new TextDecoder();
const b64=b=>{let s='';b=new Uint8Array(b);for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
const ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derive(sec){
  const k=await crypto.subtle.importKey('raw',ub64(sec),'HKDF',false,['deriveBits','deriveKey']);
  const h=i=>({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:te.encode('nosdois-'+i)});
  const bits=async i=>b64(await crypto.subtle.deriveBits(h(i),k,256));
  T=await bits('token');BT={m:await bits('bat-m'),f:await bits('bat-f')};
  KEY=await crypto.subtle.deriveKey(h('chave'),k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function enc(o,tag){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:te.encode(tag)},KEY,te.encode(JSON.stringify(o)));return b64(iv)+'.'+b64(c)}
async function dec(s,tag){const[i,c]=s.split('.');return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(i),additionalData:te.encode(tag)},KEY,ub64(c))))}

async function rpc(f,b){
  const r=await fetch(`${cfg.u}/rest/v1/rpc/nd_${f}`,{method:'POST',headers:{apikey:cfg.k,'Content-Type':'application/json'},body:JSON.stringify(b),signal:AbortSignal.timeout?.(20000)});
  if(!r.ok){const e=new Error((await r.json().catch(()=>({}))).message||'erro '+r.status);e.status=r.status;throw e}
  const x=await r.text();return x?JSON.parse(x):null}

/* ---------- desenho ---------- */
const ico={msg:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>',bell:'<path d="M6 17V11a6 6 0 0112 0v6l2 2H4zM10 22h4"/>',fit:'<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',gear:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>',back:'<path d="M15 5l-7 7 7 7"/>',send:'<path d="M4 12h15M13 6l6 6-6 6"/>'};
const I=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ico[k]}</svg>`;
const AV={
m:`<svg viewBox="0 0 80 80"><path fill="#a9c1ff" d="M0 0h80v80H0z"/><path fill="#2952d9" d="M8 84c0-20 14-26 32-26s32 6 32 26z"/><path fill="#b97d56" d="M32 48h16v13q-8 7-16 0z"/><ellipse cx="40" cy="37" rx="16" ry="19" fill="#d2966c"/><path fill="#33211b" d="M24 40c0 14 7 18 16 18s16-4 16-18c-3 6-7 7-10 7H34c-3 0-7-1-10-7z"/><path fill="#33211b" d="M22 36c-3-17 7-24 19-23 12 0 19 8 16 23l-3-9c-9 1-17 0-23-4-2 5-7 6-9 13z"/><path d="M35 51q5 3 10 0" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="33.500" cy="37" r="2.200"/><circle cx="46.500" cy="37" r="2.200"/></svg>`,
f:`<svg viewBox="0 0 80 80"><path fill="#ffc2cf" d="M0 0h80v80H0z"/><path fill="#4a2618" d="M18 70C14 28 20 11 40 11s26 17 22 59z"/><path fill="#d93b63" d="M10 84c0-18 13-24 30-24s30 6 30 24z"/><path fill="#c58a64" d="M33 48h14v13q-7 8-14 0z"/><ellipse cx="40" cy="38" rx="15" ry="18" fill="#e0a67e"/><path fill="#4a2618" d="M23 40c0-17 6-24 17-24s17 7 17 24c-4-5-7-10-8-15-6 6-16 8-22 8z"/><path d="M34 47q6 5 12 0" stroke="#b3264a" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="34" cy="39" r="2.200"/><circle cx="46" cy="39" r="2.200"/><path d="M30 37l2 1M50 37l-2 1" stroke="#000" stroke-width="1.500"/></svg>`};
const av=w=>`<span class="av">${AV[w]}</span>`;
const set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
const quando=t=>{const d=new Date(t),h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return d.toDateString()==new Date().toDateString()?h:d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+h};
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b.la-a.la)*r/2)**2+Math.cos(a.la*r)*Math.cos(b.la*r)*Math.sin((b.lo-a.lo)*r/2)**2,d=12742000*Math.asin(Math.sqrt(x));return d<1000?Math.round(d/10)*10+' m':(d/1000).toFixed(1).replace('.',',')+' km'};

let toastF,toastT;
function toast(x,f){const t=$('#toast');t.textContent=x;t.hidden=false;toastF=f;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,5000)}
$('#toast').onclick=()=>{$('#toast').hidden=true;toastF?.()};

/* ---------- primeira vez ---------- */
function setup(){
  const inst=navigator.standalone===false&&/iPhone|iPad/.test(navigator.userAgent);
  $('#app').innerHTML=`<div class="full wel"><div class="duo m">${av('m')}</div><div class="duo f">${av('f')}</div><h1>Nós dois</h1>
  ${inst?`<p><b>Primeiro, instale o app:</b> toque em Compartilhar, depois em "Adicionar à Tela de Início", e abra pelo ícone.</p>`:`
  <p>Só vocês dois se veem aqui. Cada um pode pausar quando quiser.</p>
  <form id="fj"><label for="conv">Recebi um convite</label><input type="text" id="conv" placeholder="Cole o código do convite" autocomplete="off" autocapitalize="off"><button class="pri">Entrar</button></form>
  <details><summary>Sou o primeiro a configurar</summary><form id="fc"><label for="url">Endereço do projeto no Supabase</label><input type="text" id="url" inputmode="url" placeholder="https://abcd.supabase.co" autocomplete="off" autocapitalize="off">
  <label for="key">Chave pública (publishable ou anon)</label><input type="text" id="key" autocomplete="off" autocapitalize="off">
  <fieldset><legend>Este celular é</legend><label><input type="radio" name="r" value="m" checked> dele</label><label><input type="radio" name="r" value="f"> dela</label></fieldset><button class="pri">Criar</button></form></details>`}<p id="er" role="alert"></p></div>`;
  if(inst)return;
  const go=async(c,b)=>{$('#er').textContent='';b.disabled=true;cfg=c;
    try{await derive(c.s);await rpc('entrar',{t:T,bm:BT.m,bf:BT.f});save(LS,c);start()}
    catch(e){cfg=null;$('#er').textContent=/acesso negado/.test(e.message)?'Este projeto já pertence a um casal. Use o código do convite.':e.status==404?'O banco ainda não foi preparado. Rode o arquivo banco.sql no Supabase.':e.status==401?'A chave não foi aceita. Confira se copiou inteira.':'Não consegui conectar. Confira o endereço e a internet.'}
    b.disabled=false};
  $('#fj').onsubmit=e=>{e.preventDefault();let c;try{const x=JSON.parse(td.decode(ub64($('#conv').value.trim())));if(!/^https?:\/\//.test(x.u)||!x.s||!P[x.r])throw 0;c={u:x.u,k:x.k,s:x.s,me:x.r}}catch(_){return $('#er').textContent='Esse código está incompleto. Copie de novo.'}go(c,e.submitter||$('#fj button'))};
  $('#fc').onsubmit=e=>{e.preventDefault();let u;const k=$('#key').value.trim();try{u=new URL($('#url').value.trim()).origin}catch(_){return $('#er').textContent='O endereço precisa começar com https://'}
    let secret=/^sb_secret_/.test(k);try{secret=secret||JSON.parse(atob(k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).role=='service_role'}catch(_){}
    if(!k||secret)return $('#er').textContent=secret?'Essa é a chave secreta. Use a pública (publishable ou anon).':'Cole a chave pública.';
    go({u,k,s:b64(crypto.getRandomValues(new Uint8Array(32))),me:$('[name=r]:checked').value},e.submitter||$('#fc button'))};
}
const convite=()=>b64(te.encode(JSON.stringify({u:cfg.u,k:cfg.k,s:cfg.s,r:ot})));

/* ---------- app ---------- */
let S,map,mk={},follow=true,view='',AC,cont=0,ctT,ini=false;
async function start(){
  me=cfg.me;ot=me=='m'?'f':'m';await derive(cfg.s);
  S={loc:{},est:{},msg:[],al:[],off:0,last:0,net:true,geo:'',lida:load(LS+'-lida',0),pausa:load(LS+'-pausa',false)};
  $('#app').innerHTML=`<div id="map"></div>
  <div class="tools">${[['set','gear','Ajustes'],['fit','fit','Mostrar os dois']].map(b=>`<button data-a="${b[0]}" aria-label="${b[2]}">${I(b[1])}</button>`).join('')}</div>
  <div class="sheet"><div class="who ${ot}">${av(ot)}<div><b>${P[ot].n}</b><p id="st">Conectando</p></div><span class="bat"></span></div><div id="nt"></div>
  <div class="acts"><button data-a="chat">${I('msg')}Mensagem<em id="un" hidden></em></button><label>${I('cam')}Foto<input type="file" accept="image/*" id="foto1"></label><button data-a="ring">${I('bell')}Tocar</button></div>
  <button class="sosb" data-a="sos">Socorro</button></div>
  <div class="full ${me}" id="chat" hidden><div class="top"><button class="ic" data-a="home" aria-label="Voltar ao mapa">${I('back')}</button>${av(ot)}<b>${P[ot].n}</b></div><div class="log" aria-live="polite"></div>
  <div class="quick">${['Cheguei!','Estou a caminho','Me liga','Te amo'].map(q=>`<button data-q="${q}">${q}</button>`).join('')}</div>
  <form id="fm"><label>${I('cam')}<input type="file" accept="image/*" id="foto2" aria-label="Enviar foto"></label><input type="text" id="tx" placeholder="Escreva uma mensagem" aria-label="Mensagem" autocomplete="off" maxlength="2000"><button aria-label="Enviar">${I('send')}</button></form></div>
  <div class="full" id="sett" hidden><div class="top"><button class="ic" data-a="home" aria-label="Voltar ao mapa">${I('back')}</button><b>Ajustes</b></div><div class="set">
  <label><span>Compartilhar minha localização<small>Ao pausar, ${P[ot].n.toLowerCase()} vê que está pausada.</small></span><input type="checkbox" id="share"></label>
  <section><b>Convidar ${P[ot].n.toLowerCase()}</b><small>O código dá acesso a tudo aqui. Envie só para ${P[ot].n.toLowerCase()}.</small><button data-copy="conv">Copiar convite</button></section>
  <details><summary>Enviar minha bateria pelo app Atalhos</summary><ol><li>No Atalhos, crie um atalho com a ação <b>Obter Nível da Bateria</b>.</li><li>Adicione <b>Obter Conteúdo de URL</b> e cole o endereço.<button data-copy="burl">Copiar endereço</button></li><li>Em Método, escolha <b>POST</b>. Em Cabeçalhos, crie <b>apikey</b> e cole a chave.<button data-copy="bkey">Copiar chave</button></li><li>Em Corpo da Solicitação, escolha <b>JSON</b>. Crie o texto <b>codigo</b> e cole o código.<button data-copy="bcod">Copiar código</button></li><li>Crie também o número <b>nivel</b> com a variável Nível da Bateria.</li><li>Em Automação, faça o atalho rodar ao abrir este app, em certos horários e em certos níveis de bateria, com "Executar Imediatamente".</li></ol></details>
  <section><b>Conversa</b><small>Apaga mensagens e fotos dos dois celulares.</small><button data-a="wipe">Apagar conversa</button></section>
  <section><b>Este aparelho</b><small>Guarde o convite antes: sem ele não dá para voltar.</small><button data-a="exit">Sair deste aparelho</button></section></div></div>
  <div id="al"></div>`;
  $('#share').checked=!S.pausa;
  $('#share').onchange=e=>{S.pausa=!e.target.checked;save(LS+'-pausa',S.pausa);gps();sendLoc(true);draw()};
  $('#fm').onsubmit=e=>{e.preventDefault();const x=$('#tx').value.trim();if(x){$('#tx').value='';say({x}).then(ok=>{if(!ok&&!$('#tx').value)$('#tx').value=x})}};
  for(const i of[$('#foto1'),$('#foto2')])i.onchange=()=>{photo(i.files[0]);i.value=''};
  map=L.map('map',{zoomControl:false,attributionControl:false}).setView([-15.8,-47.9],4);
  L.control.attribution({position:'topleft',prefix:false}).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
  map.on('dragstart',()=>follow=false);const c=map.getContainer();c.addEventListener('wheel',()=>follow=false,{passive:true});c.addEventListener('touchstart',e=>{if(e.touches.length>1)follow=false},{passive:true});
  if(!ini){ini=true;
    $('#app').addEventListener('click',onClick);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cfg){gps();poll()}});
    setInterval(()=>{if(cfg&&!document.hidden)poll()},2500);setInterval(()=>{if(cfg&&!document.hidden)sendLoc(true)},15000);setInterval(beep,700)}
  draw();gps();poll()}

/* localização */
let wid,sent=0;
function gps(){if(wid!=null)navigator.geolocation.clearWatch(wid);wid=null;if(S.pausa)return;
  if(!navigator.geolocation){S.geo='Este navegador não informa a localização.';return}
  wid=navigator.geolocation.watchPosition(p=>{S.geo='';S.loc[me]={la:p.coords.latitude,lo:p.coords.longitude,ac:Math.round(p.coords.accuracy),t:Date.now()};sendLoc();draw()},
    e=>{S.geo=e.code==1?'Localização bloqueada. Libere em Ajustes do iPhone > Privacidade > Serviços de Localização.':'Procurando o sinal de GPS';draw()},{enableHighAccuracy:true,maximumAge:5000,timeout:30000})}
async function sendLoc(force){const l=S.loc[me];if(!l||(S.pausa&&!force)||(!force&&Date.now()-sent<4000))return;
  // sem GPS ativo, não finge que está ao vivo
  if(S.geo&&!S.pausa)return;
  if(S.pausa&&S.pausaOk)return;const p=S.pausa;sent=Date.now();
  try{await rpc('local',{t:T,q:me,c:await enc({...l,p:p?1:0},'loc-'+me)});S.pausaOk=p}catch(e){}}

/* leitura */
let busy=false;
async function poll(){if(busy)return;busy=true;const s=S;
  try{const r=await rpc('ler',{t:T,desde:s.last}),agora=Date.parse(r.agora);s.off=agora-Date.now();s.net=true;
    for(const e of r.est||[]){s.est[e.quem]=e;if(e.loc&&(e.quem==ot||!s.loc[me]))try{s.loc[e.quem]=await dec(e.loc,'loc-'+e.quem)}catch(_){}}
    s.msg=r.min?s.msg.filter(m=>m.id>=r.min):[];const first=!s.ok;
    for(const m of r.msg){try{s.msg.push({id:m.id,w:m.quem,em:m.em,...await dec(m.c,'msg-'+m.quem)})}catch(_){}s.last=Math.max(s.last,m.id)
      if(!first&&m.quem==ot&&view!='chat'){const x=s.msg.at(-1);toast(`${P[ot].n}: ${x.p?'enviou uma foto':x.x}`,()=>show('chat'))}}
    for(const a of r.al){const v=s.al.find(b=>b.id==a.id);if(v&&!v.visto_em&&a.visto_em&&a.quem==me)toast(a.tipo=='sos'?`${P[ot].n} viu seu pedido de socorro`:`${P[ot].n} parou o som`)}
    s.al=r.al;s.ok=true}
  catch(e){s.net=false}
  busy=false;if(s==S&&cfg)draw()}
const now=()=>Date.now()+S.off;
const sos=w=>S.al.find(a=>a.tipo=='sos'&&a.quem==w),som=w=>S.al.find(a=>a.tipo=='som'&&a.quem==w&&!a.visto_em&&now()-Date.parse(a.em)<30000);
const live=()=>{const e=S.est[ot];return!!(e?.loc_em&&!S.loc[ot]?.p&&now()-Date.parse(e.loc_em)<40000)};

/* envio */
async function say(m){show('chat');try{await rpc('enviar',{t:T,q:me,c:await enc(m,'msg-'+me)});poll();return true}catch(e){toast('Não foi enviado. Confira a internet e tente de novo.');return false}}
function photo(f){if(!f)return;const im=new Image,u=URL.createObjectURL(f);toast('Enviando foto');
  im.onload=()=>{const k=Math.min(1,1100/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);say({p:c.toDataURL('image/jpeg',.72)}).then(ok=>{if(ok)$('#toast').hidden=true})};
  im.onerror=()=>{URL.revokeObjectURL(u);toast('Não consegui abrir essa foto. Tente outra.')};im.src=u}
async function alertar(tp){try{await rpc('alertar',{t:T,q:me,tp,c:null});await poll();return true}catch(e){toast(tp=='sos'?'O socorro NÃO foi enviado. Ligue agora para 190.':'Não consegui tocar. Confira a internet.');return false}}
async function goSos(){clearInterval(ctT);cont=0;show('');sendLoc(true);await alertar('sos')}

/* som: "playback" pede ao iPhone para tocar mesmo no silencioso, com o app aberto */
function snd(){try{if(navigator.audioSession)navigator.audioSession.type='playback';AC=AC||new(self.AudioContext||self.webkitAudioContext)();AC.resume()}catch(e){}}
function beep(){const a=S&&cfg&&sos(ot),s=a&&!a.visto_em;if(!AC||!S||!cfg||document.hidden||!(s||som(ot)))return;if(AC.state!='running')AC.resume();
  const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type='square';o.frequency.setValueAtTime(880,n);o.frequency.setValueAtTime(s?600:1175,n+.2);g.gain.setValueAtTime(.5,n);g.gain.setValueAtTime(0,n+.42);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+.45)}

const show=v=>{view=v;$('#chat').hidden=v!='chat';$('#sett').hidden=v!='set';draw()};
async function onClick(e){
  const b=e.target.closest('button');if(!b||!cfg||!S)return;snd();const a=b.dataset.a;
  if(b.dataset.q)return say({x:b.dataset.q});
  if(b.dataset.copy){const v={conv:convite(),burl:`${cfg.u}/rest/v1/rpc/nd_bateria`,bkey:cfg.k,bcod:BT[me]}[b.dataset.copy];try{await navigator.clipboard.writeText(v);toast('Copiado')}catch(_){toast('Não consegui copiar.')}return}
  if(a=='chat'||a=='set')return show(a);if(a=='home')return show('');
  if(a=='fit'){follow=true;return draw()}
  if(a=='ring'){const on=live();if(await alertar('som')&&!on)toast(`O app ${P[ot].de} parece fechado. O som só toca com ele aberto.`)}
  if(a=='sos'){clearInterval(ctT);cont=3;ctT=setInterval(()=>{if(--cont<1)goSos();else draw()},1000)}
  if(a=='now')return goSos();
  if(a=='no'){clearInterval(ctT);cont=0}
  if(a=='stop'||a=='seen'||a=='map'){const x=sos(ot)&&!sos(ot).visto_em?sos(ot):som(ot);if(a!='stop'){follow=true;show('')}
    if(x){x.visto_em=new Date().toISOString();draw();try{await rpc('visto',{t:T,a:x.id})}catch(_){toast('Sem internet: o aviso de "visto" não foi enviado.')}}return}
  if(a=='end'||a=='endr'){const x=a=='end'?sos(me):som(me);if(x)try{await rpc('encerrar',{t:T,a:x.id});await poll()}catch(_){toast('Sem internet. Tente de novo.')}}
  if(a=='wipe'||a=='exit'){if(b.dataset.sure!='1'){b.dataset.sure='1';const o=b.textContent;b.textContent='Toque de novo para confirmar';b.classList.add('warn');setTimeout(()=>{b.dataset.sure='';b.textContent=o;b.classList.remove('warn')},4000);return}
    if(a=='wipe')try{await rpc('apagar',{t:T});await poll();toast('Conversa apagada')}catch(_){toast('Não consegui apagar.')}
    else{if(wid!=null)navigator.geolocation.clearWatch(wid);for(const k of['','-lida','-pausa'])localStorage.removeItem(LS+k);cfg=null;map.remove();mk={};view='';return setup()}}
  draw()}

function draw(){
  const o=P[ot],l=S.loc[ot],m=S.loc[me],e=S.est[ot]||{},on=live(),d=l&&m?km(l,m):'';
  $('#st').textContent=!S.net?'Sem conexão. Tentando de novo.':!S.ok?'Conectando':!l?`Aguardando a primeira localização ${o.de}`:l.p?`Localização pausada. Última posição às ${quando(l.t)}`:!on?`App fechado. Última posição às ${quando(e.loc_em||l.t)}`:`Ao vivo${d?`, a ${d} de você`:''}`;
  const n=e.bat;set($('.bat'),n==null?'':`<i><u style="width:${n|0}%"></u></i><span>${n|0}%<small>${quando(e.bat_em)}</small></span>`);$('.bat').classList.toggle('low',n!=null&&n<=20);
  const un=S.msg.filter(x=>x.w==ot&&x.id>S.lida).length;
  if(view=='chat'&&S.last>S.lida){S.lida=S.last;save(LS+'-lida',S.lida)}
  $('#un').hidden=!un||view=='chat';$('#un').textContent=un;
  const a=sos(me),b=sos(ot);
  set($('#nt'),a?`<div class="note r"><span>${a.visto_em?`${o.n} viu às ${quando(a.visto_em)}`:`Socorro enviado às ${quando(a.em)}. ${o.n} ainda não viu.`}</span>${a.visto_em?'':'<a href="tel:190">190</a>'}<button data-a="end">Encerrar</button></div>`
   :b&&b.visto_em?`<div class="note r"><span>${o.n} pediu socorro às ${quando(b.em)}</span><a href="tel:190">Ligar 190</a></div>`
   :som(me)?`<div class="note"><span>Tocando no celular ${o.de}</span><button data-a="endr">Parar</button></div>`
   :S.geo?`<div class="note"><span>${S.geo}</span></div>`:S.pausa?'<div class="note"><span>Sua localização está pausada</span></div>':'');
  set($('#al'),b&&!b.visto_em?`<div class="full alert r ${ot}" role="alert">${av(ot)}<h2>${o.n} pediu socorro</h2><p>Às ${quando(b.em)}${d?`, a ${d} de você`:''}.</p><button data-a="map">Ver no mapa</button><button data-a="seen">Já vi, estou indo</button><a class="g" href="tel:190">Ligar 190</a></div>`
   :cont?`<div class="full alert r"><h2>Enviando socorro em</h2><div class="n">${cont}</div><p>${o.n} vai receber um alerta com a sua localização.</p><button data-a="now">Enviar agora</button><button class="g" data-a="no">Cancelar</button></div>`
   :som(ot)?`<div class="full alert ${ot}" role="alert">${av(ot)}<h2>${o.n} está chamando você</h2><button class="big" data-a="stop">Parar</button></div>`:'');
  const L0=$('.log'),k=S.msg.map(x=>x.id).join()+view;if(L0._k!=k){L0._k=k;L0.innerHTML=S.msg.map(x=>`<div class="${x.w==me?'me':''}">${x.p?`<img src="${/^data:image\/jpeg;base64,/.test(x.p)?esc(x.p):''}" alt="Foto">`:esc(x.x)}<small>${quando(x.em)}</small></div>`).join('')||'<p class="vz">Nenhuma mensagem ainda. Diga oi!</p>';L0.scrollTop=1e6}
  for(const w of'mf'){const p=S.loc[w];if(!p)continue;const off=w==ot?!on:S.pausa,h=`<div class="pin ${w}${off?' off':''}">${av(w)}<b>${w==me?'Você':P[w].n}</b></div>`;
    if(!mk[w])mk[w]=L.marker([p.la,p.lo],{icon:L.divIcon({className:'',iconSize:[0,0],html:h}),interactive:false,keyboard:false}).addTo(map);
    else{mk[w].setLatLng([p.la,p.lo]);if(mk[w]._x!=h)mk[w].setIcon(L.divIcon({className:'',iconSize:[0,0],html:h}))}mk[w]._x=h}
  const ps=['m','f'].filter(w=>S.loc[w]).map(w=>[S.loc[w].la,S.loc[w].lo]),key=ps.map(p=>p.map(x=>x.toFixed(4))).join()+$('.sheet').offsetHeight;
  if(follow&&ps.length&&(key!=map._kk||!map._was)){map._kk=key;map.fitBounds(ps,{paddingTopLeft:[50,120],paddingBottomRight:[75,$('.sheet').offsetHeight+45],maxZoom:16,animate:false})}
  map._was=follow}

if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
cfg?start():setup();
