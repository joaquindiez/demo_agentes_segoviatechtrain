import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import LeyendaGasto from './LeyendaGasto.vue'

function codigosSinDatos(zonas: Array<{ codigoPostal: string; importe: number | null }>) {
  return mount(LeyendaGasto, { props: { zonas } })
    .findAll('[data-testid="leyenda-sin-datos"] .tachado')
    .map((codigo) => codigo.text())
}

describe('LeyendaGasto', () => {
  it('nombra las zonas sin datos de la selección actual, no siempre 40194', () => {
    expect(codigosSinDatos([
      { codigoPostal: '40001', importe: 10 },
      { codigoPostal: '40153', importe: null },
      { codigoPostal: '40194', importe: null },
      { codigoPostal: '40195', importe: 0 },
    ])).toEqual(['40153', '40194'])
  })

  it('no muestra la entrada «Sin datos» si todas las zonas tienen gasto', () => {
    const leyenda = mount(LeyendaGasto, { props: { zonas: [{ codigoPostal: '40001', importe: 10 }] } })

    expect(leyenda.find('[data-testid="leyenda-sin-datos"]').exists()).toBe(false)
  })
})
