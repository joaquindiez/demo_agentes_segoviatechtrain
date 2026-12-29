import { vi } from 'vitest'

type Manejador = (evento?: unknown) => void

export const mapasFalsos: MapaFalso[] = []

export class MapaFalso {
  opciones: Record<string, unknown>
  manejadores = new Map<string, Manejador>()
  fuentes = new Map<string, {
    type: string
    data: unknown
    setData: ReturnType<typeof vi.fn>
  }>()
  capas: Record<string, unknown>[] = []
  imagenes = new Map<string, unknown>()
  canvas = {
    style: { cursor: '' },
    setAttribute: vi.fn(),
  }

  addControl = vi.fn()
  fitBounds = vi.fn()
  setPaintProperty = vi.fn()
  remove = vi.fn()

  constructor(opciones: Record<string, unknown>) {
    this.opciones = opciones
    mapasFalsos.push(this)
  }

  on(evento: string, capaOManejador: string | Manejador, manejador?: Manejador): void {
    const capa = typeof capaOManejador === 'string' ? capaOManejador : ''
    this.manejadores.set(`${evento}:${capa}`, manejador ?? (capaOManejador as Manejador))
  }

  fire(evento: string, payload?: unknown): void {
    this.manejadores.get(`${evento}:`)?.(payload)
  }

  fireLayer(evento: string, capa: string, payload?: unknown): void {
    this.manejadores.get(`${evento}:${capa}`)?.(payload)
  }

  addSource(nombre: string, definicion: { type: string; data: unknown }): void {
    const fuente = {
      ...definicion,
      setData: vi.fn((data: unknown) => {
        fuente.data = data
      }),
    }
    this.fuentes.set(nombre, fuente)
  }

  getSource(nombre: string) {
    return this.fuentes.get(nombre)
  }

  addLayer(capa: Record<string, unknown>): void {
    this.capas.push(capa)
  }

  addImage(nombre: string, imagen: unknown): void {
    this.imagenes.set(nombre, imagen)
  }

  getCanvas() {
    return this.canvas
  }
}

export class NavigationControl {}

export const setWorkerUrl = vi.fn()

export { MapaFalso as Map }
