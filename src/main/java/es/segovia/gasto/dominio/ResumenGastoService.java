package es.segovia.gasto.dominio;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;

public final class ResumenGastoService {

    private final List<GastoTuristico> gastos;

    public ResumenGastoService(Collection<GastoTuristico> gastos) {
        this.gastos = List.copyOf(gastos);
    }

    public ResumenGasto resumir(FiltroGasto filtro) {
        Objects.requireNonNull(filtro, "filtro");

        List<GastoTuristico> gastosSeleccionados = gastos.stream().filter(filtro::coincide).toList();
        List<GastoTuristico> gastosParaMeses = gastos.stream().filter(filtro::coincideSinPeriodo).toList();
        List<GastoTuristico> gastosParaSectores = gastos.stream().filter(filtro::coincideSinSector).toList();

        Map<String, BigDecimal> porZona = agrupar(gastosSeleccionados, GastoTuristico::codigoPostal);
        Map<CatalogoGasto.MesCatalogo, BigDecimal> porMes = agrupar(
                gastosParaMeses, gasto -> new CatalogoGasto.MesCatalogo(gasto.anio(), gasto.mes()));
        Map<String, BigDecimal> porSector = agrupar(gastosParaSectores, GastoTuristico::sector);

        List<ResumenGasto.ZonaGasto> zonas = CatalogoGasto.ZONAS.stream()
                .map(zona -> new ResumenGasto.ZonaGasto(zona, porZona.get(zona)))
                .toList();
        List<ResumenGasto.MesGasto> meses = CatalogoGasto.MESES.stream()
                .map(mes -> new ResumenGasto.MesGasto(
                        mes.anio(),
                        mes.mes(),
                        porMes.get(mes),
                        filtro.mesSeleccionado(mes.anio(), mes.mes())))
                .toList();
        List<ResumenGasto.SectorGasto> sectores = CatalogoGasto.SECTORES.stream()
                .map(sector -> new ResumenGasto.SectorGasto(
                        sector,
                        porSector.get(sector),
                        filtro.sectorSeleccionado(sector)))
                .toList();

        return new ResumenGasto(sumar(gastosSeleccionados), zonas, meses, sectores);
    }

    private static BigDecimal sumar(Collection<GastoTuristico> gastos) {
        BigDecimal total = null;
        for (GastoTuristico gasto : gastos) {
            total = total == null ? gasto.importe() : total.add(gasto.importe());
        }
        return total;
    }

    private static <K> Map<K, BigDecimal> agrupar(
            Collection<GastoTuristico> gastos,
            Function<GastoTuristico, K> clave) {
        Map<K, BigDecimal> importes = new HashMap<>();
        for (GastoTuristico gasto : gastos) {
            importes.merge(clave.apply(gasto), gasto.importe(), BigDecimal::add);
        }
        return importes;
    }
}
