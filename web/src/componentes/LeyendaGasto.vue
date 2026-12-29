<script setup lang="ts">
import { computed } from 'vue'
import { rangoDeImportes, type ZonaGasto } from '../dominio/gasto'
import { formatearImporte } from '../dominio/formato'
import { COLORES_GASTO } from '../mapa/estiloMapa'

const props = defineProps<{ zonas: ZonaGasto[] }>()
const rango = computed(() => rangoDeImportes(props.zonas))
const sinDatos = computed(() => props.zonas.filter((zona) => zona.importe === null))
const gradiente = `linear-gradient(to right, ${COLORES_GASTO.join(', ')})`
</script>

<template>
  <section class="leyenda" aria-label="Leyenda del gasto por zona">
    <h2>Leyenda</h2>
    <template v-if="rango">
      <div class="gradiente" :style="{ background: gradiente }" role="img" aria-label="De menor a mayor gasto"></div>
      <div class="extremos">
        <span>Menor gasto<br /><strong>{{ formatearImporte(rango.minimo) }}</strong></span>
        <span>Mayor gasto<br /><strong>{{ formatearImporte(rango.maximo) }}</strong></span>
      </div>
    </template>
    <p v-else>Sin importes para colorear.</p>
    <p v-if="sinDatos.length" class="sin-datos" data-testid="leyenda-sin-datos">
      <span class="muestra-sin-datos" aria-hidden="true"></span>
      <span v-for="zona in sinDatos" :key="zona.codigoPostal" class="tachado">{{ zona.codigoPostal }}</span>
      <strong>Sin datos</strong>
    </p>
  </section>
</template>

<style scoped>
.leyenda {
  margin-top: 0.75rem;
  font-size: 0.85rem;
}

h2 {
  margin: 0 0 0.4rem;
  font-size: 0.95rem;
}

.gradiente {
  height: 0.85rem;
  border: 1px solid #94a3b8;
  border-radius: 0.2rem;
}

.extremos {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.25rem;
}

.extremos span:last-child {
  text-align: right;
}

.sin-datos {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
  margin: 0.65rem 0 0;
}

.muestra-sin-datos {
  display: inline-block;
  width: 1.5rem;
  height: 1rem;
  border: 1px solid #64748b;
  background: repeating-linear-gradient(135deg, #f1f5f9 0 4px, #475569 4px 6px);
}

.tachado {
  text-decoration: line-through;
}
</style>
