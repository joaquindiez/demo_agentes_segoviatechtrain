package es.segovia.gasto.http;

import com.fasterxml.jackson.annotation.JsonInclude;
import es.segovia.gasto.dominio.ResumenGasto;
import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;
import java.util.List;

@Serdeable
@JsonInclude(JsonInclude.Include.ALWAYS)
public record ResumenResponse(
        BigDecimal total,
        List<ZonaResponse> zonas,
        List<MesResponse> meses,
        List<SectorResponse> sectores) {

    public static ResumenResponse desde(ResumenGasto resumen) {
        return new ResumenResponse(
                resumen.total(),
                resumen.zonas().stream().map(ZonaResponse::desde).toList(),
                resumen.meses().stream().map(MesResponse::desde).toList(),
                resumen.sectores().stream().map(SectorResponse::desde).toList());
    }

    @Serdeable
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record ZonaResponse(String codigoPostal, BigDecimal importe) {
        static ZonaResponse desde(ResumenGasto.ZonaGasto zona) {
            return new ZonaResponse(zona.codigoPostal(), zona.importe());
        }
    }

    @Serdeable
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record MesResponse(int anio, int mes, BigDecimal importe, boolean seleccionado) {
        static MesResponse desde(ResumenGasto.MesGasto mes) {
            return new MesResponse(mes.anio(), mes.mes(), mes.importe(), mes.seleccionado());
        }
    }

    @Serdeable
    @JsonInclude(JsonInclude.Include.ALWAYS)
    public record SectorResponse(String sector, BigDecimal importe, boolean seleccionado) {
        static SectorResponse desde(ResumenGasto.SectorGasto sector) {
            return new SectorResponse(sector.sector(), sector.importe(), sector.seleccionado());
        }
    }
}
