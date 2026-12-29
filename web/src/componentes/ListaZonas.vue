<script setup lang="ts">
import { ref } from 'vue'
import type { ZonaConPorcentaje } from '../dominio/gasto'
import { formatearImporte, formatearPorcentaje } from '../dominio/formato'

const props = defineProps<{
  zonas: ZonaConPorcentaje[]
  seleccionada: string
}>()
const emit = defineEmits<{ seleccionar: [codigoPostal: string] }>()
const lista = ref<HTMLElement>()

function manejarTeclado(evento: KeyboardEvent, indice: number): void {
  if (evento.key === 'Enter' || evento.key === ' ') {
    evento.preventDefault()
    const zona = props.zonas[indice]
    if (zona) {
      emit('seleccionar', zona.codigoPostal)
    }
    return
  }

  let destino: number | undefined
  if (evento.key === 'ArrowDown') {
    destino = (indice + 1) % props.zonas.length
  } else if (evento.key === 'ArrowUp') {
    destino = (indice - 1 + props.zonas.length) % props.zonas.length
  } else if (evento.key === 'Home') {
    destino = 0
  } else if (evento.key === 'End') {
    destino = props.zonas.length - 1
  } else {
    return
  }

  evento.preventDefault()
  const zona = props.zonas[destino]
  if (zona) {
    emit('seleccionar', zona.codigoPostal)
    lista.value
      ?.querySelectorAll<HTMLButtonElement>('button[data-codigo]')
      [destino]?.focus()
  }
}
</script>

<template>
  <section class="lista-zonas" aria-labelledby="titulo-zonas">
    <h2 id="titulo-zonas">Zonas</h2>
    <p class="ayuda">Tabulador para recorrer; flechas, Inicio o Fin para seleccionar.</p>
    <ul ref="lista">
      <li v-for="(zona, indice) in zonas" :key="zona.codigoPostal">
        <button
          type="button"
          :data-codigo="zona.codigoPostal"
          :data-testid="`zona-${zona.codigoPostal}`"
          :aria-pressed="seleccionada === zona.codigoPostal"
          :aria-label="`${zona.codigoPostal}: ${formatearImporte(zona.importe)}, ${formatearPorcentaje(zona.porcentaje)}`"
          @click="emit('seleccionar', zona.codigoPostal)"
          @keydown="manejarTeclado($event, indice)"
        >
          <span class="codigo">
            <span v-if="zona.importe === null" class="muestra-sin-datos" aria-hidden="true"></span>
            <span :class="{ tachado: zona.importe === null }">{{ zona.codigoPostal }}</span>
          </span>
          <span class="valor">{{ formatearImporte(zona.importe) }}</span>
          <span class="porcentaje">{{ formatearPorcentaje(zona.porcentaje) }}</span>
          <span v-if="seleccionada === zona.codigoPostal" class="estado">Seleccionada</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h2 {
  margin: 1rem 0 0.25rem;
  font-size: 1.1rem;
}

.ayuda {
  margin: 0 0 0.5rem;
  color: #52645d;
  font-size: 0.8rem;
}

ul {
  max-height: 25rem;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  border: 1px solid #cbd5d0;
  border-radius: 0.5rem;
}

li + li {
  border-top: 1px solid #e2e8f0;
}

button {
  display: grid;
  grid-template-columns: 4.5rem 1fr auto;
  gap: 0.2rem 0.5rem;
  width: 100%;
  padding: 0.55rem 0.65rem;
  border: 0;
  background: #fff;
  color: #17352c;
  text-align: left;
  cursor: pointer;
}

button:hover {
  background: #f1f5f9;
}

button[aria-pressed='true'] {
  background: #e2e8f0;
  box-shadow: inset 0.25rem 0 #17352c;
}

button:focus-visible {
  position: relative;
  outline: 3px solid #1d4ed8;
  outline-offset: -3px;
}

.codigo {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-weight: 700;
}

.valor,
.porcentaje {
  font-variant-numeric: tabular-nums;
}

.valor {
  text-align: right;
}

.porcentaje {
  color: #52645d;
  text-align: right;
}

.estado {
  grid-column: 2 / -1;
  font-size: 0.75rem;
  font-weight: 700;
}

.muestra-sin-datos {
  display: inline-block;
  width: 0.9rem;
  height: 0.9rem;
  border: 1px solid #64748b;
  background: repeating-linear-gradient(135deg, #f1f5f9 0 3px, #475569 3px 5px);
}

.tachado {
  text-decoration: line-through;
}

@media (max-width: 40rem) {
  button {
    grid-template-columns: 4rem 1fr;
  }

  .porcentaje {
    grid-column: 2;
    text-align: right;
  }

  .estado {
    grid-column: 2;
  }
}
</style>
