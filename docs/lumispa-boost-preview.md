# LumiSpa + Boost: carga y revisión en Preview

La carpeta de origen está en Drive. Esta rama incluye sus 21 materiales, agrupados en
`assets/lumi-boost/day-01` a `day-05` y numerados en el orden de cada día.
El día 2 incluye tanto `1.mp4` como `1b.mp4`. Los videos 3 y 5 del día 5 tienen
una copia móvil 720p; los archivos originales siguen en Drive.

1. En el workspace de Replit, sin usar Agent, traer la rama
   `feature/lumispa-boost-5-dias-20261203`. Verificar antes que no haya cambios
   locales sin guardar.
2. Ejecutar `node scripts/organize-lumispa-boost-preview.js --dry-run`.
   Debe verificar 21 archivos y mostrar los destinos ya presentes, sin escribir.
3. Ejecutar `node scripts/organize-lumispa-boost-preview.js --copy`.
   Copia en `routines/library/v1/kits/lumispa-boost/day-XX/originals/NN.ext`.
   Verifica tamaño, SHA256 de origen y MD5 remoto. No sobrescribe objetos.
   Solo al completar las 21 comprobaciones escribe el marcador que muestra
   la tarjeta en Inicio.
4. Reiniciar Run, ejecutar `node scripts/audit-lumispa-boost-preview.js` y
   abrir Preview: Inicio → LumiSpa + Boost → días 1 a 5. Revisar el visor,
   compartir y descargar. El auditor verifica las 21 respuestas HEAD y un
   fragmento reproducible de cada MP4 sin bajar videos completos.

Esta operación no publica la app, no cambia producción ni enciende notificaciones.
