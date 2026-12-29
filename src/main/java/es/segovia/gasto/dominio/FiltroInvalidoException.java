package es.segovia.gasto.dominio;

public final class FiltroInvalidoException extends IllegalArgumentException {

    public FiltroInvalidoException(String mensaje) {
        super(mensaje);
    }

    public FiltroInvalidoException(String mensaje, Throwable causa) {
        super(mensaje, causa);
    }
}
