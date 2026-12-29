import { describe, expect, it } from 'vitest'
import { datosZonasParaMapa, ENCUADRE_MUNICIPAL, geometriasZonas } from './datosMapa'
import { zonasConPorcentajePrueba } from '../test/datosPrueba'

describe('datosZonasParaMapa', () => {
  it('une las once geometrías locales con los importes y la selección', () => {
    const datos = datosZonasParaMapa(zonasConPorcentajePrueba(), '40001')

    expect(geometriasZonas.features).toHaveLength(11)
    expect(datos.features).toHaveLength(11)
    expect(new Set(datos.features.map((zona) => zona.properties.COD_POSTAL))).toEqual(
      new Set(['40001', '40002', '40003', '40004', '40005', '40006', '40153', '40154', '40194', '40195', '40196']),
    )

    const seleccionada = datos.features.find((zona) => zona.properties.COD_POSTAL === '40001')
    expect(seleccionada?.properties).toMatchObject({
      importe: 71351772.83,
      porcentaje: expect.closeTo(63.595, 3),
      seleccionada: true,
    })
    const sinDatos = datos.features.find((zona) => zona.properties.COD_POSTAL === '40194')
    expect(sinDatos?.properties.importe).toBeNull()
    expect(sinDatos?.properties.porcentaje).toBeNull()
    expect(sinDatos?.properties.seleccionada).toBe(false)
  })

  it('deriva el encuadre del límite municipal local', () => {
    expect(ENCUADRE_MUNICIPAL).toEqual([
      [-4.33581516199996, 40.8346644720665],
      [-4.05271987499998, 40.9890491810658],
    ])
  })

  it('no inventa una zona sin datos si falta su unión con la API', () => {
    const zonasIncompletas = zonasConPorcentajePrueba().filter((zona) => zona.codigoPostal !== '40001')

    expect(() => datosZonasParaMapa(zonasIncompletas, '40001')).toThrow('Faltan los datos de la zona 40001')
  })
})
