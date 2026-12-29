const formatoImporte = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
})

const formatoPorcentaje = new Intl.NumberFormat('es-ES', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatearImporte(importe: number | null): string {
  return importe === null ? 'Sin datos' : formatoImporte.format(importe)
}

export function formatearPorcentaje(porcentaje: number | null): string {
  return porcentaje === null ? 'Sin datos' : formatoPorcentaje.format(porcentaje / 100)
}
