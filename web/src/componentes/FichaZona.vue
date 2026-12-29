<script setup lang="ts">
import { computed } from 'vue'
import type { ZonaConPorcentaje } from '../dominio/gasto'
import { formatearImporte, formatearPorcentaje } from '../dominio/formato'

const props = defineProps<{ zona: ZonaConPorcentaje }>()
const sinDatos = computed(() => props.zona.importe === null)
</script>

<template>
  <section class="ficha" :class="{ 'ficha-sin-datos': sinDatos }" aria-live="polite" data-testid="ficha-zona">
    <h2>
      Zona
      <span v-if="sinDatos" class="muestra muestra-sin-datos" aria-hidden="true"></span>
      <span :class="{ tachado: sinDatos }">{{ zona.codigoPostal }}</span>
    </h2>
    <dl>
      <div>
        <dt>Importe</dt>
        <dd data-testid="ficha-importe">{{ formatearImporte(zona.importe) }}</dd>
      </div>
      <div>
        <dt>Peso sobre el total</dt>
        <dd data-testid="ficha-porcentaje">{{ formatearPorcentaje(zona.porcentaje) }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.ficha {
  padding: 1rem;
  border: 1px solid #cbd5d0;
  border-radius: 0.5rem;
  background: #fff;
}

.ficha-sin-datos {
  border-style: dashed;
}

h2 {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}

dl,
dd {
  margin: 0;
}

dl > div + div {
  margin-top: 0.65rem;
}

dt {
  color: #52645d;
  font-size: 0.85rem;
}

dd {
  font-weight: 700;
}

.muestra {
  display: inline-block;
  width: 1.2rem;
  height: 1.2rem;
  border: 1px solid #64748b;
}

.muestra-sin-datos {
  background: repeating-linear-gradient(135deg, #f1f5f9 0 4px, #475569 4px 6px);
}

.tachado {
  text-decoration: line-through;
}
</style>
