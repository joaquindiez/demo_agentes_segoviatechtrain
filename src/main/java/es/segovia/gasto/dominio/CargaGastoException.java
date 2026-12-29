package es.segovia.gasto.dominio;

public final class CargaGastoException extends IllegalStateException {

    public CargaGastoException(String mensaje) {
        super(mensaje);
    }

    public CargaGastoException(String mensaje, Throwable causa) {
        super(mensaje, causa);
    }
}
