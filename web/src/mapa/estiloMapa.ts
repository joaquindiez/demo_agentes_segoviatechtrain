import type { ExpressionSpecification } from 'maplibre-gl'
import { rangoDeImportes, type ZonaGasto } from '../dominio/gasto'

export const COLORES_GASTO = ['#edf8e9', '#bae4b3', '#74c476', '#31a354', '#006d2c'] as const
export const PATRON_SIN_DATOS = 'patron-sin-datos'

export function expresionColorGasto(zonas: ZonaGasto[]): ExpressionSpecification | string {
  const rango = rangoDeImportes(zonas)
  if (!rango) {
    return COLORES_GASTO[0]
  }
  if (rango.minimo === rango.maximo) {
    return COLORES_GASTO[COLORES_GASTO.length - 1]!
  }

  const tramo = (rango.maximo - rango.minimo) / (COLORES_GASTO.length - 1)
  const paradas: (number | string)[] = []
  COLORES_GASTO.forEach((color, indice) => {
    paradas.push(rango.minimo + tramo * indice, color)
  })
  return ['interpolate', ['linear'], ['get', 'importe'], ...paradas] as ExpressionSpecification
}

export function crearPatronSinDatos(): { width: number; height: number; data: Uint8Array } {
  const width = 16
  const height = 16
  const data = new Uint8Array(width * height * 4)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const indice = (y * width + x) * 4
      const rayado = (x - y + height) % 8 < 2
      data[indice] = rayado ? 71 : 241
      data[indice + 1] = rayado ? 85 : 245
      data[indice + 2] = rayado ? 105 : 249
      data[indice + 3] = 255
    }
  }
  return { width, height, data }
}
