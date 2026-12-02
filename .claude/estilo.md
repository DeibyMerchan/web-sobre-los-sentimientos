# Estilo, contenido y rendimiento

- Estética de escuela: crayones, témpera, juguetes, patio y cielo. Contorno `--tinta` (marrón oscuro), colores planos; colores por sentimiento en `src/styles/global.css`. Tipografías Fredoka y Patrick Hand.
- Bordes dibujados a mano: `RoughFrame`, `CrayonButton`, `PaperCard`. Lottie: `<Lottie src="/lottie/<id>/x.json" />`.
- Español, vocabulario de primaria, frases cortas. Sin menciones a docentes, clases, evaluación ni enseñanza.
- Rendimiento: solo `transform`/`opacity`; separar escenas grandes en archivos; mp3 mono; precarga declarada; carga diferida por sentimiento y por parte. Objetivo 60 fps con CPU 4× más lenta.
- CSS por sentimiento en `*.module.css`; accesibilidad: botones grandes para dedos, `etiqueta` en elementos tocables.
- Despliegue: Vercel con `vercel.json` (instalación `npm ci --ignore-scripts`); no requiere más configuración.
