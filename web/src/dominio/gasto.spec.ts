import { describe, expect, it } from 'vitest'
import { anadirPorcentajes, porcentajeSobreTotal, rangoDeImportes } from './gasto'
import { formatearImporte, formatearPorcentaje } from './formato'

describe('porcentajeSobreTotal', () => {
  it('calcula el peso de 40001 con el total recibido de la API', () => {
    const porcentaje = porcentajeSobreTotal(71351772.83, 112196917.81)

    expect(porcentaje).toBeCloseTo(63.595, 3)
    expect(formatearPorcentaje(porcentaje)).toBe('63,60 %')
  })

  it('distingue sin datos de un importe cero', () => {
    expect(porcentajeSobreTotal(null, 100)).toBeNull()
    expect(porcentajeSobreTotal(0, 100)).toBe(0)
    expect(formatearImporte(null)).toBe('Sin datos')
    expect(formatearImporte(0)).toBe('0,00 €')
  })

  it('no divide por un total ausente o cero', () => {
    expect(porcentajeSobreTotal(10, null)).toBeNull()
    expect(porcentajeSobreTotal(0, 0)).toBeNull()
  })
})

describe('anadirPorcentajes y rangoDeImportes', () => {
  it('mantiene las zonas sin datos fuera del rango sin convertirlas en cero', () => {
    const zonas = anadirPorcentajes([
      { codigoPostal: '40001', importe: 75 },
      { codigoPostal: '40194', importe: null },
      { codigoPostal: '40002', importe: 25 },
    ], 100)

    expect(zonas[1]).toEqual({ codigoPostal: '40194', importe: null, porcentaje: null })
    expect(rangoDeImportes(zonas)).toEqual({ minimo: 25, maximo: 75 })
    expect(rangoDeImportes([{ codigoPostal: '40194', importe: null }])).toBeNull()
  })
})
