export default function Campo({
  id,
  etiqueta,
  error,
  ayuda,
  tipo = 'text',
  className = '',
  multilinea = false,
  filas = 5,
  ...resto
}) {
  const idError = `${id}-error`;
  const idAyuda = `${id}-ayuda`;
  const descrito = [error ? idError : '', ayuda ? idAyuda : ''].filter(Boolean).join(' ') || undefined;

  const propiedades = {
    id,
    className: 'campo__control',
    'aria-invalid': Boolean(error),
    'aria-describedby': descrito,
    ...resto,
  };

  return (
    <div className={['campo', error ? 'campo--error' : '', className].filter(Boolean).join(' ')}>
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>
      {multilinea ? (
        <textarea {...propiedades} rows={filas} />
      ) : (
        <input {...propiedades} type={tipo} />
      )}
      {ayuda && !error && (
        <p className="campo__ayuda" id={idAyuda}>
          {ayuda}
        </p>
      )}
      {error && (
        <p className="campo__error" id={idError} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
