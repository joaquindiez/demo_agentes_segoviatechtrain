package es.segovia.gasto.http;

import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.client.HttpClient;
import io.micronaut.http.client.annotation.Client;
import io.micronaut.http.client.exceptions.HttpClientResponseException;
import io.micronaut.test.extensions.junit5.annotation.MicronautTest;
import jakarta.inject.Inject;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.StreamSupport;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

@MicronautTest
class ResumenControllerTest {

    @Inject
    @Client("/")
    HttpClient cliente;

    @Test
    void devuelveElContratoCompletoYElTotalDeReferencia() {
        JsonNode resumen = resumen("/api/resumen");

        assertImporte("112196917.81", resumen.get("total"));
        assertEquals(11, resumen.get("zonas").size());
        assertEquals(36, resumen.get("meses").size());
        assertEquals(11, resumen.get("sectores").size());
        assertImporte("71351772.83", elemento(resumen.get("zonas"), "codigoPostal", "40001").get("importe"));
        assertImporte("47027989.57", elemento(resumen.get("sectores"), "sector", "RESTAURANTES").get("importe"));
        JsonNode zonaSinGasto = elemento(resumen.get("zonas"), "codigoPostal", "40194");
        assertTrue(zonaSinGasto.has("importe"));
        assertTrue(zonaSinGasto.get("importe").isNull());
        assertCoherente(resumen);
    }

    @Test
    void devuelveLosTotalesAnualesPorLaFronteraHttp() {
        assertImporte("27891338.55", resumen("/api/resumen?anio=2022").get("total"));
        assertImporte("37480571.72", resumen("/api/resumen?anio=2023").get("total"));
        assertImporte("46825007.54", resumen("/api/resumen?anio=2024").get("total"));
    }

    @Test
    void mesSinAnioSeleccionaTresMesesQueSumanElTotal() {
        JsonNode resumen = resumen("/api/resumen?mes=5&pais=FRANCE");

        assertEquals(3, seleccionados(resumen.get("meses")).size());
        assertCoherente(resumen);
    }

    @Test
    void unaSeleccionValidaSinGastoDevuelveNullEnLugarDeCero() {
        JsonNode resumen = resumen(
                "/api/resumen?anio=2022&mes=3&pais=MEXICO&sector=SERVICIOS%20P%C3%9ABLICOS");

        assertTrue(resumen.has("total"));
        assertTrue(resumen.get("total").isNull());
        assertTrue(StreamSupport.stream(resumen.get("zonas").spliterator(), false)
                .allMatch(zona -> zona.has("importe") && zona.get("importe").isNull()));
        assertEquals(1, seleccionados(resumen.get("meses")).size());
        assertTrue(seleccionados(resumen.get("meses")).getFirst().get("importe").isNull());
        assertEquals(1, seleccionados(resumen.get("sectores")).size());
        assertTrue(seleccionados(resumen.get("sectores")).getFirst().get("importe").isNull());
        assertCoherente(resumen);
    }

    @Test
    void combinacionesDeFiltrosConservanLaSumaEnLaRespuestaHttp() {
        List<String> consultas = List.of(
                "/api/resumen?anio=2023&mes=7&pais=FRANCE&sector=RESTAURANTES",
                "/api/resumen?anio=2024&pais=OTROS&sector=ALOJAMIENTO",
                "/api/resumen?mes=12&pais=MEXICO&sector=MODA");

        for (String consulta : consultas) {
            assertCoherente(resumen(consulta));
        }
    }

    @Test
    void cualquierFiltroInvalidoDevuelve400ConUnErrorDeNegocio() {
        List<String> consultas = List.of(
                "/api/resumen?anio=2021",
                "/api/resumen?anio=texto",
                "/api/resumen?mes=0",
                "/api/resumen?mes=13",
                "/api/resumen?mes=",
                "/api/resumen?pais=SPAIN",
                "/api/resumen?sector=DESCONOCIDO");

        for (String consulta : consultas) {
            HttpClientResponseException error = assertClientError(consulta);
            assertEquals(HttpStatus.BAD_REQUEST, error.getStatus(), consulta);
            JsonNode cuerpo = error.getResponse().getBody(JsonNode.class).orElseThrow();
            assertFalse(cuerpo.path("error").asText().isBlank(), consulta);
        }
    }

    private JsonNode resumen(String uri) {
        return cliente.toBlocking().retrieve(HttpRequest.GET(uri), JsonNode.class);
    }

    private HttpClientResponseException assertClientError(String uri) {
        return org.junit.jupiter.api.Assertions.assertThrows(HttpClientResponseException.class,
                () -> cliente.toBlocking().exchange(HttpRequest.GET(uri), JsonNode.class), uri);
    }

    private static void assertCoherente(JsonNode resumen) {
        assertEquals(11, resumen.get("zonas").size());
        assertEquals(36, resumen.get("meses").size());
        assertEquals(11, resumen.get("sectores").size());
        assertMismoImporte(resumen.get("total"), suma(resumen.get("zonas")));
        assertMismoImporte(resumen.get("total"), suma(seleccionados(resumen.get("meses"))));
        assertMismoImporte(resumen.get("total"), suma(seleccionados(resumen.get("sectores"))));
    }

    private static BigDecimal suma(JsonNode elementos) {
        return suma(StreamSupport.stream(elementos.spliterator(), false).toList());
    }

    private static BigDecimal suma(List<JsonNode> elementos) {
        BigDecimal total = null;
        for (JsonNode elemento : elementos) {
            JsonNode importe = elemento.get("importe");
            if (importe != null && !importe.isNull()) {
                total = total == null ? importe.decimalValue() : total.add(importe.decimalValue());
            }
        }
        return total;
    }

    private static List<JsonNode> seleccionados(JsonNode elementos) {
        return StreamSupport.stream(elementos.spliterator(), false)
                .filter(elemento -> elemento.path("seleccionado").asBoolean())
                .toList();
    }

    private static JsonNode elemento(JsonNode elementos, String campo, String valor) {
        return StreamSupport.stream(elementos.spliterator(), false)
                .filter(elemento -> elemento.path(campo).asText().equals(valor))
                .findFirst()
                .orElseThrow();
    }

    private static void assertImporte(String esperado, JsonNode actual) {
        assertNotNull(actual);
        assertFalse(actual.isNull());
        assertEquals(0, new BigDecimal(esperado).compareTo(actual.decimalValue()), actual.toString());
    }

    private static void assertMismoImporte(JsonNode esperado, BigDecimal actual) {
        if (esperado.isNull()) {
            assertNull(actual);
        } else {
            assertNotNull(actual);
            assertEquals(0, esperado.decimalValue().compareTo(actual),
                    () -> "Se esperaba " + esperado + " pero fue " + actual);
        }
    }
}
