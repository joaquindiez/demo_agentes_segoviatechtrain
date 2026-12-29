export type NombreFiltro = 'anio' | 'mes' | 'pais' | 'sector'
export type Filtros = Record<NombreFiltro, string | null>

export const SIN_FILTROS: Readonly<Filtros> = { anio: null, mes: null, pais: null, sector: null }

/** Valores admitidos por la API, en el orden en que se ofrecen. */
export const VALORES: Record<NombreFiltro, readonly string[]> = {
  anio: ['2022', '2023', '2024'],
  mes: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'],
  pais: ['FRANCE', 'MEXICO', 'PORTUGAL', 'UNITED KINGDOM', 'UNITED STATES OF AMERICA', 'OTROS'],
  sector: [
    'ALIMENTACIÓN Y SUPERMERCADOS',
    'ALOJAMIENTO',
    'COMBUSTIBLE',
    'COMPRAS Y BIENES DE CONSUMO',
    'HOGAR Y MEJORAS DOMÉSTICAS',
    'MODA',
    'OCIO',
    'RESTAURANTES',
    'SERVICIOS PÚBLICOS',
    'TRANSPORTE',
    'OTROS',
  ],
}

export const TITULOS: Record<NombreFiltro, string> = {
  anio: 'Año',
  mes: 'Mes',
  pais: 'País',
  sector: 'Sector',
}

const NOMBRES = Object.keys(TITULOS) as NombreFiltro[]
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]
const PAISES: Record<string, string> = {
  FRANCE: 'Francia',
  MEXICO: 'México',
  PORTUGAL: 'Portugal',
  'UNITED KINGDOM': 'Reino Unido',
  'UNITED STATES OF AMERICA': 'Estados Unidos',
  OTROS: 'Otros',
}

export function leerFiltros(consulta: string): { filtros: Filtros; descartados: string[] } {
  const parametros = new URLSearchParams(consulta)
  const filtros: Filtros = { ...SIN_FILTROS }
  const descartados: string[] = []
  for (const nombre of NOMBRES) {
    for (const valor of parametros.getAll(nombre)) {
      if (filtros[nombre] === null && VALORES[nombre].includes(valor)) {
        filtros[nombre] = valor
      } else {
        descartados.push(`${TITULOS[nombre].toLowerCase()} «${valor}»`)
      }
    }
  }
  return { filtros, descartados }
}

/** Devuelve la consulta con «?», o una cadena vacía si no hay filtros. */
export function escribirFiltros(filtros: Filtros): string {
  const parametros = new URLSearchParams()
  for (const nombre of NOMBRES) {
    const valor = filtros[nombre]
    if (valor !== null) parametros.set(nombre, valor)
  }
  const consulta = parametros.toString()
  return consulta && `?${consulta}`
}

export function etiquetaFiltro(nombre: NombreFiltro, valor: string, filtros: Filtros): string {
  switch (nombre) {
    case 'anio':
      return valor
    case 'mes': {
      const mes = MESES[Number(valor) - 1]!
      return filtros.anio === null ? `${mes} (todos los años)` : mes
    }
    case 'pais':
      return PAISES[valor]!
    case 'sector':
      return valor.charAt(0) + valor.slice(1).toLowerCase()
  }
}

export function describirFiltros(filtros: Filtros): string {
  const partes = NOMBRES.flatMap((nombre) => {
    const valor = filtros[nombre]
    return valor === null ? [] : [`${TITULOS[nombre]}: ${etiquetaFiltro(nombre, valor, filtros)}`]
  })
  return partes.join('; ') || 'Sin filtros'
}
