// Optional, read-only snapshot. An offline publisher must validate the chain first.
(()=>{
 const panel=document.querySelector('#public-dashboard,#public-explorer');
 if(!panel)return;
 const lang=document.documentElement.lang;
 const tr=s=>s.split('|')[['en','de','fr','es'].indexOf(lang)]??s;
 const add=(parent,tag,text='')=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 const title=add(panel,'h2','Testnet');
 const status=add(panel,'p');status.role='status';
 const body=add(panel,'div');
 const fields=['Height|Blockhöhe|Hauteur|Altura','Block time (s)|Blockzeit (s)|Temps par bloc (s)|Tiempo por bloque (s)','TPS','Difficulty|Schwierigkeit|Difficulté|Dificultad','Hashrate (H/s)','Peers','Mempool','LTOR'];
 const offline=()=>{
  status.textContent=tr('No verified feed|Keine geprüfte Datenquelle|Aucune source vérifiée|Sin fuente verificada');
  render();
 };
 function render(data){
  body.replaceChildren();
  if(panel.id==='public-dashboard'){
   const grid=add(body,'dl');grid.className='facts';
   fields.forEach((name,i)=>{
    const card=add(grid,'div');add(card,'dt',tr(name));
    add(card,'dd',data?.values[i]?.toLocaleString(lang,{maximumFractionDigits:8})??'—');
   });
  }else if(data){
   const q=add(body,'input');q.setAttribute('aria-label','Block / TX');q.placeholder='Block / TX';
   const list=add(body,'div');
   q.oninput=()=>{
    list.replaceChildren();
    for(const block of data.blocks){
     const key=q.value.trim().toLowerCase();
     if(!key||String(block.height)===key||block.id===key||block.tx.includes(key)){
      const card=add(list,'details');
      add(card,'summary','#'+block.height+' · '+block.id);
      for(const tx of block.tx)add(card,'p',tx);
     }
    }
    if(!list.children.length)add(list,'p',tr('Not in snapshot|Nicht im Auszug|Absent de cet extrait|Fuera de la muestra'));
   };
   q.oninput();
  }
 }
 offline();
 if(location.protocol!=='https:'||!panel.dataset.chain)return;
 const hash=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
 async function read(){
  try{
   const res=await fetch('./api/v1/snapshot.json',{credentials:'omit',cache:'no-store',mode:'same-origin',redirect:'error',signal:AbortSignal.timeout(6000)});
   if(!res.ok||res.headers.get('content-type')?.split(';')[0]!=='application/json')throw Error();
   const reader=res.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});
   let text='',size=0;
   while(true){
    const {value,done}=await reader.read();
    if(done)break;
    if((size+=value.length)>131072){await reader.cancel();throw Error()}
    text+=decoder.decode(value,{stream:true});
   }
   const d=JSON.parse(text+decoder.decode()),age=Date.now()-d.observedAt;
   if(d.version!==1||d.network!=='testnet'||d.chain!==panel.dataset.chain||
      !Number.isSafeInteger(d.observedAt)||age<0||age>=120000||
      !Array.isArray(d.values)||d.values.length!==8||!Number.isSafeInteger(d.values[0])||
      d.values.some(x=>x!==null&&(!Number.isFinite(x)||x<0||x>Number.MAX_SAFE_INTEGER))||
      !Array.isArray(d.blocks)||!d.blocks.length||d.blocks.length>20||
      d.blocks.some((b,i)=>b.height!==d.values[0]-i||b.height<0||!hash(b.id)||!Array.isArray(b.tx)||!b.tx.every(hash)))throw Error();
   render(d);status.textContent='Testnet · '+new Date(d.observedAt).toISOString();
   setTimeout(offline,120000-age);
  }catch{offline()}
 }
 read();
})();
