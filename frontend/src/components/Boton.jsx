export default function Boton({
  variante = 'primario',
  tipo = 'button',
  cargando = false,
  className = '',
  children,
  ...resto
}) {
  const clases = ['boton', `boton--${variante}`, className].filter(Boolean).join(' ');

  return (
    <button type={tipo} className={clases} disabled={cargando || resto.disabled} {...resto}>
      {cargando && <span className="girador" aria-hidden="true" />}
      {children}
    </button>
  );
}
