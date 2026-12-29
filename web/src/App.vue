<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FichaZona from './componentes/FichaZona.vue'
import LeyendaGasto from './componentes/LeyendaGasto.vue'
import ListaZonas from './componentes/ListaZonas.vue'
import MapaGasto from './componentes/MapaGasto.vue'
import FuentesDatos from './components/FuentesDatos.vue'
import { anadirPorcentajes, type ResumenGasto } from './dominio/gasto'
import { formatearImporte } from './dominio/formato'

const resumen = ref<ResumenGasto>()
const seleccionada = ref('40001')
const cargando = ref(true)
const error = ref(false)

const zonas = computed(() =>
  anadirPorcentajes(resumen.value?.zonas ?? [], resumen.value?.total ?? null),
)
const zonaSeleccionada = computed(() =>
  zonas.value.find((zona) => zona.codigoPostal === seleccionada.value),
)
const totalFormateado = computed(() => formatearImporte(resumen.value?.total ?? null))

onMounted(async () => {
  try {
    const respuesta = await fetch('/api/resumen')
    if (!respuesta.ok) {
      throw new Error(`La API respondió ${respuesta.status}`)
    }
    resumen.value = (await respuesta.json()) as ResumenGasto
  } catch {
    error.value = true
  } finally {
    cargando.value = false
  }
})
</script>

<template>
  <main>
    <h1>Gasto turístico de Segovia</h1>
    <p v-if="cargando">Cargando el gasto turístico…</p>
    <p v-else-if="error" role="alert">No se pudo obtener el gasto turístico.</p>
    <template v-else>
      <p class="total" data-testid="total">Total: <strong>{{ totalFormateado }}</strong></p>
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
    </template>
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
