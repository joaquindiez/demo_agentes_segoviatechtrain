<script setup lang="ts">
import { etiquetaFiltro, TITULOS, VALORES, type Filtros, type NombreFiltro } from '../dominio/filtros'

defineProps<{ filtros: Filtros }>()
const emit = defineEmits<{ cambiar: [cambios: Partial<Filtros>]; restablecer: [] }>()

const SELECTORES: Array<{ nombre: NombreFiltro; todos: string }> = [
  { nombre: 'anio', todos: 'Todos los años' },
  { nombre: 'mes', todos: 'Todos los meses' },
  { nombre: 'pais', todos: 'Todos los países' },
  { nombre: 'sector', todos: 'Todos los sectores' },
]

function elegir(nombre: NombreFiltro, evento: Event): void {
  emit('cambiar', { [nombre]: (evento.target as HTMLSelectElement).value || null })
}
</script>

<template>
  <div class="filtros" role="group" aria-label="Filtros">
    <label v-for="{ nombre, todos } in SELECTORES" :key="nombre">
      {{ TITULOS[nombre] }}
      <select
        :data-testid="`filtro-${nombre}`"
        :value="filtros[nombre] ?? ''"
        @change="elegir(nombre, $event)"
      >
        <option value="">{{ todos }}</option>
        <option v-for="valor in VALORES[nombre]" :key="valor" :value="valor">
          {{ etiquetaFiltro(nombre, valor, filtros) }}
        </option>
      </select>
    </label>
    <button type="button" data-testid="restablecer" @click="emit('restablecer')">
      Restablecer filtros
    </button>
  </div>
</template>

<style scoped>
.filtros {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
}

label {
  display: grid;
  gap: 0.25rem;
  min-width: 0;
  font-size: 0.85rem;
  font-weight: 700;
}

select,
button {
  max-width: 100%;
  min-height: 2.25rem;
  font: inherit;
  font-size: 1rem;
  font-weight: 400;
}

select:focus-visible,
button:focus-visible {
  outline: 3px solid #1d4ed8;
  outline-offset: 2px;
}
</style>
