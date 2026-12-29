<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Map, NavigationControl, setWorkerUrl } from 'maplibre-gl'
import urlTrabajadorMapLibre from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import type {
  FilterSpecification,
  GeoJSONSource,
  Map as MapaMapLibre,
  MapLayerMouseEvent,
} from 'maplibre-gl'
import type { ZonaConPorcentaje } from '../dominio/gasto'
import {
  datosZonasParaMapa,
  ENCUADRE_MUNICIPAL,
  geometriaMunicipal,
} from '../mapa/datosMapa'
import { crearPatronSinDatos, expresionColorGasto, PATRON_SIN_DATOS } from '../mapa/estiloMapa'

const props = defineProps<{
  zonas: ZonaConPorcentaje[]
  seleccionada: string
}>()
const emit = defineEmits<{ seleccionar: [codigoPostal: string] }>()
const contenedor = ref<HTMLElement>()
let mapa: MapaMapLibre | undefined
let capasListas = false
let movidoPorLaPersona = false

const OPCIONES_ENCUADRE = { padding: 24, duration: 0 }
const capasInteractivas = ['zonas-con-gasto', 'zona-sin-datos'] as const

onMounted(() => {
  if (!contenedor.value) {
    return
  }
  setWorkerUrl(urlTrabajadorMapLibre)
  mapa = new Map({
    container: contenedor.value,
    style: {
      version: 8,
      sources: {},
      layers: [
        {
          id: 'fondo',
          type: 'background',
          paint: { 'background-color': '#f4f1e8' },
        },
      ],
    },
    bounds: ENCUADRE_MUNICIPAL,
    fitBoundsOptions: OPCIONES_ENCUADRE,
    attributionControl: false,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
  })
  mapa.addControl(new NavigationControl({ showCompass: false }), 'top-right')
  mapa.getCanvas().setAttribute('role', 'img')
  mapa.getCanvas().setAttribute(
    'aria-label',
    'Mapa del gasto por código postal. La lista de zonas ofrece la misma selección con teclado.',
  )
  mapa.on('load', prepararCapas)
})

watch(
  () => [props.zonas, props.seleccionada],
  () => actualizarDatos(),
)

onBeforeUnmount(() => {
  mapa?.remove()
})

function prepararCapas(): void {
  if (!mapa || capasListas) {
    return
  }
  mapa.addSource('zonas', {
    type: 'geojson',
    data: datosZonasParaMapa(props.zonas, props.seleccionada),
  })
  mapa.addSource('municipio', {
    type: 'geojson',
    data: geometriaMunicipal,
  })
  mapa.addImage(PATRON_SIN_DATOS, crearPatronSinDatos())

  mapa.addLayer({
    id: 'zonas-con-gasto',
    type: 'fill',
    source: 'zonas',
    filter: ['!=', ['get', 'importe'], null] as FilterSpecification,
    paint: {
      'fill-color': expresionColorGasto(props.zonas),
      'fill-opacity': 1,
    },
  })
  mapa.addLayer({
    id: 'zona-sin-datos',
    type: 'fill',
    source: 'zonas',
    filter: ['==', ['get', 'importe'], null] as FilterSpecification,
    paint: {
      'fill-pattern': PATRON_SIN_DATOS,
      'fill-opacity': 1,
    },
  })
  mapa.addLayer({
    id: 'bordes-zonas',
    type: 'line',
    source: 'zonas',
    paint: {
      'line-color': '#365c50',
      'line-width': 1,
    },
  })
  mapa.addLayer({
    id: 'zona-seleccionada',
    type: 'line',
    source: 'zonas',
    filter: ['==', ['get', 'seleccionada'], true] as FilterSpecification,
    paint: {
      'line-color': '#111827',
      'line-width': 4,
      'line-dasharray': [2, 1],
    },
  })
  mapa.addLayer({
    id: 'limite-municipal',
    type: 'line',
    source: 'municipio',
    paint: {
      'line-color': '#17352c',
      'line-width': 2,
    },
  })
  encuadrarMunicipio()
  mapa.on('movestart', (evento) => {
    // Solo los gestos, el teclado y los botones de zoom incluyen el evento original.
    if (evento.originalEvent) movidoPorLaPersona = true
  })
  mapa.on('resize', () => {
    if (!movidoPorLaPersona) encuadrarMunicipio()
  })

  capasInteractivas.forEach((capa) => {
    mapa?.on('click', capa, seleccionarDesdeMapa)
    mapa?.on('mouseenter', capa, () => {
      if (mapa) mapa.getCanvas().style.cursor = 'pointer'
    })
    mapa?.on('mouseleave', capa, () => {
      if (mapa) mapa.getCanvas().style.cursor = ''
    })
  })
  capasListas = true
}

function encuadrarMunicipio(): void {
  mapa?.fitBounds(ENCUADRE_MUNICIPAL, OPCIONES_ENCUADRE)
}

function actualizarDatos(): void {
  if (!mapa || !capasListas) {
    return
  }
  const fuente = mapa.getSource('zonas') as GeoJSONSource | undefined
  fuente?.setData(datosZonasParaMapa(props.zonas, props.seleccionada))
  mapa.setPaintProperty('zonas-con-gasto', 'fill-color', expresionColorGasto(props.zonas))
}

function seleccionarDesdeMapa(evento: MapLayerMouseEvent): void {
  const codigoPostal = evento.features?.[0]?.properties?.['COD_POSTAL']
  if (typeof codigoPostal === 'string') {
    emit('seleccionar', codigoPostal)
  }
}
</script>

<template>
  <div ref="contenedor" class="mapa" data-testid="mapa-gasto"></div>
</template>

<style scoped>
.mapa {
  min-height: 32rem;
  border: 1px solid #cbd5d0;
  border-radius: 0.5rem;
  overflow: hidden;
}

@media (max-width: 40rem) {
  .mapa {
    min-height: 24rem;
  }
}
</style>
