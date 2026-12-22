(()=>{
'use strict';
const lang=document.documentElement.lang;
const tr=s=>s.split('|')[['en','de','fr','es'].indexOf(lang)]??s;
const one=s=>document.querySelector(s);
const el=(parent,tag,text='')=>{
 const item=document.createElement(tag);item.textContent=tr(text);parent.append(item);return item;
};
function button(root,title,fn){
 const b=el(root,'button',title);b.type='button';b.onclick=fn;return b;
}
const route=k=>k+(lang==='en'?'':'-'+lang)+'.html';
const fields=(parent,label,type='text')=>{
 const input=el(el(parent,'label',label),'input');input.type=type;return input;
};
const eco=one('.ecosystem');
if(eco){
 try{
  if(!sessionStorage.getItem('ltor-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   one('.hero .intro .label').classList.add('first-visit');
   one('.art').animate([{opacity:0,scale:'.93'},{opacity:1,scale:'1'}],{duration:850,easing:'ease-out'});
   sessionStorage.setItem('ltor-intro','1');
  }
 }catch{}
 const links=eco.querySelector('.controls'),a=eco.querySelector('a');
 for(const [key,title,desc] of [
  ['core','Core','Sign locally and follow the payment in your own node.|Lokal signieren und die Zahlung auf der eigenen Node verfolgen.|Signer localement et suivre le paiement sur son nœud.|Firma en local y sigue el pago en tu nodo.'],
  ['mining','LAWP-0','Trace two rounds of experimental mining.|Zwei experimentelle Mining-Runden verfolgen.|Suivre deux tours de minage expérimental.|Sigue dos rondas de minería experimental.'],
  ['pulse','Pulse','Try a channel payment in a separate simulation.|Eine Kanalzahlung in einer separaten Simulation ausprobieren.|Simuler un paiement par canal.|Simula un pago por canal.'],
  ['light','Light Wallet','View the planned phone experience.|Den Entwurf für das Smartphone ansehen.|Voir la maquette mobile.|Consulta el diseño móvil.']
 ]){
  const b=button(links,title,()=>{
   for(const node of links.children)node.setAttribute('aria-pressed',String(node===b));
   eco.querySelector('p').textContent=tr(desc);a.href=route(key);a.textContent=title+' · '+tr('Details|Details|Détails|Detalles');
   eco.style.backgroundImage='url("assets/'+key+'-diagram.svg")';
  });
 }
 links.firstChild.click();
}
const viewer=one('#zoom')||one('.hub #core .window');
if(viewer){
 const existing=one('#zoom')&&one('dialog:not(#finder)');
 const modal=existing||el(document.body,'dialog');
 modal.classList.add('photo-view');
 modal.setAttribute('aria-label','Lattorion Core');
 const tabs=[...document.querySelectorAll('.choices button,.hub #core button')];
 const bar=el(modal,'div');bar.className='controls';
 const photo=existing?modal.querySelector('img'):el(modal,'img');
 const choose=i=>{
  const tab=tabs[(i+tabs.length)%tabs.length];
  tab.click();photo.src=viewer.href;photo.alt=viewer.querySelector('img').alt;
  [...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(tabs[j]===tab)));
 };
 tabs.forEach((tab,i)=>button(bar,(tab.querySelector('b')||tab).textContent,()=>choose(i)));
 if(!existing)button(modal,'Close|Schließen|Fermer|Cerrar',()=>modal.close());
 modal.addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();choose(tabs.findIndex(tab=>tab.getAttribute('aria-pressed')==='true')+(e.key==='ArrowRight'?1:-1));
  }
 });
 viewer.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();choose(tabs.findIndex(tab=>tab.getAttribute('aria-pressed')==='true'));
  if(!modal.open)modal.showModal();
 });
}
const estimate=one('#estimate');
if(estimate){
 el(estimate,'h2','Mining scenario|Mining-Szenario|Scénario de minage|Escenario de minería');
 el(estimate,'p','Hypothetical inputs only. Expected units per day before fees and costs.|Nur eigene Annahmen. Erwartete Einheiten pro Tag vor Gebühren und Kosten.|Hypothèses libres. Unités attendues par jour avant frais et coûts.|Supuestos propios. Unidades esperadas por día antes de gastos y comisiones.');
 const inputs=['Your rate|Eigene Rate|Débit personnel|Tasa propia','Network rate|Netzwerkrate|Débit du réseau|Tasa de la red','Seconds per block|Sekunden pro Block|Secondes par bloc|Segundos por bloque','Units per block|Einheiten pro Block|Unités par bloc|Unidades por bloque'].map(s=>fields(estimate,s));
 const out=el(estimate,'output','—');
 for(const i of inputs){
  i.inputMode='decimal';i.maxLength=20;
  i.oninput=()=>{
   const [mine,net,seconds,reward]=inputs.map(i=>/^[0-9]{1,14}([.,][0-9]{1,8})?$/.test(i.value)?Number(i.value.replace(',','.')):NaN);
   out.textContent=mine>0&&net>=mine&&seconds>0&&reward>=0?
    (mine/net*86400/seconds*reward).toLocaleString(lang,{maximumSignificantDigits:8}):tr('Check inputs. Use matching rate units.|Eingaben prüfen. Beide Raten in derselben Einheit angeben.|Vérifiez les valeurs et utilisez la même unité de débit.|Revisa los datos y usa las mismas unidades de tasa.');
  };
 }
}
if(one('#slider')){
 const shortcuts=el(one('#supply'),'div');shortcuts.className='controls';
 for(const n of [0,1,2,4,8,16,32,55])button(shortcuts,'# '+(n*1050000).toLocaleString(lang),()=>{
  one('#slider').value=n*1050000;one('#slider').oninput();
 });
}
const verify=one('#verify');
if(verify){
 el(verify,'h2','Release history|Versionshistorie|Historique des versions|Historial de versiones');
 el(verify,'p','No public release or trusted signing key. SHA-256 compares bytes only. Do not select wallet files.|Keine öffentliche Version und kein bestätigter Signaturschlüssel. SHA-256 vergleicht nur Dateiinhalte. Keine Wallet-Dateien auswählen.|Aucune version publique ni clé de confiance. SHA-256 compare le contenu uniquement. Ne sélectionnez pas de portefeuille.|Sin versión pública ni clave de confianza. SHA-256 solo compara contenidos. No selecciones monederos.');
 const file=fields(verify,'Local package|Lokales Paket|Paquet local|Paquete local','file');
 const digest=fields(verify,'SHA-256');digest.maxLength=64;
 const out=el(verify,'output');let revision=0;
 file.onchange=digest.oninput=()=>{revision++;out.textContent=''};
 button(verify,'Compare locally|Lokal vergleichen|Comparer en local|Comparar en local',async()=>{
  const id=++revision,f=file.files[0],expected=digest.value.toLowerCase();
  try{
   if(!f||!f.size||f.size>67108864||!/^[a-f0-9]{64}$/.test(expected))throw Error();
   const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer()));
   if(revision===id)out.textContent=Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('')===expected?
    tr('Digest matches|Prüfsumme stimmt überein|Empreinte identique|Suma coincidente'):tr('Mismatch|Abweichung|Empreinte différente|Suma distinta');
  }catch{if(revision===id)out.textContent=tr('Check file and digest|Datei und Prüfsumme prüfen|Vérifiez le fichier et l’empreinte|Comprueba archivo y suma')+' · ≤ 64 MiB'}
 });
}
})();
