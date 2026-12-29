<script setup lang="ts">
import { ref } from 'vue'

const botonAbrir = ref<HTMLButtonElement | null>(null)
const botonCerrar = ref<HTMLButtonElement | null>(null)
const dialogo = ref<HTMLDialogElement | null>(null)

function abrir() {
  if (dialogo.value?.open) {
    return
  }
  dialogo.value?.showModal()
  botonCerrar.value?.focus()
}

function devolverFoco() {
  botonAbrir.value?.focus()
}

function cerrar() {
  dialogo.value?.close()
  devolverFoco()
}
</script>

<template>
  <button
    ref="botonAbrir"
    class="abrir"
    type="button"
    aria-haspopup="dialog"
    aria-controls="dialogo-fuentes-datos"
    data-testid="abrir-fuentes"
    @click="abrir"
  >
    Fuentes y límites de los datos
  </button>

  <dialog
    id="dialogo-fuentes-datos"
    ref="dialogo"
    aria-labelledby="titulo-fuentes-datos"
    aria-modal="true"
    @close="devolverFoco"
    @keydown.esc.prevent="cerrar"
  >
    <div class="cabecera">
      <h2 id="titulo-fuentes-datos">Fuentes y límites de los datos</h2>
      <button
        ref="botonCerrar"
        type="button"
        data-testid="cerrar-fuentes"
        @click="cerrar"
      >
        Cerrar
      </button>
    </div>

    <section aria-labelledby="origen-fuentes-datos">
      <h3 id="origen-fuentes-datos">Origen y condiciones de uso</h3>
      <p data-testid="atribucion">Datos: Ayuntamiento de Segovia</p>
      <p>
        La descarga de los cuatro archivos fue el
        <time datetime="2026-12-29">29 de diciembre de 2026</time>:
      </p>
      <ul>
        <li>
          <a href="https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/Gasto_reducido_Union/FeatureServer/0">gasto_turistico.csv</a>:
          cifras y filtros del gasto turístico.
        </li>
        <li>
          <a href="https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/DistritosPostales/FeatureServer/0">codigos_postales.geojson</a>:
          zonas del mapa.
        </li>
        <li>
          <a href="https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/BTN_Segovia/FeatureServer/0">lugares_interes.geojson</a>:
          puntos de contexto.
        </li>
        <li>
          <a href="https://services-eu1.arcgis.com/yR4Gg2FUclmSQybl/arcgis/rest/services/limite_segovia/FeatureServer/0">limite_municipal.geojson</a>:
          encuadre municipal.
        </li>
      </ul>
    </section>

    <section aria-labelledby="limites-fuentes-datos">
      <h3 id="limites-fuentes-datos">Límites de los datos</h3>
      <ul>
        <li>
          Los datos solo cubren gasto con tarjeta extranjera
          <a href="https://aytosegovia.maps.arcgis.com/apps/dashboards/92909793f21b4bd58c97fdaaa09e4771">facilitado por Visa</a>.
          Quedan fuera el visitante nacional y el efectivo.
        </li>
        <li>
          No llegan a la calle ni al comercio: el detalle mínimo es el código postal,
          así que no se puede atribuir gasto a un monumento.
        </li>
        <li>
          «OTROS» supone 58,1 de 112,2 M€. Solo se distinguen Estados Unidos,
          Francia, México, Reino Unido y Portugal.
        </li>
        <li>
          Una subida del gasto no equivale a más visitantes: también influyen los
          precios y el uso de la tarjeta.
        </li>
      </ul>
    </section>
  </dialog>
</template>

<style scoped>
button {
  font: inherit;
}

.abrir {
  margin-top: 1.25rem;
}

dialog {
  box-sizing: border-box;
  width: min(42rem, calc(100% - 2rem));
  max-height: calc(100vh - 2rem);
  padding: 1.5rem;
  border: 1px solid #789087;
  border-radius: 0.5rem;
  color: #17352c;
  font-family: system-ui, sans-serif;
}

dialog::backdrop {
  background: rgb(0 0 0 / 45%);
}

.cabecera {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

h2,
h3,
p {
  margin-top: 0;
}

li + li {
  margin-top: 0.75rem;
}

a {
  color: inherit;
  text-underline-offset: 0.15em;
}
</style>
