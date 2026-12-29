import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson'
import codigosPostales from '../datos/codigos_postales.json'
import limiteMunicipal from '../datos/limite_municipal.json'
import type { ZonaConPorcentaje } from '../dominio/gasto'

type GeometriaZona = Polygon | MultiPolygon
type PropiedadesZonaOriginal = { COD_POSTAL: string }
export type PropiedadesZonaMapa = PropiedadesZonaOriginal & ZonaConPorcentaje & {
  seleccionada: boolean
}

export const geometriasZonas = codigosPostales as FeatureCollection<
  GeometriaZona,
  PropiedadesZonaOriginal
>
export const geometriaMunicipal = limiteMunicipal as FeatureCollection<GeometriaZona>

export function datosZonasParaMapa(
  zonas: ZonaConPorcentaje[],
  codigoSeleccionado: string,
): FeatureCollection<GeometriaZona, PropiedadesZonaMapa> {
  const porCodigo = new Map(zonas.map((zona) => [zona.codigoPostal, zona]))

  return {
    type: 'FeatureCollection',
    features: geometriasZonas.features.map((feature) => {
      const codigoPostal = feature.properties.COD_POSTAL
      const zona = porCodigo.get(codigoPostal)
      if (!zona) {
        throw new Error(`Faltan los datos de la zona ${codigoPostal}`)
      }
      return {
        ...feature,
        properties: {
          ...zona,
          codigoPostal,
          COD_POSTAL: codigoPostal,
          seleccionada: codigoPostal === codigoSeleccionado,
        },
      }
    }),
  }
}

export const ENCUADRE_MUNICIPAL = calcularEncuadreMunicipal()

function calcularEncuadreMunicipal(): [[number, number], [number, number]] {
  let oeste = Infinity
  let sur = Infinity
  let este = -Infinity
  let norte = -Infinity

  const visitar = (coordenadas: unknown): void => {
    if (esPosicion(coordenadas)) {
      const [longitud, latitud] = coordenadas
      oeste = Math.min(oeste, longitud)
      sur = Math.min(sur, latitud)
      este = Math.max(este, longitud)
      norte = Math.max(norte, latitud)
      return
    }
    if (Array.isArray(coordenadas)) {
      coordenadas.forEach(visitar)
    }
  }

  geometriaMunicipal.features.forEach((feature) => visitar(feature.geometry.coordinates))
  if (![oeste, sur, este, norte].every(Number.isFinite)) {
    throw new Error('El límite municipal no tiene coordenadas')
  }
  return [
    [oeste, sur],
    [este, norte],
  ]
}

function esPosicion(valor: unknown): valor is Position & [number, number] {
  return (
    Array.isArray(valor) &&
    valor.length >= 2 &&
    typeof valor[0] === 'number' &&
    typeof valor[1] === 'number'
  )
}
