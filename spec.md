# Azules

## Current State
App educativa con 3 juegos: Colores, Letras y Palabras. Incluye voz en español, fichas animadas y sistema de estrellas. Nombre anterior: AprendeJugando.

## Requested Changes (Diff)

### Add
- Nueva página `/animales` con tarjetas de animales: cada tarjeta muestra el emoji del animal, su nombre escrito y al tocarla reproduce el sonido del animal usando Web Speech API (diciendo el nombre + sonido representativo, ej. "Gato... miau").
- Nueva página `/trazar` de trazado de letras: canvas táctil donde el niño puede trazar letras con el dedo. Muestra la letra en guía semitransparente, detecta toque/arrastre en canvas y dibuja el trazo. Incluye botón para borrar y avanzar a la siguiente letra. Feedback visual y sonoro al completar.
- Botón "Animales 🐾" y "Trazar Letras ✏️" en HomePage.
- Actualizar nombre de la app a "Azules" en toda la interfaz.

### Modify
- HomePage: agregar 2 botones nuevos (Animales y Trazar Letras) manteniendo diseño existente.
- Título de la app de "AprendeJugando" a "Azules" en HomePage.

### Remove
- Nada.

## Implementation Plan
1. Crear `AnimalesPage.tsx`: grid de tarjetas con ~10 animales (perro, gato, vaca, pato, rana, elefante, león, caballo, oveja, cerdo). Cada tarjeta: emoji grande + nombre. Al tocar: speak(nombre + sonido onomatopeya). Botón Listo gana estrella.
2. Crear `TrazarPage.tsx`: canvas HTML con letra guía en fondo semitransparente. Eventos touch/mouse para dibujar. Botón Borrar limpia canvas. Botón Siguiente avanza letra. Speak de la letra al mostrarla. Botón Listo gana estrella.
3. Actualizar `App.tsx`: agregar rutas `/animales` y `/trazar`.
4. Actualizar `HomePage.tsx`: cambiar título a "Azules", agregar 2 botones nuevos.
