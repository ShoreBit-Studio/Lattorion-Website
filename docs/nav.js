'use strict';
const menu=document.querySelector('#menu');
const links=document.querySelector('#links');
const languages=document.querySelector('select.lang');
const finder=document.querySelector('#finder');
const theme=document.querySelector('#theme');
const up=document.querySelector('#up');
const query=document.querySelector('#query');
const matches=document.querySelector('#matches');
const drawer=matchMedia('(max-width: 1000px)');
function preference(key,value){
  try{
    if(value) localStorage.setItem('ltor-'+key,value);
    return localStorage.getItem('ltor-'+key);
  }catch{return null}
}
function selectLanguage(){
  languages.selectedIndex=[...languages.options].findIndex(o=>o.lang===document.documentElement.lang);
}
function switchTo(option,replace=false){
  const target=new URL(option.value,location.href);
  target.hash=location.hash;
  preference('language',option.lang);
  if(replace) location.replace(target);
  else location.assign(target);
}
selectLanguage();
if(location.pathname.endsWith('/') && !document.querySelector('.hub')){
  const code=preference('language')||navigator.languages.map(s=>s.split('-')[0]).find(s=>['en','fr','de','es'].includes(s))||'en';
  const option=[...languages.options].find(o=>o.lang===code);
  if(option && code!=='en') switchTo(option,true);
  else preference('language','en');
}
languages.onchange=()=>switchTo(languages.selectedOptions[0]);
function paint(){
  const light=preference('theme')==='light';
  document.documentElement.classList.toggle('light',light);
  glyph(theme,light?'moon':'sun');
  theme.setAttribute('aria-pressed',String(light));
}
paint();
theme.onclick=()=>{preference('theme',document.documentElement.classList.contains('light')?'dark':'light');paint()};
function dismiss(except){
  for(const entry of links.querySelectorAll('details')) if(entry!==except)entry.open=false;
}
function toggleMenu(open){
  links.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  glyph(menu,open?'close':'menu');
  if(!open)dismiss();
}
menu.onclick=()=>toggleMenu(!links.classList.contains('open'));
drawer.onchange=()=>toggleMenu(false);
document.addEventListener('click',e=>{
  if(menu.contains(e.target))return;
  if(!links.contains(e.target)||e.target.closest('a'))toggleMenu(false);
  else dismiss(e.target.closest('details'));
});
document.addEventListener('focusin',e=>{
  if(!links.contains(e.target)&&e.target!==menu)toggleMenu(false);
});
const active=links.querySelector('[aria-current]')||links.querySelector('a');
active.setAttribute('aria-current','page');
active.closest('details')?.classList.add('current');
function scrollState(){
  up.hidden=scrollY<430;
  const items=[...document.querySelectorAll('.toc a')];
  const visible=items.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=145).pop();
  for(const a of items){
    if(a===visible)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
scrollState();
addEventListener('scroll',scrollState,{passive:true});
up.onclick=()=>{scrollTo(0,0);document.querySelector('header a').focus({preventScroll:true})};
function normalize(s){return s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()}
function results(){
  const words=normalize(query.value.trim()).split(/\s+/);
  matches.replaceChildren();
  const found=window.siteIndex.filter(([,title,body])=>words.every(w=>normalize(title+' '+body).includes(w)));
  found.sort((a,b)=>Number(normalize(b[1]).includes(words[0]))-Number(normalize(a[1]).includes(words[0])));
  for(const [url,title,body] of found){
    const a=document.createElement('a');
    a.href=url;
    a.textContent=title;
    const hint=document.createElement('span');
    const start=Math.max(0,normalize(body).indexOf(words[0])-30);
    hint.textContent=(start?'…':'')+body.slice(start,start+105)+'…';
    a.append(hint);
    a.onclick=()=>finder.close();
    matches.append(a);
  }
  if(!found.length)matches.textContent=finder.dataset.empty;
}
query.oninput=results;
function search(){
  if(document.querySelector('dialog[open]'))return;
  toggleMenu(false);
  query.value='';
  results();
  finder.showModal();
  query.focus();
}
document.querySelector('#find').onclick=search;
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}
  if(finder.open){
    if(e.target===query&&e.key==='Enter')matches.querySelector('a')?.click();
    if(e.target===query&&e.key==='ArrowDown'){e.preventDefault();matches.querySelector('a')?.focus()}
    return;
  }
  if(e.target===menu && e.key==='Tab'&&!e.shiftKey&&links.classList.contains('open')){
    e.preventDefault();links.querySelector('a').focus();
  }
  if(e.key==='Escape'){
    const open=links.querySelector('details[open]');
    if(open){dismiss();open.querySelector('summary').focus()}
    else if(links.classList.contains('open')){toggleMenu(false);menu.focus()}
  }
});
addEventListener('pageshow',()=>{selectLanguage();paint();toggleMenu(false)});
function glyph(el,name){
  const paths={
    menu:'M3 6H21M3 12H21M3 18H21',close:'M5 5L19 19M19 5L5 19',
    top:'M5 15L12 8L19 15',sun:'M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12',
    moon:'M20 15A9 9 0 0 1 9 4A9 9 0 1 0 20 15Z',
    pause:'M9 5V19M15 5V19',play:'M7 4L20 12L7 20Z',check:'M4 13L10 19L21 5',
    zoom:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15'
  };
  el.innerHTML='<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
}
glyph(menu,'menu');
glyph(up,'top');
document.querySelectorAll('dialog form button').forEach(el=>glyph(el,'close'));
const settings=document.createElement('div');
settings.className='preferences';
links.append(settings);
function layout(){
  if(drawer.matches)settings.append(languages,theme);
  else{
    const tools=document.querySelector('.utilities');
    tools.append(theme);
    tools.after(languages);
  }
}
layout();
drawer.addEventListener('change',layout);
