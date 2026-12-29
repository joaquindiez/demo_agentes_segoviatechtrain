import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import ListaZonas from './ListaZonas.vue'
import { zonasConPorcentajePrueba } from '../test/datosPrueba'

const montado: Array<{ unmount: () => void }> = []

afterEach(() => {
  montado.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

function montarLista() {
  const wrapper = mount(ListaZonas, {
    attachTo: document.body,
    props: { zonas: zonasConPorcentajePrueba(), seleccionada: '40001' },
  })
  montado.push(wrapper)
  return wrapper
}

describe('ListaZonas', () => {
  it('selecciona con Enter y espacio además de con el puntero', async () => {
    const wrapper = montarLista()

    await wrapper.get('[data-testid="zona-40001"]').trigger('keydown', { key: 'Enter' })
    await wrapper.get('[data-testid="zona-40002"]').trigger('keydown', { key: ' ' })
    await wrapper.get('[data-testid="zona-40194"]').trigger('click')

    expect(wrapper.emitted('seleccionar')).toEqual([['40001'], ['40002'], ['40194']])
  })

  it('recorre y selecciona con flechas, Inicio y Fin moviendo también el foco', async () => {
    const wrapper = montarLista()

    await wrapper.get('[data-testid="zona-40001"]').trigger('keydown', { key: 'ArrowDown' })
    expect(document.activeElement?.getAttribute('data-codigo')).toBe('40002')
    await wrapper.get('[data-testid="zona-40002"]').trigger('keydown', { key: 'ArrowUp' })
    await wrapper.get('[data-testid="zona-40001"]').trigger('keydown', { key: 'End' })
    expect(document.activeElement?.getAttribute('data-codigo')).toBe('40196')
    await wrapper.get('[data-testid="zona-40196"]').trigger('keydown', { key: 'Home' })

    expect(wrapper.emitted('seleccionar')).toEqual([['40002'], ['40001'], ['40196'], ['40001']])
    expect(document.activeElement?.getAttribute('data-codigo')).toBe('40001')
  })

  it('marca la selección y 40194 sin depender solo del color', () => {
    const wrapper = montarLista()
    const seleccionada = wrapper.get('[data-testid="zona-40001"]')
    const sinDatos = wrapper.get('[data-testid="zona-40194"]')

    expect(seleccionada.attributes('aria-pressed')).toBe('true')
    expect(seleccionada.text()).toContain('Seleccionada')
    expect(sinDatos.text()).toContain('Sin datos')
    expect(sinDatos.text()).not.toContain('0,00')
    expect(sinDatos.find('.tachado').text()).toBe('40194')
    expect(sinDatos.find('.muestra-sin-datos').exists()).toBe(true)
  })
})
