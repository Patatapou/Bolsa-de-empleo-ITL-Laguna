export default function EstadoVacio({ titulo, children, accion }) {
  return (
    <div className="estado-vacio">
      <p className="estado-vacio__titulo">{titulo}</p>
      {children && <p className="estado-vacio__texto">{children}</p>}
      {accion && <div className="estado-vacio__accion">{accion}</div>}
    </div>
  );
}
