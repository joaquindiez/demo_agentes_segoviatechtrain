package es.segovia.gasto.dominio;

import java.math.BigDecimal;
import java.util.List;

public record ResumenGasto(
        BigDecimal total,
        List<ZonaGasto> zonas,
        List<MesGasto> meses,
        List<SectorGasto> sectores) {

    public record ZonaGasto(String codigoPostal, BigDecimal importe) {
    }

    public record MesGasto(int anio, int mes, BigDecimal importe, boolean seleccionado) {
    }

    public record SectorGasto(String sector, BigDecimal importe, boolean seleccionado) {
    }
}
