# Conquista ECOMAT v1.4.25

Paquete SCORM 1.2 listo para Brightspace.

## Banco de preguntas

- 240 preguntas validadas.
- 72 de opción múltiple, 24 de verdadero o falso, 48 de respuesta entera, 24 de afirmaciones I–IV, 24 de ordenamiento y 48 con gráfica.
- Las respuestas escritas aceptan exclusivamente números enteros, incluidos los enteros negativos.
- No existen preguntas de respuesta escrita mediante palabras o conceptos.
- Los problemas integradores presentan explícitamente el objetivo, las restricciones, los parámetros y la tarea solicitada.

## Distribución de la pregunta

- El enunciado y la respuesta propuesta por la máquina quedan en la zona superior izquierda.
- La gráfica aparece como miniatura en la zona superior derecha y se abre en un visor ampliado al pulsarla.
- Las opciones o la entrada entera se ubican debajo.
- El botón de pista y el botón de continuar permanecen visibles.
- La ventana intenta mostrar pregunta, gráfica, respuestas y pista sin desplazamiento; solo habilita desplazamiento cuando el contenido realmente excede la altura disponible.

## Máquina y adyacencia

- Cada ataque de la máquina queda ligado a un territorio origen explícito.
- El objetivo debe ser vecino del origen y el origen debe continuar bajo control de la máquina.
- La legalidad se verifica al seleccionar el ataque y nuevamente antes de aplicar una conquista.
- Las preguntas de respuesta escrita de la máquina también producen únicamente respuestas enteras.

## Calculadora Math Input

- Editor matemático visual con fracciones, potencias, raíces, funciones y estructuras anidadas.
- La tecla `Tab` recorre las casillas de cada estructura.
- Conserva resultado exacto y aproximación decimal mediante MathJax SVG local.
- Solo copia a una respuesta escrita cuando el resultado calculado es entero.

## Uso

Sube el ZIP directamente a Brightspace como objeto SCORM 1.2. Para una prueba local, extrae el paquete completo y abre `index.html`.


## Ajuste v1.4.20

- Se corrigió la conexión del territorio INT para que su paso directo relevante sea hacia DTO.
- Se recalculó la ubicación de los nodos/símbolos usando un punto interior de cada región, de modo que queden mejor centrados dentro del territorio.


## Ajuste v1.4.20

- Se corrigió la ubicación visual de los nodos/símbolos del mapa, especialmente en MJA, FVA, ENV, PSO, DTO, CER e INT.
- Las líneas de conexión y los puntos de frontera ahora usan la misma posición visual corregida del nodo, para evitar lecturas engañosas de adyacencia.


## Ajuste v1.4.20

- Se corrigieron manualmente varios nodos aún desalineados del mapa (MJA, FVA, ENV, PSO, DTO, MON, TMO, CON, CER e INT).
- Los nodos pequeños o de islas ahora usan una escala visual adaptada para quedar dentro de su territorio.
- El render del mapa ahora ajusta tamaño de nodos, texto y puntos de estado según el dispositivo y la resolución detectada (PC, tableta o celular).


## Ajuste v1.4.20

- Se eliminó el punto externo ubicado debajo de cada nodo, que hacía parecer que los territorios estaban mal posicionados.
- El indicador de propietario/estado ahora está integrado dentro del círculo del territorio, en la esquina inferior derecha.
- Se eliminaron los marcadores redundantes del grafo; las conexiones parten directamente del centro del distintivo.
- El tamaño del indicador se adapta a PC, tableta, celular y resoluciones compactas.


## Ajuste v1.4.20

- Se corrigió la adyacencia insular para que INT no quede conectado a CER por simetrización automática.
- INT conserva únicamente su salida legal hacia DTO, evitando que la máquina abra conquistas no deseadas desde la isla final.
- Con esto, la máquina ya no puede conquistar territorios usando la ruta INT → CER → continente.


## Ajuste v1.4.20

- La banda superior quedó reducida a los indicadores esenciales: territorios, turno, nota e integridad.
- Se conservaron únicamente las acciones de juego Pasar y Finalizar.
- Se retiraron de la banda los botones Temas, Mapa, Avatares, Reglas y Pantalla.
- La banda se compacta y adapta automáticamente en PC, tableta y celular.


## Ajuste v1.4.20

- Se eliminó el error “Math input error” del sistema de calificación del informe.
- La fórmula de la nota ahora se presenta mediante HTML matemático robusto, compatible con impresión y guardado como PDF aun cuando MathJax tarde en cargar.


## Ajuste v1.4.21

- El informe final incorpora una línea de tiempo cronológica de la sesión.
- Se registran acciones relevantes del estudiante: selección de territorios, ataques, pistas, calculadora, ampliación de gráficas, respuestas, auditorías, continuación, paso de turno y finalización.
- Cada pregunta guarda la hora de aparición, la hora de respuesta y el tiempo empleado.
- El informe muestra promedio, mínimo y máximo de tiempo de respuesta, además de una tabla completa por pregunta.
- Las tarjetas individuales de preguntas incluyen el tiempo de respuesta y sus marcas horarias.


## Ajuste v1.4.25

- Corregida la edición del denominador y de todas las casillas de las plantillas matemáticas.
- El clic o toque coloca el cursor de forma explícita en la casilla seleccionada.
- `Tab` recorre las casillas; en una fracción también se puede usar flecha abajo/arriba entre numerador y denominador.
- El bloqueo de selección del juego ya no interfiere con las áreas editables de la calculadora.
- Se añadió manejo compatible con teclado físico y teclado virtual.


## Ajuste v1.4.25 — simplificación simbólica

- El botón `=` calcula y simplifica el resultado exacto antes de mostrarlo.
- Reduce fracciones y combina productos, cocientes, potencias y raíces.
- Usa valores trigonométricos exactos para ángulos notables en radianes.
- Simplifica radicales y raíces n-ésimas; por ejemplo, la raíz cúbica de `sen(π/4)/cos(π/3)` se presenta como `\sqrt[6]{2}`.
- Conserva también la aproximación decimal en su pestaña correspondiente.
