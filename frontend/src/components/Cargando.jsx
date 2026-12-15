export default function Cargando({ mensaje = 'Cargando…' }) {
  return (
    <div className="cargando" role="status" aria-live="polite">
      <span className="girador girador--grande" aria-hidden="true" />
      <span>{mensaje}</span>
    </div>
  );
}
