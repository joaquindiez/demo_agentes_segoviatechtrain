package es.segovia.gasto.infraestructura;

import es.segovia.gasto.dominio.CargaGastoException;
import es.segovia.gasto.dominio.CargadorGastoTuristico;
import es.segovia.gasto.dominio.FiltroGasto;
import es.segovia.gasto.dominio.ResumenGasto;
import es.segovia.gasto.dominio.ResumenGastoService;
import io.micronaut.context.annotation.Context;
import io.micronaut.context.annotation.Value;
import jakarta.inject.Singleton;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

@Singleton
@Context
public final class DatosGastoTuristico {

    private static final String CSV_EN_RECURSOS = "datos/gasto_turistico.csv";

    private final ResumenGastoService resumenes;

    public DatosGastoTuristico(@Value("${gasto.archivo:}") String rutaCsv) {
        try (InputStream entrada = abrirCsv(rutaCsv);
             InputStreamReader reader = new InputStreamReader(entrada, StandardCharsets.UTF_8)) {
            this.resumenes = new ResumenGastoService(new CargadorGastoTuristico().cargar(reader));
        } catch (IOException e) {
            throw new CargaGastoException("No se pudo leer el CSV de gasto turístico", e);
        }
    }

    public ResumenGasto resumen(FiltroGasto filtro) {
        return resumenes.resumir(filtro);
    }

    private static InputStream abrirCsv(String rutaCsv) throws IOException {
        if (rutaCsv != null && !rutaCsv.isBlank()) {
            return Files.newInputStream(Path.of(rutaCsv));
        }
        InputStream entrada = DatosGastoTuristico.class.getClassLoader().getResourceAsStream(CSV_EN_RECURSOS);
        if (entrada == null) {
            throw new CargaGastoException("No se encontró el CSV de gasto turístico: " + CSV_EN_RECURSOS);
        }
        return entrada;
    }
}
