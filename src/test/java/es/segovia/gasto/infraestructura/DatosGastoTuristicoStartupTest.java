package es.segovia.gasto.infraestructura;

import io.micronaut.context.ApplicationContext;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DatosGastoTuristicoStartupTest {

    @TempDir
    Path carpeta;

    @Test
    void laAplicacionNoArrancaConUnNumeroDistintoDe14402Filas() throws IOException {
        Path csv = carpeta.resolve("gasto-con-filas-incorrectas.csv");
        Files.writeString(csv, csvSintetico(14_401, false), StandardCharsets.UTF_8);

        RuntimeException error = assertThrows(RuntimeException.class, () -> arrancar(csv));

        assertTrue(mensajes(error).contains("exactamente 14402 filas"),
                () -> "La causa real fue: " + mensajes(error));
    }

    @Test
    void laAplicacionNoArrancaConUnaClaveDeGastoRepetida() throws IOException {
        Path csv = carpeta.resolve("gasto-con-clave-repetida.csv");
        Files.writeString(csv, csvSintetico(14_402, true), StandardCharsets.UTF_8);

        RuntimeException error = assertThrows(RuntimeException.class, () -> arrancar(csv));

        assertTrue(mensajes(error).contains("Clave repetida de gasto turístico"),
                () -> "La causa real fue: " + mensajes(error));
    }

    private static void arrancar(Path csv) {
        try (ApplicationContext ignorado = ApplicationContext.run(Map.of("gasto.archivo", csv.toString()))) {
            // Si el contexto arranca, la validación de negocio no se ha ejecutado y el test falla.
        }
    }

    private static String csvSintetico(int filas, boolean repetirPrimeraClave) {
        StringBuilder csv = new StringBuilder("anio,mes,codigo_postal,mercado,pais,importe_total\n");
        String primera = null;
        int filasUnicas = repetirPrimeraClave ? filas - 1 : filas;
        for (int i = 0; i < filasUnicas; i++) {
            String fila = "2022,1," + (10_000 + i) + ",RESTAURANTES,FRANCE,1.00\n";
            if (primera == null) {
                primera = fila;
            }
            csv.append(fila);
        }
        if (repetirPrimeraClave) {
            csv.append(primera);
        }
        return csv.toString();
    }

    private static String mensajes(Throwable error) {
        StringBuilder mensajes = new StringBuilder();
        for (Throwable actual = error; actual != null; actual = actual.getCause()) {
            mensajes.append(actual.getMessage()).append('\n');
        }
        return mensajes.toString();
    }
}
