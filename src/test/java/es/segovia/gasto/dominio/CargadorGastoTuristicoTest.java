package es.segovia.gasto.dominio;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.io.StringReader;
import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CargadorGastoTuristicoTest {

    private static final String CABECERA = "anio,mes,codigo_postal,mercado,pais,importe_total\n";
    private static final String PRIMER_GASTO = "2022,1,40001,RESTAURANTES,FRANCE,10.10\n";
    private static final String SEGUNDO_GASTO = "2022,1,40001,RESTAURANTES,MEXICO,20.20\n";

    @Test
    void cargaClavesEImportesDecimalesExactos() throws IOException {
        List<GastoTuristico> gastos = new CargadorGastoTuristico().cargar(
                new StringReader(CABECERA + PRIMER_GASTO + SEGUNDO_GASTO), 2);

        assertEquals(2, gastos.size());
        assertEquals(new BigDecimal("10.10"), gastos.getFirst().importe());
        assertEquals(new BigDecimal("20.20"), gastos.getLast().importe());
    }

    @Test
    void rechazaUnNumeroDistintoDeFilasDeGasto() {
        CargaGastoException error = assertThrows(CargaGastoException.class,
                () -> new CargadorGastoTuristico().cargar(
                        new StringReader(CABECERA + PRIMER_GASTO), 2));

        assertTrue(error.getMessage().contains("exactamente 2 filas"));
        assertTrue(error.getMessage().contains("recibidas: 1"));
    }

    @Test
    void rechazaUnaClaveDeGastoRepetida() {
        CargaGastoException error = assertThrows(CargaGastoException.class,
                () -> new CargadorGastoTuristico().cargar(
                        new StringReader(CABECERA + PRIMER_GASTO + PRIMER_GASTO), 2));

        assertTrue(error.getMessage().contains("Clave repetida de gasto turístico"));
    }

    @Test
    void rechazaUnImporteQueNoEsDecimal() {
        String csv = CABECERA + "2022,1,40001,RESTAURANTES,FRANCE,no-es-un-importe\n";

        assertThrows(CargaGastoException.class,
                () -> new CargadorGastoTuristico().cargar(new StringReader(csv), 1));
    }
}
