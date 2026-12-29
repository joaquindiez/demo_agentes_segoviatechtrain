import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MapaGasto from './MapaGasto.vue'
import { ENCUADRE_MUNICIPAL } from '../mapa/datosMapa'
import { PATRON_SIN_DATOS } from '../mapa/estiloMapa'
import { zonasConPorcentajePrueba } from '../test/datosPrueba'
import { mapasFalsos, setWorkerUrl } from '../test/mocks/maplibre'

vi.mock('maplibre-gl', async () => await import('../test/mocks/maplibre'))

afterEach(() => {
  document.body.innerHTML = ''
})

beforeEach(() => {
  mapasFalsos.length = 0
  setWorkerUrl.mockClear()
})

function montarMapa() {
  const wrapper = mount(MapaGasto, {
    attachTo: document.body,
    props: { zonas: zonasConPorcentajePrueba(), seleccionada: '40001' },
  })
  const mapa = mapasFalsos[0]!
  mapa.fire('load')
  return { wrapper, mapa }
}

describe('MapaGasto', () => {
  it('usa las once geometrías y el límite municipal sin recursos remotos', () => {
    const { wrapper, mapa } = montarMapa()
    const zonas = mapa.fuentes.get('zonas')

    expect(JSON.stringify(mapa.opciones)).not.toMatch(/https?:\/\//)
    expect(setWorkerUrl).toHaveBeenCalledOnce()
    expect(setWorkerUrl.mock.calls[0]?.[0]).toContain('maplibre-gl-worker')
    expect(zonas?.type).toBe('geojson')
    expect(zonas?.data).toMatchObject({ type: 'FeatureCollection' })
    expect((zonas?.data as { features: unknown[] }).features).toHaveLength(11)
    expect(mapa.fuentes.get('municipio')?.data).toMatchObject({ type: 'FeatureCollection' })
    expect(mapa.opciones.style).not.toHaveProperty('glyphs')
    expect(mapa.opciones.style).not.toHaveProperty('sprite')
    expect(mapa.fitBounds).toHaveBeenCalledWith(ENCUADRE_MUNICIPAL, { padding: 24, duration: 0 })
    wrapper.unmount()
  })

  it('raya 40194 y distingue la selección con un contorno discontinuo', () => {
    const { wrapper, mapa } = montarMapa()
    const sinDatos = mapa.capas.find((capa) => capa.id === 'zona-sin-datos')
    const seleccionada = mapa.capas.find((capa) => capa.id === 'zona-seleccionada')

    expect(mapa.imagenes.has(PATRON_SIN_DATOS)).toBe(true)
    expect(sinDatos).toMatchObject({
      filter: ['==', ['get', 'importe'], null],
      paint: { 'fill-pattern': PATRON_SIN_DATOS },
    })
    expect(seleccionada).toMatchObject({
      filter: ['==', ['get', 'seleccionada'], true],
      paint: { 'line-width': 4, 'line-dasharray': [2, 1] },
    })
    wrapper.unmount()
  })

  it('vuelve a encuadrar el municipio al cambiar de tamaño si nadie ha movido el mapa', () => {
    const { wrapper, mapa } = montarMapa()
    mapa.fitBounds.mockClear()

    // MapLibre también emite movestart, sin originalEvent, en sus propios cambios de tamaño.
    mapa.fire('movestart', {})
    mapa.fire('resize', {})
    mapa.fire('movestart', {})
    mapa.fire('resize', {})

    expect(mapa.fitBounds).toHaveBeenCalledTimes(2)
    expect(mapa.fitBounds).toHaveBeenLastCalledWith(ENCUADRE_MUNICIPAL, { padding: 24, duration: 0 })
    wrapper.unmount()
  })

  it('respeta la vista al cambiar de tamaño cuando la persona ha movido el mapa', () => {
    const { wrapper, mapa } = montarMapa()
    mapa.fitBounds.mockClear()

    mapa.fire('movestart', { originalEvent: new MouseEvent('mousemove') })
    mapa.fire('resize', {})

    expect(mapa.fitBounds).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('pinta las zonas opacas para que sus colores coincidan con la leyenda', () => {
    const { wrapper, mapa } = montarMapa()

    expect(mapa.capas.find((capa) => capa.id === 'zonas-con-gasto')).toMatchObject({
      paint: { 'fill-opacity': 1 },
    })
    wrapper.unmount()
  })

  it('emite la zona elegida en el mapa y actualiza la selección de la fuente', async () => {
    const { wrapper, mapa } = montarMapa()

    mapa.fireLayer('click', 'zona-sin-datos', {
      features: [{ properties: { COD_POSTAL: '40194' } }],
    })
    expect(wrapper.emitted('seleccionar')).toEqual([['40194']])

    await wrapper.setProps({ seleccionada: '40194' })
    const datos = mapa.fuentes.get('zonas')?.data as {
      features: Array<{ properties: { COD_POSTAL: string; seleccionada: boolean } }>
    }
    expect(datos.features.find((zona) => zona.properties.seleccionada)?.properties.COD_POSTAL).toBe('40194')
    wrapper.unmount()
    expect(mapa.remove).toHaveBeenCalledOnce()
  })
})
