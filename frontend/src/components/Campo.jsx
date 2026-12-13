export default function Campo({
  id,
  etiqueta,
  error,
  ayuda,
  tipo = 'text',
  className = '',
  ...resto
}) {
  const idError = `${id}-error`;
  const idAyuda = `${id}-ayuda`;

  return (
    <div className={['campo', error ? 'campo--error' : '', className].filter(Boolean).join(' ')}>
      <label className="campo__etiqueta" htmlFor={id}>
        {etiqueta}
      </label>
      <input
        id={id}
        type={tipo}
        className="campo__control"
        aria-invalid={Boolean(error)}
        aria-describedby={[error ? idError : '', ayuda ? idAyuda : ''].filter(Boolean).join(' ') || undefined}
        {...resto}
      />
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
