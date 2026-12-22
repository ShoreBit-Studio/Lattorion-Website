// Actual side planes along the perimeter of the folded L in CSS 3D space.
const stage = document.querySelector('.art');
const model = document.createElement('div');
model.className='solid';
const front = document.createElement('img');
front.src='assets/signet.svg';
front.alt='';
model.append(front);
const points=[[202,553.5],[366,236],[376,220],[398,216],[488,216],[368.4,453.4],[590,453.4],[550,533],[539,548],[517,553.5]];
const edges=points.map(()=>model.appendChild(document.createElement('span')));
function sizeModel(){
  const u=model.offsetWidth/414.2;
  points.forEach(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length];
    const edge=edges[i];
    edge.style.cssText='left:'+((x-189)*u)+'px;top:'+((y-177.65)*u)+'px;width:'+(Math.hypot(a-x,b-y)*u+1)+'px;height:'+42*u+'px;transform:rotateZ('+Math.atan2(b-y,a-x)+'rad) rotateX(-90deg)';
  });
}
stage.append(model);
new ResizeObserver(sizeModel).observe(model);
const field=document.querySelector('.constellation');
field.innerHTML='<svg viewBox="0 0 640 460"><path d="M22 248 122 95 221 160 380 55 528 118 604 266 492 350 367 407 242 360 112 380 22 248 M122 95 242 360 528 118 492 350 221 160 22 248"/></svg>';
const svg=field.firstElementChild;
for(const [x,y] of [[22,248],[122,95],[221,160],[380,55],[528,118],[604,266],[492,350],[367,407],[242,360],[112,380]]){
 const dot=document.createElementNS(svg.namespaceURI,'circle');
 dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r',3);
 svg.append(dot);
}
svg.append(svg.firstElementChild.cloneNode());
