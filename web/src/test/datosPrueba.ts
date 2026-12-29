import { anadirPorcentajes, type ResumenGasto } from '../dominio/gasto'

export const resumenPrueba: ResumenGasto = {
  total: 112196917.81,
  zonas: [
    { codigoPostal: '40001', importe: 71351772.83 },
    { codigoPostal: '40002', importe: 9000000 },
    { codigoPostal: '40003', importe: 8000000 },
    { codigoPostal: '40004', importe: 7000000 },
    { codigoPostal: '40005', importe: 6000000 },
    { codigoPostal: '40006', importe: 5000000 },
    { codigoPostal: '40153', importe: 4000000 },
    { codigoPostal: '40154', importe: 3000000 },
    { codigoPostal: '40194', importe: null },
    { codigoPostal: '40195', importe: 2000000 },
    { codigoPostal: '40196', importe: 1000000 },
  ],
}

export const zonasConPorcentajePrueba = () =>
  anadirPorcentajes(resumenPrueba.zonas, resumenPrueba.total)
