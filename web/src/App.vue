<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import FuentesDatos from './components/FuentesDatos.vue'

interface ResumenGasto {
  total: number | null
}

const total = ref<number | null>(null)
const cargando = ref(true)
const error = ref(false)

const totalFormateado = computed(() => {
  if (total.value === null) {
    return 'Sin datos'
  }
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(total.value)
})

onMounted(async () => {
  try {
    const respuesta = await fetch('/api/resumen')
    if (!respuesta.ok) {
      throw new Error(`La API respondió ${respuesta.status}`)
    }
    const resumen: ResumenGasto = await respuesta.json()
    total.value = resumen.total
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
    <p v-if="cargando">Cargando el total…</p>
    <p v-else-if="error" role="alert">No se pudo obtener el gasto turístico.</p>
    <p v-else data-testid="total">Total: <strong>{{ totalFormateado }}</strong></p>
    <FuentesDatos />
  </main>
</template>

<style scoped>
main {
  max-width: 48rem;
  margin: 4rem auto;
  padding: 0 1.5rem;
  font-family: system-ui, sans-serif;
  color: #17352c;
}

strong {
  font-size: 1.5em;
}
</style>
