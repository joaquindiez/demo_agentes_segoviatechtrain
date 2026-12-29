package es.segovia.gasto.http;

import es.segovia.gasto.dominio.FiltroGasto;
import es.segovia.gasto.dominio.FiltroInvalidoException;
import es.segovia.gasto.infraestructura.DatosGastoTuristico;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Error;
import io.micronaut.http.annotation.Get;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.annotation.QueryValue;
import io.micronaut.serde.annotation.Serdeable;

import java.util.Optional;

@Controller("/api/resumen")
public final class ResumenController {

    private final DatosGastoTuristico datos;

    public ResumenController(DatosGastoTuristico datos) {
        this.datos = datos;
    }

    @Get
    @Produces(MediaType.APPLICATION_JSON)
    public ResumenResponse resumen(
            @QueryValue Optional<String> anio,
            @QueryValue Optional<String> mes,
            @QueryValue Optional<String> pais,
            @QueryValue Optional<String> sector) {
        FiltroGasto filtro = FiltroGasto.desde(
                anio.orElse(null), mes.orElse(null), pais.orElse(null), sector.orElse(null));
        return ResumenResponse.desde(datos.resumen(filtro));
    }

    @Error(FiltroInvalidoException.class)
    @Produces(MediaType.APPLICATION_JSON)
    public HttpResponse<ErrorResponse> filtroInvalido(FiltroInvalidoException error) {
        return HttpResponse.badRequest(new ErrorResponse(error.getMessage()));
    }

    @Serdeable
    public record ErrorResponse(String error) {
    }
}
