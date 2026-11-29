const blue='#83a7ff', orange='#ff9b48', ink='#d9dce4', pale='#233e69';
export const fmt=(v,d=1)=>Number(v.toFixed(d)).toLocaleString('ru-RU',{maximumFractionDigits:d});
const rect=(x,y,w,h,fill,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const line=(x,y,X,Y,col=ink,w=2)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+col+'" stroke-width="'+w+'"/>';
const dot=(x,y,r=3,col=blue)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'"/>';
const label=(x,y,s,anchor='start',size=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" fill="'+ink+'">'+s+'</text>';
const path=(pts,c,w=2)=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const fract=x=>x-Math.floor(x);
const noise=i=>fract(Math.sin(i*78.233+12.9898)*43758.5453);
const bounce=x=>1-Math.abs(2*fract(x/2)-1);
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const samples=(lo,hi,f)=>seq(65,i=>{const x=lo+(hi-lo)*i/64;return [x,f(x)]});
const R=8.314;
function plot(series,point,xname,yname,area=[]){
 const pts=series.flatMap(s=>s[0]).concat(point?[point]:[]);
 let xmin=Math.min(...pts.map(p=>p[0])),xmax=Math.max(...pts.map(p=>p[0]));
 let ymin=Math.min(0,...pts.map(p=>p[1])),ymax=Math.max(0,...pts.map(p=>p[1]));
 if(xmin===xmax){xmin-=1;xmax+=1} if(ymin===ymax)ymax+=1;
 const X=x=>48+246*(x-xmin)/(xmax-xmin),Y=y=>151-115*(y-ymin)/(ymax-ymin);
 let g=label(8,18,yname)+label(299,189,xname,'end');
 for(let i=0;i<=2;i++){
 const v=ymin+(ymax-ymin)*i/2;g+=line(48,Y(v),294,Y(v),'#313744',1)+label(43,Y(v)+4,fmt(v),'end',11);
 const x=xmin+(xmax-xmin)*i/2;g+=label(X(x),168,fmt(x),'middle',11)}
 g+=line(48,36,48,151)+line(48,151,294,151);
 if(area.length>2)g+='<polygon points="'+area.map(([x,y])=>[X(x),Y(y)].join(',')).join(' ')+'" fill="#83a7ff" fill-opacity=".16"/>';
 for(const [ps,c] of series)g+=path(ps.map(([x,y])=>[X(x),Y(y)]),c);
 if(point)g+=dot(X(point[0]),Y(point[1]),5,orange);
 return g;
}
function cylinder(v,n,t=0,water=0){
 const top=152-110*v,bottom=168,wl=bottom-water;
 let s=rect(47,24,218,144,'#111823',ink)+rect(49,wl,214,water,pale)
 +rect(151,4,9,top-4,'#8492a5')+rect(48,top,216,7,'#536078',ink)+line(138,6,174,6,ink,4);
 for(let i=0;i<n;i++)s+=dot(55+201*bounce(noise(i)*2+t*(.1+noise(i+4)*.1)),top+12+(wl-top-16)*bounce(noise(i+201)*2+t*(.12+noise(i+12)*.16)),2.4);
 return s;
}
function saturation(t){const k=t+273.15,a=1-k/647.096;return 22.064e9*Math.exp(647.096/k*(-7.85951783*a+1.84408259*a**1.5-11.7866497*a**3+22.6807411*a**3.5-15.9618719*a**4+1.80122502*a**7.5))/(461.51805*k)}
const slider=(key,name,min,max,step,value,unit='')=>({key,name,min,max,step,value,unit});
const choice=(key,name,options,value=0)=>({key,name,options,value});
export const labs=[];
function lab(title,question,controls,source,model){labs.push({title,question,controls,source,model})}
const out=(scene,chart,values,formula,answer,caption='')=>({scene,chart,values,formula,answer,caption});
const temp=slider('T','Температура',200,600,10,300,'К');
lab('Движение молекул','Что произойдёт после удаления перегородки?',[
 choice('mode','Наблюдение',['Диффузия','Броуновское движение']),slider('time','Момент наблюдения',0,100,1,0,'шаг')],'12-7-molecular-transport-phenomena-diffusion-osmosis-and-related-processes',s=>{
 const walk=(i,k,axis)=>noise(i*137+k*19+axis*311)-.5;
 function pos(i,k){
 let x=i<36?noise(i)*.47:.53+noise(i)*.47,y=noise(i+180);
 for(let j=1;j<=k;j++){x=bounce(x+walk(i,j,1)*.2);y=bounce(y+walk(i,j,2)*.23)}
 return [x,y]}
 let a=rect(20,22,268,145,'#111823',ink),ps=[],val;
 if(!s.mode){for(let i=0;i<72;i++){const [x,y]=pos(i,s.time);a+=dot(24+260*x,26+137*y,3,i<36?blue:orange)}
 if(!s.time)a+=line(155,23,155,167);
 for(let k=0;k<=100;k+=2)ps.push([k,seq(36,i=>pos(i,k)[0]>.5?1:0).reduce((a,b)=>a+b,0)]);
 val=seq(36,i=>pos(i,s.time)[0]>.5?1:0).reduce((a,b)=>a+b,0)
 }else{let x=150,y=95,trail=[[x,y]];for(let k=1;k<=100;k++){x=29+252*bounce((x+walk(9,k,1)*14-29)/252);y=31+126*bounce((y+walk(9,k,2)*14-31)/126);ps.push([k,Math.hypot(x-150,y-95)]);if(k<=s.time)trail.push([x,y])}ps.unshift([0,0]);a+=path(trail,orange)+dot(...trail[trail.length-1],8,orange);for(let i=0;i<42;i++){const [x,y]=pos(i,s.time);a+=dot(24+260*x,26+137*y,2)}val=ps[s.time][1]}
 return out(a,plot([[ps,blue]],[s.time,val],'Шаг',s.mode?'Смещение, усл. ед.':'Синих частиц справа'),[['Наблюдение',s.mode?'Крупная частица':'Два газа'],['Шаг',s.time]],'Схематическая модель случайных шагов',s.mode?'Мелкие частицы толкают крупную с разных сторон. Её путь получается ломаным.':'Оба газа перемешиваются. Отдельная молекула может пересекать середину много раз.','Передвигай время от нуля вправо.')});
lab('Количество вещества','При одинаковой массе какого газа молекул больше?',[
 choice('gas','Газ',['Гелий','Кислород']),choice('hold','Что задаём',['Массу','Количество вещества']),slider('mass','Масса',4,64,1,32,'г'),slider('mol','Количество вещества',.25,4,.25,1,'моль')],'13-3-the-ideal-gas-law',s=>{
 const M=s.gas?32:4,n=s.hold?s.mol:s.mass/M,m=n*M;
 return out(cylinder(.85,Math.max(1,Math.round(n*12))),plot([[samples(0,Math.max(64,m),x=>x/M),blue]],[m,n],'Масса, г','Количество, моль'),[['Молярная масса',M+' г/моль'],['Масса',fmt(m)+' г'],['Количество',fmt(n,2)+' моль'],['Число частиц',fmt(n*6.022,2)+' × 10²³']],'ν = m/M ··· N = νNₐ','При 32 г гелия получится 8 моль атомов, а при 32 г кислорода — 1 моль молекул. При равном числе молей число частиц одинаково.','Одна точка условно соответствует ¹⁄₁₂ моль частиц.')});
lab('Температура и давление','Почему при нагревании газа в закрытом жёстком сосуде растёт давление?',[
 temp,slider('mol','Количество газа',.1,1,.1,.5,'моль'),choice('graph','График',['Давление','Скорости молекул'])],'13-4-kinetic-theory-atomic-and-molecular-explanation-of-pressure-and-temperature',(s,t)=>{
 const p=T=>s.mol*R*T/10;
 const spread=(T,v)=>{const b=.028/(2*R*T);return 10000*4/Math.sqrt(Math.PI)*b**1.5*v*v*Math.exp(-b*v*v)};
 const graph=s.graph?plot([[samples(0,1600,v=>spread(300,v)),'#828a97'],[samples(0,1600,v=>spread(s.T,v)),blue]],null,'Скорость, м/с','% на 100 м/с'):plot([[samples(200,600,p),blue]],[s.T,p(s.T)],'Температура, К','Давление, кПа');
 return out(cylinder(.9,Math.round(90*s.mol),t*Math.sqrt(s.T/300)),graph,[['Объём','10 л'],['Давление',fmt(p(s.T))+' кПа'],['Средняя энергия',fmt(1.5*1.380649*s.T/100,2)+' × 10⁻²¹ Дж']],'p = ⅓nm₀〈v²〉 ··· 〈Eₖ〉 = ³⁄₂kT','При нагревании средняя кинетическая энергия поступательного движения растёт. Удары молекул о стенку в среднем становятся сильнее и происходят чаще.',s.graph?'Азот. Синяя кривая — выбранная температура, серая — 300 К. При нагревании максимум сдвигается вправо.':'Сосуд объёмом 10 л.')});
lab('Газовые процессы','Что определяет давление после сжатия?',[
 choice('proc','Условие',['T постоянна','p постоянно','V постоянен','Теплоизоляция']),slider('v','Конечный объём',5,20,.1,10,'л'),temp,choice('axes','Оси графика',['p(V)','V(T)','p(T)'])],'15-2-the-first-law-of-thermodynamics-and-some-simple-processes',s=>{
 const p0=R*300/10;
 function point(z,proc){const v=proc===2?10:z,T=[300,30*v,z,300*(10/v)**(2/3)][proc];return {v,T,p:R*T/v}}
 const xy=o=>[[o.v,o.p],[o.T,o.v],[o.T,o.p]][s.axes];
 const curve=proc=>seq(65,i=>xy(point(proc===2?200+400*i/64:5+15*i/64,proc)));
 const o=point(s.proc===2?s.T:s.v,s.proc),series=[[curve(s.proc),blue]];
 if(s.axes===0 && [0,3].includes(s.proc))series.push([curve(s.proc===0?3:0),'#828a97']);
 return out(cylinder(o.v/20,35),plot(series,xy(o),s.axes?'Температура, К':'Объём, л',s.axes===1?'Объём, л':'Давление, кПа'),[['Объём',fmt(o.v)+' л'],['Температура',fmt(o.T)+' К'],['Давление',fmt(o.p)+' кПа']],'pV = νRT','При сжатии с 10 до 5 л при постоянной температуре давление удваивается. При медленном теплоизолированном сжатии одноатомный газ нагревается, и давление растёт сильнее.','1 моль одноатомного идеального газа. Начало — 300 К, 10 л. Серая кривая в режиме сравнения показывает второй способ сжатия.')});
lab('Пар и влажность','Что показывает манометр, когда при сжатии выпадает вода?',[
 slider('t','Температура',1,50,.5,20,'°C'),slider('v','Объём сосуда',.5,2,.05,1,'м³'),slider('m','Вся вода',0,90,.5,30,'г'),choice('air','Содержимое',['Вода и воздух','Только вода'])],'13-6-humidity-evaporation-and-boiling',s=>{
 const rho=saturation(s.t),mv=Math.min(s.m,rho*s.v),l=s.m-mv,pp=mv/s.v*461.518*(s.t+273.15)/1e6,pa=s.air?0:100*(s.t+273.15)/293.15/s.v;
 return out(cylinder(s.v/2,Math.round(mv),0,l>0?8+Math.sqrt(l):0),plot([[samples(1,50,saturation),blue]],[s.t,mv/s.v],'Температура, °C','Плотность пара, г/м³'),[['Влажность',fmt(100*mv/s.v/rho)+' %'],['Пар / жидкость',fmt(mv)+' / '+fmt(l)+' г'],['Давление пара',fmt(pp,2)+' кПа'],['Сухой воздух',fmt(pa)+' кПа'],['Общее давление',fmt(pa+pp,2)+' кПа']],'φ = ρ/ρнас · 100 % ··· p = pвозд + pпара','Пока остаётся жидкость, при постоянной температуре давление насыщенного пара постоянно. Пар конденсируется, а давление сухого воздуха при сжатии растёт.','Показано состояние после установления равновесия. В исходном объёме 1 м³ при 20 °C давление сухого воздуха равно 100 кПа.')});
lab('Плавление и кипение','Куда идёт тепло на горизонтальном участке графика?',[
 slider('time','Время нагрева',0,340,1,60,'с'),choice('p','Внешнее давление',['47,4 кПа','101,3 кПа','198,7 кПа'],1)],'14-3-phase-change-and-latent-heat',s=>{
 const tb=[80,100,120][s.p],latent=[2308,2257,2202][s.p],a=4.2,b=a+33.4,c=b+.42*tb,d=c+.1*latent;
 const T=q=>q<a?-20+q/.21:q<b?0:q<c?(q-b)/.42:q<d?tb:tb+(q-d)/.2;
 const q=s.time,ice=1-clamp((q-a)/(b-a),0,1),steam=clamp((q-c)/(d-c),0,1),water=1-ice-steam;
 let g=rect(66,35,168,118,'#111823',ink)+rect(67,152-81*water,166,81*water,pale)+rect(81,143-65*ice,66*ice,65*ice,'#8cbdde')+line(64,162,236,162,orange,6);
 for(let i=0;i<steam*35;i++)g+=dot(73+noise(i)*152,40+noise(i+80)*95);
 return out(g,plot([[[0,a,b,c,d,340].map(x=>[x,T(x)]),blue]],[q,T(q)],'Время, с','Температура, °C'),[['Температура',fmt(T(q))+' °C'],['Лёд / вода / пар',[ice,water,steam].map(f=>fmt(100*f,0)).join(' / ')+' г'],['Подведено',q+' кДж']],'Q = cmΔT ··· Qпл = λm ··· Qпарообр = Lm','При плавлении и кипении энергия расходуется на фазовый переход. Внешнее давление определяет температуру кипения.','100 г воды под подвижным поршнем, нагреватель 1 кВт. Давление постоянно в каждом опыте, теплоёмкости приближённо постоянны.')});
lab('Жидкости и твёрдые тела','От чего зависит подъём воды в трубке и удлинение стержня?',[
 choice('mode','Опыт',['Капилляр','Расширение стержня']),slider('r','Радиус трубки',.2,2,.1,.5,'мм'),slider('angle','Краевой угол',0,150,5,20,'°'),slider('dt','Нагрев стержня',0,100,1,50,'°C'),choice('metal','Материал',['Сталь','Алюминий'])],'11-8-cohesion-and-adhesion-in-liquids-surface-tension-and-capillary-action',s=>{
 if(s.mode){const alpha=[12,23][s.metal],dl=t=>alpha*t/1000;
 return out(rect(30,80,200,20,'#666f7d')+rect(30,112,200+dl(s.dt)*18,20,orange)+label(30,74,'До нагрева')+label(30,155,'После нагрева'),plot([[samples(0,100,dl),blue]],[s.dt,dl(s.dt)],'Нагрев, °C','Удлинение, мм'),[['Начальная длина','1 м'],['Удлинение',fmt(dl(s.dt),3)+' мм']],'Δl = αl₀ΔT','При одинаковом нагреве алюминий удлинится сильнее стали.','На рисунке удлинение увеличено.')}
 const height=r=>2*.073*Math.cos(s.angle*Math.PI/180)/(1000*9.81*r/1000)*1000,h=height(s.r),y=109-h*.85,w=9+s.r*7;
 return out(rect(33,109,242,47,pale)+path([[33,85],[33,156],[275,156],[275,85]],ink)+rect(154-w,28,2*w,147,'#111823')+rect(154-w,y,2*w,175-y,pale)+line(154-w,28,154-w,175)+line(154+w,28,154+w,175)+path([[154-w,y],[154,y+4*Math.cos(s.angle*Math.PI/180)],[154+w,y]],blue)+label(35,180,'Уровень воды вне трубки — отсчёт'),plot([[samples(.2,2,height),blue]],[s.r,h],'Радиус, мм','Высота, мм'),[['Высота столба',fmt(h)+' мм'],['Натяжение','0,073 Н/м']],'h = 2σ cos θ / (ρgr)','Узкая смачиваемая трубка поднимает воду выше. При угле больше 90° уровень внутри ниже уровня в сосуде.')});
lab('Теплообмен','Как энергия переходит от горячего тела к холодному?',[
 choice('mode','Опыт',['Калориметр','Теплопроводность','Конвекция','Излучение']),choice('metal','Образец',['Медь','Алюминий']),slider('mass','Масса металла',50,500,10,200,'г'),slider('water','Масса воды',100,500,10,200,'г'),slider('time','Время',0,180,1,60,'с'),slider('hot','Температура источника',25,100,1,80,'°C')],'14-2-temperature-change-and-heat-capacity',s=>{
 const C=s.mass*[.385,.9][s.metal],W=s.water*4.2,eq=(C*90+W*20)/(C+W),tau=1/(6*(1/C+1/W));
 if(!s.mode){const metal=t=>eq+(90-eq)*Math.exp(-t/tau),water=t=>eq+(20-eq)*Math.exp(-t/tau);
 return out(rect(48,45,198,111,'#111823',ink)+rect(49,84,196,71,pale)+rect(85,107,60,36,orange)+label(80,70,'Вода '+fmt(water(s.time))+' °C')+label(85,177,'Металл '+fmt(metal(s.time))+' °C'),plot([[samples(0,180,metal),orange],[samples(0,180,water),blue]],[s.time,water(s.time)],'Время, с','Температура, °C'),[['Металл',fmt(metal(s.time))+' °C'],['Вода',fmt(water(s.time))+' °C'],['Равновесие',fmt(eq)+' °C']],'ΣQ = 0 ··· Q = cmΔT','Конечная температура ближе к начальной температуре тела с большей теплоёмкостью cm.','Теплоизолированный сосуд. Оранжевая кривая — металл, синяя — вода. Скорость обмена условна.')}
 const cases=[
 ['Теплопроводность',t=>.8*(t-20),'Стержень передаёт тепло от горячего конца к холодному. Температуры концов поддерживаются постоянными.','P = κSΔT/l'],
 ['Конвекция',t=>.5*(t-20),'Нагретая снизу жидкость поднимается, а более холодная опускается. Мощность оценена с постоянным коэффициентом теплоотдачи.','P = hSΔT'],
 ['Излучение',t=>5.67e-8*.1*((t+273.15)**4-293.15**4),'Поверхность передаёт энергию излучением даже через вакуум. Здесь модель абсолютно чёрной поверхности площадью 0,1 м².','Тепло передаётся электромагнитными волнами']];
 const [name,p,ex,formula]=cases[s.mode-1];
 let g=s.mode===1?rect(40,81,225,26,'#657280')+rect(35,66,21,55,orange)+rect(254,66,21,55,blue):s.mode===2?rect(52,44,203,108,pale,ink)+label(73,112,'↑ тёплая')+label(165,112,'↓ холодная')+line(64,157,241,157,orange,5):dot(75,95,32,orange)+label(124,99,'→   →   →')+rect(240,49,15,91,blue);
 return out(g,plot([[samples(25,100,p),blue]],[s.hot,p(s.hot)],'Источник, °C','Мощность, Вт'),[['Источник',s.hot+' °C'],['Приёмник','20 °C'],['Тепловая мощность',fmt(p(s.hot))+' Вт']],formula,ex,name+' при заданной разности температур.')});
lab('Работа и первый закон','Можно ли получить разную работу между одними и теми же состояниями?',[
 choice('route','Путь',['Сначала нагреть при V = const','Сначала расширить при p = const']),slider('step','Ход процесса',0,100,1,100,'%')],'15-1-the-first-law-of-thermodynamics',s=>{
 const f=s.step/100,a=clamp(f*2,0,1),b=clamp(f*2-1,0,1),v=10+10*(s.route?a:b),p=100+100*(s.route?b:a),work=(s.route?100:200)*(v-10),du=1.5*(p*v-1000);
 const area=[[10,0],[10,s.route?100:200],[v,s.route?100:200],[v,0]];
 const paths=[[[10,100],[10,200],[20,200]],[[10,100],[20,100],[20,200]]];
 return out(cylinder(v/20,34),plot([[paths[1-s.route],'#828a97'],[paths[s.route],blue]],[v,p],'Объём, л','Давление, кПа',area),[['Работа газа A',fmt(work/1000,2)+' кДж'],['Изменение ΔU',fmt(du/1000,2)+' кДж'],['Теплота Q',fmt((du+work)/1000,2)+' кДж']],'Q = ΔU + A ··· A = pΔV при p = const','В конечной точке ΔU = 4,5 кДж для обоих путей. Расширение при 200 кПа даёт 2 кДж работы, при 100 кПа — 1 кДж.','Одноатомный идеальный газ. Синяя линия — выбранный путь, серая — второй путь.')});
lab('Тепловые машины','Какая часть полученной теплоты превращается в работу?',[
 choice('mode','Опыт',['Прямоугольный цикл','Идеальный двигатель','Идеальный холодильник']),slider('step','Прохождение цикла',0,100,1,0,'%'),slider('hot','Нагреватель',350,650,10,500,'К'),slider('cold','Холодильник',200,340,10,300,'К')],'15-3-introduction-to-the-second-law-of-thermodynamics-heat-engines-and-their-efficiency',s=>{
 if(!s.mode){const pts=[[10,100],[10,200],[20,200],[20,100],[10,100]],i=Math.min(3,Math.floor(s.step/25)),f=s.step/25-i,v=pts[i][0]*(1-f)+pts[i+1][0]*f,p=pts[i][1]*(1-f)+pts[i+1][1]*f;
 return out(cylinder(v/20,35),plot([[pts,blue]],[v,p],'Объём, л','Давление, кПа',pts),[['Участок',['Нагрев','Расширение','Охлаждение','Сжатие'][i]],['Работа за весь цикл','1 кДж'],['КПД цикла','15,4 %']],'Aцикла = (p₂ − p₁)(V₂ − V₁)','При расширении газ совершает 2 кДж работы, при сжатии получает 1 кДж. За цикл ΔU = 0. Одноатомный газ получает 6,5 кДж теплоты на двух участках нагрева.','Проведи точку по контуру. Числа под графиком относятся ко всему циклу.')}
 const eff=1-s.cold/s.hot,fridge=s.mode===2,work=10*eff,cold=10-work;
 return out(rect(40,28,230,25,'#653918')+label(155,46,'Горячее тело · '+s.hot+' К','middle')+rect(40,135,230,25,pale)+label(155,153,'Холодное тело · '+s.cold+' К','middle')+label(155,84,fridge?'↑ отдаёт 10 кДж':'↓ получает 10 кДж','middle')+label(155,113,(fridge?'↑ получает ':'↓ отдаёт ')+fmt(cold)+' кДж','middle'),plot([[samples(350,650,h=>fridge?s.cold/(h-s.cold):100*(1-s.cold/h)),blue]],[s.hot,fridge?s.cold/(s.hot-s.cold):eff*100],'Нагреватель, К',fridge?'Холодильный коэффициент':'Предельный КПД, %'),[['Работа '+(fridge?'извне':'газа'),fmt(work)+' кДж'],[fridge?'Холодильный коэффициент':'Предельный КПД',fridge?fmt(cold/work,2):fmt(eff*100)+' %']],fridge?'ε = Qхол / A':'ηмакс = 1 − Tхол / Tнагр',fridge?'Для переноса теплоты от холодного тела к горячему холодильнику нужна работа извне.':'Часть теплоты уходит холодильнику. Максимальный КПД задаётся температурами обоих тел в кельвинах.','Обратимая машина между двумя термостатами.')});
