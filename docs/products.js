(()=>{
'use strict';
const one=s=>document.querySelector(s);
const lang=document.documentElement.lang;
const t=s=>s.split('|')[['en','de','fr','es'].indexOf(lang)]||s;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const add=(root,tag,text='',cls='')=>{
 const el=document.createElement(tag);
 el.textContent=t(text);
 el.className=cls;
 root.append(el);
 return el;
};
const btn=(parent,text,action)=>{
 const b=add(parent,'button',text);
 b.type='button'; b.onclick=action;return b;
};
const frame=one('#zoom,.hub #core a');
if(frame)frame.classList.add('window');

const faq=one('#faq');
if(faq){
 const questions=[...faq.querySelectorAll('details')];
 const filters=add(faq.querySelector('.wrap'),'div','','filters');
 questions[0].before(filters);
 const input=add(filters,'input');
 input.type='search';
 input.placeholder=t('Search questions and answers|Fragen und Antworten durchsuchen|Rechercher une question ou une réponse|Buscar preguntas y respuestas');
 input.setAttribute('aria-label',input.placeholder);
 const buttons=add(filters,'div','','controls');
 const count=add(filters,'small');
 count.role='status';
 const ids=[[1],[1,2],[2,3],[2],[4,3],[1,3],[3],[4]];
 let category=0;
 function filter(){
  const q=normalize(input.value.trim());
  [...buttons.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(category===i)));
  questions.forEach((el,i)=>el.hidden=!!((category&&!ids[i].includes(category))||!normalize(el.textContent).includes(q)));
  count.textContent=questions.filter(el=>!el.hidden).length+' / '+questions.length;
 }
 ['All|Alle|Tout|Todo','Getting started|Einstieg|Débuter|Primeros pasos','Mining|Mining|Minage|Minería','Development|Entwicklung|Développement|Desarrollo','Security|Sicherheit|Sécurité|Seguridad'].forEach((name,i)=>btn(buttons,name,()=>{category=i;filter()}));
 input.oninput=filter;filter();
}
const stream=one('#stream');
if(stream){
 add(stream,'small','Simulation · 1 unit/s|Simulation · 1 Einheit/s|Simulation · 1 unité/s|Simulación · 1 unidad/s');
 const grid=add(stream,'div','','balances');
 const amounts=['Viewer|Zuschauer|Spectateur|Espectador','Creator|Anbieter|Créateur|Creador'].map(name=>{
  const box=add(grid,'div');add(box,'span',name);return add(box,'b');
 });
 const progress=add(stream,'progress');
 progress.max=60;progress.setAttribute('aria-label',t('Seconds|Sekunden|Secondes|Segundos'));
 const controls=add(stream,'div','','controls');
 let seconds=0,timer=null;
 function paint(){
  progress.value=seconds;
  amounts[0].textContent=60-seconds;amounts[1].textContent=seconds;
  start.disabled=timer!==null||seconds===60;
  pause.disabled=timer===null;
  stream.classList.toggle('running',timer!==null);
 }
 function halt(){clearInterval(timer);timer=null;paint()}
 const start=btn(controls,'Start|Start|Démarrer|Iniciar',()=>{
  timer=setInterval(()=>{if(++seconds===60)halt();else paint()},1000);paint();
 });
 const pause=btn(controls,'Pause|Pause|Pause|Pausar',halt);
 btn(controls,'Stop and reset|Stopp und zurücksetzen|Arrêter et réinitialiser|Parar y reiniciar',()=>{seconds=0;halt()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});paint();
}
const mining=one('.hub #mining');
if(mining){
 const label='Play both rounds|Beide Runden abspielen|Animer les deux tours|Reproducir ambas rondas';
 const advance=one('#next'), reset=one('#reset');
 let timer;
 function stop(){clearInterval(timer);timer=null;play.textContent=t(label)}
 const play=btn(mining,label,()=>{
  if(timer)return stop();
  reset.onclick();play.textContent=t('Stop|Stopp|Arrêter|Parar');
  let i=0;
  timer=setInterval(()=>{advance.onclick();if(++i===4)stop()},3500);
 });
 for(const b of [advance,reset])b.addEventListener('click',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
}
const lab=one('#signlab');
if(lab){
 add(lab,'small','Illustration · no keys|Illustration ohne Schlüssel|Illustration sans clé|Ejemplo sin claves');
 const actions=add(lab,'div','','controls');
 const copy=add(lab,'p');
 const example=add(lab,'b');
 const check=add(lab,'p');check.role='status';
 let changed=false;
 function render(){
  example.textContent='Alice / Bob · '+(changed?11:10)+' LTOR';
  check.textContent=t(changed?'The original signature does not match the edited amount.|Die ursprüngliche Signatur passt nicht zum geänderten Betrag.|La signature initiale ne correspond plus au montant.|La firma original ya no coincide con el importe.':'The signature covers the original payment of 10 LTOR.|Die Signatur gilt für die ursprüngliche Zahlung von 10 LTOR.|La signature couvre le paiement initial de 10 LTOR.|La firma cubre el pago original de 10 LTOR.');
  toggle.textContent=t(changed?'Restore|Zurücksetzen|Rétablir|Restaurar':'Edit amount|Betrag ändern|Modifier le montant|Cambiar importe');
 }
 const toggle=btn(lab,'',()=>{changed=!changed;render()});
 ['ML-DSA-65','ECDSA'].forEach((name,i)=>btn(actions,name,()=>{
  [...actions.children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===name)));
  copy.textContent=t(i?'ECDSA uses elliptic curves. This classical scheme is shown for comparison only.|ECDSA arbeitet mit elliptischen Kurven. Das klassische Verfahren dient hier nur zum Vergleich.|ECDSA utilise des courbes elliptiques. Ce schéma classique sert uniquement de comparaison.|ECDSA usa curvas elípticas. Este esquema clásico solo se muestra como referencia.':'Local nodes use lattice-based ML-DSA-65. Each public key occupies 1,952 bytes.|Lokale Nodes verwenden das gitterbasierte ML-DSA-65. Jeder öffentliche Schlüssel belegt 1.952 Byte.|Les nœuds locaux utilisent ML-DSA-65, fondé sur les réseaux euclidiens. Une clé publique occupe 1 952 octets.|Los nodos locales usan ML-DSA-65, basado en retículos. Cada clave pública ocupa 1952 bytes.');
  render();
 }));
 actions.firstChild.click();
}
if(!reduced.matches&&'IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   watch.unobserve(entry.target);
   if(!reduced.matches&&!document.body.classList.contains('paused'))entry.target.animate([{opacity:.78,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  }
 });
 document.querySelectorAll('article.feature,.facts,.reading>section,.lab,.highlights').forEach(el=>watch.observe(el));
}
})();
