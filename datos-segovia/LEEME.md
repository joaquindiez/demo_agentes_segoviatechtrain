# Datos del gemelo digital de Segovia

Descargados el 29/12/2026 de los servicios públicos del [gemelo digital](https://gemelo-digital-aytosegovia.hub.arcgis.com/). El número de registros de cada archivo coincide con el que declara su servicio. Coordenadas en WGS84 (EPSG:4326).

**Licencia:** no declarada en los servicios. Consultar al Ayuntamiento antes de publicar o redistribuir.

| Archivo | Registros | Contenido |
|---|---:|---|
| gasto_turistico.csv | 14.402 | Gasto con tarjeta extranjera (Visa), 2022-2024, sin geometría |
| gasto_turistico.geojson | 14.402 | Igual, con un punto por código postal |
| codigos_postales.geojson | 11 | Polígonos para unir por `COD_POSTAL` |
| lugares_interes.geojson | 775 | Puntos de interés; 105 con enlace web |
| rehabilitacion_energetica.geojson | 4.274 | Edificios, demanda de calefacción y coste de reforma |
| arbolado.geojson | 10.420 | Árboles; incluye 1.938 alcorques vacíos o marras |
| poblacion_secciones.geojson | 43 | Población 2023 por edad y sexo |
| catastro_edificios.geojson | 6.003 | Uso, año y viviendas |
| limite_municipal.geojson | 1 | Término municipal |

`manifest.json` contiene la URL de origen y los campos de cada capa.
