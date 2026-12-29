import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.vue'
import { resumenPrueba } from './test/datosPrueba'
import { mapasFalsos } from './test/mocks/maplibre'

vi.mock('maplibre-gl', async () => await import('./test/mocks/maplibre'))

let wrapper: ReturnType<typeof mount<typeof App>> | undefined

beforeEach(() => {
  mapasFalsos.length = 0
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => resumenPrueba,
  }))
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

async function montarAplicacion() {
  wrapper = mount(App, { attachTo: document.body })
  await flushPromises()
  const mapa = mapasFalsos[0]!
  mapa.fire('load')
  await flushPromises()
  return { aplicacion: wrapper, mapa }
}

describe('App', () => {
  it('muestra el total de la API, las once zonas y los valores iniciales de 40001', async () => {
    const { aplicacion } = await montarAplicacion()

    expect(aplicacion.get('[data-testid="total"]').text()).toContain('112.196.917,81')
    expect(aplicacion.findAll('button[data-codigo]')).toHaveLength(11)
    expect(aplicacion.get('[data-testid="ficha-zona"]').text()).toContain('40001')
    expect(aplicacion.get('[data-testid="ficha-importe"]').text()).toContain('71.351.772,83')
    expect(aplicacion.get('[data-testid="ficha-porcentaje"]').text()).toBe('63,60 %')
    expect(aplicacion.get('[data-testid="leyenda-sin-datos"]').text()).toContain('40194')
    expect(aplicacion.get('[data-testid="leyenda-sin-datos"]').text()).toContain('Sin datos')
  })

  it('sincroniza lista, ficha y mapa sin convertir 40194 en cero', async () => {
    const { aplicacion, mapa } = await montarAplicacion()

    await aplicacion.get('[data-testid="zona-40194"]').trigger('click')

    expect(aplicacion.get('[data-testid="zona-40194"]').attributes('aria-pressed')).toBe('true')
    expect(aplicacion.get('[data-testid="ficha-zona"]').text()).toContain('40194')
    expect(aplicacion.get('[data-testid="ficha-importe"]').text()).toBe('Sin datos')
    expect(aplicacion.get('[data-testid="ficha-porcentaje"]').text()).toBe('Sin datos')
    expect(aplicacion.get('[data-testid="ficha-zona"]').text()).not.toContain('0,00')
    expect(aplicacion.get('[data-testid="ficha-zona"] .tachado').text()).toBe('40194')
    const datos = mapa.fuentes.get('zonas')?.data as {
      features: Array<{ properties: { COD_POSTAL: string; seleccionada: boolean } }>
    }
    expect(datos.features.find((zona) => zona.properties.seleccionada)?.properties.COD_POSTAL).toBe('40194')
  })

  it('actualiza la lista y la ficha al elegir una zona en el mapa', async () => {
    const { aplicacion, mapa } = await montarAplicacion()

    mapa.fireLayer('click', 'zona-sin-datos', {
      features: [{ properties: { COD_POSTAL: '40194' } }],
    })
    await flushPromises()
    expect(aplicacion.get('[data-testid="zona-40194"]').attributes('aria-pressed')).toBe('true')
    expect(aplicacion.get('[data-testid="ficha-importe"]').text()).toBe('Sin datos')

    mapa.fireLayer('click', 'zonas-con-gasto', {
      features: [{ properties: { COD_POSTAL: '40001' } }],
    })
    await flushPromises()
    expect(aplicacion.get('[data-testid="zona-40001"]').attributes('aria-pressed')).toBe('true')
    expect(aplicacion.get('[data-testid="ficha-importe"]').text()).toContain('71.351.772,83')
    expect(aplicacion.get('[data-testid="ficha-porcentaje"]').text()).toBe('63,60 %')
  })
})
