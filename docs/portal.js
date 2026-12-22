'use strict';
const t = (en,de,fr,es)=>({en,de,fr,es})[document.documentElement.lang];
const tool = document.querySelector('.tool');
const by = id=>document.getElementById(id);
function chart(values,x=values.length-1) {
  const scale=Math.max(...values,1);
  const point=(v,i)=>[10+580*i/(values.length-1),150-137*v/scale];
  const points=values.map(point);
  const [a,b]=point(values[Math.floor(x)] + (x%1)*((values[Math.ceil(x)]??values.at(-1))-values[Math.floor(x)]),x);
  return `<svg class="plot" viewBox="0 0 600 170" aria-hidden="true">
  <path d="M10 15H590 M10 82H590 M10 150H590" stroke="#413869"/>
  <polyline points="${points.join(' ')}" stroke="#b899ff" stroke-width="4"/>
  <path d="M${a} 150V${b}" stroke="#79f0ff"/><circle cx="${a}" cy="${b}" r="6" fill="#79f0ff"/></svg>`;
}
function supply() {
  const period=1050000n,cap=21000000000000000n;
  function issued(h) {
    const rest=cap >> (h/period);
    return cap-rest+(rest-rest/2n)*(h%period)/period;
  }
  const format=n=>(n/100000000n).toLocaleString(document.documentElement.lang)+(document.documentElement.lang==='en'?'.':',')+String(n%100000000n).padStart(8,'0')+' LTOR';
  tool.innerHTML=`<label for="h">${t('Block height','Blockhöhe',"Hauteur du bloc","Altura del bloque")}</label>
  <input id="h" inputmode="numeric" maxlength="16" value="1050000">
  <input type="range" min="0" max="57750000" value="1050000" id="slider" aria-label="${t('Height','Höhe',"Hauteur","Altura")}">
  <div id="curve"></div><output id="totals" aria-live="polite"></output>`;
  function update(){
    if(!/^(0|[1-9][0-9]{0,15})$/.test(by('h').value)) {
      by('curve').replaceChildren();
      by('totals').textContent=t('Enter a nonnegative integer.','Nichtnegative Ganzzahl eingeben.',"Saisissez un entier positif ou nul.","Introduce un entero no negativo.");
      return;
    }
    const h=BigInt(by('h').value);
    const total=issued(h);
    by('slider').value=String(h);
    const end=Number(by('slider').max);
    const v=Number(by('slider').value);
    const data=Array.from({length:56},(_,i)=>Number(issued(BigInt(i)*period)));
    by('curve').innerHTML=chart(data,v/1050000)+
      '<small>0 → 57,750,000 · '+t('one point per halving','ein Punkt je Halbierung',"un point par réduction de moitié","un punto por reducción a la mitad")+'</small>';
    by('totals').innerHTML=t('Issued','Ausgabe',"Émission cumulée","Emisión acumulada")+'<b>'+format(total)+'</b>'+t('Block subsidy','Blockprämie',"Subvention du bloc","Subsidio del bloque")+'<b>'+format(h?total-issued(h-1n):0n)+'</b>';
  }
  by('slider').oninput=()=>{by('h').value=by('slider').value;update()};
  by('h').oninput=update;update();
}
function steps(labels,copy){
  tool.innerHTML='<small>'+t('Illustration only','Nur eine Illustration',"Illustration","Solo ilustración")+'</small><div class="stages"></div><p role="status"></p><button id="next"></button> <button id="reset">'+t("Reset","Zurücksetzen","Réinitialiser","Reiniciar")+'</button>';
  let step=0;
  function draw(){
    tool.querySelector('.stages').innerHTML=labels.map((v,i)=>'<b class="'+(step===i?'hot':'')+'">'+v+'</b>').join(' → ');
    tool.querySelector('p').textContent=copy[step];
    by('next').textContent=step===copy.length-1?t('Replay','Wiederholen',"Rejouer","Repetir"):t('Next step','Weiter',"Étape suivante","Paso siguiente");
  }
  by('next').onclick=()=>{step=(step+1)%copy.length;draw()};
  by('reset').onclick=()=>{step=0;draw()};draw();
}
function explorer(){
  const rows=[3,2,1].map(n=>({height:n,id:'demo-b'+n,tx:'demo-t'+n,amount:n*2}));
  tool.innerHTML=`<small>Offline · ${t('Fictional data','Fiktive Daten',"Données fictives","Datos ficticios")}</small><form><label for="q">${t('Height or ID','Höhe oder ID',"Hauteur ou identifiant","Altura o identificador")}</label><input id="q" maxlength="64" placeholder="3 / demo-b3 / demo-t3"><button>${t('Search','Suchen',"Rechercher","Buscar")}</button></form>
    <div class="shortcuts">${rows.map(r=>'<button>#'+r.height+' · '+r.id+'</button>').join('')}</div><output></output>`;
  function show(query){
    const row=rows.find(r=>[r.id,r.tx,String(r.height)].includes(query));
    const out=tool.querySelector('output');
    if(!row){out.textContent=t('No demo record found.','Kein Demo-Eintrag gefunden.',"Aucun résultat.","Sin resultados.");return}
    const tx=query===row.tx;
    out.innerHTML=tx?'<b>'+row.tx+'</b>'+row.amount+' LTOR · '+t('Demo transfer','Demo-Überweisung',"Transfert fictif","Transferencia ficticia")+'<br>':'<b>Block '+row.id+'</b>'+t('Depth','Tiefe',"Profondeur","Profundidad")+' '+(4-row.height)+'<br>';
    const link=document.createElement('button');
    link.textContent=tx?row.id:row.tx;link.onclick=()=>show(link.textContent);out.append(link);
  }
  tool.querySelector('form').onsubmit=e=>{e.preventDefault();show(by('q').value.trim().toLowerCase())};
  tool.querySelectorAll('.shortcuts button').forEach((el,i)=>el.onclick=()=>show(rows[i].id));
  show(rows[0].id);
}
function dashboard(){
  tool.innerHTML='<small>'+t('Offline · fictional examples','Offline · erfundene Beispiele',"Hors ligne · exemples fictifs","Sin conexión · ejemplos ficticios")+'</small>';
  for(const [name,data] of [
    [t('Block time','Blockzeit',"Temps par bloc","Tiempo por bloque")+' (s)',[51,72,48,68,60,55]],
    [t('Difficulty index','Schwierigkeitsindex',"Indice de difficulté","Índice de dificultad"),[100,103,103,98,97,102]],
    [t('Hashrate index','Hashrate-Index',"Indice de hachage","Índice de hash"),[100,90,110,93,100,111]],
    [t('Transactions per block','Transaktionen je Block',"Transactions par bloc","Transacciones por bloque"),[8,14,21,6,18,24]]]){
    tool.insertAdjacentHTML('beforeend','<h3>'+name+'</h3>'+chart(data)+'<p>'+t('Six sample blocks','Sechs Beispielblöcke',"Six blocs fictifs","Seis bloques de ejemplo")+' · '+data.join(' / ')+'</p>');
  }
}
function selectView(core){
 const values=core?[t('Wallet','Wallet','Portefeuille','Monedero'),t('Mining','Mining','Minage','Minería'),t('Node','Node','Nœud','Nodo'),t('Explorer','Explorer','Explorateur','Explorador')]:['Windows','Linux','macOS'];
 tool.innerHTML='<div class="shortcuts">'+values.map(v=>'<button>'+v+'</button>').join('')+'</div><p role="status"></p>'+(core?'<a><img></a>':'');
 const buttons=tool.querySelectorAll('button');
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
  if(core){
    const img=tool.querySelector('img');
    img.src=tool.querySelector('a').href='assets/'+['core-wallet-en-1280','mining','node','explorer'][i]+'.png';
    img.srcset=img.getAttribute('src').replace('.png','.webp');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.4},{opacity:1}],{duration:280});
    img.alt='Core · '+values[i];tool.querySelector('p').textContent=values[i]+' · '+t('Sample data','Beispieldaten',"Données fictives","Datos ficticios");
  } else tool.querySelector('p').textContent=values[i]+' · '+(i?t('No public package','Kein öffentliches Paket',"Aucun paquet public","Sin paquete público"):t('Internal build only','Nur interner Build',"Version interne","Versión interna"));
 });
 buttons[0].click();
}
switch(tool?.id){
 case 'mining':steps(['CPU','GPU','CPU','GPU',t('Node','Node',"Nœud","Nodo")],[
 t('Round 1. Argon2d uses memory. A SHA-256 check gates the search.','Runde 1. Argon2d nutzt Speicher. Eine SHA-256-Prüfung gibt die Suche frei.',"Premier tour. Argon2d utilise la mémoire. SHA-256 contrôle le résultat.","Primera ronda. Argon2d usa memoria. SHA-256 controla el resultado."),
 t('Search candidate numbers in parallel. Combine both results.','Kandidaten parallel suchen. Beide Ergebnisse verbinden.',"Recherche parallèle des candidats et combinaison des résultats.","Busca candidatos en paralelo y combina los resultados."),
 t('Round 2 starts from the previous result. Repeat the memory step.','Runde 2 verwendet das vorige Ergebnis. Speicherarbeit wiederholen.',"Le second tour reprend le résultat précédent et répète le travail mémoire.","La segunda ronda usa el resultado anterior y repite el trabajo de memoria."),
 t('The second search depends on the new state. Record the successful nonce pairs.','Die zweite Suche hängt vom neuen Zustand ab. Erfolgreiche Nonce-Paare speichern.',"La deuxième recherche dépend du nouvel état. Conservez les paires de nonces.","La segunda búsqueda depende del nuevo estado. Guarda los pares de nonces."),
 t('The node checks both rounds and the block rules. This demo performs no mining.','Die Node prüft beide Runden und die Blockregeln. Die Demo betreibt kein Mining.',"Le nœud vérifie les deux tours et le bloc. Aucun minage réel.","El nodo verifica ambas rondas y el bloque. No se realiza minería.")]);break;
 case 'pulse':steps(['Alice','Bob','Carol'],[t('Alice wants to pay Carol 10 test units.','Alice möchte Carol 10 Testeinheiten zahlen.',"Alice veut payer 10 unités à Carol.","Alice quiere pagar 10 unidades a Carol."),t('Bob needs capacity to forward 10 units.','Bob braucht Kapazität für 10 Einheiten.',"Bob doit pouvoir transmettre 10 unités.","Bob necesita capacidad para transferir 10 unidades."),t('Alice −10, Bob unchanged, Carol +10.','Alice −10, Bob unverändert, Carol +10.',"Alice −10, Bob sans changement, Carol +10.","Alice −10, Bob sin cambios, Carol +10.")]);break;
 case 'supply':supply();break;
 case 'explorer':explorer();break;
 case 'dashboard':dashboard();break;
 case 'core':case 'downloads':selectView(tool.id==='core');break;
}
