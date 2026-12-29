package es.segovia.gasto.dominio;

public record FiltroGasto(Integer anio, Integer mes, String pais, String sector) {

    public FiltroGasto {
        if (anio != null && !CatalogoGasto.ANIOS.contains(anio)) {
            throw new FiltroInvalidoException("Año de gasto turístico inválido: " + anio);
        }
        if (mes != null && (mes < 1 || mes > 12)) {
            throw new FiltroInvalidoException("Mes de gasto turístico inválido: " + mes);
        }
        if (pais != null && !CatalogoGasto.PAISES.contains(pais)) {
            throw new FiltroInvalidoException("País de gasto turístico inválido: " + pais);
        }
        if (sector != null && !CatalogoGasto.SECTORES.contains(sector)) {
            throw new FiltroInvalidoException("Sector de gasto turístico inválido: " + sector);
        }
    }

    public static FiltroGasto desde(String anio, String mes, String pais, String sector) {
        return new FiltroGasto(entero(anio, "año"), entero(mes, "mes"), pais, sector);
    }

    public static FiltroGasto sinFiltros() {
        return new FiltroGasto(null, null, null, null);
    }

    public boolean coincide(GastoTuristico gasto) {
        return coincidePeriodo(gasto) && coincidePais(gasto) && coincideSector(gasto);
    }

    public boolean coincideSinPeriodo(GastoTuristico gasto) {
        return coincidePais(gasto) && coincideSector(gasto);
    }

    public boolean coincideSinSector(GastoTuristico gasto) {
        return coincidePeriodo(gasto) && coincidePais(gasto);
    }

    public boolean mesSeleccionado(int anioMes, int numeroMes) {
        return (anio == null || anio == anioMes) && (mes == null || mes == numeroMes);
    }

    public boolean sectorSeleccionado(String nombreSector) {
        return sector == null || sector.equals(nombreSector);
    }

    private boolean coincidePeriodo(GastoTuristico gasto) {
        return (anio == null || anio == gasto.anio()) && (mes == null || mes == gasto.mes());
    }

    private boolean coincidePais(GastoTuristico gasto) {
        return pais == null || pais.equals(gasto.pais());
    }

    private boolean coincideSector(GastoTuristico gasto) {
        return sector == null || sector.equals(gasto.sector());
    }

    private static Integer entero(String valor, String filtro) {
        if (valor == null) {
            return null;
        }
        if (valor.isBlank()) {
            throw new FiltroInvalidoException("El filtro " + filtro + " no puede estar vacío");
        }
        try {
            return Integer.valueOf(valor);
        } catch (NumberFormatException e) {
            throw new FiltroInvalidoException("El filtro " + filtro + " debe ser un número entero: " + valor, e);
        }
    }
}
