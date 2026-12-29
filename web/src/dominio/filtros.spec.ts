import { describe, expect, it } from 'vitest'
import { describirFiltros, escribirFiltros, etiquetaFiltro, leerFiltros, SIN_FILTROS } from './filtros'

describe('leerFiltros y escribirFiltros', () => {
  it('usa los mismos parámetros que la API y recupera la misma selección', () => {
    const filtros = { anio: '2023', mes: '7', pais: 'UNITED KINGDOM', sector: 'HOGAR Y MEJORAS DOMÉSTICAS' }
    const consulta = escribirFiltros(filtros)

    expect(Object.fromEntries(new URLSearchParams(consulta))).toEqual(filtros)
    expect(leerFiltros(consulta)).toEqual({ filtros, descartados: [] })
  })

  it('no escribe parámetros cuando no hay filtros', () => {
    expect(escribirFiltros(SIN_FILTROS)).toBe('')
    expect(leerFiltros('')).toEqual({ filtros: SIN_FILTROS, descartados: [] })
  })

  it('descarta solo los valores no válidos, incluidos los vacíos', () => {
    expect(leerFiltros('?anio=1999&mes=13&pais=&sector=OCIO')).toEqual({
      filtros: { ...SIN_FILTROS, sector: 'OCIO' },
      descartados: ['año «1999»', 'mes «13»', 'país «»'],
    })
  })

  it('avisa de los valores sobrantes de un filtro repetido y aplica el primero válido', () => {
    const esperado = { filtros: { ...SIN_FILTROS, anio: '2023' }, descartados: ['año «1999»'] }

    expect(leerFiltros('?anio=2023&anio=1999')).toEqual(esperado)
    expect(leerFiltros('?anio=1999&anio=2023')).toEqual(esperado)
    expect(leerFiltros('?anio=2023&anio=2024').descartados).toEqual(['año «2024»'])
  })
})

describe('etiquetas', () => {
  it('aclara que un mes sin año suma todos los años', () => {
    expect(etiquetaFiltro('mes', '3', SIN_FILTROS)).toBe('Marzo (todos los años)')
    expect(etiquetaFiltro('mes', '3', { ...SIN_FILTROS, anio: '2023' })).toBe('Marzo')
  })

  it('describe la selección en texto', () => {
    expect(describirFiltros(SIN_FILTROS)).toBe('Sin filtros')
    expect(describirFiltros({ anio: null, mes: '3', pais: 'FRANCE', sector: 'OTROS' })).toBe(
      'Mes: Marzo (todos los años); País: Francia; Sector: Otros',
    )
  })
})
