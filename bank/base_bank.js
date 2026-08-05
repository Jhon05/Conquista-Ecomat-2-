(() => {
'use strict';

const TOPICS = [
  {id:'gradientes', label:'Gradientes y derivadas direccionales'},
  {id:'conjuntos', label:'Conjuntos convexos y regiones factibles'},
  {id:'curvatura', label:'Funciones cóncavas y convexas'},
  {id:'cuasi', label:'Cuasiconcavidad y cuasiconvexidad'},
  {id:'extremos', label:'Extremos sin restricciones'},
  {id:'lagrange', label:'Multiplicadores de Lagrange'},
  {id:'segundo_orden', label:'Segundo orden con restricciones'},
  {id:'kkt', label:'Kuhn–Tucker y conjuntos activos'},
  {id:'programacion', label:'Programación cóncava y suficiencia'},
  {id:'comparativa', label:'Estática comparativa'},
  {id:'envolvente', label:'Función valor y teorema de la envolvente'},
  {id:'integrador', label:'Problemas integradores de optimización'}
];
const TOPIC_LABEL = Object.fromEntries(TOPICS.map(t => [t.id,t.label]));

const GRAPHICS = {
  GRAD01:{title:'Gradiente normal a una curva de nivel',alt:'Elipse x cuadrado más cuatro y cuadrado igual a ocho, con gradiente y tangente en el punto dos coma uno.'},
  GRAD02:{title:'Gradiente normal a una curva de nivel',alt:'Elipse cuatro x cuadrado más y cuadrado igual a ocho, con gradiente y tangente en el punto uno coma dos.'},
  CONVEX01:{title:'Comparación de conjuntos',alt:'A la izquierda un conjunto convexo cuyo segmento permanece dentro; a la derecha un conjunto no convexo cuyo segmento sale del conjunto.'},
  QUAD01:{title:'Curvas de nivel cóncavas',alt:'Elipses concéntricas con máximo en el punto dos coma uno.'},
  QUAD02:{title:'Curvas de nivel cóncavas',alt:'Elipses concéntricas con máximo en el punto menos uno coma dos.'},
  EPIGRAPH01:{title:'Epígrafo de una función cuasiconvexa no convexa',alt:'Gráfica de x al cubo con dos puntos del epígrafo cuyo punto medio queda fuera.'},
  BOX01:{title:'Óptimo sobre dominio cerrado',alt:'Rectángulo factible de cero a cuatro por cero a tres, centro de la cuadrática en seis coma uno y óptimo en cuatro coma uno.'},
  BOX02:{title:'Óptimo sobre dominio cerrado',alt:'Rectángulo factible de cero a cuatro por cero a tres, centro de la cuadrática en dos coma cinco y óptimo en dos coma tres.'},
  LAGRANGE01:{title:'Tangencia con restricción presupuestaria',alt:'Recta de presupuesto dos x más tres y igual a doce tangente a una curva de indiferencia en tres coma dos.'},
  LAGRANGE02:{title:'Tangencia con restricción presupuestaria',alt:'Recta de presupuesto x más dos y igual a doce tangente a una curva de indiferencia en cuatro coma cuatro.'},
  TANGENT01:{title:'Dirección factible y normal',alt:'Recta dos x más y igual a seis, con dirección tangente uno menos dos y normal dos uno.'},
  TANGENT02:{title:'Dirección factible y normal',alt:'Recta x más dos y igual a seis, con dirección tangente dos menos uno y normal uno dos.'},
  CAPACITY01:{title:'Función valor con umbral',alt:'Función valor cuatro b menos b cuadrado hasta b igual a dos y constante después.'},
  CAPACITY02:{title:'Función valor con umbral',alt:'Función valor seis b menos b cuadrado hasta b igual a tres y constante después.'},
  PARTIAL01:{title:'Optimización paramétrica con dos restricciones',alt:'Región factible definida por dos restricciones lineales y curvas de nivel parabólicas para a igual a uno.'},
  COMPSTAT01:{title:'Respuesta óptima al parámetro',alt:'Recta x estrella igual a r sobre cuatro.'},
  COMPSTAT02:{title:'Respuesta óptima al parámetro',alt:'Recta x estrella igual a r sobre seis.'},
  ENVELOPE01:{title:'Función valor y recta tangente',alt:'Parábola V de r igual a r cuadrado sobre cuatro, con derivada dos en r igual a cuatro.'}
};

function hashSeed(text){
  let h=2166136261>>>0;
  for(const ch of String(text)){ h^=ch.charCodeAt(0); h=Math.imul(h,16777619); }
  return h>>>0;
}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function RNG(seed){
  const r=mulberry32(hashSeed(seed));
  return {float:r,int:(a,b)=>Math.floor(r()*(b-a+1))+a,pick:a=>a[Math.floor(r()*a.length)],shuffle:a=>{const z=[...a];for(let i=z.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[z[i],z[j]]=[z[j],z[i]];}return z;}};
}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function frac(n,d=1){
  if(d<0){n=-n;d=-d;} const g=gcd(n,d); n/=g; d/=g;
  if(d===1) return String(n);
  if(n<0) return `-\\frac{${Math.abs(n)}}{${d}}`;
  return `\\frac{${n}}{${d}}`;
}
const m=s=>`\\(${s}\\)`;
const display=s=>`\\[${s}\\]`;
const vec=(a,b)=>`\\begin{pmatrix}${a}\\\\${b}\\end{pmatrix}`;
const mat2=(a,b,c,d)=>`\\begin{pmatrix}${a}&${b}\\\\${c}&${d}\\end{pmatrix}`;
const mat3=(rows)=>`\\begin{pmatrix}${rows.map(r=>r.join('&')).join('\\\\')}\\end{pmatrix}`;
const pair=(a,b)=>`(${a},${b})`;
const shift=(v,h)=>`(${v}${h>=0?`-${h}`:`+${-h}`})`;
function unique(arr){return [...new Set(arr)];}
function makeQuestion(rng, data){
  const opts=unique([data.correct,...data.distractors]);
  const fallback=[
    'No se puede determinar con la información dada.',
    'Ninguna de las expresiones anteriores.',
    'El resultado depende de una hipótesis adicional no indicada.',
    'Todas las opciones numéricas anteriores son equivalentes.',
    'La expresión propuesta no satisface las condiciones del enunciado.',
    'Solo puede obtenerse una aproximación, no un valor exacto.',
    'El procedimiento requiere invertir el signo de todas las variables.',
    'La conclusión sería válida únicamente fuera del dominio indicado.'
  ];
  for(const extra of fallback){ if(opts.length<6 && !opts.includes(extra)) opts.push(extra); }
  if(opts.length<6) throw new Error(`La familia ${data.family} produjo ${opts.length} opciones únicas, no 6.`);
  if(opts.length>6) opts.length=6;
  const choices=rng.shuffle(opts);
  const answer=choices.indexOf(data.correct);
  if(answer<0) throw new Error(`Respuesta correcta ausente en ${data.family}`);
  return {...data, choices, answer, correctText:data.correct, topicLabel:TOPIC_LABEL[data.topic], graphic:data.graphic||null};
}
function qnum(n){return Number.isInteger(n)?String(n):String(Number(n.toFixed(4)));}

// 1. Gradientes
function F_gradiente_polinomio(rng){
  let a,b,c,d,e,x,y,gx,gy;
  do{
    a=rng.pick([1,2,3]); b=rng.pick([-3,-2,-1,1,2,3]); c=rng.pick([1,2,3]); d=rng.pick([-2,-1,0,1,2]); e=rng.pick([-2,-1,0,1,2]); x=rng.pick([-2,-1,1,2]); y=rng.pick([-2,-1,1,2]);
    gx=2*a*x+b*y+d; gy=b*x+2*c*y+e;
  }while(gx===0&&gy===0);
  const f=`${a}x^2${b>=0?'+':''}${b}xy+${c}y^2${d>=0?'+':''}${d}x${e>=0?'+':''}${e}y`;
  const correct=m(vec(gx,gy));
  return makeQuestion(rng,{family:'G1-gradiente-polinomio',topic:'gradientes',level:1,
    prompt:`Sea ${m(`f(x,y)=${f}`)}. Calcule ${m(`\\nabla f${pair(x,y)}`)}.`,correct,
    distractors:[m(vec(2*a*x+b*y, b*x+2*c*y)),m(vec(gy,gx)),m(vec(-gx,-gy)),m(vec(a*x+b*y+d,b*x+c*y+e)),m(vec(2*a*x+b*x+d,b*y+2*c*y+e)),m(vec(gx+1,gy-1)),m(vec(gx-1,gy+1))],
    hint:'Derive respecto de una variable manteniendo la otra constante.',
    explanation:`${display(`f_x=2(${a})x+(${b})y+(${d}),\\qquad f_y=(${b})x+2(${c})y+(${e}).`)}Al evaluar en ${m(pair(x,y))} se obtiene ${correct}.`,context:'cálculo'});
}
function F_derivada_direccional(rng){
  const dirs=[{u:3,v:4,n:5},{u:5,v:12,n:13},{u:8,v:15,n:17}]; const D=rng.pick(dirs);
  let k,x,y,gx,gy,dot;
  do{k=rng.pick([1,2,3]);x=rng.pick([-2,-1,1,2]);y=rng.pick([-2,-1,1,2]);gx=2*x+k*y;gy=k*x+4*y;dot=gx*D.u+gy*D.v;}while(dot===0);
  const correct=m(frac(dot,D.n));
  return makeQuestion(rng,{family:'G2-direccional',topic:'gradientes',level:2,
    prompt:`Para ${m(`f(x,y)=x^2+${k}xy+2y^2`)}, halle la derivada direccional en ${m(pair(x,y))} hacia la dirección de ${m(pair(D.u,D.v))}.`,correct,
    distractors:[m(String(dot)),m(frac(-dot,D.n)),m(frac(dot,D.n*D.n)),m(String(gx*D.u)),m(String(gy*D.v)),m(frac(dot+D.n,D.n)),m(frac(dot-D.n,D.n))],
    hint:`Normalice primero el vector: su norma es ${D.n}.`,
    explanation:`${m(`\\nabla f${pair(x,y)}=${vec(gx,gy)}`)} y el vector unitario es ${m(frac(1,D.n)+vec(D.u,D.v))}. Por tanto ${m(`D_uf=${frac(dot,D.n)}`)}.`,context:'cálculo'});
}
function F_maximo_crecimiento(rng){
  const v=rng.pick([
    {g:'GRAD01',f:'x^2+4y^2',p:'(2,1)',gx:4,gy:8,ux:'\\frac{1}{\\sqrt5}',uy:'\\frac{2}{\\sqrt5}',rate:'4\\sqrt5'},
    {g:'GRAD02',f:'4x^2+y^2',p:'(1,2)',gx:8,gy:4,ux:'\\frac{2}{\\sqrt5}',uy:'\\frac{1}{\\sqrt5}',rate:'4\\sqrt5'}
  ]);
  const correct=`${m(`u^*=${vec(v.ux,v.uy)}`)} y tasa máxima ${m(v.rate)}`;
  return makeQuestion(rng,{family:'G3-max-crecimiento',topic:'gradientes',level:2,
    prompt:`La gráfica muestra una curva de nivel de ${m(`f(x,y)=${v.f}`)} en ${m(v.p)}. ¿Cuál es la dirección unitaria de máximo crecimiento y cuál es la tasa máxima?`,correct,
    distractors:[`${m(`u^*=${vec(v.uy,v.ux)}`)} y tasa ${m(v.rate)}`,`${m(`u^*=${vec(v.gx,v.gy)}`)} y tasa ${m(v.rate)}`,`${m(`u^*=${vec('-'+v.ux,'-'+v.uy)}`)} y tasa ${m(v.rate)}`,`${m(`u^*=${vec(v.ux,v.uy)}`)} y tasa ${m('5')}`,`${m(`u^*=${vec(v.ux,v.uy)}`)} y tasa ${m('20')}`],
    hint:'El gradiente es normal a la curva de nivel y debe normalizarse.',
    explanation:`En el punto marcado, ${m(`\\nabla f=${vec(v.gx,v.gy)}`)} y ${m(`\\|\\nabla f\\|=${v.rate}`)}.`,context:'interpretación',graphic:v.g});
}

// 2. Conjuntos convexos
function F_combinacion_convexa(rng){
  const x=[rng.int(-3,1),rng.int(-2,2)], y=[rng.int(2,5),rng.int(1,5)]; const den=rng.pick([2,3,4]); const num=rng.int(1,den-1);
  const zx=(den-num)*x[0]+num*y[0], zy=(den-num)*x[1]+num*y[1];
  const correct=m(pair(frac(zx,den),frac(zy,den)));
  return makeQuestion(rng,{family:'C1-combinacion',topic:'conjuntos',level:1,
    prompt:`Sean ${m(`p=${pair(x[0],x[1])}`)} y ${m(`q=${pair(y[0],y[1])}`)}. Calcule la combinación convexa ${m(`(1-t)p+tq`)} para ${m(`t=${frac(num,den)}`)}.`,correct,
    distractors:[m(pair(frac(num*x[0]+(den-num)*y[0],den),frac(num*x[1]+(den-num)*y[1],den))),m(pair(frac(zx,den+1),frac(zy,den+1))),m(pair(frac(zx,den),frac(-zy,den))),m(pair(x[0]+y[0],x[1]+y[1])),m(pair(frac(x[0]+y[0],2),frac(x[1]+y[1],2))),m(pair(frac(zx+den,den),frac(zy,den))),m(pair(frac(zx,den),frac(zy+den,den))),m(pair(frac(zx-den,den),frac(zy,den)))],
    hint:'Use simultáneamente los pesos 1−t y t; deben sumar uno.',
    explanation:`${display(`(1-${frac(num,den)})${pair(x[0],x[1])}+${frac(num,den)}${pair(y[0],y[1])}=${pair(frac(zx,den),frac(zy,den))}.`)}`,context:'geometría'});
}
function F_interseccion_convexa(rng){
  const variants=[
    {name:'semiespacios',desc:`${m('C_i=\\{x:a_i^Tx\\le b_i\\}')}`},
    {name:'bolas',desc:'dos conjuntos convexos cerrados no vacíos'},
    {name:'regiones factibles',desc:'las regiones factibles de dos sistemas de desigualdades afines'}
  ]; const v=rng.pick(variants);
  const correct='Tomar dos puntos de la intersección y observar que cada combinación convexa pertenece a todos los conjuntos originales.';
  return makeQuestion(rng,{family:'C2-interseccion',topic:'conjuntos',level:2,
    prompt:`¿Cuál argumento demuestra correctamente que la intersección de ${v.desc} es convexa?`,correct,
    distractors:['La unión de conjuntos convexos siempre es convexa, por lo que la intersección también.','Todo conjunto cerrado es convexo y toda intersección es cerrada.','Basta verificar que la intersección contiene al menos un punto extremo.','La intersección es convexa únicamente cuando los conjuntos tienen el mismo centro.','Como cada conjunto contiene sus puntos medios, la intersección contiene cualquier suma de sus puntos.'],
    hint:'Empiece con dos puntos que pertenezcan a la intersección.',
    explanation:'Si x e y están en la intersección, están en cada conjunto. La convexidad de cada conjunto implica que (1−t)x+ty pertenece a cada uno, y por tanto a la intersección.',context:'demostración'});
}
function F_grafica_convexidad(rng){
  const correct='A es convexo y B no es convexo, porque el segmento señalado en B abandona el conjunto.';
  return makeQuestion(rng,{family:'C3-grafica',topic:'conjuntos',level:1,
    prompt:'Observe la gráfica. ¿Cuál clasificación está justificada por la definición de conjunto convexo?',correct,
    distractors:['A y B son convexos porque ambos son conexos.','A no es convexo y B sí es convexo.','Ninguno es convexo porque sus fronteras no son rectas.','A es convexo únicamente si es un círculo.','B es convexo porque los extremos del segmento pertenecen a B.'],
    hint:'No importa que la frontera sea curva; importa el segmento completo entre dos puntos.',
    explanation:'En A, el segmento entre los puntos marcados permanece dentro. En B, parte del segmento atraviesa una hendidura exterior.',context:'gráfica',graphic:'CONVEX01'});
}

// 3. Concavidad y convexidad
function F_clasificar_hessiano(rng){
  const cases=[
    {A:[[-2,0],[0,-3]],ans:'estrictamente cóncava',why:'el hessiano es negativo definido',g:'QUAD01'},
    {A:[[2,0],[0,1]],ans:'estrictamente convexa',why:'el hessiano es positivo definido'},
    {A:[[2,3],[3,1]],ans:'ni cóncava ni convexa',why:'el determinante del hessiano es negativo'},
    {A:[[-1,1],[1,-1]],ans:'cóncava, pero no estrictamente cóncava',why:'el hessiano es negativo semidefinido y singular',g:'QUAD02'}
  ]; const c=rng.pick(cases); const [a,b]=c.A[0], [,d]=c.A[1];
  const correct=c.ans;
  return makeQuestion(rng,{family:'V1-hessiano',topic:'curvatura',level:2,
    prompt:`Una función cuadrática tiene hessiano constante ${m(mat2(a,b,b,d))}. ¿Cómo se clasifica su curvatura en ${m('\\mathbb R^2')}?`,correct,
    distractors:['estrictamente convexa','convexa, pero no estrictamente convexa','estrictamente cóncava','cóncava, pero no estrictamente cóncava','ni cóncava ni convexa','afín'].filter(x=>x!==correct).slice(0,5),
    hint:'Use los signos de los valores propios o los menores principales.',
    explanation:`La clasificación correcta es ${correct}: ${c.why}.`,context:'cálculo',graphic:c.g||null});
}
function F_condicion_primer_orden(rng){
  const mode=rng.pick(['concava','convexa']);
  const correct=mode==='concava'?m('f(y)\\le f(x)+\\nabla f(x)^T(y-x)'):m('f(y)\\ge f(x)+\\nabla f(x)^T(y-x)');
  return makeQuestion(rng,{family:'V2-primer-orden',topic:'curvatura',level:2,
    prompt:`Sea ${m('f')} diferenciable sobre un conjunto convexo. ¿Cuál es la desigualdad de primer orden equivalente a que ${m('f')} sea ${mode==='concava'?'cóncava':'convexa'}?`,correct,
    distractors:[mode==='concava'?m('f(y)\\ge f(x)+\\nabla f(x)^T(y-x)'):m('f(y)\\le f(x)+\\nabla f(x)^T(y-x)'),m('f(y)=f(x)+\\nabla f(y)^T(y-x)'),m('f(y)\\le f(x)+\\nabla f(y)^T(x-y)'),m('\\nabla f(x)=0\\ \\text{ para todo }x'),m('f((x+y)/2)=f(x)+f(y)')],
    hint:'Para una función cóncava, el plano tangente queda por encima de la gráfica.',
    explanation:`La condición expresa que el plano tangente es un soporte global ${mode==='concava'?'superior':'inferior'}.`,context:'teoría'});
}
function F_unicidad_maximo(rng){
  const examples=[
    {f:'f(x)=0',dom:'[-1,1]',set:'todo el intervalo'},
    {f:'f(x,y)=x',dom:'\\{(x,y):0\\le x\\le1,\\ 0\\le y\\le1\\}',set:'todo el segmento \\{1\\}\\times[0,1]'},
    {f:'f(x)=-|x|',dom:'[-1,1]',set:'solo x=0',not:true}
  ]; const v=rng.pick(examples.filter(e=>!e.not));
  const correct=`${m(v.f)} en ${m(v.dom)}: es cóncava y su conjunto de máximos es ${m(v.set)}.`;
  return makeQuestion(rng,{family:'V3-unicidad',topic:'curvatura',level:2,
    prompt:'¿Cuál opción es un contraejemplo válido a la afirmación «el máximo de una función cóncava es siempre único»?',correct,
    distractors:[`${m('f(x)=-x^2')} en ${m('\\mathbb R')}: tiene máximo único en 0.`,`${m('f(x)=x^2')} en ${m('[-1,1]')}: no es cóncava.`,`${m('f(x)=\\ln x')} en ${m('(0,1]')}: tiene máximo único en 1.`,`${m('f(x)=-|x|')} en ${m('[-1,1]')}: tiene máximo único en 0.`,`${m('f(x)=x')} en ${m('[0,1]')}: tiene máximo único en 1.`],
    hint:'Busque una función cóncava con un tramo plano en el nivel máximo.',
    explanation:'La concavidad no implica unicidad. La estricta concavidad sí garantiza como máximo un maximizador sobre un conjunto convexo.',context:'contraejemplo'});
}

// 4. Cuasiconcavidad
function F_transformacion_monotona(rng){
  const alpha=rng.pick([[1,2],[1,3],[2,3]]); const a=alpha[0],d=alpha[1];
  const u=`x^{${frac(a,d)}}y^{${frac(d-a,d)}}`;
  const correct='Representan las mismas preferencias y tienen los mismos conjuntos de nivel superior; la transformación conserva la cuasiconcavidad.';
  return makeQuestion(rng,{family:'Q1-transformacion',topic:'cuasi',level:2,
    prompt:`En ${m('x,y>0')}, compare ${m(`u(x,y)=${u}`)} con ${m('v(x,y)=\\ln u(x,y)')}. ¿Cuál afirmación es correcta?`,correct,
    distractors:['La transformación cambia el orden de todas las canastas porque el logaritmo es cóncavo.','Solo u puede ser cuasicóncava; v nunca lo es.','Tienen los mismos valores numéricos, no solo el mismo orden.','La transformación conserva convexidad cardinal, pero no cuasiconcavidad.','v representa preferencias opuestas porque el logaritmo reduce los valores.'],
    hint:'El logaritmo es estrictamente creciente en los valores positivos.',
    explanation:'Una transformación estrictamente creciente conserva el orden y, por tanto, los conjuntos de nivel superior y la cuasiconcavidad.',context:'economía'});
}
function F_epigrafo_cuasiconvexa(rng){
  const correct=`${m('f(x)=x^3')} es cuasiconvexa por ser creciente, pero los puntos ${m('(-2,-8)')} y ${m('(1,1)')} de su epígrafo tienen punto medio ${m('(-1/2,-7/2)')} fuera del epígrafo.`;
  return makeQuestion(rng,{family:'Q2-epigrafo',topic:'cuasi',level:3,
    prompt:'¿Cuál opción refuta correctamente la afirmación «el epígrafo de toda función cuasiconvexa es convexo»?',correct,
    distractors:[`${m('f(x)=x^2')} porque es convexa y su epígrafo también es convexo.`,`${m('f(x)=|x|')} porque su epígrafo es convexo.`,`${m('f(x)=x')} porque todo semiespacio es convexo.`,`${m('f(x)=0')} porque su epígrafo es un semiplano.`,`${m('f(x)=e^x')} porque es creciente y convexa.`],
    hint:'El epígrafo convexo caracteriza convexidad, no solamente cuasiconvexidad.',
    explanation:'Una función monótona en una dimensión es cuasiconvexa. Sin embargo, x³ no es convexa en toda la recta y su epígrafo no es convexo.',context:'contraejemplo',graphic:'EPIGRAPH01'});
}
function F_niveles_cuasi(rng){
  const mode=rng.pick(['cuasiconcava','cuasiconvexa']); const c=rng.pick([-1,0,1,2]);
  const correct=mode==='cuasiconcava'?m(`\\{x:f(x)\\ge ${c}\\}\\ \\text{ es convexo}`):m(`\\{x:f(x)\\le ${c}\\}\\ \\text{ es convexo}`);
  return makeQuestion(rng,{family:'Q3-niveles',topic:'cuasi',level:1,
    prompt:`¿Cuál condición de conjuntos de nivel corresponde a una función ${mode==='cuasiconcava'?'cuasicóncava':'cuasiconvexa'}?`,correct,
    distractors:[mode==='cuasiconcava'?m(`\\{x:f(x)\\le ${c}\\}\\ \\text{ es convexo}`):m(`\\{x:f(x)\\ge ${c}\\}\\ \\text{ es convexo}`),m(`\\{x:f(x)=${c}\\}\\ \\text{ es siempre un hiperplano}`),m(`\\{x:f(x)\\ne ${c}\\}\\ \\text{ es convexo}`),m(`\\operatorname{epi}(f)\\ \\text{ es necesariamente convexo}`),m(`\\nabla f(x)=0\\ \\text{ en todo el conjunto}`)],
    hint:'Cuasicóncava se asocia con conjuntos de nivel superior; cuasiconvexa con subniveles.',
    explanation:`La definición exige convexidad de los conjuntos de nivel ${mode==='cuasiconcava'?'superior':'inferior'} para todo nivel.`,context:'teoría'});
}

// 5. Extremos libres
function F_cuadratica_optimo(rng){
  const h=rng.int(-3,3), k=rng.int(-3,3), a=rng.pick([1,2,3]), b=rng.pick([1,2,3]), C=rng.int(5,20);
  const correct=m(pair(h,k));
  return makeQuestion(rng,{family:'E1-cuadratica',topic:'extremos',level:1,
    prompt:`Encuentre el máximo global de ${m(`f(x,y)=${C}-${a}${shift('x',h)}^2-${b}${shift('y',k)}^2`)}.`,correct,
    distractors:[m(pair(-h,k)),m(pair(h,-k)),m(pair(-h,-k)),m(pair(h+a,k+b)),m(pair(0,0)),m(pair(h+1,k)),m(pair(h,k+1)),m(pair(h-1,k-1))],
    hint:'Cada término cuadrático se resta y alcanza su mayor valor cuando el cuadrado es cero.',
    explanation:`La función es estrictamente cóncava y los cuadrados se anulan en ${m(pair(h,k))}.`,context:'cálculo',graphic:(h===2&&k===1)?'QUAD01':(h===-1&&k===2)?'QUAD02':null});
}
function F_clasificar_critico(rng){
  const cases=[{fxx:-4,fyy:-2,fxy:1,ans:'máximo local estricto'},{fxx:3,fyy:2,fxy:1,ans:'mínimo local estricto'},{fxx:2,fyy:-1,fxy:1,ans:'punto silla'},{fxx:-1,fyy:-1,fxy:1,ans:'el criterio es inconcluso'}]; const c=rng.pick(cases);
  const D=c.fxx*c.fyy-c.fxy*c.fxy;
  const correct=c.ans;
  return makeQuestion(rng,{family:'E2-clasificacion',topic:'extremos',level:2,
    prompt:`En un punto crítico, ${m(`f_{xx}=${c.fxx}`)}, ${m(`f_{xy}=${c.fxy}`)} y ${m(`f_{yy}=${c.fyy}`)}. Como ${m(`D=f_{xx}f_{yy}-f_{xy}^2=${D}`)}, ¿qué concluye?`,correct,
    distractors:['máximo local estricto','mínimo local estricto','punto silla','el criterio es inconcluso','máximo global único'].filter(x=>x!==correct).concat([D>0?'punto de inflexión necesariamente':'óptimo global por continuidad']).slice(0,5),
    hint:'Si D>0, use el signo de fxx; si D<0, hay silla; si D=0, el test no decide.',
    explanation:`El determinante es ${D}. ${D>0?`Como fxx=${c.fxx}, se obtiene ${correct}.`:D<0?'El hessiano es indefinido, por lo que hay punto silla.':'El determinante cero hace inconcluso el criterio.'}`,context:'cálculo'});
}
function F_dominio_cerrado(rng){
  const variant=rng.pick([{g:'BOX01',h:6,k:1,x:4,y:1},{g:'BOX02',h:2,k:5,x:2,y:3}]);
  const correct=m(pair(variant.x,variant.y));
  return makeQuestion(rng,{family:'E3-caja',topic:'extremos',level:2,
    prompt:`Se maximiza ${m(`f(x,y)=-(x-${variant.h})^2-(y-${variant.k})^2`)} sobre ${m('[0,4]\\times[0,3]')}. Según la gráfica, ¿cuál es el maximizador?`,correct,
    distractors:[m(pair(variant.h,variant.k)),m(pair(0,0)),m(pair(4,3)),m(pair(variant.x===4?0:4,variant.y)),m(pair(variant.x,variant.y===3?0:3)),m(pair(variant.x+1,variant.y)),m(pair(variant.x,variant.y+1))],
    hint:'El nivel más alto dentro de la caja se obtiene en el punto factible más cercano al centro de las circunferencias.',
    explanation:`El centro no es factible. Su proyección sobre el rectángulo es ${correct}, que minimiza la distancia cuadrática al centro.`,context:'gráfica',graphic:variant.g});
}

// 6. Lagrange
function F_cobb_douglas(rng){
  const v=rng.pick([{g:'LAGRANGE01',an:1,ad:2,px:2,py:3,m:12,x:3,y:2},{g:'LAGRANGE02',an:1,ad:3,px:1,py:2,m:12,x:4,y:4}]);
  const correct=m(pair(v.x,v.y));
  return makeQuestion(rng,{family:'L1-cobb',topic:'lagrange',level:2,
    prompt:`Maximice ${m(`u(x,y)=x^{${frac(v.an,v.ad)}}y^{${frac(v.ad-v.an,v.ad)}}`)} sujeto a ${m(`${v.px}x+${v.py}y=${v.m}`)}. ¿Cuál es la canasta óptima?`,correct,
    distractors:[m(pair(v.y,v.x)),m(pair(v.m/v.px,0)),m(pair(0,v.m/v.py)),m(pair(v.x+1,v.y-1)),m(pair(v.x-1,v.y+1)),m(pair(v.x+2,v.y)),m(pair(v.x,v.y+2))],
    hint:'En Cobb–Douglas, la participación α del ingreso se destina al primer bien.',
    explanation:`Las demandas son ${m(`x^*=\\alpha m/p_x=${v.x}`)} y ${m(`y^*=(1-\\alpha)m/p_y=${v.y}`)}.`,context:'economía',graphic:v.g});
}
function F_raices_lagrange(rng){
  const k=rng.pick([1,2,3,4]); const mult=k*(k+1); const n=rng.pick([1,2,3]); const B=mult*n; const x=k*B/(k+1), y=B/(k*(k+1));
  const correct=m(pair(x,y));
  return makeQuestion(rng,{family:'L2-raices',topic:'lagrange',level:2,
    prompt:`Maximice ${m('\\sqrt{x}+\\sqrt{y}')} sujeto a ${m(`x+${k}y=${B}`)} con ${m('x,y>0')}.`,correct,
    distractors:[m(pair(y,x)),m(pair(B/(k+1),B/(k+1))),m(pair(B,0)),m(pair(0,B/k)),m(pair(x+k,y-k)),m(pair(x+1,y)),m(pair(x,y+1)),m(pair(x-1,y-1))],
    hint:`Las FOC implican ${m(`\\sqrt{x}=${k}\\sqrt{y}`)}.`,
    explanation:`De la tangencia se obtiene ${m(`x=${k*k}y`)}. Al sustituir en la restricción, ${m(`y=${y}`)} y ${m(`x=${x}`)}.`,context:'cálculo'});
}
function F_valor_sombra(rng){
  const lambda=rng.pick([[1,4],[1,2],[3,5],[2,3]]), delta=rng.pick([1,2,5,10]); const n=lambda[0]*delta,d=lambda[1];
  const correct=m(`\\Delta V\\approx ${frac(n,d)}`);
  return makeQuestion(rng,{family:'L3-sombra',topic:'lagrange',level:1,
    prompt:`En un problema con restricción de recurso ${m('g(x)=B')}, el multiplicador óptimo es ${m(`\\lambda^*=${frac(lambda[0],lambda[1])}`)}. Si el recurso aumenta en ${m(`\\Delta B=${delta}`)}, ¿cuál es el cambio de primer orden del valor óptimo?`,correct,
    distractors:[m(`\\Delta V\\approx ${frac(-n,d)}`),m(`\\Delta V\\approx ${frac(lambda[0],lambda[1]*delta)}`),m(`\\Delta V\\approx ${frac(delta*lambda[1],lambda[0])}`),m(`\\Delta V\\approx ${delta}`),m('\\Delta V\\approx0')],
    hint:'El multiplicador es la derivada marginal del valor respecto del lado derecho.',
    explanation:`Por interpretación marginal, ${m(`\\Delta V\\approx\\lambda^*\\Delta B=${frac(lambda[0],lambda[1])}(${delta})=${frac(n,d)}`)}.`,context:'interpretación'});
}

// 7. Segundo orden restringido
function F_direccion_factible(rng){
  const v=rng.pick([{g:'TANGENT01',a:2,b:1,B:6,vx:1,vy:-2},{g:'TANGENT02',a:1,b:2,B:6,vx:2,vy:-1}]);
  const correct=m(vec(v.vx,v.vy));
  return makeQuestion(rng,{family:'S1-tangente',topic:'segundo_orden',level:1,
    prompt:`Para la restricción ${m(`${v.a}x+${v.b}y=${v.B}`)}, ¿cuál vector es una dirección factible de primer orden?`,correct,
    distractors:[m(vec(v.a,v.b)),m(vec(-v.a,-v.b)),m(vec(v.vy,v.vx)),m(vec(v.vx,-v.vy)),m(vec(v.a,-v.b))],
    hint:'Una dirección factible v satisface ∇gᵀv=0.',
    explanation:`${m(`(${v.a},${v.b})${vec(v.vx,v.vy)}=${v.a*v.vx+v.b*v.vy}=0`)}, de modo que el vector es tangente a la restricción.`,context:'geometría',graphic:v.g});
}
function F_hessiano_reducido(rng){
  const constraint=rng.pick([{a:1,b:1,v:[1,-1]},{a:2,b:1,v:[1,-2]},{a:1,b:2,v:[2,-1]}]);
  const H=rng.pick([[-2,-4],[-1,2],[3,1],[-3,-1]]); const q=H[0]*constraint.v[0]**2+H[1]*constraint.v[1]**2;
  const correct=q<0?'curvatura negativa en la dirección factible: condición suficiente de máximo restringido':q>0?'curvatura positiva en la dirección factible: condición suficiente de mínimo restringido':'el criterio de segundo orden es inconcluso';
  return makeQuestion(rng,{family:'S2-reducido',topic:'segundo_orden',level:2,
    prompt:`En un candidato con restricción ${m(`${constraint.a}x+${constraint.b}y=B`)}, el hessiano del lagrangiano es ${m(mat2(H[0],0,0,H[1]))}. Para la dirección tangente ${m(vec(...constraint.v))}, se obtiene ${m(`v^TH_Lv=${q}`)}. ¿Qué significa?`,correct,
    distractors:['curvatura negativa en la dirección factible: condición suficiente de máximo restringido','curvatura positiva en la dirección factible: condición suficiente de mínimo restringido','el criterio de segundo orden es inconcluso','el punto es necesariamente silla en el espacio completo','la restricción debe eliminarse'].filter(x=>x!==correct).concat(['el multiplicador debe ser cero']).slice(0,5),
    hint:'En un problema restringido solo importan las direcciones tangentes.',
    explanation:`El valor de la forma cuadrática restringida es ${q}; su signo determina la curvatura sobre la variedad factible.`,context:'cálculo'});
}
function F_hessiano_bordeado(rng){
  const gx=rng.pick([1,2,3]),gy=rng.pick([1,2,3]),a=rng.pick([-4,-2,2]),b=rng.pick([-1,0,1]),c=rng.pick([-3,-1,3]);
  const correct=m(mat3([[0,gx,gy],[gx,a,b],[gy,b,c]]));
  return makeQuestion(rng,{family:'S3-bordeado',topic:'segundo_orden',level:2,
    prompt:`Para una restricción de igualdad con ${m(`\\nabla g=${vec(gx,gy)}`)} y ${m(`H_{\\mathcal L}=${mat2(a,b,b,c)}`)}, ¿cuál es el hessiano bordeado correcto?`,correct,
    distractors:[m(mat3([[0,-gx,-gy],[gx,a,b],[gy,b,c]])),m(mat3([[1,gx,gy],[gx,a,b],[gy,b,c]])),m(mat3([[0,a,b],[a,gx,gy],[b,gy,c]])),m(mat3([[0,gx,gy],[gx,a,0],[gy,0,c]])),m(mat3([[0,gx,gy],[gy,a,b],[gx,b,c]])),m(mat3([[0,gx,gy],[gx,c,b],[gy,b,a]]))],
    hint:'La primera fila y columna contienen el gradiente de la restricción; el bloque inferior es el hessiano del lagrangiano.',
    explanation:'El borde superior izquierdo es cero, el gradiente aparece simétricamente y el bloque 2×2 inferior es el hessiano de la función lagrangiana.',context:'cálculo'});
}

// 8. KKT
function F_capacidad_kkt(rng){
  const v=rng.pick([{g:'CAPACITY01',M:4,t:2},{g:'CAPACITY02',M:6,t:3}]); const active=rng.pick([true,false]); const b=active?rng.pick([1,v.t-0.5]):v.t+rng.pick([1,2]);
  const x=active?b:v.t; const lambda=active?v.M-2*b:0;
  const correct=`${m(`x^*=${qnum(x)}`)} y ${m(`\\lambda^*=${qnum(lambda)}`)}`;
  return makeQuestion(rng,{family:'K1-capacidad',topic:'kkt',level:2,
    prompt:`Considere ${m(`V(b)=\\max_{0\\le x\\le b}(${v.M}x-x^2)`)}. Para ${m(`b=${qnum(b)}`)}, determine la solución y el multiplicador de la restricción ${m('x\\le b')}.`,correct,
    distractors:[`${m(`x^*=${qnum(v.t)}`)} y ${m(`\\lambda^*=${qnum(v.M-2*v.t)}`)}`,`${m(`x^*=${qnum(b)}`)} y ${m('\\lambda^*=0')}`,`${m(`x^*=${qnum(v.M)}`)} y ${m(`\\lambda^*=${qnum(b)}`)}`,`${m('x^*=0')} y ${m(`\\lambda^*=${v.M}`)}`,`${m(`x^*=${qnum(Math.min(b,v.t))}`)} y ${m(`\\lambda^*=${qnum(Math.abs(v.M-2*b)+1)}`)}`],
    hint:`El máximo libre está en ${m(`x=${v.t}`)}. Compare ese valor con la capacidad b.`,
    explanation:`${active?'La capacidad está activa, así que x*=b y λ=M−2b.':'La capacidad es holgada: se alcanza el máximo libre y, por complementariedad, λ=0.'}`,context:'cambio de régimen',graphic:v.g});
}
function F_kkt_dos_variables(rng){
  const B=rng.pick([3,4,5]); let a,c,x,y,lambda;
  do{a=rng.pick([6,8,10]);c=rng.pick([4,6,8]);x=B/2+(a-c)/4;y=B-x;lambda=(a+c)/2-B;}while(x<=0||y<=0||lambda<=0||!Number.isInteger(2*x)||!Number.isInteger(2*y));
  const correct=`${m(`x^*=${qnum(x)},\\ y^*=${qnum(y)},\\ \\lambda^*=${qnum(lambda)}`)}`;
  return makeQuestion(rng,{family:'K2-dos-variables',topic:'kkt',level:3,
    prompt:`Resuelva ${m(`\\max_{x,y\\ge0}\ ${a}x+${c}y-x^2-y^2`)} sujeto a ${m(`x+y\\le${B}`)}. El óptimo es interior respecto de no negatividad y la restricción de recurso es activa.`,correct,
    distractors:[m(`x^*=${qnum(a/2)},\\ y^*=${qnum(c/2)},\\ \\lambda^*=0`),m(`x^*=${qnum(y)},\\ y^*=${qnum(x)},\\ \\lambda^*=${qnum(lambda)}`),m(`x^*=${qnum(x)},\\ y^*=${qnum(y)},\\ \\lambda^*=${qnum(-lambda)}`),m(`x^*=${qnum(B)},\\ y^*=0,\\ \\lambda^*=${qnum(a-2*B)}`),m(`x^*=0,\\ y^*=${qnum(B)},\\ \\lambda^*=${qnum(c-2*B)}`)],
    hint:'Con x+y=B, reste las dos FOC para encontrar x−y.',
    explanation:`Las FOC son ${m(`${a}-2x-\\lambda=0`)} y ${m(`${c}-2y-\\lambda=0`)}. Junto con ${m(`x+y=${B}`)} dan la respuesta indicada.`,context:'cálculo'});
}
function F_complementariedad(rng){
  const slack=rng.pick([0,0,1,2,3]); const lambda=slack===0?rng.pick([0,1,2,4]):0;
  const correct=slack===0?(lambda>0?'La restricción está activa y tiene valor marginal positivo.':'La restricción está activa, pero puede tener multiplicador cero.'):'La restricción está holgada y su multiplicador debe ser cero.';
  return makeQuestion(rng,{family:'K3-complementariedad',topic:'kkt',level:1,
    prompt:`Para una desigualdad escrita como ${m('h(x)\\ge0')}, en el candidato se observa holgura ${m(`h(x^*)=${slack}`)} y multiplicador ${m(`\\lambda^*=${lambda}`)}. ¿Cuál interpretación es correcta?`,correct,
    distractors:['La restricción está activa y tiene valor marginal positivo.','La restricción está activa, pero puede tener multiplicador cero.','La restricción está holgada y su multiplicador debe ser cero.','La complementariedad exige que ambos sean estrictamente positivos.','El multiplicador debe ser negativo.','La factibilidad primal no importa.'].filter(x=>x!==correct).slice(0,5),
    hint:'Use λh(x*)=0 junto con λ≥0 y h(x*)≥0.',
    explanation:`La condición de complementariedad es ${m('\\lambda^*h(x^*)=0')}. La holgura y el multiplicador observados determinan la actividad de la restricción.`,context:'interpretación'});
}

// 9. Programación cóncava
function F_suficiencia_kkt(rng){
  const correct='Objetivo cóncavo, región factible convexa y condiciones de regularidad; entonces cualquier punto KKT es óptimo global.';
  return makeQuestion(rng,{family:'P1-suficiencia',topic:'programacion',level:2,
    prompt:'¿En cuál escenario las condiciones KKT funcionan como certificado suficiente de optimalidad global para un problema de maximización?',correct,
    distractors:['Objetivo convexo y región factible no convexa.','Objetivo cóncavo, pero restricciones que generan una región no convexa.','Objetivo arbitrario y únicamente continuidad.','Objetivo estrictamente cóncavo sin exigir factibilidad.','Cualquier problema dos veces diferenciable, aun sin regularidad.'],
    hint:'La curvatura correcta del objetivo y la convexidad del conjunto factible eliminan máximos locales falsos.',
    explanation:'En programación cóncava, la concavidad del objetivo y la convexidad de la región hacen que una solución KKT sea global. La estricta concavidad añade unicidad.',context:'teoría'});
}
function F_certificado_global(rng){
  const h=rng.int(-2,2),k=rng.int(-2,2); const correct='Si el punto es factible y satisface KKT, es un máximo global; si la función es estrictamente cóncava, además es único.';
  return makeQuestion(rng,{family:'P2-certificado',topic:'programacion',level:2,
    prompt:`Se maximiza ${m(`f(x,y)=-${shift('x',h)}^2-2${shift('y',k)}^2`)} sobre una intersección no vacía de semiespacios. ¿Qué permite concluir la estructura del problema?`,correct,
    distractors:['Todo punto factible es óptimo.','Las KKT solo sirven para descartar puntos, nunca para certificar globalidad.','Puede haber varios máximos locales aislados con valores diferentes.','La convexidad de los semiespacios convierte la función en convexa.','El máximo necesariamente está en un vértice.'],
    hint:'La función es estrictamente cóncava y la intersección de semiespacios es convexa.',
    explanation:'Es un problema de programación estrictamente cóncava. La suficiencia KKT da globalidad y la estricta concavidad da unicidad.',context:'teoría'});
}
function F_dualidad_debil(rng){
  const correct=m('g(\\lambda)=\\sup_x\\mathcal L(x,\\lambda)\\ge V^*');
  return makeQuestion(rng,{family:'P3-dualidad',topic:'programacion',level:3,
    prompt:`En un problema de maximización con restricciones ${m('h_j(x)\\ge0')} y lagrangiano ${m('\\mathcal L=f+\\sum_j\\lambda_jh_j')}, ${m('\\lambda\\ge0')}, ¿cuál desigualdad de dualidad débil es correcta?`,correct,
    distractors:[m('g(\\lambda)\\le V^*'),m('g(\\lambda)=V^*\\ \\text{ para todo }\\lambda'),m('\\mathcal L(x,\\lambda)\\le f(x)\\ \\text{ en todo punto factible}'),m('V^*=-g(\\lambda)'),m('g(\\lambda)\\ge V^*\\ \\text{ solo si }\\lambda<0')],
    hint:'En un punto factible, h≥0 y λ≥0 hacen que L sea al menos tan grande como f.',
    explanation:'Para todo x factible, L(x,λ)≥f(x). Al tomar el supremo sobre x, la función dual es una cota superior del valor primal máximo.',context:'teoría'});
}

// 10. Estática comparativa
function F_comparativa_grafica(rng){
  const v=rng.pick([{g:'COMPSTAT01',a:2,den:4,r:8,x:2},{g:'COMPSTAT02',a:3,den:6,r:12,x:2}]);
  const correct=m(`\\frac{\\partial x^*}{\\partial r}=${frac(1,v.den)}`);
  return makeQuestion(rng,{family:'T1-lineal',topic:'comparativa',level:1,
    prompt:`Para ${m(`x^*(r)=\\arg\\max_x\\{rx-${v.a}x^2\\}`)}, ¿cuál es la respuesta marginal de la decisión óptima respecto de ${m('r')}?`,correct,
    distractors:[m(`\\frac{\\partial x^*}{\\partial r}=${v.den}`),m(`\\frac{\\partial x^*}{\\partial r}=${frac(-1,v.den)}`),m('\\frac{\\partial x^*}{\\partial r}=1'),m(`\\frac{\\partial x^*}{\\partial r}=${frac(1,v.a)}`),m('\\frac{\\partial x^*}{\\partial r}=0')],
    hint:'La FOC es r−2ax=0.',
    explanation:`${m(`x^*(r)=r/${v.den}`)}, de modo que la pendiente de la gráfica es ${m(frac(1,v.den))}.`,context:'gráfica',graphic:v.g});
}
function F_implicita(rng){
  const x=rng.pick([1,2,3]), r=rng.pick([1,2,4]); const k=x*x+r*x; const n=-x,d=2*x+r;
  const correct=m(`\\frac{dx^*}{dr}=${frac(n,d)}`);
  return makeQuestion(rng,{family:'T2-implicita',topic:'comparativa',level:2,
    prompt:`La condición de primer orden de un modelo parametrizado es ${m(`F(x,r)=x^2+rx-${k}=0`)}. En el punto ${m(pair(x,r))}, calcule ${m('dx^*/dr')}.`,correct,
    distractors:[m(`\\frac{dx^*}{dr}=${frac(x,d)}`),m(`\\frac{dx^*}{dr}=${frac(-r,d)}`),m(`\\frac{dx^*}{dr}=${frac(-x,2*x)}`),m(`\\frac{dx^*}{dr}=${frac(-1,d)}`),m(`\\frac{dx^*}{dr}=${frac(n,k)}`),m(`\\frac{dx^*}{dr}=${frac(n,d+1)}`),m(`\\frac{dx^*}{dr}=${frac(n-1,d)}`)],
    hint:'Use Fx dx/dr + Fr = 0.',
    explanation:`${m(`F_x=2x+r=${d}`)} y ${m(`F_r=x=${x}`)}. Por tanto ${m(`dx^*/dr=-F_r/F_x=${frac(n,d)}`)}.`,context:'cálculo'});
}
function F_demanda_comparativa(rng){
  const al=rng.pick([[1,2],[1,3],[2,3]]),m0=rng.pick([60,90,120]),p=rng.pick([2,3,5]); const x=al[0]*m0/(al[1]*p);
  const correct=`${m(`\\partial x^*/\\partial m=${frac(al[0],al[1]*p)}`)} y elasticidad ingreso ${m('1')}`;
  return makeQuestion(rng,{family:'T3-demanda',topic:'comparativa',level:2,
    prompt:`Para una utilidad Cobb–Douglas con participación ${m(`\\alpha=${frac(al[0],al[1])}`)}, la demanda es ${m('x^*=\\alpha m/p_x')}. En ${m(`m=${m0}`)}, ${m(`p_x=${p}`)}, ¿cuál es la comparativa respecto del ingreso?`,correct,
    distractors:[`${m(`\\partial x^*/\\partial m=${frac(-al[0],al[1]*p)}`)} y elasticidad ${m('-1')}`,`${m(`\\partial x^*/\\partial m=${frac(al[0],al[1])}`)} y elasticidad ${m(String(p))}`,`${m(`\\partial x^*/\\partial m=${frac(al[1]*p,al[0])}`)} y elasticidad ${m('0')}`,`${m('\\partial x^*/\\partial m=0')} y elasticidad ${m('1')}`,`${m(`\\partial x^*/\\partial m=${qnum(x)}`)} y elasticidad ${m(String(m0))}`],
    hint:'La demanda es lineal en el ingreso.',
    explanation:`La derivada es el coeficiente de m. Además, ${m('(\\partial x^*/\\partial m)(m/x^*)=1')}.`,context:'economía'});
}

// 11. Envolvente
function F_envolvente_libre(rng){
  const a=rng.pick([1,2,3]),r=2*a*rng.pick([1,2,3]),x=r/(2*a); const correct=m(`V'(${r})=${x}`);
  return makeQuestion(rng,{family:'N1-libre',topic:'envolvente',level:2,
    prompt:`Sea ${m(`V(r)=\\max_x\\{rx-${a}x^2\\}`)}. Sin derivar explícitamente la función valor, calcule ${m(`V'(${r})`)}.`,correct,
    distractors:[m(`V'(${r})=${r}`),m(`V'(${r})=${2*x}`),m(`V'(${r})=${-x}`),m(`V'(${r})=${a*x*x}`),m(`V'(${r})=0`),m(`V'(${r})=${x+1}`),m(`V'(${r})=${x-1}`),m(`V'(${r})=${frac(r,2*a+1)}`)],
    hint:'Por envolvente, derive parcialmente el objetivo respecto de r y evalúe en x*.',
    explanation:`La FOC da ${m(`x^*=${x}`)} y ${m('\\partial f/\\partial r=x')}. Por tanto ${correct}.`,context:'cálculo',graphic:(a===1&&r===4)?'ENVELOPE01':null});
}
function F_envolvente_restringida(rng){
  const Bs=[6,24,54]; const B=rng.pick(Bs); // lambda=sqrt(3/(8B))
  let correct;
  if(B===6) correct=m("V'(6)=\\frac14"); else if(B===24) correct=m("V'(24)=\\frac18"); else correct=m("V'(54)=\\frac1{12}");
  return makeQuestion(rng,{family:'N2-restringida',topic:'envolvente',level:2,
    prompt:`Considere ${m('V(B)=\\max\{\\sqrt{x}+\\sqrt{y}:x+2y=B\}')}. Calcule ${m(`V'(${B})`)} mediante el multiplicador.`,correct,
    distractors:[m(`V'(${B})=1`),m(`V'(${B})=${B}`),m(`V'(${B})=\\sqrt{${B}}`),B===6?m("V'(6)=-\\frac14"):B===24?m("V'(24)=-\\frac18"):m("V'(54)=-\\frac1{12}"),m(`V'(${B})=0`)],
    hint:'De las FOC, x=4y y λ=1/(2√x).',
    explanation:`Se obtiene ${m('x^*=2B/3')} y ${m('\\lambda^*=\\sqrt{3/(8B)}')}. Por envolvente restringida, ${m("V'(B)=\\lambda^*")}.`,context:'valor sombra'});
}
function F_identidad_economica(rng){
  const cases=[
    {ask:'la derivada de la función de beneficio respecto del precio del producto',ans:'La oferta óptima del producto, por el lema de Hotelling.',wrong:['La demanda compensada del insumo.','La utilidad marginal del ingreso.','El multiplicador presupuestario.','El costo fijo.','La demanda ordinaria del bien.']},
    {ask:'la derivada de la función de costo respecto del precio de un factor',ans:'La demanda condicionada del factor, por el lema de Shephard.',wrong:['La oferta del producto.','La demanda ordinaria del consumidor.','La utilidad indirecta.','El beneficio máximo.','El excedente del consumidor.']},
    {ask:'el cociente negativo entre la derivada de utilidad indirecta respecto de un precio y su derivada respecto del ingreso',ans:'La demanda ordinaria del bien, por la identidad de Roy.',wrong:['La demanda compensada.','La oferta de la firma.','El costo marginal.','El multiplicador tecnológico.','La elasticidad de sustitución.']}
  ]; const c=rng.pick(cases);
  return makeQuestion(rng,{family:'N3-identidades',topic:'envolvente',level:1,prompt:`¿Qué representa ${c.ask}?`,correct:c.ans,distractors:c.wrong,
    hint:'Distinga Hotelling, Shephard y Roy según la función valor que se deriva.',
    explanation:c.ans,context:'economía'});
}

// 12. Problemas integradores de optimización
function F_verdadero_falso(rng){
  const cases=[
    {s:'La intersección arbitraria de conjuntos convexos es convexa.',ans:'Verdadero: una combinación convexa de dos puntos de la intersección pertenece a cada conjunto y, por tanto, a la intersección.',wrong:['Falso: la intersección de dos semiespacios nunca es convexa.','Falso: solo las uniones preservan convexidad.','Verdadero únicamente si los conjuntos son compactos.','Verdadero porque toda intersección es abierta.','Falso si la intersección tiene frontera.']},
    {s:'El epígrafo de toda función cuasiconvexa es convexo.',ans:'Falso: el epígrafo convexo caracteriza funciones convexas; por ejemplo, x³ es cuasiconvexa pero su epígrafo no es convexo.',wrong:['Verdadero por definición de cuasiconvexidad.','Verdadero porque los subniveles y el epígrafo son el mismo conjunto.','Falso porque ninguna función creciente es cuasiconvexa.','Verdadero solo en dimensión uno.','Falso porque el epígrafo de una función convexa tampoco es convexo.']},
    {s:'El máximo de una función cóncava es siempre único.',ans:'Falso: la función constante sobre un conjunto convexo es cóncava y todos los puntos son máximos.',wrong:['Verdadero por la desigualdad de Jensen.','Verdadero si el dominio es compacto, sin más hipótesis.','Falso porque una función cóncava nunca alcanza máximo.','Verdadero para cualquier función lineal.','Falso únicamente si el dominio no es convexo.']}
  ]; const c=rng.pick(cases);
  return makeQuestion(rng,{family:'I1-vf',topic:'integrador',level:2,prompt:`Determine si el enunciado es verdadero o falso y elija la justificación válida: «${c.s}»`,correct:c.ans,distractors:c.wrong,
    hint:'Una afirmación universal falsa se refuta con un solo contraejemplo válido.',explanation:c.ans,context:'demostración'});
}
function F_optimizacion_parametrica(rng){
  const ask=rng.pick(['condicion','interseccion','optimo']);
  if(ask==='condicion'){
    const correct=m('a<\\frac{11}{12}');
    return makeQuestion(rng,{family:'I2-parametrico-condicion',topic:'integrador',level:3,
      prompt:`En ${m('\\max\ y-(x-a)^2')} sujeto a ${m('2x+y\\le2')} y ${m('x+2y\\le2')}, ¿para qué valores de ${m('a')} únicamente la segunda restricción está activa en el óptimo?`,correct,
      distractors:[m('a>\\frac{11}{12}'),m('a=\\frac{11}{12}'),m('a<\\frac14'),m('a>\\frac14'),m('a\\in[\\frac14,\\frac{11}{12}]')],
      hint:'Imponga x+2y=2, optimice sobre esa recta y verifique que 2x+y<2.',
      explanation:`Sobre la segunda frontera, ${m('y=1-x/2')} y la FOC da ${m('x^*=a-1/4')}. La primera restricción queda holgada si ${m('2x^*+y^*<2')}, equivalente a ${correct}.`,context:'optimización paramétrica',graphic:'PARTIAL01'});
  }
  if(ask==='interseccion'){
    const correct=m('\\left(\\frac23,\\frac23\\right)');
    return makeQuestion(rng,{family:'I2-parametrico-interseccion',topic:'integrador',level:1,
      prompt:`Determine el punto de intersección de las rectas ${m('2x+y=2')} y ${m('x+2y=2')}.`,correct,
      distractors:[m('(1,0)'),m('(0,1)'),m('(1,1)'),m('\\left(\\frac13,\\frac13\\right)'),m('\\left(\\frac23,\\frac13\\right)')],
      hint:'Resuelva el sistema lineal simétrico.',explanation:`Al restar las ecuaciones se obtiene ${m('x=y')}; entonces ${m('3x=2')}.`,context:'geometría de restricciones',graphic:'PARTIAL01'});
  }
  const correct=m('\\left(\\frac23,\\frac23\\right)');
  return makeQuestion(rng,{family:'I2-parametrico-optimo',topic:'integrador',level:3,
    prompt:`Para ${m('a=1')}, resuelva ${m('\\max\ y-(x-1)^2')} sujeto a ${m('2x+y\\le2')} y ${m('x+2y\\le2')}.`,correct,
    distractors:[m('(1,0)'),m('(0,1)'),m('\\left(\\frac34,\\frac58\\right)'),m('\\left(\\frac12,\\frac34\\right)'),m('(1,1)')],
    hint:'Compare el candidato sobre cada frontera y la intersección; la función es cóncava y la región es convexa.',
    explanation:`El candidato sobre la segunda frontera sería ${m('(3/4,5/8)')}, pero viola la primera restricción. Las dos restricciones se activan y el óptimo es la intersección ${correct}.`,context:'optimización paramétrica',graphic:'PARTIAL01'});
}
function F_matriz_cuadratica(rng){
  const a=rng.pick([1,2,3]),b=rng.pick([-2,-1,1,2]),c=rng.pick([1,2,4]),p=rng.pick([-3,-1,1,3]),q=rng.pick([-2,0,2,4]);
  const A=mat2(a,b,b,c),B=vec(p,q);
  const correct=`${m(`\\nabla f(x)=2${A}x-${B}`)} y ${m(`H_f=2${A}`)}`;
  return makeQuestion(rng,{family:'I3-matriz',topic:'integrador',level:2,
    prompt:`Sea ${m(`f(x)=x^TAx-b^Tx`)} con ${m(`A=${A}`)} y ${m(`b=${B}`)}. Como ${m('A=A^T')}, ¿cuáles son el gradiente y el hessiano?`,correct,
    distractors:[`${m(`\\nabla f(x)=${A}x-${B}`)} y ${m(`H_f=${A}`)}`,`${m(`\\nabla f(x)=2${A}x+${B}`)} y ${m(`H_f=2${A}`)}`,`${m(`\\nabla f(x)=${A}^Tx-${B}`)} y ${m('H_f=0')}`,`${m(`\\nabla f(x)=x^T${A}-${B}`)} y ${m(`H_f=${A}+${A}^T`)}`,`${m(`\\nabla f(x)=2x-${B}`)} y ${m(`H_f=2I`)}`],
    hint:'Para A simétrica, ∇(xᵀAx)=(A+Aᵀ)x=2Ax.',
    explanation:`La regla matricial da ${m('\\nabla(x^TAx)=(A+A^T)x')}; como A es simétrica, resulta 2Ax. La derivada de −bᵀx es −b y el hessiano es 2A.`,context:'optimización paramétrica'});
}

const FAMILIES = {
  gradientes:[F_gradiente_polinomio,F_derivada_direccional,F_maximo_crecimiento],
  conjuntos:[F_combinacion_convexa,F_interseccion_convexa,F_grafica_convexidad],
  curvatura:[F_clasificar_hessiano,F_condicion_primer_orden,F_unicidad_maximo],
  cuasi:[F_transformacion_monotona,F_epigrafo_cuasiconvexa,F_niveles_cuasi],
  extremos:[F_cuadratica_optimo,F_clasificar_critico,F_dominio_cerrado],
  lagrange:[F_cobb_douglas,F_raices_lagrange,F_valor_sombra],
  segundo_orden:[F_direccion_factible,F_hessiano_reducido,F_hessiano_bordeado],
  kkt:[F_capacidad_kkt,F_kkt_dos_variables,F_complementariedad],
  programacion:[F_suficiencia_kkt,F_certificado_global,F_dualidad_debil],
  comparativa:[F_comparativa_grafica,F_implicita,F_demanda_comparativa],
  envolvente:[F_envolvente_libre,F_envolvente_restringida,F_identidad_economica],
  integrador:[F_verdadero_falso,F_optimizacion_parametrica,F_matriz_cuadratica]
};

function generateBank(seed='ECOMAT-2026-2'){
  const rng=RNG(seed); const bank=[]; let serial=1;
  for(const topic of TOPICS){
    for(const factory of FAMILIES[topic.id]){
      for(let repetition=0;repetition<2;repetition++){
        const q=factory(rng);
        q.id=`EC-${String(serial).padStart(3,'0')}`;
        q.seed=seed; q.variant=repetition+1;
        bank.push(q); serial++;
      }
    }
  }
  return bank;
}

function validateBank(bank){
  const errors=[]; const ids=new Set();
  for(const q of bank){
    if(ids.has(q.id)) errors.push(`ID repetido ${q.id}`); ids.add(q.id);
    if(q.choices.length!==6) errors.push(`${q.id}: ${q.choices.length} opciones`);
    if(new Set(q.choices).size!==6) errors.push(`${q.id}: opciones duplicadas`);
    if(q.answer<0||q.answer>5) errors.push(`${q.id}: índice de respuesta inválido`);
    if(q.choices[q.answer]!==q.correctText) errors.push(`${q.id}: respuesta desalineada`);
    if(q.graphic&&!GRAPHICS[q.graphic]) errors.push(`${q.id}: gráfica inexistente ${q.graphic}`);
  }
  return errors;
}

window.ECOMAT_BANK={TOPICS,TOPIC_LABEL,GRAPHICS,generateBank,validateBank};
})();
