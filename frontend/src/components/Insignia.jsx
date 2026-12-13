const ETIQUETAS = {
  presencial: 'Presencial',
  remoto: 'Remoto',
  'híbrido': 'Híbrido',
  admin: 'Admin',
  usuario: 'Usuario',
};

export default function Insignia({ variante = 'neutra', children }) {
  const texto = ETIQUETAS[children] ?? children;
  // Las clases CSS evitan acentos: "híbrido" → "insignia--hibrido".
  const clase = variante.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  return <span className={`insignia insignia--${clase}`}>{texto}</span>;
}
