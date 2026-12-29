package es.segovia.gasto.dominio;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class FiltroGastoTest {

    @Test
    void interpretaLosTerminosDeLosFiltrosDeGasto() {
        FiltroGasto filtro = FiltroGasto.desde("2023", "7", "FRANCE", "RESTAURANTES");

        assertEquals(2023, filtro.anio());
        assertEquals(7, filtro.mes());
        assertEquals("FRANCE", filtro.pais());
        assertEquals("RESTAURANTES", filtro.sector());
    }

    @Test
    void rechazaFiltrosFueraDelNegocio() {
        List<String[]> filtros = List.of(
                new String[]{"2021", null, null, null},
                new String[]{"texto", null, null, null},
                new String[]{null, "0", null, null},
                new String[]{null, "13", null, null},
                new String[]{null, "", null, null},
                new String[]{null, null, "SPAIN", null},
                new String[]{null, null, null, "DESCONOCIDO"});

        for (String[] filtro : filtros) {
            assertThrows(FiltroInvalidoException.class,
                    () -> FiltroGasto.desde(filtro[0], filtro[1], filtro[2], filtro[3]));
        }
    }
}
