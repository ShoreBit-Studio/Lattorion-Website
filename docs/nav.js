const menu = document.querySelector('#menu');
const links = document.querySelector('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', e => {
  const current=e.target.closest('nav details');
  for(const entry of links.querySelectorAll('details')) if(entry!==current) entry.open=false;
  if (e.target !== menu && !current) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  const open = links.querySelector('details[open]');
  if(e.key==='Escape' && open) {
    open.open=false;
    open.querySelector('summary').focus();
  } else if (e.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function highlight() {
  const anchors = [...links.querySelectorAll('a[href^="#"]')];
  if (!anchors.length) return;
  const active = anchors.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 110).pop();
  const end = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
  for (const a of anchors) {
    if (a === (end ? anchors.at(-1) : active)) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll', highlight, {passive:true});
addEventListener('resize', highlight);
highlight();

menu.addEventListener('keydown',event=>{
  if(event.key==='Tab' && !event.shiftKey && links.classList.contains('open')){
    event.preventDefault();
    links.querySelector('a').focus();
  }
});
links.addEventListener('focusout',event=>{
 if(!links.contains(event.relatedTarget) && event.relatedTarget) {
   links.querySelectorAll('details').forEach(item=>item.open=false);
   toggleMenu(false);
 }
});
const languages = document.querySelector('select.lang');
languages.addEventListener('change',()=>{
 const target = new URL(languages.value,location.href);
 target.hash = location.hash;
 location.assign(target);
});
addEventListener('pageshow',()=>{languages.selectedIndex=[...languages.options].findIndex(o=>o.lang===document.documentElement.lang)});
