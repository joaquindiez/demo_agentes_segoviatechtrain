package es.segovia.gasto.dominio;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.Reader;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public final class CargadorGastoTuristico {

    public static final int FILAS_GASTO_ESPERADAS = 14_402;
    private static final String CABECERA = "anio,mes,codigo_postal,mercado,pais,importe_total";

    public List<GastoTuristico> cargar(Reader reader) throws IOException {
        return cargar(reader, FILAS_GASTO_ESPERADAS);
    }

    public List<GastoTuristico> cargar(Reader reader, int filasEsperadas) throws IOException {
        if (filasEsperadas < 0) {
            throw new IllegalArgumentException("El número esperado de filas de gasto no puede ser negativo");
        }
        BufferedReader csv = reader instanceof BufferedReader buffered ? buffered : new BufferedReader(reader);
        String cabecera = csv.readLine();
        if (!CABECERA.equals(cabecera)) {
            throw new CargaGastoException("Cabecera inválida en el CSV de gasto turístico");
        }

        List<GastoTuristico> gastos = new ArrayList<>(filasEsperadas);
        Set<GastoTuristico.ClaveGasto> claves = new HashSet<>();
        int numeroFila = 1;
        String linea;
        while ((linea = csv.readLine()) != null) {
            numeroFila++;
            GastoTuristico gasto = leerGasto(linea, numeroFila);
            if (!claves.add(gasto.clave())) {
                throw new CargaGastoException(
                        "Clave repetida de gasto turístico en la fila " + numeroFila + ": " + gasto.clave());
            }
            gastos.add(gasto);
        }
        if (gastos.size() != filasEsperadas) {
            throw new CargaGastoException(
                    "El CSV de gasto turístico debe contener exactamente " + filasEsperadas
                            + " filas de datos; recibidas: " + gastos.size());
        }
        return List.copyOf(gastos);
    }

    private static GastoTuristico leerGasto(String linea, int numeroFila) {
        String[] campos = linea.split(",", -1);
        if (campos.length != 6) {
            throw new CargaGastoException(
                    "La fila " + numeroFila + " de gasto turístico debe tener 6 columnas");
        }
        try {
            return new GastoTuristico(
                    Integer.parseInt(campos[0]),
                    Integer.parseInt(campos[1]),
                    campos[2],
                    campos[3],
                    campos[4],
                    new BigDecimal(campos[5]));
        } catch (IllegalArgumentException e) {
            throw new CargaGastoException("Fila " + numeroFila + " de gasto turístico inválida", e);
        }
    }
}
