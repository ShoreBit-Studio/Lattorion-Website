const local=(en,de,fr,es)=>({en,de,fr,es})[document.documentElement.lang];
const preview = document.querySelector('dialog');
document.querySelector('#zoom').onclick = e => {
  if (preview.showModal && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    preview.querySelector('img').src=e.currentTarget.href;
    preview.showModal();
  }
};
preview.onclick = e => { if (e.target === preview) preview.close(); };

document.querySelector('.art').classList.add('ready');


for (const group of document.querySelectorAll('.sequence')) {
  const buttons = group.querySelectorAll('button');
  for (const [index, button] of buttons.entries()) {
    button.onclick = () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      const flow = group.closest('article').querySelector('.flow');
      if (flow) flow.dataset.step = index;
      group.nextElementSibling.textContent = button.dataset.copy;
    };
  }
}

// Draw fine lines at display resolution only when the hero changes size.
const mesh = document.querySelector('#mesh');
function drawMesh() {
  const {width:w, height:h} = mesh.getBoundingClientRect();
  const scale = Math.min(devicePixelRatio, w <= 800 ? 1.5 : 2);
  mesh.width = w * scale;
  mesh.height = h * scale;
  const c = mesh.getContext('2d');
  if (!c) return;
  c.scale(scale,scale);
  const narrow = w <= 800;
  const center = narrow ? .5 : .75;
  const y = narrow ? h - Math.min(w*0.36,180) : h*.51;
  const size = Math.min(w*(narrow ? .95 : .53),760);
  c.translate(w*center,y);
  c.scale(size/700,size/700);
  c.globalCompositeOperation = 'lighter';
  const lines = narrow ? 40 : 64;
  for(let i=0;i<lines;i++){
    const t=i/(lines-1);
    const hue = c.createLinearGradient(-640,0,410,0);
    hue.addColorStop(0,'#512aff00');
    hue.addColorStop(.24,'#7844fb47');
    hue.addColorStop(.5,'#8735ffac');
    hue.addColorStop(.82,'#5544ff99');
    hue.addColorStop(1,'#44cbff72');
    c.strokeStyle=hue;
    c.lineWidth=.65;
    c.beginPath();
    c.moveTo(-680,245+60*t);
    c.bezierCurveTo(-360,220+190*t,-410,-210+250*t,-100,20+140*t);
    c.bezierCurveTo(210,250+30*t,165,-330+420*t,660,-130-160*t);
    c.stroke();
  }
  for(let i=1;i<240;i++){
    const x=530*Math.sin(i*42.7), dy=320*Math.sin(i*23.4);
    c.fillStyle='rgba(195,188,255,'+(.56*Math.cos(i)**2)+')';
    c.beginPath();
    c.arc(x,dy,i%8===0?1.4:.75,0,2*Math.PI);
    c.fill();
  }
}
new ResizeObserver(drawMesh).observe(mesh);
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('figure,article,.timeline li').forEach(el => observer.observe(el));
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const art = document.querySelector('.art');
const hero = document.querySelector('.hero');
hero.addEventListener('pointermove', e => {
  if (document.body.classList.contains('paused') || reduced.matches || e.pointerType !== 'mouse') return;
  const rect = art.getBoundingClientRect();
  const x = (e.clientX - rect.x) / rect.width - .5;
  const y = (e.clientY - rect.y) / rect.height - .5;
  art.style.setProperty('--shine',Math.max(0,Math.min(100,(x+.5)*100))+'%');
  art.style.rotate = [ -y, x, 0, Math.min(13,Math.hypot(x,y)*28)+'deg' ].join(' ');
});
hero.onpointerleave = reduced.onchange = () => art.style.rotate = '';

const zoom = document.querySelector('#zoom');
const choices = document.querySelectorAll('.choices button');
for (const choice of choices) {
  choice.onclick = () => {
    for (const other of choices) other.setAttribute('aria-pressed',String(other===choice));
    const name = choice.querySelector('b').textContent;
    const url = 'assets/'+choice.dataset.image+'.png';
    zoom.href = preview.querySelector('a').href = url;
    for (const img of [zoom.querySelector('img'),preview.querySelector('img')]) {
      if(zoom.contains(img)){img.srcset=url.replace('.png','.webp');img.src=url}
      img.alt = 'Lattorion Core '+name+local(' with simulated local data',' mit Beispieldaten',' avec données fictives',' con datos ficticios');
    }
    document.querySelector('figcaption strong').textContent = name;
    if (!document.body.classList.contains("paused") && !reduced.matches) zoom.animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],260);
  };
}

const network = document.querySelector('.network');
const route = document.querySelector('#route');
route.onclick = () => {
  const sent = network.classList.toggle('sent');
  const amounts = sent ? [10,20,10] : [20,20,0];
  network.querySelectorAll('b').forEach((el,i) => el.textContent = amounts[i]);
  network.querySelector('p').textContent = sent
    ? local("Alice pays 10 and Carol receives 10. Bob gains 10 on one channel and spends 10 on the other.","Alice zahlt 10, Carol erhält 10. Bobs Saldo bleibt gleich.","Alice paie 10 et Carol reçoit 10. Le solde de Bob reste identique.","Alice paga 10 y Carol recibe 10. El saldo de Bob no cambia.")
    : local("Alice and Carol each have a channel with Bob.","Alice und Carol haben jeweils einen Kanal mit Bob.","Alice et Carol ont chacune un canal avec Bob.","Alice y Carol tienen cada una un canal con Bob.");
  route.textContent = sent ? local("Reset example","Zurücksetzen","Réinitialiser","Reiniciar") : local("Trace a payment","Zahlung verfolgen","Suivre le paiement","Seguir el pago");
};

const motion = document.querySelector('#motion');
motion.onclick = () => {
  const paused = document.body.classList.toggle('paused');
  glyph(motion,paused?'play':'pause');
  motion.title = paused ? local("Resume animations","Animationen fortsetzen","Reprendre les animations","Reanudar animaciones") : local("Pause animations","Animationen pausieren","Suspendre les animations","Pausar animaciones");
  motion.setAttribute('aria-label',motion.title);
};
glyph(motion,'pause');
glyph(document.querySelector('.proof'),'check');
glyph(zoom.appendChild(document.createElement('span')),'zoom');
const round=document.querySelector('#round');
const labelRound=round.textContent;
round.parentElement.querySelector('.sequence').before(round);
const phases=[...document.querySelectorAll('.flow + div .sequence button')];
const steps=document.querySelectorAll('#signatures .sequence button');
steps.forEach((button,i)=>button.addEventListener('click',()=>{
  const output=document.querySelector('.shield output');
  output.textContent='0'+(i+1)+' / 04';
  output.style.setProperty('--progress',25*(i+1)+'%');
}));
let timer;
function stopRound(){
  clearInterval(timer);
  timer=null;
  round.textContent=labelRound;
}
phases.forEach(button=>button.addEventListener('click',stopRound));
round.onclick=()=>{
  if(timer)return stopRound();
  let i=0;
  phases[i].click();
  round.textContent=round.dataset.stop;
  timer=setInterval(()=>{
    // Reuse the step renderer without firing the manual stop handler.
    phases[++i].onclick();
    if(i===phases.length-1)stopRound();
  },3600);
};
motion.addEventListener('click',stopRound);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRound()});
