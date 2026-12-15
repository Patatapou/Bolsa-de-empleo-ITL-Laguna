export default function Tarjeta({ as: Etiqueta = 'section', className = '', children }) {
  return <Etiqueta className={['tarjeta', className].filter(Boolean).join(' ')}>{children}</Etiqueta>;
}
