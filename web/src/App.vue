<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import FichaZona from './componentes/FichaZona.vue'
import FiltrosGasto from './componentes/FiltrosGasto.vue'
import LeyendaGasto from './componentes/LeyendaGasto.vue'
import ListaZonas from './componentes/ListaZonas.vue'
import MapaGasto from './componentes/MapaGasto.vue'
import FuentesDatos from './components/FuentesDatos.vue'
import { useFiltros } from './composables/useFiltros'
import { describirFiltros, escribirFiltros } from './dominio/filtros'
import { anadirPorcentajes, type ResumenGasto } from './dominio/gasto'
import { formatearImporte } from './dominio/formato'

const AVISO_VACIO = 'No hay registros de gasto para esta selección'

const { filtros, descartados, cambiar, restablecer } = useFiltros()
const resumen = ref<ResumenGasto>()
const seleccionada = ref('40001')
const cargando = ref(true)
const error = ref(false)
const anuncio = ref('')
let ultimaPeticion = 0

const zonas = computed(() =>
  anadirPorcentajes(resumen.value?.zonas ?? [], resumen.value?.total ?? null),
)
const zonaSeleccionada = computed(() =>
  zonas.value.find((zona) => zona.codigoPostal === seleccionada.value),
)
const totalFormateado = computed(() => formatearImporte(resumen.value?.total ?? null))

async function cargarResumen(consulta: string): Promise<void> {
  const peticion = ++ultimaPeticion
  cargando.value = true
  error.value = false
  let recibido: ResumenGasto | undefined
  try {
    const respuesta = await fetch(`/api/resumen${consulta}`)
    if (!respuesta.ok) {
      throw new Error(`La API respondió ${respuesta.status}`)
    }
    recibido = (await respuesta.json()) as ResumenGasto
  } catch {
    recibido = undefined
  }
  // Una respuesta tardía no puede sustituir a la última selección.
  if (peticion !== ultimaPeticion) return
  resumen.value = recibido
  error.value = !recibido
  cargando.value = false
}

async function actualizar(consulta: string): Promise<void> {
  anuncio.value = ''
  await cargarResumen(consulta)
  if (cargando.value || error.value) return
  const aviso = resumen.value?.total === null ? `. ${AVISO_VACIO}` : ''
  anuncio.value = `${describirFiltros(filtros.value)}. Total: ${totalFormateado.value}${aviso}`
}

void cargarResumen(escribirFiltros(filtros.value))
watch(() => escribirFiltros(filtros.value), actualizar)
</script>

<template>
  <main>
    <h1>Gasto turístico de Segovia</h1>
    <FiltrosGasto :filtros="filtros" @cambiar="cambiar" @restablecer="restablecer" />
    <p v-if="descartados.length" class="aviso" role="alert" data-testid="aviso-url">
      La dirección tenía filtros no válidos y se han descartado: {{ descartados.join(', ') }}.
    </p>
    <p class="solo-lectores" role="status" data-testid="anuncio">{{ anuncio }}</p>
    <p v-if="error" role="alert">No se pudo obtener el gasto turístico.</p>
    <p v-else-if="!resumen">Cargando el gasto turístico…</p>
    <div v-else class="resultado" :aria-busy="cargando">
      <p class="total" data-testid="total">Total: <strong>{{ totalFormateado }}</strong></p>
      <p v-if="resumen.total === null" class="aviso" data-testid="aviso-vacio">{{ AVISO_VACIO }}</p>
      <div class="contenido">
        <section class="visualizacion" aria-label="Mapa y leyenda del gasto">
          <MapaGasto :zonas="zonas" :seleccionada="seleccionada" @seleccionar="seleccionada = $event" />
          <LeyendaGasto :zonas="zonas" />
        </section>
        <aside>
          <FichaZona v-if="zonaSeleccionada" :zona="zonaSeleccionada" />
          <ListaZonas :zonas="zonas" :seleccionada="seleccionada" @seleccionar="seleccionada = $event" />
        </aside>
      </div>
    </div>
    <FuentesDatos />
  </main>
</template>

<style scoped>
main {
  max-width: 80rem;
  margin: 2rem auto;
  padding: 0 1.5rem;
  font-family: system-ui, sans-serif;
  color: #17352c;
}

h1 {
  margin-bottom: 0.75rem;
  font-size: 1.8rem;
}

.total {
  font-size: 1.15rem;
}

.total strong {
  font-size: 1.4em;
  font-variant-numeric: tabular-nums;
}

.aviso {
  padding: 0.65rem 0.85rem;
  border-left: 0.25rem solid #b45309;
  background: #fef3c7;
}

.resultado[aria-busy='true'] {
  opacity: 0.6;
}

.solo-lectores {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.contenido {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(19rem, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.visualizacion {
  min-width: 0;
}

@media (max-width: 55rem) {
  .contenido {
    grid-template-columns: 1fr;
  }
}
</style>
