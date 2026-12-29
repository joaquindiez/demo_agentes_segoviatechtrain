package es.segovia.gasto.dominio;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Objects;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ResumenGastoServiceTest {

    private static final ResumenGastoService DATOS_REALES = new ResumenGastoService(cargarDatosReales());

    @Test
    void totalSinFiltrosEsElImporteDeReferencia() {
        ResumenGasto resumen = DATOS_REALES.resumir(FiltroGasto.sinFiltros());

        assertImporte("112196917.81", resumen.total());
    }

    @Test
    void totalesAnualesCoincidenConLasCifrasDeNegocio() {
        assertImporte("27891338.55", DATOS_REALES.resumir(new FiltroGasto(2022, null, null, null)).total());
        assertImporte("37480571.72", DATOS_REALES.resumir(new FiltroGasto(2023, null, null, null)).total());
        assertImporte("46825007.54", DATOS_REALES.resumir(new FiltroGasto(2024, null, null, null)).total());
    }

    @Test
    void zonaRestaurantesYZonaSinGastoTienenLosImportesDeReferencia() {
        ResumenGasto resumen = DATOS_REALES.resumir(FiltroGasto.sinFiltros());

        assertImporte("71351772.83", importeZona(resumen, "40001"));
        assertImporte("47027989.57", importeSector(resumen, "RESTAURANTES"));
        assertNull(importeZona(resumen, "40194"));
    }

    @Test
    void filtrosCombinadosMantienenLaCoherenciaDeTodaLaRespuesta() {
        List<FiltroGasto> filtros = List.of(
                FiltroGasto.sinFiltros(),
                new FiltroGasto(2022, null, null, null),
                new FiltroGasto(null, 5, null, null),
                new FiltroGasto(2023, 7, "FRANCE", "RESTAURANTES"),
                new FiltroGasto(2024, null, "OTROS", "ALOJAMIENTO"),
                new FiltroGasto(null, 12, "MEXICO", "MODA"),
                new FiltroGasto(2022, 3, "MEXICO", "SERVICIOS PÚBLICOS"));

        for (FiltroGasto filtro : filtros) {
            ResumenGasto resumen = DATOS_REALES.resumir(filtro);
            assertCoherente(resumen, filtro);
        }
    }

    @Test
    void mesSinAnioSumaEseMesDeLosTresAnios() {
        ResumenGastoService servicio = new ResumenGastoService(List.of(
                gasto(2022, 1, "FRANCE", "RESTAURANTES", "10.00"),
                gasto(2022, 2, "FRANCE", "RESTAURANTES", "100.00"),
                gasto(2023, 1, "FRANCE", "RESTAURANTES", "20.00"),
                gasto(2023, 2, "FRANCE", "RESTAURANTES", "200.00"),
                gasto(2024, 1, "FRANCE", "RESTAURANTES", "30.00"),
                gasto(2024, 2, "FRANCE", "RESTAURANTES", "300.00")));

        ResumenGasto resumen = servicio.resumir(new FiltroGasto(null, 1, null, null));

        assertImporte("60.00", resumen.total());
        assertImporte("60.00", sumaMesesSeleccionados(resumen));
        assertEquals(3, resumen.meses().stream().filter(ResumenGasto.MesGasto::seleccionado).count());
        assertImporte("100.00", importeMes(resumen, 2022, 2));
        assertImporte("200.00", importeMes(resumen, 2023, 2));
        assertImporte("300.00", importeMes(resumen, 2024, 2));
        assertCoherente(resumen, new FiltroGasto(null, 1, null, null));
    }

    @Test
    void seriesIgnoranSoloLosFiltrosIndicadosPorNegocio() {
        ResumenGastoService servicio = new ResumenGastoService(List.of(
                gasto(2022, 1, "FRANCE", "RESTAURANTES", "10.00"),
                gasto(2023, 1, "FRANCE", "RESTAURANTES", "20.00"),
                gasto(2023, 1, "MEXICO", "RESTAURANTES", "200.00"),
                gasto(2023, 2, "FRANCE", "RESTAURANTES", "30.00"),
                gasto(2023, 1, "FRANCE", "ALOJAMIENTO", "40.00")));
        FiltroGasto filtro = new FiltroGasto(2023, 1, "FRANCE", "RESTAURANTES");

        ResumenGasto resumen = servicio.resumir(filtro);

        assertImporte("20.00", resumen.total());
        assertImporte("10.00", importeMes(resumen, 2022, 1));
        assertImporte("20.00", importeMes(resumen, 2023, 1));
        assertImporte("30.00", importeMes(resumen, 2023, 2));
        assertImporte("20.00", importeSector(resumen, "RESTAURANTES"));
        assertImporte("40.00", importeSector(resumen, "ALOJAMIENTO"));
        assertNull(importeSector(resumen, "MODA"));
        assertCoherente(resumen, filtro);
    }

    @Test
    void ausenciaDeGastoEsNullYUnImporteRegistradoDeCeroEsCero() {
        ResumenGastoService servicio = new ResumenGastoService(List.of(
                gasto(2022, 1, "FRANCE", "RESTAURANTES", "0.00")));
        FiltroGasto conCero = new FiltroGasto(2022, 1, "FRANCE", "RESTAURANTES");

        ResumenGasto resumenCero = servicio.resumir(conCero);

        assertImporte("0.00", resumenCero.total());
        assertImporte("0.00", importeZona(resumenCero, "40001"));
        assertImporte("0.00", importeMes(resumenCero, 2022, 1));
        assertImporte("0.00", importeSector(resumenCero, "RESTAURANTES"));
        assertNull(importeZona(resumenCero, "40002"));

        FiltroGasto sinDatos = new FiltroGasto(2023, 1, "FRANCE", "RESTAURANTES");
        ResumenGasto resumenSinDatos = servicio.resumir(sinDatos);
        assertNull(resumenSinDatos.total());
        assertNull(importeMes(resumenSinDatos, 2023, 1));
        assertNull(importeSector(resumenSinDatos, "RESTAURANTES"));
        assertTrue(resumenSinDatos.zonas().stream().allMatch(zona -> zona.importe() == null));
        assertCoherente(resumenSinDatos, sinDatos);
    }

    private static void assertCoherente(ResumenGasto resumen, FiltroGasto filtro) {
        assertEquals(11, resumen.zonas().size());
        assertEquals(36, resumen.meses().size());
        assertEquals(11, resumen.sectores().size());
        assertImporteNullable(resumen.total(), sumaZonas(resumen));
        assertImporteNullable(resumen.total(), sumaMesesSeleccionados(resumen));
        assertImporteNullable(resumen.total(), sumaSectoresSeleccionados(resumen));

        long mesesSeleccionados = resumen.meses().stream().filter(ResumenGasto.MesGasto::seleccionado).count();
        long mesesEsperados = (filtro.anio() == null ? 3L : 1L) * (filtro.mes() == null ? 12L : 1L);
        assertEquals(mesesEsperados, mesesSeleccionados);
        if (filtro.sector() == null) {
            assertTrue(resumen.sectores().stream().allMatch(ResumenGasto.SectorGasto::seleccionado));
        } else {
            assertEquals(1, resumen.sectores().stream().filter(ResumenGasto.SectorGasto::seleccionado).count());
            assertTrue(resumen.sectores().stream()
                    .filter(ResumenGasto.SectorGasto::seleccionado)
                    .allMatch(sector -> sector.sector().equals(filtro.sector())));
        }
    }

    private static BigDecimal sumaZonas(ResumenGasto resumen) {
        return resumen.zonas().stream()
                .map(ResumenGasto.ZonaGasto::importe)
                .filter(Objects::nonNull)
                .reduce(null, ResumenGastoServiceTest::sumar, ResumenGastoServiceTest::sumar);
    }

    private static BigDecimal sumaMesesSeleccionados(ResumenGasto resumen) {
        return resumen.meses().stream()
                .filter(ResumenGasto.MesGasto::seleccionado)
                .map(ResumenGasto.MesGasto::importe)
                .filter(Objects::nonNull)
                .reduce(null, ResumenGastoServiceTest::sumar, ResumenGastoServiceTest::sumar);
    }

    private static BigDecimal sumaSectoresSeleccionados(ResumenGasto resumen) {
        return resumen.sectores().stream()
                .filter(ResumenGasto.SectorGasto::seleccionado)
                .map(ResumenGasto.SectorGasto::importe)
                .filter(Objects::nonNull)
                .reduce(null, ResumenGastoServiceTest::sumar, ResumenGastoServiceTest::sumar);
    }

    private static BigDecimal sumar(BigDecimal uno, BigDecimal otro) {
        if (uno == null) {
            return otro;
        }
        if (otro == null) {
            return uno;
        }
        return uno.add(otro);
    }

    private static BigDecimal importeZona(ResumenGasto resumen, String codigoPostal) {
        return resumen.zonas().stream()
                .filter(zona -> zona.codigoPostal().equals(codigoPostal))
                .findFirst()
                .orElseThrow()
                .importe();
    }

    private static BigDecimal importeMes(ResumenGasto resumen, int anio, int mes) {
        return resumen.meses().stream()
                .filter(valor -> valor.anio() == anio && valor.mes() == mes)
                .findFirst()
                .orElseThrow()
                .importe();
    }

    private static BigDecimal importeSector(ResumenGasto resumen, String sector) {
        return resumen.sectores().stream()
                .filter(valor -> valor.sector().equals(sector))
                .findFirst()
                .orElseThrow()
                .importe();
    }

    private static void assertImporte(String esperado, BigDecimal actual) {
        assertNotNull(actual);
        assertEquals(0, new BigDecimal(esperado).compareTo(actual),
                () -> "Se esperaba " + esperado + " pero fue " + actual);
    }

    private static void assertImporteNullable(BigDecimal esperado, BigDecimal actual) {
        if (esperado == null) {
            assertNull(actual);
        } else {
            assertNotNull(actual);
            assertEquals(0, esperado.compareTo(actual),
                    () -> "Se esperaba " + esperado + " pero fue " + actual);
        }
    }

    private static GastoTuristico gasto(int anio, int mes, String pais, String sector, String importe) {
        return new GastoTuristico(anio, mes, "40001", sector, pais, new BigDecimal(importe));
    }

    private static List<GastoTuristico> cargarDatosReales() {
        try (InputStream entrada = ResumenGastoServiceTest.class.getClassLoader()
                .getResourceAsStream("datos/gasto_turistico.csv")) {
            assertNotNull(entrada, "Falta el CSV de gasto turístico en los recursos de prueba");
            return new CargadorGastoTuristico().cargar(
                    new InputStreamReader(entrada, StandardCharsets.UTF_8));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
