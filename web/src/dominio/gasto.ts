export interface ZonaGasto {
  codigoPostal: string
  importe: number | null
}

export interface ResumenGasto {
  total: number | null
  zonas: ZonaGasto[]
}

export interface ZonaConPorcentaje extends ZonaGasto {
  porcentaje: number | null
}

export function porcentajeSobreTotal(importe: number | null, total: number | null): number | null {
  if (importe === null || total === null || total <= 0) {
    return null
  }
  return (importe / total) * 100
}

export function anadirPorcentajes(zonas: ZonaGasto[], total: number | null): ZonaConPorcentaje[] {
  return zonas.map((zona) => ({
    ...zona,
    porcentaje: porcentajeSobreTotal(zona.importe, total),
  }))
}

export function rangoDeImportes(zonas: ZonaGasto[]): { minimo: number; maximo: number } | null {
  const importes = zonas
    .map((zona) => zona.importe)
    .filter((importe): importe is number => importe !== null)

  if (importes.length === 0) {
    return null
  }
  return {
    minimo: Math.min(...importes),
    maximo: Math.max(...importes),
  }
}
