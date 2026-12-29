import { onBeforeUnmount, onMounted, ref } from 'vue'
import { escribirFiltros, leerFiltros, SIN_FILTROS, type Filtros } from '../dominio/filtros'

/** Única fuente de la selección de filtros, sincronizada con la dirección y el historial. */
export function useFiltros() {
  const filtros = ref<Filtros>({ ...SIN_FILTROS })
  const descartados = ref<string[]>([])

  function leerDireccion(): void {
    const lectura = leerFiltros(location.search)
    filtros.value = lectura.filtros
    descartados.value = lectura.descartados
    const consulta = escribirFiltros(lectura.filtros)
    if (consulta !== location.search) {
      history.replaceState(history.state, '', direccionCon(consulta))
    }
  }

  /** Cambia uno o varios filtros en un solo paso del historial. */
  function cambiar(cambios: Partial<Filtros>): void {
    const nuevos = { ...filtros.value, ...cambios }
    const consulta = escribirFiltros(nuevos)
    descartados.value = []
    if (consulta === escribirFiltros(filtros.value)) return
    filtros.value = nuevos
    history.pushState(null, '', direccionCon(consulta))
  }

  function restablecer(): void {
    cambiar(SIN_FILTROS)
  }

  leerDireccion()
  onMounted(() => addEventListener('popstate', leerDireccion))
  onBeforeUnmount(() => removeEventListener('popstate', leerDireccion))

  return { filtros, descartados, cambiar, restablecer }
}

function direccionCon(consulta: string): string {
  return location.pathname + consulta + location.hash
}
