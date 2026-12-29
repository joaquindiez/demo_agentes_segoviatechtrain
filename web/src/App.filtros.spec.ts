import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.vue'
import type { ResumenGasto } from './dominio/gasto'
import { resumenPrueba } from './test/datosPrueba'
import { mapasFalsos } from './test/mocks/maplibre'

vi.mock('maplibre-gl', async () => await import('./test/mocks/maplibre'))

let wrapper: ReturnType<typeof mount<typeof App>> | undefined
let pendientes: Array<{ url: string; responder: (resumen: ResumenGasto, ok?: boolean) => Promise<void> }>

beforeEach(() => {
  mapasFalsos.length = 0
  pendientes = []
  history.replaceState(null, '', '/')
  vi.stubGlobal('fetch', vi.fn((url: string) => new Promise((resolver) => {
    pendientes.push({
      url,
      responder: async (resumen, ok = true) => {
        resolver({ ok, status: ok ? 200 : 500, json: async () => resumen })
        await flushPromises()
      },
    })
  })))
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

/** Resumen con 40001 y 40002 como únicas zonas con gasto. */
function resumenCon(importe40001: number, importe40002: number): ResumenGasto {
  return {
    total: importe40001 + importe40002,
    zonas: resumenPrueba.zonas.map(({ codigoPostal }) => ({
      codigoPostal,
      importe: { 40001: importe40001, 40002: importe40002 }[codigoPostal] ?? null,
    })),
  }
}

const resumenVacio: ResumenGasto = {
  total: null,
  zonas: resumenPrueba.zonas.map(({ codigoPostal }) => ({ codigoPostal, importe: null })),
}

async function montar(direccion = '/', resumen = resumenPrueba) {
  history.replaceState(null, '', direccion)
  wrapper = mount(App, { attachTo: document.body })
  await pendientes.at(-1)!.responder(resumen)
  mapasFalsos[0]!.fire('load')
  return wrapper
}

const texto = (id: string) => wrapper!.get(`[data-testid="${id}"]`).text()
const filtro = (nombre: string) => wrapper!.get<HTMLSelectElement>(`[data-testid="filtro-${nombre}"]`)
const parametros = (url: string) => Object.fromEntries(new URL(url, 'http://localhost').searchParams)

async function navegar(accion: () => void) {
  const navegacion = new Promise((resolver) => addEventListener('popstate', resolver, { once: true }))
  accion()
  await navegacion
  await flushPromises()
}

function zonasDelMapa() {
  const datos = mapasFalsos[0]!.fuentes.get('zonas')?.data as {
    features: Array<{ properties: { COD_POSTAL: string; importe: number | null; seleccionada: boolean } }>
  }
  return datos.features.map((zona) => zona.properties)
}

describe('filtros', () => {
  it('actualiza a la vez total, mapa, lista y ficha, y conserva la zona elegida', async () => {
    const aplicacion = await montar()
    await aplicacion.get('[data-testid="zona-40002"]').trigger('click')

    await filtro('anio').setValue('2023')

    expect(texto('total')).toContain('112.196.917,81')
    expect(texto('ficha-importe')).toContain('9.000.000,00')
    expect(zonasDelMapa().find((zona) => zona.COD_POSTAL === '40002')?.importe).toBe(9000000)

    await pendientes[1]!.responder(resumenCon(75, 25))

    expect(texto('total')).toContain('100,00')
    expect(texto('zona-40002')).toContain('25,00')
    expect(texto('ficha-zona')).toContain('40002')
    expect(texto('ficha-importe')).toContain('25,00')
    expect(texto('ficha-porcentaje')).toMatch(/^25,00\s%$/)
    expect(zonasDelMapa().find((zona) => zona.seleccionada)).toMatchObject({ COD_POSTAL: '40002', importe: 25 })
  })

  it('se queda con la última selección aunque una respuesta anterior llegue tarde', async () => {
    await montar()
    await filtro('anio').setValue('2022')
    await filtro('anio').setValue('2024')

    await pendientes[2]!.responder(resumenCon(24, 0))
    await pendientes[1]!.responder(resumenCon(22, 0))

    expect(texto('total')).toContain('24,00')
    expect(filtro('anio').element.value).toBe('2024')
  })

  it('ignora también el error tardío de una petición anterior', async () => {
    await montar()
    await filtro('anio').setValue('2022')
    await filtro('anio').setValue('2024')

    await pendientes[2]!.responder(resumenCon(24, 0))
    await pendientes[1]!.responder(resumenVacio, false)

    expect(texto('total')).toContain('24,00')
  })

  it('no muestra importes de otra selección si la petición falla, y se recupera al cambiar', async () => {
    const aplicacion = await montar()
    await filtro('anio').setValue('2022')
    await pendientes[1]!.responder(resumenVacio, false)

    expect(aplicacion.get('[role="alert"]').text()).toBe('No se pudo obtener el gasto turístico.')
    expect(aplicacion.find('[data-testid="total"]').exists()).toBe(false)

    await filtro('anio').setValue('2023')
    await pendientes[2]!.responder(resumenCon(23, 0))
    expect(texto('total')).toContain('23,00')
    expect(aplicacion.find('[role="alert"]').exists()).toBe(false)
  })

  it('combina los filtros en la dirección y en la API, y restablecer quita los parámetros', async () => {
    const aplicacion = await montar()
    const seleccion = { anio: '2023', mes: '3', pais: 'UNITED KINGDOM', sector: 'OCIO' }
    for (const [nombre, valor] of Object.entries(seleccion)) {
      await filtro(nombre).setValue(valor)
    }

    expect(parametros(location.href)).toEqual(seleccion)
    expect(parametros(pendientes.at(-1)!.url)).toEqual(seleccion)

    await aplicacion.get('[data-testid="restablecer"]').trigger('click')
    expect(location.search).toBe('')
    expect(location.href).not.toContain('?')
    expect(pendientes.at(-1)!.url).toBe('/api/resumen')
    expect(filtro('pais').element.value).toBe('')
  })

  it('recupera la selección al abrir una dirección compartida', async () => {
    await montar('/?anio=2023&mes=3&pais=UNITED+KINGDOM&sector=OCIO')

    expect(pendientes).toHaveLength(1)
    expect(parametros(pendientes[0]!.url)).toEqual({ anio: '2023', mes: '3', pais: 'UNITED KINGDOM', sector: 'OCIO' })
    expect(['anio', 'mes', 'pais', 'sector'].map((nombre) => filtro(nombre).element.value)).toEqual(
      ['2023', '3', 'UNITED KINGDOM', 'OCIO'],
    )
  })

  it('añade un paso al historial por cada cambio y responde a atrás y adelante', async () => {
    const aplicacion = await montar()
    const pasos = history.length
    await filtro('anio').setValue('2023')
    await filtro('mes').setValue('3')
    expect(history.length).toBe(pasos + 2)

    await navegar(() => history.back())
    expect(location.search).toBe('?anio=2023')
    expect(filtro('mes').element.value).toBe('')
    await navegar(() => history.back())
    expect(location.search).toBe('')
    expect(pendientes.at(-1)!.url).toBe('/api/resumen')
    await navegar(() => history.forward())
    expect(filtro('anio').element.value).toBe('2023')
    await pendientes.at(-1)!.responder(resumenCon(23, 0))
    expect(texto('total')).toContain('23,00')

    await aplicacion.get('[data-testid="restablecer"]').trigger('click')
    const trasRestablecer = history.length
    await aplicacion.get('[data-testid="restablecer"]').trigger('click')
    expect(history.length).toBe(trasRestablecer)
  })

  it('muestra «Marzo (todos los años)» sin año y «Marzo» con año', async () => {
    await montar()
    await filtro('mes').setValue('3')
    const opcion = () => filtro('mes').element.selectedOptions[0]!.text

    expect(parametros(pendientes.at(-1)!.url)).toEqual({ mes: '3' })
    expect(opcion()).toBe('Marzo (todos los años)')
    await filtro('anio').setValue('2023')
    expect(opcion()).toBe('Marzo')
  })

  it('avisa de una selección vacía sin mostrar 0 € y permite restablecer', async () => {
    const aplicacion = await montar('/?anio=2022', resumenVacio)

    expect(texto('total')).toBe('Total: Sin datos')
    expect(texto('aviso-vacio')).toBe('No hay registros de gasto para esta selección')
    expect(aplicacion.get('[data-testid="restablecer"]').text()).toBe('Restablecer filtros')
    expect(aplicacion.text()).not.toMatch(/0,00|0 €/)
    expect(aplicacion.findAll('[data-testid="leyenda-sin-datos"] .tachado')).toHaveLength(11)
  })

  it('anuncia el resultado en una región estable y mantiene el foco en el filtro usado', async () => {
    const aplicacion = await montar()
    const anuncio = aplicacion.get('[data-testid="anuncio"]')
    expect(anuncio.attributes('role')).toBe('status')
    expect(anuncio.text()).toBe('')

    filtro('mes').element.focus()
    await filtro('mes').setValue('3')
    await pendientes[1]!.responder(resumenCon(3, 0))
    expect(anuncio.text()).toMatch(/^Mes: Marzo \(todos los años\)\. Total: 3,00\s€$/)
    expect(document.activeElement).toBe(filtro('mes').element)

    await filtro('anio').setValue('2022')
    await pendientes[2]!.responder(resumenVacio)
    expect(anuncio.text()).toContain('Total: Sin datos. No hay registros de gasto para esta selección')
    expect(aplicacion.get('[data-testid="anuncio"]').element).toBe(anuncio.element)

    const restablecer = aplicacion.get<HTMLButtonElement>('[data-testid="restablecer"]')
    restablecer.element.focus()
    await restablecer.trigger('click')
    await pendientes[3]!.responder(resumenPrueba)
    expect(document.activeElement).toBe(restablecer.element)
  })

  it('no lleva la zona pulsada a la dirección ni al historial', async () => {
    const aplicacion = await montar('/?anio=2023')
    const pasos = history.length

    await aplicacion.get('[data-testid="zona-40002"]').trigger('click')

    expect(location.search).toBe('?anio=2023')
    expect(history.length).toBe(pasos)
    expect(pendientes).toHaveLength(1)
  })

  it('descarta un valor no válido con un aviso y corrige la dirección sin añadir un paso', async () => {
    const pasos = history.length
    const aplicacion = await montar('/?anio=1999&mes=3')

    expect(location.search).toBe('?mes=3')
    expect(history.length).toBe(pasos)
    expect(pendientes.map(({ url }) => url)).toEqual(['/api/resumen?mes=3'])
    expect(texto('aviso-url')).toContain('año «1999»')
    expect(aplicacion.get('[data-testid="aviso-url"]').attributes('role')).toBe('alert')

    await filtro('mes').setValue('4')
    expect(aplicacion.find('[data-testid="aviso-url"]').exists()).toBe(false)
  })

  it('avisa del valor descartado de un filtro repetido y corrige la dirección', async () => {
    await montar('/?anio=2023&anio=1999')

    expect(texto('aviso-url')).toContain('año «1999»')
    expect(location.search).toBe('?anio=2023')
    expect(filtro('anio').element.value).toBe('2023')
  })
})
