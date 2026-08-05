(() => {
'use strict';

const BASE = window.ECOMAT_BANK;
const TYPE_LABELS = {
  multiple_choice:'Opción múltiple',
  true_false:'Verdadero / falso',
  numeric:'Respuesta entera',
  keyword:'Respuesta entera',
  statements:'Afirmaciones I–IV',
  ordering:'Clasificación / ordenamiento',
  graphic:'Pregunta con gráfica'
};
const MODE_LABELS = {player:'Jugador', machine:'Contra la máquina'};
const m=s=>`\\(${s}\\)`;
const d=s=>`\\[${s}\\]`;

function hashSeed(text){let h=2166136261>>>0;for(const ch of String(text)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function RNG(seed){const r=mulberry32(hashSeed(seed));return{float:r,int:(a,b)=>Math.floor(r()*(b-a+1))+a,pick:a=>a[Math.floor(r()*a.length)],shuffle:a=>{const z=[...a];for(let i=z.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[z[i],z[j]]=[z[j],z[i]];}return z;}};}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a||1;}
function frac(n,den=1){if(den<0){n=-n;den=-den;}const g=gcd(n,den);n/=g;den/=g;if(den===1)return String(n);return n<0?`-\\frac{${Math.abs(n)}}{${den}}`:`\\frac{${n}}{${den}}`;}
function val(n){return Number(Number(n).toFixed(6));}
function centered(v,c){return c===0?v:(c>0?`(${v}-${c})`:`(${v}+${-c})`);}
function unique(arr){return [...new Set(arr.map(String))];}
function idPad(n){return `ECM-${String(n).padStart(3,'0')}`;}
function topicLabel(id){return BASE.TOPIC_LABEL[id];}

const VF = {
 gradientes:[
  ['El gradiente de una función diferenciable es perpendicular a toda curva de nivel regular que pasa por el punto.',true,'Si la curva de nivel es regular, su vector tangente es ortogonal al gradiente.'],
  ['La derivada direccional en la dirección de un vector no unitario se obtiene siempre como el producto punto directo con ese vector, sin normalizarlo.',false,'Para hablar de tasa por unidad de desplazamiento debe usarse la dirección unitaria.']
 ],
 conjuntos:[
  ['La intersección, incluso infinita, de conjuntos convexos es convexa.',true,'Una combinación convexa de dos puntos de la intersección pertenece a cada conjunto y por tanto a la intersección.'],
  ['La unión de dos conjuntos convexos es siempre convexa.',false,'Dos intervalos o discos separados dan un contraejemplo inmediato.']
 ],
 curvatura:[
  ['Si el hessiano es negativo definido en todo un conjunto convexo, la función es estrictamente cóncava allí.',true,'El criterio de segundo orden global sobre un dominio convexo implica estricta concavidad.'],
  ['Toda función cóncava tiene un máximo único.',false,'La función constante es cóncava y todos los puntos del dominio son máximos.']
 ],
 cuasi:[
  ['Toda función cóncava es cuasicóncava.',true,'Los conjuntos de nivel superior de una función cóncava son convexos.'],
  ['El epígrafo de toda función cuasiconvexa es convexo.',false,'El epígrafo convexo caracteriza convexidad; una función creciente como x³ es cuasiconvexa pero no convexa globalmente.']
 ],
 extremos:[
  ['En un punto crítico con hessiano indefinido existe un punto silla.',true,'La forma cuadrática toma signos positivos y negativos en direcciones distintas.'],
  ['Un punto crítico con determinante del hessiano positivo es siempre un máximo local.',false,'También puede ser mínimo; se necesita el signo de un menor principal o de los valores propios.']
 ],
 lagrange:[
  ['En un óptimo regular con una restricción de igualdad, el gradiente del objetivo es paralelo al gradiente de la restricción.',true,'Es la condición geométrica central del método de Lagrange.'],
  ['El multiplicador de Lagrange siempre es igual al valor de la función objetivo.',false,'El multiplicador mide un efecto marginal del lado derecho bajo las convenciones apropiadas.']
 ],
 segundo_orden:[
  ['En un problema con igualdad, la curvatura relevante debe evaluarse sobre direcciones tangentes a la restricción.',true,'Las direcciones normales no son desplazamientos factibles de primer orden.'],
  ['Si el hessiano total es negativo definido, nunca hace falta verificar regularidad de las restricciones.',false,'La regularidad sigue siendo necesaria para aplicar correctamente las condiciones.']
 ],
 kkt:[
  ['La complementariedad permite que una restricción activa tenga multiplicador cero.',true,'Actividad no implica necesariamente multiplicador estrictamente positivo.'],
  ['Toda restricción holgada puede tener un multiplicador positivo en una solución KKT.',false,'Complementariedad y no negatividad fuerzan multiplicador cero cuando hay holgura positiva.']
 ],
 programacion:[
  ['En maximización cóncava sobre una región convexa, un punto KKT regular es óptimo global.',true,'La estructura de curvatura hace suficientes las KKT.'],
  ['La dualidad débil afirma que la función dual de un problema de maximización proporciona una cota inferior del valor primal.',false,'Con la convención L=f+λh y h≥0, proporciona una cota superior.']
 ],
 comparativa:[
  ['La estática comparativa estudia cómo cambia una decisión óptima cuando cambia un parámetro.',true,'Su objeto es la sensibilidad de la solución, no solo del valor óptimo.'],
  ['Si una restricción cambia de activa a holgada, la solución óptima debe seguir siendo diferenciable en el umbral.',false,'Los cambios de régimen pueden producir quiebres o pérdida de diferenciabilidad.']
 ],
 envolvente:[
  ['En un problema interior no restringido, la derivada de la función valor se obtiene derivando parcialmente el objetivo respecto del parámetro y evaluando en el óptimo.',true,'Los términos con la derivada de la decisión desaparecen por la condición de primer orden.'],
  ['Una restricción holgada aporta necesariamente un precio sombra positivo.',false,'En KKT, una restricción holgada tiene multiplicador cero.']
 ],
 integrador:[
  ['Para refutar una afirmación universal basta presentar un contraejemplo que cumpla todas las hipótesis.',true,'Un solo caso válido que contradiga la conclusión invalida el enunciado universal.'],
  ['Considere el problema \\(\\max\; y-(x-1)^2\\) sujeto a \\(2x+y\\le 2\\) y \\(x+2y\\le 2\\). Únicamente la segunda restricción está activa en el óptimo.',false,'El candidato obtenido sobre la segunda frontera viola la primera restricción; por tanto, en el óptimo se activan ambas restricciones.']
 ]
};

const KEYWORDS = {
 gradientes:[['Vector que reúne todas las derivadas parciales de primer orden.','gradiente',['nabla','gradiente']],['Nombre de la aproximación f(a)+∇f(a)·(x−a).','aproximación lineal',['aproximacion lineal','plano tangente']]],
 conjuntos:[['Propiedad de un conjunto que contiene todo segmento entre dos de sus puntos.','convexo',['convexo','convexidad']],['Menor conjunto convexo que contiene un conjunto dado.','envolvente convexa',['envolvente convexa','casco convexo']]],
 curvatura:[['Curvatura asociada a un hessiano negativo semidefinido.','concavidad',['concavidad','concava','cóncava']],['Matriz de segundas derivadas parciales.','hessiano',['hessiano','matriz hessiana']]],
 cuasi:[['Propiedad definida por convexidad de los conjuntos de nivel superior.','cuasiconcavidad',['cuasiconcavidad','cuasicóncava','cuasiconcava']],['Propiedad definida por convexidad de los subniveles.','cuasiconvexidad',['cuasiconvexidad','cuasiconvexa']]],
 extremos:[['Nombre de un punto crítico cuyo hessiano es indefinido.','punto silla',['punto silla','silla']],['Condición ∇f(x*)=0 para un óptimo interior diferenciable.','estacionariedad',['estacionariedad','punto estacionario']]],
 lagrange:[['Variable que pondera una restricción dentro del lagrangiano.','multiplicador',['multiplicador','multiplicador de lagrange','lambda']],['Interpretación económica usual del multiplicador asociado a un recurso.','precio sombra',['precio sombra','valor sombra']]],
 segundo_orden:[['Matriz de curvatura proyectada sobre el espacio tangente.','hessiano reducido',['hessiano reducido']],['Determinante que combina gradientes de restricciones y el hessiano del lagrangiano.','hessiano bordeado',['hessiano bordeado','matriz bordeada']]],
 kkt:[['Condición λᵢhᵢ(x*)=0.','complementariedad',['complementariedad','holgura complementaria']],['Conjunto de restricciones que se cumplen con igualdad en el candidato.','conjunto activo',['conjunto activo','restricciones activas']]],
 programacion:[['Condición de regularidad basada en existencia de un punto estrictamente factible.','slater',['slater','condicion de slater','condición de slater']],['Propiedad que evita que la función objetivo escape a infinito y ayuda a garantizar existencia.','coercividad',['coercividad','coerciva']]],
 comparativa:[['Análisis de la variación de la solución óptima ante parámetros.','estática comparativa',['estatica comparativa','estática comparativa']],['Punto donde cambia el conjunto activo o la fórmula de la solución.','umbral',['umbral','cambio de régimen','cambio de regimen']]],
 envolvente:[['Lema que recupera la oferta derivando el beneficio respecto del precio del producto.','hotelling',['hotelling','lema de hotelling']],['Identidad que recupera la demanda ordinaria desde la utilidad indirecta.','roy',['roy','identidad de roy']]],
 integrador:[['Ejemplo que invalida una afirmación universal.','contraejemplo',['contraejemplo']],['Método apropiado para desigualdades y no negatividad.','kkt',['kkt','kuhn tucker','kuhn-tucker']]]
};

const STATEMENTS = {
 gradientes:[
  {items:['I. El gradiente apunta hacia máximo crecimiento local.','II. Su norma es la tasa máxima direccional.','III. Es tangente a la curva de nivel regular.','IV. La derivada direccional es ∇f·u para u unitario.'],correct:[1,2,4],why:'I, II y IV son correctas; el gradiente es normal, no tangente.'},
  {items:['I. El diferencial total es una aproximación lineal.','II. Un gradiente nulo impide toda clasificación de segundo orden.','III. Las elasticidades pueden escribirse con derivadas parciales.','IV. Toda curva de nivel tiene gradiente no nulo.'],correct:[1,3],why:'II y IV son falsas en general.'}
 ],
 conjuntos:[
  {items:['I. Todo semiespacio es convexo.','II. Toda bola euclidiana es convexa.','III. Toda unión de convexos es convexa.','IV. Toda intersección de convexos es convexa.'],correct:[1,2,4],why:'La unión puede perder convexidad.'},
  {items:['I. Los subniveles de una función convexa son convexos.','II. La envolvente convexa contiene todas las combinaciones convexas finitas.','III. Todo conjunto convexo es necesariamente acotado.','IV. Un poliedro definido por desigualdades lineales es convexo.'],correct:[1,2,4],why:'La convexidad no implica acotación.'}
 ],
 curvatura:[
  {items:['I. Hessiano positivo definido implica estricta convexidad.','II. Hessiano negativo definido implica estricta concavidad.','III. Determinante negativo en dimensión dos indica indefinición.','IV. Una función afín es estrictamente convexa.'],correct:[1,2,3],why:'Una función afín es convexa y cóncava, pero no estricta.'},
  {items:['I. La suma de funciones convexas es convexa.','II. Multiplicar una convexa por un escalar negativo conserva convexidad.','III. El máximo puntual de convexas es convexo.','IV. La composición siempre conserva convexidad sin hipótesis.'],correct:[1,3],why:'II cambia a concavidad y IV requiere hipótesis de monotonía y dominio.'}
 ],
 cuasi:[
  {items:['I. Concavidad implica cuasiconcavidad.','II. Cuasiconcavidad implica concavidad.','III. Transformaciones crecientes preservan cuasiconcavidad.','IV. Los niveles superiores convexos caracterizan cuasiconcavidad.'],correct:[1,3,4],why:'La recíproca II es falsa.'},
  {items:['I. Una función creciente en una dimensión es cuasiconvexa.','II. El epígrafo convexo caracteriza convexidad.','III. Los subniveles convexos caracterizan cuasiconvexidad.','IV. Toda función cuasiconvexa tiene hessiano positivo semidefinido.'],correct:[1,2,3],why:'IV no es un criterio general de cuasiconvexidad.'}
 ],
 extremos:[
  {items:['I. En un máximo interior diferenciable, ∇f=0.','II. Hessiano negativo definido en un punto crítico implica máximo local estricto.','III. Hessiano indefinido implica punto silla.','IV. Un dominio cerrado elimina la necesidad de revisar la frontera.'],correct:[1,2,3],why:'En dominios cerrados la frontera es esencial.'},
  {items:['I. Concavidad convierte un máximo local en global.','II. Estricta concavidad da unicidad si existe máximo.','III. Todo punto estacionario de una función convexa es máximo.','IV. En una caja puede proyectarse el centro de una cuadrática separable.'],correct:[1,2,4],why:'En una convexa, el estacionario es mínimo.'}
 ],
 lagrange:[
  {items:['I. Se forma L=f+λg bajo una convención posible.','II. Se exige g(x*)=0.','III. Se exige ∇f=λ∇g en un óptimo regular.','IV. λ carece siempre de interpretación económica.'],correct:[1,2,3],why:'IV es falsa; suele ser valor marginal.'},
  {items:['I. La restricción debe ser regular.','II. El método encuentra solo puntos candidatos.','III. La curvatura puede certificar globalidad.','IV. Todo candidato de Lagrange es óptimo.'],correct:[1,2,3],why:'IV es falsa.'}
 ],
 segundo_orden:[
  {items:['I. Las direcciones factibles satisfacen Dg·v=0.','II. Se evalúa vᵀH_Lv sobre el espacio tangente.','III. El hessiano reducido depende de una base tangente.','IV. Basta mirar cualquier dirección normal.'],correct:[1,2,3],why:'La dirección normal no es factible de primer orden.'},
  {items:['I. El hessiano bordeado incorpora restricciones.','II. Varias restricciones reducen la dimensión tangente.','III. Un hessiano total indefinido descarta siempre máximo restringido.','IV. La forma restringida puede ser negativa aunque el hessiano total no lo sea.'],correct:[1,2,4],why:'III es falsa.'}
 ],
 kkt:[
  {items:['I. Factibilidad primal.','II. Factibilidad dual.','III. Estacionariedad.','IV. Complementariedad.'],correct:[1,2,3,4],why:'Son los cuatro bloques KKT.'},
  {items:['I. Restricción holgada implica λ=0.','II. λ>0 implica restricción activa.','III. Restricción activa implica siempre λ>0.','IV. Deben probarse conjuntos activos posibles.'],correct:[1,2,4],why:'La actividad puede coexistir con λ=0.'}
 ],
 programacion:[
  {items:['I. Objetivo cóncavo.','II. Región factible convexa.','III. KKT regular.','IV. Estas condiciones certifican óptimo global.'],correct:[1,2,3,4],why:'Es la estructura de programación cóncava.'},
  {items:['I. Dualidad débil da cotas.','II. Slater puede garantizar dualidad fuerte en problemas convexos.','III. Coercividad ayuda a existencia.','IV. Toda transformación monotónica conserva el valor cardinal del problema.'],correct:[1,2,3],why:'IV preserva orden, no valores cardinales.'}
 ],
 comparativa:[
  {items:['I. Puede diferenciarse la FOC.','II. El teorema de la función implícita requiere no singularidad.','III. Cambios de conjunto activo pueden crear quiebres.','IV. La comparativa solo estudia el valor óptimo.'],correct:[1,2,3],why:'También estudia la decisión óptima.'},
  {items:['I. En Cobb–Douglas, la demanda es lineal en el ingreso.','II. Su elasticidad ingreso es uno.','III. Un aumento del precio propio eleva la demanda ordinaria.','IV. La sensibilidad local aproxima cambios pequeños.'],correct:[1,2,4],why:'III es falsa.'}
 ],
 envolvente:[
  {items:['I. En el caso interior libre, V_θ=f_θ.','II. Con restricciones, aparecen multiplicadores.','III. Una restricción holgada tiene aporte marginal cero.','IV. Siempre debe derivarse explícitamente x*(θ).'],correct:[1,2,3],why:'La ventaja del teorema es evitar IV.'},
  {items:['I. Hotelling relaciona beneficio y oferta.','II. Shephard relaciona costo y demanda condicionada.','III. Roy relaciona utilidad indirecta y demanda ordinaria.','IV. Todos requieren la misma función valor.'],correct:[1,2,3],why:'Usan funciones valor distintas.'}
 ],
 integrador:[
  {items:['I. Una prueba debe usar las hipótesis.','II. Un contraejemplo debe cumplir las hipótesis.','III. Una gráfica puede sugerir, pero no sustituye toda justificación.','IV. La concavidad estricta puede dar unicidad.'],correct:[1,2,3,4],why:'Todas forman parte del razonamiento esperado.'},
  {items:['I. La convexidad de la región factible permite interpretar combinaciones convexas.','II. La función valor describe cómo cambia el valor óptimo con un parámetro.','III. El cálculo matricial permite obtener gradientes y hessianos de formas cuadráticas.','IV. El análisis de restricciones activas es innecesario en optimización con desigualdades.'],correct:[1,2,3],why:'IV es falsa: las restricciones activas determinan las condiciones KKT y los cambios de régimen.'}
 ]
};

const ORDERS = {
 gradientes:[['Ordene el procedimiento para una derivada direccional.',['Calcular el gradiente','Evaluarlo en el punto','Normalizar la dirección','Tomar el producto punto'],'La normalización debe ocurrir antes del producto punto.'],['Ordene la aproximación lineal.',['Elegir el punto base','Calcular f y ∇f en el punto','Formar ∇f(a)·(x−a)','Sumar f(a)'],'Ese orden produce el plano tangente.']],
 conjuntos:[['Ordene una prueba de convexidad por definición.',['Tomar dos puntos del conjunto','Elegir t entre 0 y 1','Formar (1−t)x+ty','Verificar que pertenece al conjunto'],'La última verificación es el núcleo.'],['Ordene la construcción de una envolvente convexa.',['Elegir puntos del conjunto','Elegir pesos no negativos','Imponer que sumen uno','Formar la combinación ponderada'],'Así se describen combinaciones convexas finitas.']],
 curvatura:[['Ordene la clasificación por hessiano en dos variables.',['Calcular el hessiano','Evaluarlo en el punto o dominio','Calcular menores o valores propios','Concluir el signo de la curvatura'],'La clasificación viene después del análisis espectral.'],['Ordene una prueba de concavidad por primer orden.',['Tomar x e y del dominio','Calcular ∇f(x)','Construir el plano tangente en x','Verificar f(y)≤f(x)+∇f(x)ᵀ(y−x)'],'La desigualdad global concluye concavidad.']],
 cuasi:[['Ordene la verificación por niveles superiores.',['Fijar un nivel α','Tomar dos puntos con f≥α','Formar su combinación convexa','Probar que el valor sigue siendo al menos α'],'Eso demuestra convexidad del nivel superior.'],['Ordene una transformación ordinal.',['Verificar que la transformación es creciente','Aplicarla a la utilidad','Comparar el orden de canastas','Concluir que preserva preferencias'],'La monotonía creciente es la hipótesis clave.']],
 extremos:[['Ordene el análisis de un punto crítico.',['Resolver ∇f=0','Calcular el hessiano','Evaluar su definitud','Clasificar el punto'],'Es el procedimiento local estándar.'],['Ordene la optimización en dominio cerrado.',['Encontrar candidatos interiores','Analizar cada tramo de frontera','Revisar vértices o extremos','Comparar valores objetivos'],'El máximo global se obtiene comparando todos los candidatos.']],
 lagrange:[['Ordene el método de Lagrange.',['Escribir la restricción como igualdad','Formar el lagrangiano','Resolver estacionariedad y factibilidad','Verificar naturaleza y factibilidad del candidato'],'No basta con resolver el sistema.'],['Ordene la interpretación del multiplicador.',['Parametrizar el lado derecho','Resolver o caracterizar el óptimo','Identificar λ*','Relacionar λ* con la derivada del valor'],'El último paso es la interpretación marginal.']],
 segundo_orden:[['Ordene la prueba con hessiano reducido.',['Calcular ∇g(x*)','Construir una base del espacio tangente','Calcular H_L(x*,λ*)','Evaluar ZᵀH_LZ'],'La curvatura se proyecta con Z.'],['Ordene el análisis de varias restricciones.',['Construir la jacobiana activa','Verificar rango','Obtener el núcleo tangente','Evaluar la forma cuadrática restringida'],'El rango asegura una dimensión tangente correcta.']],
 kkt:[['Ordene un método por conjuntos activos.',['Proponer restricciones activas','Resolver estacionariedad y las igualdades activas','Comprobar factibilidad de las restantes','Verificar signos y complementariedad'],'Cada candidato debe validarse completamente.'],['Ordene las condiciones KKT.',['Factibilidad primal','Estacionariedad','Factibilidad dual','Complementariedad'],'El orden puede variar algebraicamente, pero esta secuencia es operativa.']],
 programacion:[['Ordene un certificado de óptimo global.',['Verificar concavidad del objetivo','Verificar convexidad de la región','Comprobar KKT y regularidad','Concluir optimalidad global'],'La estructura precede al certificado.'],['Ordene una revisión de existencia.',['Comprobar que la región no es vacía','Analizar cierre y acotación o coercividad','Verificar continuidad','Aplicar un resultado de existencia'],'Las hipótesis topológicas sostienen la existencia.']],
 comparativa:[['Ordene la diferenciación implícita de una FOC.',['Escribir F(x*,θ)=0','Derivar respecto de θ','Agrupar F_x dx*/dθ y F_θ','Despejar dx*/dθ'],'La no singularidad de F_x permite despejar.'],['Ordene un análisis con cambio de régimen.',['Identificar conjuntos activos posibles','Obtener la solución de cada régimen','Calcular condiciones de validez','Localizar los umbrales'],'Los intervalos se determinan al final.']],
 envolvente:[['Ordene la aplicación no restringida.',['Definir la función valor','Encontrar o caracterizar x*','Calcular la derivada parcial respecto del parámetro','Evaluarla en x*'],'No se necesita derivar x*.'],['Ordene la aplicación con una igualdad.',['Formar el lagrangiano','Resolver las FOC','Identificar el multiplicador','Aplicar V_θ=L_θ en el óptimo'],'El multiplicador recoge el efecto de la restricción.']],
 integrador:[['Ordene la resolución de un problema de maximización con restricciones lineales.',['Dibujar o describir la región factible','Estudiar curvatura del objetivo','Determinar candidatos y restricciones activas','Verificar y justificar el óptimo'],'La geometría y la curvatura orientan el método.'],['Ordene una respuesta verdadero/falso rigurosa.',['Identificar la cuantificación del enunciado','Decidir si buscar prueba o contraejemplo','Construir el argumento','Verificar que cumple todas las hipótesis'],'La revisión de hipótesis evita falsos contraejemplos.']]
};

const GRAPHIC_BANK = {
 gradientes:[
  ['GRAD01','En la gráfica, ¿qué vector es paralelo a la dirección de máximo crecimiento en P?',m('\\nabla f(P)=(4,8)'),[m('(1,-2)'),m('(8,-4)'),m('(-4,-8)'),m('(2,1)'),m('(0,1)')],'El gradiente indicado es normal a la elipse.'],
  ['GRAD01','¿Cuál vector es tangente a la curva de nivel en P?',m('(2,-1)'),[m('(4,8)'),m('(1,2)'),m('(-4,-8)'),m('(2,1)'),m('(1,0)')],'Debe ser ortogonal a (4,8).'],
  ['GRAD02','¿Cuál es la pendiente de la recta tangente a la curva de nivel en P?',m('-2'),[m('2'),m('-\\frac12'),m('\\frac12'),m('4'),m('-4')],'La pendiente es −f_x/f_y=−8/4.'],
  ['GRAD02','¿Cuál es la tasa máxima de cambio en P?',m('4\\sqrt5'),[m('20'),m('8'),m('4'),m('2\\sqrt5'),m('8\\sqrt5')],'Es la norma del gradiente (8,4).']
 ],
 conjuntos:[
  ['CONVEX01','¿Qué conjunto de la figura es convexo?','Solo A',['Solo B','Ambos','Ninguno','A únicamente si es cerrado','B únicamente si es acotado'],'El segmento destacado permanece dentro de A.'],
  ['CONVEX01','¿Qué hecho demuestra que B no es convexo?','Existe un segmento entre dos puntos de B que sale de B.',['B tiene frontera curva.','B es acotado.','B no contiene el origen.','B tiene área positiva.','B es cerrado.'],'La definición de convexidad falla para ese par.'],
  ['PARTIAL01','La región sombreada es convexa porque es…','intersección de semiespacios',['unión de parábolas','epígrafo de una función cóncava','conjunto de puntos críticos','complemento de un poliedro','nivel superior no convexo'],'Cada desigualdad lineal define un semiespacio.'],
  ['PARTIAL01','¿Cuál punto corresponde a la intersección de las dos fronteras?',m('(2/3,2/3)'),[m('(1,0)'),m('(0,1)'),m('(1,1)'),m('(1/3,1/3)'),m('(2/3,1/3)')],'Se resuelve el sistema lineal.']
 ],
 curvatura:[
  ['QUAD01','La orientación de los niveles indica que el centro es…','un máximo estricto',['un mínimo estricto','un punto silla','una frontera activa','un conjunto no convexo','un punto sin gradiente'],'Los niveles mayores se acercan al centro.'],
  ['QUAD01','La forma de los niveles es compatible con una función…','estrictamente cóncava',['estrictamente convexa con mínimo central','afín','discontinua','cuasiconvexa pero no cuasicóncava','sin hessiano'],'Las elipses se cierran alrededor del máximo.'],
  ['QUAD02','¿Dónde se ubica el máximo mostrado?',m('(-1,2)'),[m('(1,2)'),m('(-2,1)'),m('(0,0)'),m('(2,-1)'),m('(-1,-2)')],'Es el centro común de las elipses.'],
  ['QUAD02','Al alejarse del centro, el valor de la función…','disminuye',['aumenta','permanece constante','alterna de signo necesariamente','deja de estar definido','se vuelve lineal'],'Los niveles exteriores son menores.']
 ],
 cuasi:[
  ['EPIGRAPH01','¿Qué propiedad refuta el segmento morado?','La convexidad del epígrafo',['La continuidad de x³','La monotonicidad de x³','La existencia de derivada','La cuasiconvexidad','La convexidad de los subniveles'],'El punto medio queda fuera del epígrafo.'],
  ['EPIGRAPH01','La función x³ es cuasiconvexa en R principalmente porque…','es creciente',['su hessiano es positivo en toda R','su epígrafo es convexo','es par','tiene mínimo global','sus niveles superiores son vacíos'],'La monotonía hace que los subniveles sean intervalos.'],
  ['CONVEX01','Para una función cuasicóncava, ¿qué conjunto debe parecerse al conjunto A?','Cada conjunto de nivel superior',['Cada epígrafo','Cada conjunto de puntos críticos','Cada unión de subniveles','El complemento del dominio','Cada gráfico de la función'],'La cuasiconcavidad se define por niveles superiores convexos.'],
  ['QUAD01','Los conjuntos de nivel superior de la función ilustrada son…','convexos',['siempre no convexos','rectas únicamente','vacíos para todo nivel','epígrafos','uniones disjuntas'],'En una función cóncava, los niveles superiores son convexos.']
 ],
 extremos:[
  ['BOX01','¿Cuál es el maximizador sobre el rectángulo?',m('(4,1)'),[m('(6,1)'),m('(4,3)'),m('(0,1)'),m('(2,1)'),m('(0,0)')],'Se proyecta el centro sobre la caja.'],
  ['BOX01','¿Por qué el centro no es factible?','Su coordenada x excede el límite derecho.',['Su coordenada y es negativa.','Está debajo del eje x.','Viola una igualdad de Lagrange.','No tiene gradiente.','El rectángulo no es convexo.'],'El dominio permite x≤4.'],
  ['BOX02','¿Cuál restricción de caja está activa en el óptimo?',m('y=3'),[m('x=0'),m('x=4'),m('y=0'),m('x=2'),m('x+y=3')],'El centro tiene y=5 y se proyecta al borde superior.'],
  ['BOX02','El punto óptimo es global porque la función es estrictamente cóncava y el dominio es…','convexo y compacto',['no convexo y abierto','una unión disjunta','solo una curva','ilimitado','vacío'],'La caja es convexa y compacta.']
 ],
 lagrange:[
  ['LAGRANGE01','¿Qué condición geométrica se observa en el punto marcado?','Tangencia entre curva de nivel y restricción',['Cruce transversal','Hessiano nulo','Restricción holgada','Punto silla','Frontera no regular'],'Los gradientes son paralelos.'],
  ['LAGRANGE01','¿Qué restricción aparece en la figura?',m('2x+3y=12'),[m('3x+2y=12'),m('x+y=12'),m('2x+y=12'),m('x+3y=12'),m('xy=12')],'Es la recta rotulada.'],
  ['LAGRANGE02','¿Cuál es el punto de tangencia marcado?',m('(4,4)'),[m('(3,2)'),m('(2,4)'),m('(4,2)'),m('(6,3)'),m('(0,6)')],'La etiqueta lo identifica.'],
  ['LAGRANGE02','En el óptimo mostrado, el presupuesto está…','activo',['holgado','violado','ausente','no diferenciable','reemplazado por no negatividad'],'El punto yace sobre la recta presupuestaria.']
 ],
 segundo_orden:[
  ['TANGENT01','¿Cuál vector es una dirección factible de primer orden?',m('(1,-2)'),[m('(2,1)'),m('(1,2)'),m('(-2,-1)'),m('(0,1)'),m('(1,0)')],'Debe ser ortogonal a ∇g=(2,1).'],
  ['TANGENT01','¿Cuál vector es normal a la restricción?',m('(2,1)'),[m('(1,-2)'),m('(2,-1)'),m('(-1,2)'),m('(1,1)'),m('(0,1)')],'Es el gradiente de 2x+y.'],
  ['TANGENT02','¿Cuál vector es tangente a la recta?',m('(2,-1)'),[m('(1,2)'),m('(1,-2)'),m('(2,1)'),m('(-1,-2)'),m('(0,1)')],'Su producto con (1,2) es cero.'],
  ['TANGENT02','La forma cuadrática de segundo orden debe evaluarse principalmente a lo largo de…','la dirección tangente',['la normal únicamente','el eje x únicamente','cualquier vector sin restricción','el gradiente del objetivo únicamente','el origen'],'Solo desplazamientos tangentes son factibles de primer orden.']
 ],
 kkt:[
  ['CAPACITY01','¿En qué intervalo la restricción de capacidad es activa?',m('0\\le b<2'),[m('b>2'),m('b=4'),m('b<0'),m('2<b<4'),m('b\\ge4')],'Antes del umbral la capacidad limita la decisión.'],
  ['CAPACITY01','¿Cuál es el precio sombra después del umbral b=2?','0',[m('1'),m('2'),m('4'),m('-1'),m('b')],'La función valor es plana.'],
  ['CAPACITY02','¿Dónde cambia el régimen?',m('b=3'),[m('b=1'),m('b=2'),m('b=6'),m('b=9'),m('b=0')],'Es el punto rotulado.'],
  ['CAPACITY02','Para b>3, la restricción está…','holgada',['activa con multiplicador positivo','violada','activa con multiplicador infinito','fuera del dominio','reemplazada por igualdad'],'El valor permanece constante.']
 ],
 programacion:[
  ['PARTIAL01','La región factible de la figura es adecuada para programación cóncava porque es…','convexa',['no conexa','abierta necesariamente','un epígrafo no convexo','una curva únicamente','unión de dos semiespacios'],'Es intersección de semiespacios.'],
  ['PARTIAL01','Si el objetivo es cóncavo, un punto KKT regular en esta región será…','óptimo global',['solo mínimo local','siempre punto silla','inviable','máximo únicamente si está en el origen','irrelevante'],'La programación cóncava da suficiencia.'],
  ['BOX01','La caja factible ilustra un conjunto…','convexo y compacto',['no convexo','convexo pero abierto','no acotado','vacío','discreto'],'Estas propiedades ayudan a existencia.'],
  ['QUAD01','La combinación de niveles cóncavos y región convexa elimina…','máximos locales falsos',['la necesidad de factibilidad','toda restricción','la existencia de gradiente','los precios sombra','la continuidad'],'La concavidad hace global cualquier máximo local.']
 ],
 comparativa:[
  ['COMPSTAT01','¿Cuál es la pendiente de x*(r)?',m('1/4'),[m('4'),m('-1/4'),m('1/2'),m('2'),m('0')],'La gráfica es x*=r/4.'],
  ['COMPSTAT01','Si r aumenta en 4 unidades, x* aumenta aproximadamente…','1 unidad',['4 unidades','2 unidades','16 unidades','0 unidades','−1 unidad'],'Use la pendiente 1/4.'],
  ['COMPSTAT02','¿Cuál es la pendiente de la respuesta óptima?',m('1/6'),[m('6'),m('-1/6'),m('1/3'),m('3'),m('0')],'La gráfica es x*=r/6.'],
  ['COMPSTAT02','El signo de la comparativa respecto de r es…','positivo',['negativo','cero','indeterminado','alternante','infinito'],'La recta es creciente.']
 ],
 envolvente:[
  ['ENVELOPE01','¿Cuál es V′(4) en la figura?',m('2'),[m('4'),m('8'),m('1/2'),m('-2'),m('0')],'La pendiente de la tangente es 2.'],
  ['ENVELOPE01','La recta naranja representa…','la tangente a la función valor',['una restricción presupuestaria','una asíntota vertical','el gradiente de una función de dos variables','una curva de indiferencia','el conjunto factible'],'Su pendiente es la derivada de V.'],
  ['CAPACITY01','La parte plana de V indica que el recurso adicional tiene valor marginal…','cero',['positivo constante','negativo','infinito','igual a V','no definido en todo punto'],'La derivada de una parte constante es cero.'],
  ['LAGRANGE01','El multiplicador asociado al presupuesto puede interpretarse como…','derivada del valor respecto del ingreso',['valor total de utilidad','precio del bien x','cantidad del bien y','hessiano del objetivo','elasticidad precio'],'Es el precio sombra del recurso.']
 ],
 integrador:[
  ['PARTIAL01','Para a=1, ¿qué restricciones están activas en el óptimo?','Ambas restricciones lineales',['Solo 2x+y≤2','Solo x+2y≤2','Ninguna','Solo no negatividad','La función objetivo'],'El óptimo está en la intersección.'],
  ['PARTIAL01','¿Cuál es el óptimo para a=1?',m('(2/3,2/3)'),[m('(3/4,5/8)'),m('(1,0)'),m('(0,1)'),m('(1,1)'),m('(1/2,3/4)')],'El candidato de una sola frontera no es factible.'],
  ['EPIGRAPH01','¿Qué afirmación matemática se relaciona directamente con esta figura?','El epígrafo de una función cuasiconvexa es convexo.',['La intersección de convexos es convexa.','Todo máximo cóncavo es único.','El hessiano de xᵀAx es cero.','Toda restricción está activa.','La función valor siempre es lineal.'],'La figura proporciona un contraejemplo.'],
  ['CONVEX01','¿Qué afirmación puede justificarse mediante la propiedad del segmento en conjuntos convexos?','La intersección de conjuntos convexos es convexa.',['El máximo cóncavo es único.','Toda función creciente es convexa.','El epígrafo cuasiconvexo es convexo.','Todo hessiano es simétrico.','La función valor no es diferenciable.'],'La prueba usa combinaciones convexas.']
 ]
};

function comboLabel(indices){if(indices.length===4)return 'I, II, III y IV';if(indices.length===1)return String(['I','II','III','IV'][indices[0]-1]);const roman=indices.map(i=>['I','II','III','IV'][i-1]);return roman.length===2?`${roman[0]} y ${roman[1]}`:`${roman.slice(0,-1).join(', ')} y ${roman.at(-1)}`;}
function statementChoices(correct,rng){const all=[];for(let mask=1;mask<16;mask++){const idx=[];for(let i=0;i<4;i++)if(mask&(1<<i))idx.push(i+1);all.push(comboLabel(idx));}const c=comboLabel(correct);return rng.shuffle([c,...rng.shuffle(all.filter(x=>x!==c)).slice(0,5)]);}
function orderChoices(steps,rng){const correct=steps.join(' → ');const set=new Set([correct]);while(set.size<6){const z=rng.shuffle(steps);set.add(z.join(' → '));}return rng.shuffle([...set]);}
function normalize(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();}
function machineAttemptFor(q,rng){
 if(q.type==='numeric') return rng.float()<.45?q.answer.value:q.answer.value+rng.pick([-2,-1,1,2]);
 if(q.type==='keyword') return rng.float()<.45?q.answer.accepted[0]:rng.pick(['convexo','gradiente','multiplicador','hessiano','ninguna']);
 if(q.type==='true_false') return rng.float()<.45?q.answer.value:!q.answer.value;
 if(q.choices){const correct=q.answer.index;return rng.float()<.45?q.choices[correct]:rng.pick(q.choices.filter((_,i)=>i!==correct));}
 return null;
}
function decorate(q,rng,mode){q.mode=mode;q.typeLabel=TYPE_LABELS[q.type];q.modeLabel=MODE_LABELS[mode];if(mode==='machine')q.machineAttempt=machineAttemptFor(q,rng);return q;}
function makeVF(topic,entry,rng,mode){const [statement,truth,why]=entry;return decorate({topic,topicLabel:topicLabel(topic),type:'true_false',level:2,context:'concepto',prompt:`Determine si el enunciado es verdadero o falso: «${statement}»`,answer:{value:truth},hint:'Revise la definición y busque una prueba o un contraejemplo.',explanation:`${truth?'Verdadero':'Falso'}. ${why}`},rng,mode);}
function makeKeyword(topic,entry,rng,mode){const [prompt,display,accepted]=entry;return decorate({topic,topicLabel:topicLabel(topic),type:'keyword',level:1,context:'terminología',prompt,answer:{display,accepted:accepted.map(normalize)},hint:'Escriba el concepto matemático central, sin necesidad de símbolos.',explanation:`La respuesta esperada es «${display}».`},rng,mode);}
function integerQuestion(topic,rng,variant,mode){
 let q;
 const pack=(prompt,value,why)=>decorate({topic,topicLabel:topicLabel(topic),type:'numeric',level:variant<2?2:3,context:'cálculo entero',prompt,answer:{value:Number(value),tolerance:0,display:String(value)},hint:'Realice el procedimiento y escriba únicamente un número entero.',explanation:why},rng,mode);
 switch(topic){
  case 'gradientes':{
   if(variant===0){const a=rng.int(1,4),b=rng.int(-3,3),x=rng.int(-3,3),y=rng.int(-3,3),ans=2*a*x+b*y;q=pack(`Para ${m(`f(x,y)=${a}x^2${b>=0?'+':''}${b}xy+y^2`)}, calcule la primera componente de ${m('\\nabla f')} en ${m(`(${x},${y})`)}.`,ans,`${m(`f_x=2(${a})x+(${b})y`)} y al evaluar se obtiene ${m(String(ans))}.`);}
   else if(variant===1){const a=rng.int(-8,8)||3,b=rng.int(-8,8)||-2,useX=rng.float()<.5,ans=useX?a:b;q=pack(`Sea ${m(`f(x,y)=${a}x${b>=0?'+':''}${b}y`)}. Calcule la derivada direccional en la dirección ${m(useX?'(1,0)':'(0,1)')}.`,ans,`La derivada direccional es la componente correspondiente del gradiente ${m(`(${a},${b})`)}.`);}
   else if(variant===2){const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-3,3),y=rng.int(-3,3),ans=(2*a*x)**2+(2*b*y)**2;q=pack(`Para ${m(`f(x,y)=${a}x^2+${b}y^2`)}, calcule ${m('\\|\\nabla f(x,y)\\|^2')} en ${m(`(${x},${y})`)}.`,ans,`${m(`\\nabla f=(${2*a}x,${2*b}y)`)}; la norma al cuadrado vale ${m(String(ans))}.`);}
   else {const x0=rng.int(-5,5),k=rng.int(-5,5),ans=2*x0;q=pack(`Para ${m(`f(x,y)=x^2${k>=0?'+':''}${k}y`)}, escriba el coeficiente de ${m('(x-x_0)')} en el plano tangente en un punto con ${m(`x_0=${x0}`)}.`,ans,`Ese coeficiente es ${m(`f_x(x_0,y_0)=2x_0=${ans}`)}.`);}break;}
  case 'conjuntos':{
   if(variant===0){const x1=2*rng.int(-4,2),x2=2*rng.int(3,7),ans=(x1+x2)/2;q=pack(`Los puntos ${m(`p=(${x1},0)`)} y ${m(`q=(${x2},2)`)} pertenecen a un conjunto convexo. Escriba la primera coordenada de su punto medio.`,ans,`${m(`(x_p+x_q)/2=(${x1}+${x2})/2=${ans}`)}.`);}
   else if(variant===1){const y1=2*rng.int(-3,2),y2=2*rng.int(3,7),ans=(y1+y2)/2;q=pack(`Calcule la segunda coordenada de ${m('\\tfrac12p+\\tfrac12q')} para ${m(`p=(0,${y1})`)} y ${m(`q=(4,${y2})`)}.`,ans,`La segunda coordenada es ${m(`(${y1}+${y2})/2=${ans}`)}.`);}
   else if(variant===2){const M=rng.int(3,9);q=pack(`La región está dada por ${m('x\\ge0')}, ${m('y\\ge0')} y ${m(`x+y\\le${M}`)}. ¿Cuántas restricciones están activas en ${m(`(0,${M})`)}?`,2,'Se cumplen con igualdad x=0 y x+y=M; la condición y≥0 es estricta.');}
   else {q=pack(`Considere tres puntos no colineales de ${m('\\mathbb R^2')}. ¿Cuál es la dimensión de su envolvente convexa?`,2,'Tres puntos no colineales generan un triángulo, cuya dimensión afín es 2.');}break;}
  case 'curvatura':{
   if(variant===0){const a=rng.int(1,5),b=rng.int(1,5),ans=4*a*b;q=pack(`Calcule el determinante del hessiano ${m(`H=\\operatorname{diag}(${-2*a},${-2*b})`)}.`,ans,`${m(`\\det H=(${-2*a})(${-2*b})=${ans}`)}.`);}
   else if(variant===1){const a=rng.int(1,5),b=rng.int(1,5),ans=-2*a-2*b;q=pack(`Calcule la traza de ${m(`H=\\operatorname{diag}(${-2*a},${-2*b})`)}.`,ans,`La traza es la suma de las entradas diagonales: ${ans}.`);}
   else if(variant===2){q=pack(`El hessiano ${m('H=\\operatorname{diag}(-4,-6)')} tiene ¿cuántos valores propios negativos?`,2,'Sus dos valores propios son las entradas diagonales y ambos son negativos.');}
   else {const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-3,3),y=rng.int(-3,3),ans=-2*a*x*x-2*b*y*y;q=pack(`Para ${m(`H=\\operatorname{diag}(${-2*a},${-2*b})`)} y ${m(`v=(${x},${y})`)}, calcule ${m('v^THv')}.`,ans,`La forma cuadrática vale ${m(`(${-2*a})(${x})^2+(${-2*b})(${y})^2=${ans}`)}.`);}break;}
  case 'cuasi':{
   if(variant===0){const a=rng.int(1,4),x=rng.int(-4,4),ans=a*x**3;q=pack(`Evalúe ${m(`f(x)=${a}x^3`)} en ${m(`x=${x}`)}.`,ans,`${m(`f(${x})=${a}(${x})^3=${ans}`)}.`);}
   else if(variant===1){const p=rng.int(1,3),qv=rng.int(1,3),ans=2**p;q=pack(`Para ${m(`u(x,y)=x^{${p}}y^{${qv}}`)}, calcule ${m('u(2,1)')}.`,ans,`${m(`u(2,1)=2^{${p}}=${ans}`)}.`);}
   else if(variant===2){const k=rng.int(-3,3);q=pack(`El conjunto de nivel superior de ${m('f(x,y)=\\min\\{x,y\\}')} para el nivel ${m(String(k))} se describe mediante ¿cuántas desigualdades lineales esenciales?`,2,`Se requieren ${m(`x\\ge${k}`)} y ${m(`y\\ge${k}`)}.`);}
   else {const a=rng.int(2,5),b=rng.int(-4,4),z=rng.int(-3,3),ans=a*z+b;q=pack(`Una transformación creciente es ${m(`g(z)=${a}z${b>=0?'+':''}${b}`)}. Calcule ${m(`g(${z})`)}.`,ans,`Al sustituir se obtiene ${m(String(ans))}.`);}break;}
  case 'extremos':{
   if(variant===0){const h=rng.int(-5,5),k=rng.int(-5,5);q=pack(`La función ${m(`f(x,y)=-${centered('x',h)}^2-${centered('y',k)}^2`)} tiene un máximo. Escriba ${m('x^*')}.`,h,`El máximo se alcanza en el centro ${m(`(${h},${k})`)}.`);}
   else if(variant===1){const C=rng.int(2,12),h=rng.int(-3,3),k=rng.int(-3,3);q=pack(`Calcule el valor máximo de ${m(`f(x,y)=${C}-${centered('x',h)}^2-${centered('y',k)}^2`)}.`,C,'Los cuadrados se anulan en el centro y el valor máximo es la constante.');}
   else if(variant===2){const a=rng.int(1,5),b=rng.int(1,5),ans=4*a*b;q=pack(`Para ${m(`f(x,y)=-${a}x^2-${b}y^2`)}, calcule el determinante del hessiano.`,ans,`${m(`\\det H=(${-2*a})(${-2*b})=${ans}`)}.`);}
   else {q=pack(`¿Cuántos puntos críticos reales tiene ${m('f(x)=x^3-3x')}?`,2,`${m("f'(x)=3x^2-3=0")} tiene las soluciones x=−1 y x=1.`);}break;}
  case 'lagrange':{
   const m0=rng.int(2,10);
   if(variant===0){q=pack(`Maximice ${m('xy')} sujeto a ${m(`x+y=${2*m0}`)} con x,y positivos. Escriba ${m('x^*')}.`,m0,'Por simetría y por las condiciones de Lagrange, x*=y*=la mitad del recurso.');}
   else if(variant===1){q=pack(`Maximice ${m('xy')} sujeto a ${m(`x+y=${2*m0}`)} con x,y positivos. Escriba ${m('y^*')}.`,m0,'La asignación óptima divide el recurso en partes iguales.');}
   else if(variant===2){q=pack(`Minimice ${m('x^2+y^2')} sujeto a ${m(`x+y=${2*m0}`)} usando ${m(`L=x^2+y^2+\\lambda(x+y-${2*m0})`)}. Escriba el multiplicador ${m('\\lambda^*')}.`,-2*m0,`${m('2x+\\lambda=0')} y ${m(`x=${m0}`)} dan ${m(`\\lambda=${-2*m0}`)}.`);}
   else {q=pack(`Maximice ${m('xy')} sujeto a ${m(`x+y=${2*m0}`)} usando ${m(`L=xy+\\lambda(${2*m0}-x-y)`)}. Escriba ${m('\\lambda^*')}.`,m0,`En el óptimo ${m(`x=y=${m0}`)} y la condición ${m('y-\\lambda=0')} da ${m(`\\lambda=${m0}`)}.`);}break;}
  case 'segundo_orden':{
   if(variant===0){const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-3,3),y=rng.int(-3,3),ans=-2*a*x*x-2*b*y*y;q=pack(`Para ${m(`H=\\operatorname{diag}(${-2*a},${-2*b})`)} y ${m(`v=(${x},${y})`)}, calcule ${m('v^THv')}.`,ans,'Sustituya directamente en la forma cuadrática.');}
   else if(variant===1){const a=rng.int(1,5),b=rng.int(1,5),ans=a*a+b*b;q=pack(`Para la restricción ${m(`${a}x+${b}y=c`)}, calcule ${m('\\|\\nabla g\\|^2')}.`,ans,`${m(`\\nabla g=(${a},${b})`)} y su norma al cuadrado es ${ans}.`);}
   else if(variant===2){const a=rng.int(1,4),b=rng.int(1,4),ans=-2*(a*a+b*b);q=pack(`La dirección tangente a ${m(`${a}x+${b}y=c`)} es ${m(`v=(${b},-${a})`)}. Si ${m('H=-2I')}, calcule ${m('v^THv')}.`,ans,`${m(`v^THv=-2(${a*a+b*b})=${ans}`)}.`);}
   else {const a=rng.int(1,4),b=rng.int(1,4),ans=2*(a*a+b*b);q=pack(`Calcule el determinante del hessiano bordeado ${m(`\\begin{pmatrix}0&${a}&${b}\\\\${a}&-2&0\\\\${b}&0&-2\\end{pmatrix}`)}.`,ans,`La expansión por la primera fila produce ${m(`2(${a}^2+${b}^2)=${ans}`)}.`);}break;}
  case 'kkt':{
   if(variant===0){const b=rng.int(1,6),c=rng.int(1,7),A=2*b+c;q=pack(`Maximice ${m(`${A}x-x^2`)} sujeto a ${m(`0\\le x\\le${b}`)} y use ${m(`L=f+\\lambda(${b}-x)`)}. Calcule ${m('\\lambda^*')}.`,c,`${m(`f'(${b})=${A}-2(${b})=${c}`)}.`);}
   else if(variant===1){const cap=rng.int(1,8),a=cap+rng.int(1,5);q=pack(`Maximice ${m(`-(x-${a})^2`)} sujeto a ${m(`0\\le x\\le${cap}`)}. Escriba ${m('x^*')}.`,cap,'El vértice queda por encima de la cota, así que se elige el límite superior.');}
   else if(variant===2){const b=rng.int(2,9);q=pack(`En el punto ${m('x=0')} del conjunto ${m(`0\\le x\\le${b}`)}, ¿cuántas restricciones están activas?`,1,'Solo la restricción inferior x=0 se cumple con igualdad.');}
   else {const b=rng.int(4,12),x=rng.int(0,b-1),ans=b-x;q=pack(`Para la restricción ${m(`x\\le${b}`)} y el punto ${m(`x=${x}`)}, calcule la holgura.`,ans,`${m(`${b}-${x}=${ans}`)}.`);}break;}
  case 'programacion':{
   if(variant===0){const C=rng.int(2,12),h=rng.int(-3,3),k=rng.int(-3,3);q=pack(`El objetivo ${m(`f=${C}-${centered('x',h)}^2-${centered('y',k)}^2`)} se maximiza en una región convexa que contiene su centro. Escriba el valor óptimo.`,C,'El centro es factible y anula los cuadrados.');}
   else if(variant===1){const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-3,3),y=rng.int(-3,3),ans=-(a*x*x+b*y*y);q=pack(`Evalúe ${m(`f(x,y)=-${a}x^2-${b}y^2`)} en ${m(`(${x},${y})`)}.`,ans,`El valor es ${ans}.`);}
   else if(variant===2){const primal=rng.int(2,10),gap=rng.int(1,6),dual=primal+gap;q=pack(`Una cota dual vale ${dual} y el valor primal factible vale ${primal}. Calcule la brecha dual.`,gap,`${dual}−${primal}=${gap}.`);}
   else {const M=rng.int(3,10);q=pack(`En ${m(`(0,0)`)} para la región ${m('x\\ge0')}, ${m('y\\ge0')} y ${m(`x+y\\le${M}`)}, ¿cuántas restricciones están activas?`,2,'Las restricciones x=0 y y=0 están activas; la de recursos está holgada.');}break;}
  case 'comparativa':{
   if(variant===0){const k=rng.int(-6,6)||2;q=pack(`Si ${m(`x^*(r)=${k}r+3`)}, calcule ${m('dx^*/dr')}.`,k,'La derivada de una función lineal es su pendiente.');}
   else if(variant===1){const k=rng.int(1,7),r=rng.int(-3,3);q=pack(`Si ${m(`x^*(r)=${k}r-2`)}, calcule ${m(`x^*(${r+1})-x^*(${r})`)}.`,k,'Un aumento unitario del parámetro cambia la solución en la pendiente k.');}
   else if(variant===2){const t=rng.int(2,12);q=pack(`Una restricción pasa de holgada a activa exactamente cuando ${m(`r=${t}`)}. Escriba el valor entero del umbral.`,t,'El umbral está dado explícitamente por la igualdad de cambio de régimen.');}
   else {const a=rng.int(1,5),r=rng.int(-4,4),ans=2*a*r;q=pack(`Para ${m(`V(r)=${a}r^2+1`)}, calcule ${m(`V'(${r})`)}.`,ans,`${m(`V'(r)=${2*a}r`)}.`);}break;}
  case 'envolvente':{
   if(variant===0){const x=rng.int(1,8),r=2*x;q=pack(`Sea ${m('V(r)=\\max_x\\{rx-x^2\\}')}. Calcule ${m(`V'(${r})`)} mediante el teorema de la envolvente.`,x,`El óptimo es ${m(`x^*=r/2=${x}`)} y ${m("V'(r)=x^*")}.`);}
   else if(variant===1){const m0=rng.int(2,10),B=2*m0;q=pack(`Sea ${m(`V(B)=\\max\\{xy:x+y=B\\}`)}. Calcule ${m(`V'(${B})`)}.`,m0,`${m('V(B)=B^2/4')} y por tanto ${m(`V'(B)=B/2=${m0}`)}.`);}
   else if(variant===2){const q0=rng.int(1,8),price=2*q0;q=pack(`Una empresa maximiza ${m(`pq-q^2`)}. Calcule la derivada del beneficio óptimo respecto de p cuando ${m(`p=${price}`)}.`,q0,'Por Hotelling, la derivada del beneficio respecto del precio es la oferta óptima q*=p/2.');}
   else {const B=rng.int(2,12);q=pack(`En ${m(`V(B)=\\max\\{x:0\\le x\\le B\\}`)}, calcule el precio sombra de la restricción superior en ${m(`B=${B}`)}.`,1,'El valor óptimo es V(B)=B, por lo cual V′(B)=1.');}break;}
  case 'integrador':{
   if(variant===0){const m0=rng.int(1,8),d0=rng.int(-m0,m0),ans=m0+d0;q=pack(`Resuelva ${m(`x+y=${2*m0}`)} y ${m(`x-y=${2*d0}`)}. Escriba el valor entero de x.`,ans,`Al sumar las ecuaciones, ${m(`2x=${2*(m0+d0)}`)}.`);}
   else if(variant===1){const M=rng.int(3,10);q=pack(`En el punto ${m(`(0,${M})`)} para ${m('x\\ge0')}, ${m('y\\ge0')} y ${m(`x+y\\le${M}`)}, ¿cuántas restricciones están activas?`,2,'Están activas x=0 y x+y=M.');}
   else if(variant===2){const a=rng.int(-4,4),b=rng.int(1,12);q=pack(`Evalúe ${m(`F(x,y)=y-(x-${a})^2`)} en ${m(`(${a},${b})`)}.`,b,'El término cuadrático se anula y queda F=b.');}
   else {const cap=rng.int(1,6),lambda=rng.int(1,7),A=2*cap+lambda;q=pack(`Maximice ${m(`${A}x-x^2`)} sujeto a ${m(`x\\le${cap}`)}. Si la cota es activa, calcule el multiplicador en ${m(`L=f+\\lambda(${cap}-x)`)}.`,lambda,`${m(`f'(${cap})=${A}-2(${cap})=${lambda}`)}.`);}break;}
 }
 return q;
}

function makeStatements(topic,obj,rng,mode){const choices=statementChoices(obj.correct,rng);const correct=comboLabel(obj.correct);return decorate({topic,topicLabel:topicLabel(topic),type:'statements',level:2,context:'I–IV',prompt:`Seleccione la combinación de afirmaciones correctas:\n\n${obj.items.map((x,i)=>`${['I','II','III','IV'][i]}. ${x.replace(/^(?:I|II|III|IV)\.\s*/, '')}`).join('\n')}`,choices,answer:{index:choices.indexOf(correct),display:correct},hint:'Evalúe cada afirmación por separado antes de escoger la combinación.',explanation:obj.why},rng,mode);}
function makeOrder(topic,obj,rng,mode){const [prompt,steps,why]=obj;const choices=orderChoices(steps,rng);const correct=steps.join(' → ');return decorate({topic,topicLabel:topicLabel(topic),type:'ordering',level:2,context:'procedimiento',prompt,choices,answer:{index:choices.indexOf(correct),display:correct},hint:'Identifique qué información debe estar disponible antes de cada paso.',explanation:why},rng,mode);}
function makeGraphic(topic,obj,rng,mode){const [graphic,prompt,correct,distractors,why]=obj;const choices=rng.shuffle(unique([correct,...distractors]).slice(0,6));return decorate({topic,topicLabel:topicLabel(topic),type:'graphic',level:2,context:'gráfica TikZ',prompt,graphic,choices,answer:{index:choices.indexOf(String(correct)),display:String(correct)},hint:'Use las etiquetas, la geometría y la información visual relevante.',explanation:why},rng,mode);}

function numericQuestion(topic,rng,variant,mode){let q;
 switch(topic){
  case 'gradientes':{
   if(variant===0){const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-3,3)||1,y=rng.int(-3,3)||2;const ans=2*a*x+b*y;q={prompt:`Para ${m(`f(x,y)=${a}x^2+${b}xy+y^2`)}, escriba el valor de ${m(`f_x(${x},${y})`)}.`,value:ans,tol:0.0001,why:`${m(`f_x=2(${a})x+${b}y`)} y al evaluar se obtiene ${ans}.`};}
   else {const gx=rng.int(-5,6),gy=rng.int(-5,6),u=rng.pick([[3,4,5],[5,12,13]]);const ans=(gx*u[0]+gy*u[1])/u[2];q={prompt:`En un punto, ${m(`\\nabla f=(${gx},${gy})`)}. Calcule la derivada direccional hacia ${m(`(${u[0]},${u[1]})`)}.`,value:ans,tol:0.001,why:`Se normaliza la dirección y se calcula ${m(`(${gx},${gy})\\cdot(${u[0]}/${u[2]},${u[1]}/${u[2]})=${val(ans)}`)}.`};}break;}
  case 'conjuntos':{
   if(variant===0){const x1=rng.int(-4,2),x2=rng.int(-3,3),y1=rng.int(2,6),y2=rng.int(1,6),t=rng.pick([.25,.5,.75]);const ans=(1-t)*x1+t*y1;q={prompt:`Sean ${m(`p=(${x1},${x2})`)}, ${m(`q=(${y1},${y2})`)} y ${m(`t=${t}`)}. Escriba la primera coordenada de ${m('(1-t)p+tq')}.`,value:ans,tol:0.0001,why:`La primera coordenada es ${m(`(1-${t})${x1}+${t}${y1}=${val(ans)}`)}.`};}
   else {const a=rng.int(1,4),b=rng.int(1,4),c=rng.int(2,8);const ans=c/(a+b);q={prompt:`Las fronteras ${m(`${a}x+y=${c}`)} y ${m(`x+${b}y=${c}`)} se intersectan en un punto simétrico solo si ${a}=${b}. Para el caso simétrico ${m(`${a}x+y=${c}`)}, ${m(`x+${a}y=${c}`)}, escriba la coordenada común ${m('x=y')}.`,value:c/(a+1),tol:0.001,why:`Con x=y, ${m(`(${a}+1)x=${c}`)}.`};}break;}
  case 'curvatura':{
   if(variant===0){const a=rng.int(1,5),c=rng.int(1,5),b=rng.int(-3,3);const ans=4*a*c-b*b;q={prompt:`Para el hessiano ${m(`H=\\begin{pmatrix}${2*a}&${b}\\\\${b}&${2*c}\\end{pmatrix}`)}, calcule ${m('\\det H')}.`,value:ans,tol:0.0001,why:`${m(`\\det H=4(${a})(${c})-${b}^2=${ans}`)}.`};}
   else {const a=rng.int(1,5),b=rng.int(1,5);const ans=-2*a-2*b;q={prompt:`Sea ${m(`f(x,y)=-${a}x^2-${b}y^2`)}. Calcule la traza de su hessiano.`,value:ans,tol:0.0001,why:`El hessiano es diagonal con entradas ${-2*a} y ${-2*b}.`};}break;}
  case 'cuasi':{
   if(variant===0){const alpha=rng.int(1,5),x=rng.int(1,5);const ans=alpha*x;q={prompt:`Para la función creciente ${m(`f(x)=${alpha}x^3`)}, escriba el nivel ${m('f(x)')} en ${m(`x=${x}`)} dividido por ${m(`x^2`)}.`,value:ans,tol:0.0001,why:`${m(`f(x)/x^2=${alpha}x=${ans}`)}.`};}
   else {const p=rng.int(1,5),qv=rng.int(1,5),x=rng.int(1,4),y=rng.int(1,4);const ans=p/x+qv/y;q={prompt:`Para ${m(`u(x,y)=x^{${p}}y^{${qv}}`)}, calcule en ${m(`(${x},${y})`)} la suma ${m('u_x/u+u_y/u')}.`,value:ans,tol:0.001,why:`Para Cobb–Douglas, ${m(`u_x/u=${p}/x`)} y ${m(`u_y/u=${qv}/y`)}.`};}break;}
  case 'extremos':{
   if(variant===0){const h=rng.int(-5,5),k=rng.int(-5,5),a=rng.int(1,4);const ans=h;q={prompt:`La función ${m(`f(x,y)=-${a}${centered('x',h)}^2-${centered('y',k)}^2`)} tiene un máximo interior. Escriba la coordenada ${m('x^*')}.`,value:ans,tol:0.0001,why:`El centro de la cuadrática es ${m(`(${h},${k})`)}.`};}
   else {const h=rng.int(-3,3),k=rng.int(-3,3),C=rng.int(2,10);const ans=C;q={prompt:`Calcule el valor máximo de ${m(`f(x,y)=${C}-${centered('x',h)}^2-2${centered('y',k)}^2`)} sobre ${m('\\mathbb R^2')}.`,value:ans,tol:0.0001,why:'Los términos cuadrados se anulan en el centro.'};}break;}
  case 'lagrange':{
   if(variant===0){const alpha=rng.pick([.25,.5,.75]),M=rng.pick([60,80,120]),px=rng.pick([2,4,5]);const ans=alpha*M/px;q={prompt:`Para utilidad Cobb–Douglas con participación ${alpha}, ingreso ${M} y precio ${px}, calcule ${m('x^*=\\alpha M/p_x')}.`,value:ans,tol:0.001,why:`${m(`x^*=${alpha}(${M})/${px}=${val(ans)}`)}.`};}
   else {const px=rng.pick([1,2,3]),py=rng.pick([1,2,4]),M=rng.pick([24,36,48]);const ans=M/(2*px);q={prompt:`En ${m('\\max \\sqrt{xy}')}, sujeto a ${m(`${px}x+${py}y=${M}`)}, calcule ${m('x^*')}.`,value:ans,tol:0.001,why:'Con participaciones iguales, la mitad del ingreso se gasta en cada bien.'};}break;}
  case 'segundo_orden':{
   if(variant===0){const a=rng.int(1,4),b=rng.int(1,4),vx=rng.int(1,3),vy=-rng.int(1,3);const ans=-2*a*vx*vx-2*b*vy*vy;q={prompt:`Para ${m(`H=\\operatorname{diag}(${-2*a},${-2*b})`)} y ${m(`v=(${vx},${vy})`)}, calcule ${m('v^THv')}.`,value:ans,tol:0.0001,why:`${m(`v^THv=(${ -2*a})(${vx})^2+(${ -2*b})(${vy})^2=${ans}`)}.`};}
   else {const a=rng.int(1,4),b=rng.int(1,4);const ans=a*a+b*b;q={prompt:`La restricción es ${m(`${a}x+${b}y=c`)}. Calcule ${m('\\|\\nabla g\\|^2')}.`,value:ans,tol:0.0001,why:`${m(`\\nabla g=(${a},${b})`)}.`};}break;}
  case 'kkt':{
   if(variant===0){const A=rng.int(6,12),b=rng.int(1,Math.floor((A-1)/2));const ans=A-2*b;q={prompt:`Maximice ${m(`f(x)=${A}x-x^2`)} sujeto a ${m(`0\\le x\\le ${b}`)}. Escriba el multiplicador de la restricción superior usando ${m(`L=f+\\lambda(${b}-x)`)}.`,value:ans,tol:0.0001,why:`En ${m(`x^*=${b}`)}, ${m(`f'(x^*)=${A}-2(${b})=${ans}`)} y λ=f'(x*).`};}
   else {const a=rng.int(2,8),cap=rng.int(1,a-1);const ans=cap;q={prompt:`En ${m(`\\max_{0\\le x\\le ${cap}} -(x-${a})^2`)}, escriba ${m('x^*')}.`,value:ans,tol:0.0001,why:'El centro a queda por encima de la capacidad, así que el óptimo es el límite superior.'};}break;}
  case 'programacion':{
   if(variant===0){const h=rng.int(-3,3),k=rng.int(-3,3),C=rng.int(1,9);const ans=C;q={prompt:`El objetivo estrictamente cóncavo ${m(`f=${C}-${centered('x',h)}^2-${centered('y',k)}^2`)} se maximiza sobre una región convexa que contiene ${m(`(${h},${k})`)}. Escriba el valor óptimo.`,value:ans,tol:0.0001,why:'El centro es factible y anula ambos cuadrados.'};}
   else {const a=rng.int(1,4),b=rng.int(1,4),x=rng.int(-2,2),y=rng.int(-2,2);const ans=-(a*x*x+b*y*y);q={prompt:`Evalúe el certificado objetivo ${m(`f(x,y)=-${a}x^2-${b}y^2`)} en ${m(`(${x},${y})`)}.`,value:ans,tol:0.0001,why:`El valor es ${ans}.`};}break;}
  case 'comparativa':{
   if(variant===0){const a=rng.int(1,5);const ans=1/(2*a);q={prompt:`Para ${m(`x^*(r)=r/${2*a}`)}, calcule ${m('dx^*/dr')}.`,value:ans,tol:0.0001,why:`La pendiente es ${m(frac(1,2*a))}.`};}
   else {const x=rng.int(1,4),r=rng.int(1,5);const ans=-x/(2*x+r);q={prompt:`Si ${m('F(x,r)=x^2+rx-c=0')}, calcule ${m('dx/dr')} en ${m(`(x,r)=(${x},${r})`)}.`,value:ans,tol:0.001,why:`${m('dx/dr=-F_r/F_x=-x/(2x+r)')}.`};}break;}
  case 'envolvente':{
   if(variant===0){const a=rng.int(1,5),r=2*a*rng.int(1,5);const ans=r/(2*a);q={prompt:`Sea ${m(`V(r)=\\max_x\\{rx-${a}x^2\\}`)}. Calcule ${m(`V'(${r})`)} por envolvente.`,value:ans,tol:0.0001,why:`${m(`x^*=${r}/(${2*a})=${ans}`)} y ${m("V'(r)=x^*")}.`};}
   else {const B=rng.pick([6,24,54]);const ans=Math.sqrt(3/(8*B));q={prompt:`Para ${m('V(B)=\\max\\{\\sqrt{x}+\\sqrt{y}:x+2y=B\\}')}, calcule numéricamente ${m(`V'(${B})`)}.`,value:ans,tol:0.002,why:`${m("V'(B)=\\lambda^*=\\sqrt{3/(8B)}")}.`};}break;}
  case 'integrador':{
   if(variant===0){const ans=2/3;q={prompt:`En el sistema ${m('2x+y=2')}, ${m('x+2y=2')}, escriba el valor de ${m('x')}.`,value:ans,tol:0.001,why:`Por simetría x=y y 3x=2.`};}
   else {const ans=11/12;q={prompt:`Considere ${m('\\max\; y-(x-a)^2')} sujeto a ${m('2x+y\\le2')} y ${m('x+2y\\le2')}. El cambio de régimen para que únicamente la segunda restricción sea activa ocurre en ${m('a=11/12')}. Escriba ese valor decimal.`,value:ans,tol:0.002,why:`${m('11/12\\approx0.9167')}.`};}break;}
 }
 const obj={topic,topicLabel:topicLabel(topic),type:'numeric',level:variant?3:2,context:'cálculo',prompt:q.prompt,answer:{value:val(q.value),tolerance:q.tol,display:String(val(q.value))},hint:'Realice el procedimiento y escriba únicamente el valor numérico.',explanation:q.why};return decorate(obj,rng,mode);
}

function convertBase(baseQ,rng,index){
 const choices=[...baseQ.choices];
 const q={...baseQ,type:'multiple_choice',typeLabel:TYPE_LABELS.multiple_choice,mode:index%3===2?'machine':'player',modeLabel:index%3===2?MODE_LABELS.machine:MODE_LABELS.player,answer:{index:baseQ.answer,display:baseQ.correctText},legacyAnswer:baseQ.answer};
 if(q.mode==='machine')q.machineAttempt=machineAttemptFor(q,rng);
 return q;
}

function generateExtendedBank(seed='ECOMAT-CONQUISTA-2026-2'){
 const rng=RNG(seed+'-extended');
 const base=BASE.generateBank(seed+'-base').map((q,i)=>convertBase(q,rng,i));
 const byTopic=Object.fromEntries(BASE.TOPICS.map(t=>[t.id,base.filter(q=>q.topic===t.id)]));
 const bank=[];
 for(const topic of BASE.TOPICS.map(t=>t.id)){
  bank.push(...byTopic[topic]);
  VF[topic].forEach((e,i)=>bank.push(makeVF(topic,e,rng,i===1?'machine':'player')));
  for(let i=0;i<4;i++)bank.push(integerQuestion(topic,rng,i,i%2===1?'machine':'player'));
  STATEMENTS[topic].forEach((e,i)=>bank.push(makeStatements(topic,e,rng,i===1?'machine':'player')));
  ORDERS[topic].forEach((e,i)=>bank.push(makeOrder(topic,e,rng,i===1?'machine':'player')));
  GRAPHIC_BANK[topic].forEach((e,i)=>bank.push(makeGraphic(topic,e,rng,i%2===1?'machine':'player')));
 }
 bank.forEach((q,i)=>{q.id=idPad(i+1);q.seed=seed;q.topicLabel=q.topicLabel||topicLabel(q.topic);q.typeLabel=TYPE_LABELS[q.type];q.modeLabel=MODE_LABELS[q.mode];});
 return bank;
}

function validateExtendedBank(bank){const errors=[];const ids=new Set();for(const q of bank){if(ids.has(q.id))errors.push(`ID repetido ${q.id}`);ids.add(q.id);if(!q.prompt)errors.push(`${q.id}: sin enunciado`);if(!TYPE_LABELS[q.type])errors.push(`${q.id}: tipo inválido`);if(!MODE_LABELS[q.mode])errors.push(`${q.id}: modo inválido`);if(['multiple_choice','statements','ordering','graphic'].includes(q.type)){if(!Array.isArray(q.choices)||q.choices.length!==6)errors.push(`${q.id}: debe tener 6 opciones`);if(new Set(q.choices).size!==6)errors.push(`${q.id}: opciones duplicadas`);if(q.answer.index<0||q.answer.index>5)errors.push(`${q.id}: índice inválido`);}if(q.type==='numeric'&&(!Number.isSafeInteger(q.answer.value)||q.answer.tolerance!==0))errors.push(`${q.id}: la respuesta escrita debe ser un entero exacto`);if(q.type==='keyword')errors.push(`${q.id}: no se permiten respuestas escritas de palabras`);if(q.type==='true_false'&&typeof q.answer.value!=='boolean')errors.push(`${q.id}: V/F inválido`);if(q.graphic&&!BASE.GRAPHICS[q.graphic])errors.push(`${q.id}: gráfica inexistente ${q.graphic}`);for(const [field,val] of Object.entries({prompt:q.prompt,hint:q.hint,explanation:q.explanation,...Object.fromEntries((q.choices||[]).map((x,i)=>[`choice${i}`,x]))})){if(typeof val==='string'&&/<\/?[A-Za-z][^>]*>/.test(val))errors.push(`${q.id}: etiqueta HTML visible en ${field}`);const op=(val.match(/\\\(/g)||[]).length,cp=(val.match(/\\\)/g)||[]).length,od=(val.match(/\\\[/g)||[]).length,cd=(val.match(/\\\]/g)||[]).length;if(op!==cp||od!==cd)errors.push(`${q.id}: delimitadores LaTeX desbalanceados en ${field}`);}}return errors;}

window.ECOMAT_EXTENDED={...BASE,TYPE_LABELS,MODE_LABELS,generateBank:generateExtendedBank,validateBank:validateExtendedBank,normalize};
})();
