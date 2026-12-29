package es.segovia.gasto.dominio;

import java.util.ArrayList;
import java.util.List;

public final class CatalogoGasto {

    public static final List<Integer> ANIOS = List.of(2022, 2023, 2024);
    public static final List<String> ZONAS = List.of(
            "40001", "40002", "40003", "40004", "40005", "40006",
            "40153", "40154", "40194", "40195", "40196");
    public static final List<String> PAISES = List.of(
            "FRANCE", "MEXICO", "OTROS", "PORTUGAL", "UNITED KINGDOM", "UNITED STATES OF AMERICA");
    public static final List<String> SECTORES = List.of(
            "ALIMENTACIÓN Y SUPERMERCADOS",
            "ALOJAMIENTO",
            "COMBUSTIBLE",
            "COMPRAS Y BIENES DE CONSUMO",
            "HOGAR Y MEJORAS DOMÉSTICAS",
            "MODA",
            "OCIO",
            "OTROS",
            "RESTAURANTES",
            "SERVICIOS PÚBLICOS",
            "TRANSPORTE");
    public static final List<MesCatalogo> MESES = crearMeses();

    private CatalogoGasto() {
    }

    private static List<MesCatalogo> crearMeses() {
        List<MesCatalogo> meses = new ArrayList<>(36);
        for (int anio : ANIOS) {
            for (int mes = 1; mes <= 12; mes++) {
                meses.add(new MesCatalogo(anio, mes));
            }
        }
        return List.copyOf(meses);
    }

    public record MesCatalogo(int anio, int mes) {
    }
}
