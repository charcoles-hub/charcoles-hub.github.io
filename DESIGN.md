---
version: 2
name: sergiogarciaweb
description: Curvas de nivel. Una web clara y viva para un estudio de diseño web de una persona. Un relieve suave de líneas finas fluye detrás de toda la página y cada proyecto cambia el color de la web al suyo.
colors:
  fondo: "#FFFFFF"
  fondo-2: "#F5F6F9"
  superficie: "#F0F2F7"
  linea: "#E3E5EA"
  linea-fuerte: "#C9CDD6"
  texto: "#0F1115"
  texto-2: "#454A57"
  tenue: "#636978"
  acento: "#2B4A9E"
  acento-vivo: "#1F3A82"
  sobre-acento: "#FFFFFF"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: clamp(3.1rem, 1rem + 9.2vw, 10.5rem)
    fontWeight: 480
    fontStretch: 100%
    lineHeight: 0.9
    letterSpacing: -0.05em
  titulo:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: clamp(2.4rem, 1.2rem + 4.4vw, 5.6rem)
    fontWeight: 480
    lineHeight: 0.95
    letterSpacing: -0.045em
  cita:
    fontFamily: "Newsreader, Georgia, serif"
    fontStyle: italic
    fontSize: clamp(1.7rem, 1.1rem + 2.2vw, 3.3rem)
    fontWeight: 380
    lineHeight: 1.18
  cuerpo:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.6
  rotulo:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: 0.8rem
    fontWeight: 560
    fontStretch: 118%
    letterSpacing: 0.02em
rounded:
  chaflan-s: 10px
  chaflan-l: 28px
components:
  boton-principal:
    backgroundColor: "{colors.farola}"
    textColor: "{colors.sobre-farola}"
    rounded: "{rounded.chaflan-s}"
    padding: 18px 28px
---

## Visión

**Lectura del encargo.** Es la web del propio estudio: el escaparate que tiene que demostrar que Sergio juega en otra liga. Si la web de quien vende webs es corriente, nadie le compra una extraordinaria. Se dirige a dueños de negocios y profesionales que buscan una web que les haga destacar. Tiene que impresionar en tres segundos y, después, convencer con trabajo real y trato directo. Objetivo: escribir por WhatsApp.

- **Modo:** Mostrar + Convencer.
- **Diales:** variación 8 · movimiento 8 · densidad 3.
- **Nivel de acabado:** premium.

## Concepto

**Cada negocio, su propia web.** Una página blanca con tinta casi negra y un único azul tinta, con un relieve de curvas de nivel que fluye despacio detrás de todo: un shader muy suave, con lavados de azul, lila, rosa y menta pálidos, que se curva alrededor del cursor y se desplaza con el scroll. Está medido para no estorbar la lectura: el píxel más oscuro del fondo no baja de luminancia 0,75 y el 1 % más oscuro no baja de 0,80 (texto pequeño gris por encima de 4,5:1). Al llegar a cada caso real, toda la página toma la paleta del cliente (rosa para Maite, azul claro para Fisioymés) y vuelve al blanco: es la prueba de que no se hacen plantillas.

- el azul tinta como único acento de la marca
- el chaflán en botones y marcos
- el fondo vivo: curvas de nivel claras, serenas y nunca nerviosas, con botón de pausa
- el cambio de paleta por caso como momento firma

Cambio de rumbo (12-12-2026): la versión «de noche» (negro y ámbar) se descartó porque un fondo oscuro transmite estudio de diseño pero acerca poco a dueños de negocio. La paleta clara con azul tinta es la que ya había elegido Sergio en septiembre.

## Momentos (uno por sección)

1. **Portada:** fondo vivo claro (curvas de nivel que fluyen y se curvan alrededor del cursor). Titular enorme que sube por líneas desde una máscara. Los dos casos reales enlazados en la primera pantalla. El botón principal es magnético.
2. **Manifiesto:** «El diseño se demuestra.» Las palabras se encienden una a una con el scroll.
3. **Casos reales (anclados):** Maite Vicente y Fisioymés, uno tras otro. La página toma el color de cada cliente; portátil y teléfono recorren su web al ritmo del scroll y los tres pasos del caso se iluminan por turnos.
4. **Reseñas:** las de Maite (publicada en Google) y Diana, en cursiva de Newsreader, sobre tarjetas blancas.
5. **Sectores (galería horizontal anclada):** seis conceptos que pasan en horizontal como escaparates. Burbuja «Ver» junto al cursor y etiqueta «Concepto» siempre visible.
6. **Servicios:** índice tipográfico enorme; cada fila se enciende al pasar (fondo de luz y anchura de letra).
7. **Proceso:** cuatro tarjetas que se apilan al hacer scroll (es una secuencia real, así que va numerada).
8. **Sobre mí:** manifiesto que se enciende con el scroll y trayectoria en línea de tiempo.
9. **Contacto:** campo azul tinta a sangre, el único bloque de color intenso de la marca. Titular gigante en blanco y el botón de WhatsApp magnético.
10. **Pie:** «Sergio García» a todo el ancho, como firma.

## Color

Blanco, tinta casi negra y un solo acento: el azul tinta. Se usa en los botones, el foco, las líneas del fondo y el bloque de contacto. Los colores de cada cliente (rosa y azul claro) solo aparecen dentro de su caso.

Parejas comprobadas:

| Pareja | Contraste |
|---|---|
| texto / fondo | 18:1 |
| texto-2 / fondo | 9,2:1 |
| tenue / fondo | 5,8:1 |
| sobre-acento / acento | 8,4:1 |
| acento / fondo (texto) | 8,4:1 |

## Tipografía

- **Archivo** variable (peso y anchura) para todo. Los titulares grandes van en peso medio (480) con tracking muy cerrado: a tamaño enorme, el peso medio se lee más caro que el negro. La anchura se anima en los hovers de servicios.
- **Newsreader**, en cursiva variable, solo para citas y el manifiesto: textura editorial con un papel fijo. Nunca mezclada dentro de un titular.

## Movimiento

- GSAP (ScrollTrigger y SplitText) con Lenis para el scroll suave (solo escritorio con ratón).
- Curvas `expo.out` y `power3.out`. Entradas de 0,9-1,2 s; interacción por debajo de 300 ms.
- **Reduced motion:** sin scroll suave, sin anclajes ni scrub. Todo visible y estático; el fondo vivo pinta un solo fotograma.
- El fondo animado tiene un botón de pausa (WCAG 2.2.2).
- **Móvil (táctil):** scroll nativo, galería con deslizamiento nativo, sin anclajes largos y shader a menor resolución.
- **Sin JavaScript:** todo el contenido está en el HTML y visible. El script solo añade el movimiento.

## Profundidad y materia

- Grano muy fino y oscuro sobre toda la página (SVG de ruido, 4 % de opacidad).
- Lavados de color pálidos y curvas de nivel finas en el fondo vivo.
- Las reseñas de Maite y Diana se muestran como tarjetas estilo Google (logo, estrellas, fecha y «Reseña publicada en Google») porque ambas están publicadas allí. Una reseña que no esté en Google usa el estilo propio (cita en Newsreader); el campo `fuente: 'google'` de `RESENAS` solo se pone si es verdad.
- Maquetas de portátil y teléfono en CSS con bisel, reflejo y sombra real.
- Marcos con chaflán y filete de luz.

## Honestidad

Maite Vicente y Fisioymés son los clientes reales y se enseñan como tales; los resultados de Maite se cuentan como los cuenta ella, sin cifras. Los sectores son conceptos y lo dicen en cada tarjeta. No hay cifras, logos ni reseñas inventadas.

## Decisiones descartadas

- **v1 (papel blanco, azul bolígrafo, sin movimiento):** correcta pero plana. Esta versión recupera su paleta, pero con fondo vivo y casos que cambian el color de la página.
- **v2 «Eixample de noche» (negro y ámbar, ciudad WebGL):** descartada el 12-12-2026 por oscura.
- **Cuadrícula del Eixample en claro con tráfico de luz:** descartada el 12-12-2026: ensuciaba la lectura (texto pequeño a 3,8:1 en el 1 % más oscuro) y no era creativa.
- **Fondo 3D de icosaedro genérico:** bonito, pero podría ser la web de cualquiera. La ciudad de Cerdà solo puede ser de aquí.
- **Cursor personalizado que sustituye al del sistema:** se mantiene el cursor nativo. La burbuja «Ver» es un complemento.

## Contraste (12-12-2026)

En vez de seguir tocando el fondo, se oscurecen los textos secundarios y las líneas: `--texto-2` #2b303c, `--tenue` #434959, `--linea` #9aa2b3, `--linea-fuerte` #6f788c (borde de botones y tarjetas ≥ 3:1 sobre blanco). Los temas de caso (Maite, Fisioymés) siguen la misma regla con sus propios tonos.

## Tipografía (12-12-2026)

Titulares y subtítulos en Bricolage Grotesque (variable, eje de tamaño óptico, pesos 540-600, tracking de -0,025 a -0,045 em), elegida por Sergio frente a Fraunces, Instrument Serif y Familjen Grotesk. Cuerpo, menús y rótulos pequeños siguen en Archivo; las citas, en Newsreader cursiva. Servida desde `/fonts/`, con precarga.

## Momentos 3D (12-12-2026)

- **Portada:** siete piezas con sentido, hechas con Three.js y más cuidadas: ventana de navegador de **cristal** con bloques de color dentro y un cursor negro brillante (la web), móvil igual que el de los casos con la web real de Maite en pantalla y recorriéndose despacio (adaptada a móvil), pin de ubicación de cristal rosa (que te encuentren; guiño a Maite), estrellas doradas de bordes redondeados (reseñas) y burbuja de chat de cristal azul claro (que te escriban; guiño a Fisioymés). Material de cristal con `transmission` a 0,6 de resolución; formas con bordes muy redondeados y muchos segmentos. Flotan detrás del titular con balanceo suave (sin giro continuo), parallax con el cursor y con el scroll. Solo escritorio con ratón (≥1200 px), carga diferida tras `load` (≈190 KB gz + textura del móvil), se pausan fuera de pantalla, con la pestaña oculta y con el botón de pausa. Con «reducir movimiento» se pinta un fotograma fijo. En móvil y pantallas estrechas no existen.
- **Casos:** portátil y teléfono en CSS 3D (`perspective`, `rotateX/Y` animados con el cursor y teléfono a `translateZ(90px)`), sobre las pantallas reales que se recorren con el scroll. Sin WebGL: pesa cero y mantiene el contenido real.
- Descartado: experiencia WebGL completa tipo Igloo (pesa demasiado para móvil) y titular 3D reactivo (compite con la lectura).
