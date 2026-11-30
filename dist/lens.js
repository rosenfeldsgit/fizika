(() => {
'use strict';
const el=id=>document.getElementById(id);
const svg=el('ray-diagram'), distance=el('distance'), focusRange=el('focus');
const format=new Intl.NumberFormat('ru',{maximumFractionDigits:1});
function draw(){
 const d=+distance.value,f=+focusRange.value,b=d===f?Infinity:d*f/(d-f);
 const w=svg.clientWidth,h=svg.clientHeight,cx=w/2,cy=h/2;
 if(!w)return;
 // Keep a fixed optical bench so movement remains visible near the focus.
 const sx=(cx-13)/Math.max(34,d+3,f+3), objectH=h*.19;
 const x=v=>cx+v*sx, ox=x(-d), top=cy-objectH, mint='#7de2d2';
 const line=(x1,y1,x2,y2,color,width=1.6,dash='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
 const arrow=(px,y,color)=>{const size=Math.min(7,Math.abs(y-cy)*.45),tail=y+Math.sign(cy-y)*size;return line(px,cy,px,y,color,2)+line(px,y,px-size*.65,tail,color,2)+line(px,y,px+size*.65,tail,color,2)};
 const orange='#ffa34e';
 let s='<defs><pattern id="grid" width="32" height="24" patternUnits="userSpaceOnUse"><path d="M32 0H0V24" fill="none" stroke="#24262d"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/>';
 s+=line(0,cy,w,cy,'#686c76',1);
 const half=h*.43,r=Math.min(18,w*.027);
 s+='<path d="M '+cx+' '+(cy-half)+' q '+(2*r)+' '+half+' 0 '+(2*half)+' q '+(-2*r)+' '+(-half)+' 0 '+(-2*half)+'Z" fill="#182750" stroke="#779aff"/>';
 const end=(w-cx)/sx;
 s+=line(ox,top,cx,top,orange)+line(cx,top,w,top+objectH*end/f,orange)+line(ox,top,w,cy+objectH*end/d,orange);
 let note='';
 if(Number.isFinite(b)){
   const ix=x(b),iy=cy+objectH*b/d;
   if(b<0)s+=line(cx,top,ix,iy,orange,1.2,'4 5')+line(cx,cy,ix,iy,orange,1.2,'4 5');
   s+=arrow(ix,iy,mint);
   if(ix<5||ix>w-5||iy<6||iy>h-6)note='Вершина изображения за краем схемы.';
 }
 for(const v of [-f,f])s+='<circle cx="'+x(v)+'" cy="'+cy+'" r="3" fill="#89a4ff"/><text x="'+(x(v)+(v===-d?8:0))+'" y="'+(cy+18)+'" text-anchor="middle" fill="#bdcaff" font-family="serif" font-size="14">F</text>';
 s+=arrow(ox,top,'#f3f4f8');
 svg.setAttribute('viewBox','0 0 '+w+' '+h); svg.innerHTML=s;
 for (const input of [distance, focusRange]) {
   input.style.setProperty('--position', 100 * (input.value - input.min) / (input.max - input.min) + '%');
 }
 el('distance-value').textContent=d+' см';el('focus-value').textContent=f+' см';
 distance.setAttribute('aria-valuetext',d+' см');focusRange.setAttribute('aria-valuetext',f+' см');
 el('image-distance').textContent=Number.isFinite(b)?format.format(Math.abs(b))+' см':'∞';
 const type=b<0?'Мнимое, прямое': 'Действительное, перевёрнутое';
 const size=d===2*f?'равное предмету':Math.abs(b)>d?'увеличенное':'уменьшенное';
 const desc=d===f?'Лучи за линзой параллельны. Изображение на бесконечности.':type+', '+size+'. '+note;
 el('image-type').textContent=desc.trim();svg.setAttribute('aria-label','Ход лучей. '+desc);
 el('explanation').textContent=d===f?'Предмет в фокусе. Лучи от его вершины после линзы идут параллельно, поэтому на экране на конечном расстоянии резкого изображения не получится.':b<0?'Предмет между фокусом и линзой. За линзой лучи расходятся. Пунктир показывает их продолжения назад. Они пересекаются со стороны предмета, где наблюдатель видит мнимое изображение.':'Луч, параллельный оптической оси, проходит после линзы через правый фокус F. Луч через центр линзы сохраняет направление. В точке их пересечения находится вершина изображения. Здесь его можно получить на экране.';
}
distance.addEventListener('input', draw);
focusRange.addEventListener('input', draw);
new ResizeObserver(draw).observe(svg);
draw();
})();
