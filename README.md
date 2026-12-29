# Gasto turístico de Segovia

Aplicación Java 25 + Micronaut 5 que carga los 14.402 registros de gasto turístico en memoria, expone el resumen HTTP y sirve una web Vue 3 + TypeScript. Incluye la base de #2, el mapa por código postal de #3 y los filtros de #4.

## Arranque con Docker

Solo hace falta Docker con el plugin Compose:

```sh
docker compose up
```

El primer arranque construye la imagen, ejecuta los tests de frontend y backend, comprueba los tipos de la web y después inicia Micronaut. La aplicación queda en <http://localhost:8080> y la API en <http://localhost:8080/api/resumen>.

El puerto publicado se cambia con `APP_PORT`; el puerto interno sigue siendo 8080:

```sh
APP_PORT=8081 docker compose up
```

Compose no fija nombres de contenedor, pero deriva el nombre del proyecto del nombre del directorio, no de su ruta completa. Por tanto, dos copias situadas en directorios distintos que tengan exactamente el mismo nombre comparten el proyecto Compose por defecto: cambiar solo `APP_PORT` no basta y la segunda copia puede reemplazar los recursos de la primera. Para que ambas coexistan, usa nombres de directorio distintos o asigna un `COMPOSE_PROJECT_NAME` diferente a cada copia, además de un `APP_PORT` diferente. Esta precaución también es necesaria al lanzar dos proyectos desde un mismo directorio:

```sh
# En ~/copias/a/demo (los dos directorios se llaman demo)
COMPOSE_PROJECT_NAME=gasto-a APP_PORT=8081 docker compose up -d

# En ~/copias/b/demo
COMPOSE_PROJECT_NAME=gasto-b APP_PORT=8082 docker compose up -d
```

Para detener esos dos proyectos, ejecuta cada comando desde la carpeta correspondiente:

```sh
COMPOSE_PROJECT_NAME=gasto-a APP_PORT=8081 docker compose down
COMPOSE_PROJECT_NAME=gasto-b APP_PORT=8082 docker compose down
```

## API

`GET /api/resumen` acepta los parámetros opcionales `anio`, `mes`, `pais` y `sector`. Los años válidos son 2022, 2023 y 2024; los meses, del 1 al 12. País y sector deben coincidir con los valores del CSV. Un valor vacío, desconocido o fuera de rango devuelve HTTP 400 con un cuerpo `{"error":"..."}`.

Ejemplo:

```sh
curl 'http://localhost:8080/api/resumen?anio=2023&mes=7&pais=FRANCE&sector=RESTAURANTES'
```

La respuesta contiene cuatro elementos:

- `total`: suma con todos los filtros, o `null` si la selección no tiene registros.
- `zonas`: siempre las 11 zonas, con `codigoPostal` e `importe`; aplican todos los filtros.
- `meses`: siempre los 36 meses, con `anio`, `mes`, `importe` y `seleccionado`; la serie ignora los filtros de año y mes, pero aplica país y sector.
- `sectores`: siempre los 11 sectores, con `sector`, `importe` y `seleccionado`; la serie ignora el filtro de sector, pero aplica año, mes y país.

Los meses y sectores con `seleccionado=true` suman el total, igual que las zonas. Un importe ausente es `null`; un gasto registrado de cero se representa como `0`. Si solo se filtra por `mes`, se seleccionan ese mes de 2022, 2023 y 2024.

Los importes se calculan con `BigDecimal`, sin convertirlos a números de coma flotante en el servidor.

## Mapa por código postal

MapLibre dibuja las 11 geometrías postales y el límite municipal incorporados al paquete de la web. El estilo no declara teselas, fuentes, sprites ni otras URL remotas: solo fuentes GeoJSON locales. El gasto y el total se obtienen de `/api/resumen`; el navegador calcula el porcentaje de cada zona para presentarlo.

La lista y el mapa comparten la zona seleccionada. La lista admite ratón, Tabulador, Enter, espacio, flechas, Inicio y Fin. La zona 40194 conserva `importe: null` y se presenta como «Sin datos», con trama diagonal y código tachado, nunca como 0 €. El contorno discontinuo y el texto «Seleccionada» hacen que la selección no dependa solo del color.

## Filtros y URL compartible

Año, mes, país y sector se combinan y se guardan en la dirección con los mismos parámetros que la API (`anio`, `mes`, `pais` y `sector`); sin filtros no hay parámetros. Cada cambio es un paso del historial. Un valor no válido se descarta con un aviso y se corrige la dirección. La zona elegida no es un filtro y no se guarda en la dirección.

`web/src/composables/useFiltros.ts` es el único sitio que guarda la selección: `cambiar` admite uno o varios filtros en un solo paso. Las reglas de lectura, escritura y etiquetas están en `web/src/dominio/filtros.ts`; sus valores admitidos deben coincidir con `CatalogoGasto.java`.

## Carga y reglas de negocio

`datos-segovia/gasto_turistico.csv` se incorpora al JAR y se valida durante el arranque. La aplicación no arranca si:

- el CSV no tiene exactamente 14.402 filas de datos;
- se repite una clave formada por `anio`, `mes`, `codigo_postal`, `mercado` y `pais`;
- faltan columnas, la cabecera no es la esperada o un valor numérico no es válido.

El paquete `es.segovia.gasto.dominio` no depende de Micronaut, HTTP ni reloj global. La infraestructura carga el CSV al crear el contexto y el adaptador HTTP únicamente traduce filtros, respuestas y errores.

La imagen tiene tres etapas: build Vue con Node 24, build y tests con Maven + JDK 25, y runtime con JRE 25. `mvn package` no omite los tests, por lo que un fallo impide que la imagen termine de construirse.

## Desarrollo y pruebas

Con JDK 25 instalado:

```sh
./mvnw test
```

Para trabajar sobre la web (Node `^22.18.0 || >=24.12.0`):

```sh
cd web
npm ci
npm test
npm run type-check
npm run build
```

`npm run build` ejecuta `vue-tsc --build` antes de Vite. Para generar el JAR local con la web incluida, hay que construir primero `web/dist` y después ejecutar:

```sh
./mvnw package
java -jar target/gasto-turistico.jar
```

Las pruebas cubren los totales de referencia, las combinaciones de filtros, `mes` sin `anio`, la diferencia entre `null` y cero, el contrato HTTP, los errores 400 y los fallos de arranque por número de filas y claves duplicadas. Los tests de dominio cargan y calculan sin arrancar Micronaut. Las pruebas Vue/Vitest cubren el porcentaje de 40001, las 11 zonas, la selección mapa-lista, el teclado, la trama, el tratamiento de 40194 como «Sin datos», los filtros, la dirección, el historial y las respuestas tardías.

## Compatibilidad comprobada

- [Micronaut 5 adopta Java 25 como baseline](https://micronaut.io/2026/04/27/micronaut-framework-5-0-with-java-25-baseline/). El proyecto usa la plataforma Micronaut 5.2.10 y compila con `--release 25`.
- [Vue ofrece soporte TypeScript y recomienda Vite + `vue-tsc`](https://vuejs.org/guide/typescript/overview.html). La configuración parte de `create-vue` oficial y fija las dependencias con `package-lock.json`.
- [La guía de Vue exige Node `^22.18.0 || >=24.12.0`](https://vuejs.org/guide/quick-start.html); la imagen usa Node 24.12.0 para compilar la web.
