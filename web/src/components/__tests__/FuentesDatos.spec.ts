import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { createApp, type App as VueApp } from 'vue'
import FuentesDatos from '../FuentesDatos.vue'

const fuentes = [
  [
    'gasto_turistico.csv',
    'https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/Gasto_reducido_Union/FeatureServer/0',
  ],
  [
    'codigos_postales.geojson',
    'https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/DistritosPostales/FeatureServer/0',
  ],
  [
    'lugares_interes.geojson',
    'https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/BTN_Segovia/FeatureServer/0',
  ],
  [
    'limite_municipal.geojson',
    'https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/limite_segovia/FeatureServer/0',
  ],
  [
    'facilitado por Visa',
    'https://aytosegovia.maps.arcgis.com/apps/dashboards/92909793f21b4bd58c97fdaaa09e4771',
  ],
] as const

let aplicacion: VueApp
let raiz: HTMLDivElement

function obtener<T extends Element>(selector: string): T {
  const elemento = document.querySelector<T>(selector)
  if (!elemento) {
    throw new Error(`No se encontró ${selector}`)
  }
  return elemento
}

function textoVisible() {
  return document.body.textContent?.replace(/\s+/g, ' ').trim() ?? ''
}

beforeAll(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.setAttribute('open', '')
    },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) {
      this.removeAttribute('open')
      this.dispatchEvent(new Event('close'))
    },
  })
})

beforeEach(() => {
  raiz = document.createElement('div')
  document.body.append(raiz)
  aplicacion = createApp(FuentesDatos)
  aplicacion.mount(raiz)
})

afterEach(() => {
  aplicacion.unmount()
  document.body.innerHTML = ''
})

describe('FuentesDatos', () => {
  it('enlaza las fuentes confirmadas y muestra su fecha de descarga', () => {
    expect(document.querySelectorAll('a')).toHaveLength(fuentes.length)

    for (const [texto, url] of fuentes) {
      expect(obtener(`a[href="${url}"]`).textContent?.trim()).toBe(texto)
    }

    expect(obtener('time').getAttribute('datetime')).toBe('2026-12-29')
    expect(textoVisible()).toContain('La descarga de los cuatro archivos fue el 29 de diciembre de 2026')
  })

  it('muestra exactamente la atribución y todas las advertencias, sin condiciones adicionales', () => {
    expect(obtener('[data-testid="atribucion"]').textContent).toBe('Datos: Ayuntamiento de Segovia')

    const texto = textoVisible()
    expect(texto).toContain('Los datos solo cubren gasto con tarjeta extranjera facilitado por Visa')
    expect(texto).toContain('No llegan a la calle ni al comercio')
    expect(texto).toContain('«OTROS» supone 58,1 de 112,2 M€')
    expect(texto).toContain('Una subida del gasto no equivale a más visitantes')
    expect(texto).not.toMatch(/licencia|texto pendiente/i)
  })

  it('tiene nombre accesible, se abre y cierra con teclado y gestiona el foco', async () => {
    const user = userEvent.setup()
    const botonAbrir = obtener<HTMLButtonElement>('[data-testid="abrir-fuentes"]')
    const dialogo = obtener<HTMLDialogElement>('dialog')
    const botonCerrar = obtener<HTMLButtonElement>('[data-testid="cerrar-fuentes"]')

    expect(dialogo.getAttribute('aria-labelledby')).toBe('titulo-fuentes-datos')
    expect(obtener('#titulo-fuentes-datos').textContent).toBe('Fuentes y límites de los datos')
    expect(dialogo.hasAttribute('open')).toBe(false)

    botonAbrir.focus()
    await user.keyboard('{Enter}')

    expect(dialogo.hasAttribute('open')).toBe(true)
    expect(document.activeElement).toBe(botonCerrar)

    await user.keyboard('{Escape}')

    expect(dialogo.hasAttribute('open')).toBe(false)
    expect(document.activeElement).toBe(botonAbrir)

    await user.keyboard(' ')
    expect(dialogo.hasAttribute('open')).toBe(true)
    expect(document.activeElement).toBe(botonCerrar)

    await user.keyboard('{Enter}')
    expect(dialogo.hasAttribute('open')).toBe(false)
    expect(document.activeElement).toBe(botonAbrir)
  })
})
