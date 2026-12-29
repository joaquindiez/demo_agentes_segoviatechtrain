package es.segovia.gasto.dominio;

import java.math.BigDecimal;
import java.util.Objects;

public record GastoTuristico(
        int anio,
        int mes,
        String codigoPostal,
        String sector,
        String pais,
        BigDecimal importe) {

    public GastoTuristico {
        Objects.requireNonNull(codigoPostal, "codigoPostal");
        Objects.requireNonNull(sector, "sector");
        Objects.requireNonNull(pais, "pais");
        Objects.requireNonNull(importe, "importe");
        if (codigoPostal.isBlank() || sector.isBlank() || pais.isBlank()) {
            throw new IllegalArgumentException("El gasto turístico debe tener zona, sector y país");
        }
    }

    public ClaveGasto clave() {
        return new ClaveGasto(anio, mes, codigoPostal, sector, pais);
    }

    public record ClaveGasto(int anio, int mes, String codigoPostal, String sector, String pais) {
    }
}
