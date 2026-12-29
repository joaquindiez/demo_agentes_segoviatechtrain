# Web Vue

Web de las issues #2 y #3. Obtiene `/api/resumen` y muestra el total, un mapa MapLibre con las 11 zonas, su leyenda, una ficha y una lista sincronizada y manejable con teclado.

Las geometrías `codigos_postales.json` y `limite_municipal.json` son copias locales de los archivos homónimos de `datos-segovia/`. Se compilan con la web, igual que el worker de MapLibre cuya URL se fija explícitamente para el empaquetado de producción; el mapa no consulta teselas, fuentes, geometrías ni estilos remotos.

```sh
npm ci
npm test
npm run type-check
npm run build
```

`npm run build` vuelve a comprobar los tipos de TypeScript antes de generar `dist/`. Las pruebas usan Vitest, Vue Test Utils y un doble de MapLibre; la verificación visual y de red se realiza sobre la aplicación Docker.
