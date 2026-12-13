# Guía de diseño: Rifa Nintendo Switch 2

Sirve para que cualquier pieza (la imagen para vender, estados de WhatsApp, flyers) se vea de la misma familia que la página. La página mezcla la energía de la página oficial de Nintendo Switch 2 con la limpieza de Apple.

## 1. Idea central

- **Un solo gesto por pieza:** una consola enorme, recortada por el borde, sobre un color plano. Nada más compitiendo.
- **Mucho aire y poco texto.** Titular gigante, una línea de apoyo, un dato clave (precio) y un llamado a la acción.
- **Hecho por una persona:** hay un responsable con nombre (Felipe Hernández), un tono cercano y un acento en cursiva. No suena a empresa.

## 2. Color

| Uso | Color | Hex |
| :-- | :-- | :-- |
| Fondo principal / marca | Rojo Nintendo | `#E60012` |
| Fondo oscuro | Negro tinta | `#0B0B0D` |
| Fondo claro | Papel | `#F5F5F7` |
| Texto sobre oscuro | Blanco | `#FFFFFF` |
| Acento Joy-Con izquierdo | Azul | `#18B5D8` / `#43B8E6` |
| Acento Joy-Con derecho | Coral | `#FF4A5A` |
| Panel secundario | Verde azulado | `#1D9E8F` |
| Estado: libre | Papel | `#F5F5F7` |
| Estado: apartado | Ámbar | `#F5A623` |
| Estado: pagado | Gris oscuro | `#2B2B30` |

Regla: **rojo + negro + blanco son el 90 %.** El azul y el coral aparecen solo como detalles de los Joy-Con. Un color de panel (azul o verde azulado) por pieza como máximo.

## 3. Tipografía

- **Titulares:** Inter Tight, peso 800, interlineado muy apretado (0,9) y tracking negativo (-4 %). Se leen como un bloque.
- **Acento personal:** Instrument Serif en *cursiva*, para una frase corta dentro del titular ("y un número con tu suerte.").
- **Texto:** Inter, 400–500.
- Si usas Canva o Figma: Inter Tight ExtraBold + Instrument Serif Italic (ambas gratis en Google Fonts).
- Etiquetas pequeñas: mayúsculas, espaciado amplio (0,2–0,4 em), 11–13 px sobre fondo negro o rojo.

## 4. Forma y composición

- Esquinas muy redondeadas (24–28 px en tarjetas, píldoras completas en botones).
- Paneles de color plano, uno al lado de otro, con huecos de 12–20 px.
- Números en **círculos** (como bolas de lotería), nunca cuadrados.
- Hardware fotográfico o ilustrado, grande, **cortado por el borde** del encuadre.
- La consola va en negro mate, con los Joy-Con 2 oscuros y finas líneas de color (azul a la izquierda, coral a la derecha).
- Una pastilla blanca flotante con un botón rojo redondo es el sello de la interfaz.
- Cuadrícula: márgenes generosos, un solo eje de alineación, texto alineado a la izquierda o centrado, no mezclado.

## 5. Movimiento (web)

- Scroll con inercia suave.
- Las secciones aparecen subiendo con un leve desenfoque.
- La consola sube desde abajo, los Joy-Con se separan, la cámara se acerca a la pantalla y el gameplay se reproduce dentro.
- Videos de pantalla completa que arrancan solos, sin sonido y en bucle.
- Vidrio líquido (Liquid Glass) solo en los controles: botones, filtros, diálogo.

## 6. Voz

- Segunda persona, cálida, frases cortas: "Elige tu número.", "Reglas del juego.", "Todo lo que trae la caja."
- Sin signos de exclamación en cadena, sin "increíble", "exclusivo", "no te lo pierdas".
- Los datos duros siempre visibles: **$40.000 por número**, **Lotería de Boyacá**, **26 de diciembre**, **juegos físicos**.

## 7. Qué evitar (lo que delata a una IA genérica)

- Degradados morados y rosados, brillos, partículas, "neón".
- Emojis como iconos.
- Tarjetas idénticas en filas de tres con un icono arriba.
- Texto centrado en todo, con sombras y contornos.
- Manos o rostros inventados, controles con botones de más.
- Logotipos falsos o texto ilegible dentro de la imagen.

---

# Prompt para la imagen de venta

**Recomendación de método** (es lo que más quita el aspecto de IA):

1. Pídele a la IA **solo la imagen de fondo con la consola, sin texto**.
2. Pon **tú** los textos en Canva, Figma o Photopea con las fuentes de arriba. Las IA deforman el texto y ahí es donde se nota.
3. Si tienes una foto real de la consola y los juegos que vas a entregar, úsala. Es lo más convincente y le da personalidad real.

Formato: **1080 × 1350 px** (4:5) para publicación y **1080 × 1920 px** (9:16) para estados e historias.

## Prompt (inglés, funciona mejor en casi todas las IA)

```
Product advertising photograph for a raffle poster. A matte-black Nintendo Switch 2 handheld console with dark charcoal Joy-Con 2 controllers, thin blue accent line on the left controller and coral-red accent line on the right controller, photographed straight-on from slightly above, huge and cropped by the bottom edge of the frame so only the top two thirds are visible. Background is a flat, solid Nintendo red (#E60012), perfectly clean, no gradient, no texture. Soft realistic studio lighting from the top left, subtle soft contact shadow, sharp product details, real plastic and glass materials, true-to-life proportions. The screen is dark and empty. Large empty red space in the upper half of the frame, reserved for a headline. Minimalist, bold, confident, editorial composition, in the style of an official console launch page. Shot on a 100mm macro lens, f/8, product photography.
Aspect ratio 4:5.
```

**Negative prompt** (si la herramienta lo permite):

```
text, letters, logos, watermark, extra buttons, extra controllers, hands, people, faces, neon, purple, pink gradient, glow, particles, lens flare, bokeh, cartoon, illustration, 3d render look, plastic skin, deformed, blurry
```

## Variante: con los dos juegos delante (también sin texto)

```
Same scene, add two physical Nintendo Switch game cartridge boxes leaning at the bottom left and bottom right of the console, front-facing, covers are plain dark placeholders with no readable text or logos. Keep the red background flat and solid, keep the large empty space at the top.
```

(Luego pega encima las portadas reales de Mario Kart World y Donkey Kong Bananza, que son las imágenes oficiales de los juegos.)

## Textos para colocar encima

| Elemento | Texto | Fuente |
| :-- | :-- | :-- |
| Etiqueta pequeña, arriba | `LA RIFA DE FELIPE · DICIEMBRE 2026` | Inter, mayúsculas, espaciado amplio, blanco 80 % |
| Titular | `Switch 2` (el "2" en blanco, no en otro color) | Inter Tight ExtraBold, blanco, ~160 px |
| Línea de apoyo | *y un número con tu suerte.* | Instrument Serif Italic, blanco |
| Contenido | `+ Mario Kart World + Donkey Kong Bananza · físicos` | Inter Medium, blanco |
| Dato clave | `$40.000 por número` | Inter Tight ExtraBold, en una píldora blanca con texto negro |
| Combo | `5 números por $170.000` | Inter, blanco 80 % |
| Pie | `Lotería de Boyacá · sábado 26 de diciembre` | Inter, mayúsculas, pequeño |
| Contacto (opcional) | `Escríbeme por WhatsApp: 304 386 5837` y `makefinanzas.lat` | Inter Medium |

Jerarquía: titular > precio > contenido > fecha. Nunca más de cuatro tamaños de texto.

## Si quieres que la IA genere también el diseño completo (menos recomendado)

```
Vertical social media poster, 4:5, for a Nintendo Switch 2 raffle. Flat solid red background (#E60012). Huge white bold geometric sans-serif headline "Switch 2" at the top, with a small italic serif line under it. A realistic matte-black Switch 2 console with dark Joy-Con 2, cropped by the bottom edge. A white pill-shaped badge reading "$40.000 por número". Small uppercase white caption at the bottom: "Lotería de Boyacá · 26 de diciembre". Clean, minimal, lots of empty space, editorial, confident. No gradients, no glow, no neon, no extra decoration.
```

Revisa siempre el texto generado: si hay letras raras, pon el texto tú en Canva.

## Cómo hacer que se vea menos "de IA" al final

- Quita cualquier brillo o halo que haya añadido la IA.
- Alinea todo a una misma línea de margen (80 px en 1080 px).
- Usa **solo** los colores de la tabla.
- Añade un detalle humano: tu firma ("Felipe") en cursiva, o una foto real de tu consola.
- Exporta en PNG y comprueba cómo se ve a tamaño de celular antes de enviarla.
