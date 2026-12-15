export default function Alerta({ tipo = 'error', titulo, children }) {
  const rol = tipo === 'error' ? 'alert' : 'status';

  return (
    <div className={`alerta alerta--${tipo}`} role={rol}>
      {titulo && <p className="alerta__titulo">{titulo}</p>}
      <div className="alerta__cuerpo">{children}</div>
    </div>
  );
}
