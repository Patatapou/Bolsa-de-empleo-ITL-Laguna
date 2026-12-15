import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AccesoLayout from '../components/AccesoLayout.jsx';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Campo from '../components/Campo.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import { useAuth } from '../context/useAuth.js';
import { hayErrores, validarRegistro } from '../utils/validacion.js';

const VALORES_INICIALES = { nombre: '', correo: '', contrasena: '' };

export default function Registro() {
  const { autenticado, registrar } = useAuth();
  const navegar = useNavigate();

  const [valores, setValores] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (autenticado) {
    return <Navigate to="/" replace />;
  }

  function cambiar(campo) {
    return (evento) => {
      const { value } = evento.target;
      setValores((previos) => ({ ...previos, [campo]: value }));

      if (errores[campo]) {
        setErrores((previos) => ({ ...previos, [campo]: '' }));
      }
    };
  }

  async function enviar(evento) {
    evento.preventDefault();

    const nuevosErrores = validarRegistro(valores);
    setErrores(nuevosErrores);

    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    setErrorServidor('');

    try {
      await registrar({
        nombre: valores.nombre.trim(),
        correo: valores.correo.trim().toLowerCase(),
        contrasena: valores.contrasena,
      });
      navegar('/', { replace: true });
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AccesoLayout>
      <Tarjeta className="pagina-acceso__tarjeta">
        <h1>Crear cuenta</h1>
        <p className="pagina-acceso__texto">
          Una cuenta para publicar vacantes y postular.
        </p>

        {errorServidor && (
          <Alerta tipo="error" titulo="No pudimos crear tu cuenta">
            {errorServidor}
          </Alerta>
        )}

        <form className="formulario" onSubmit={enviar} noValidate>
          <Campo
            id="registro-nombre"
            etiqueta="Nombre completo"
            value={valores.nombre}
            onChange={cambiar('nombre')}
            error={errores.nombre}
            autoComplete="name"
            placeholder="María López"
            required
          />

          <Campo
            id="registro-correo"
            etiqueta="Correo electrónico"
            tipo="email"
            value={valores.correo}
            onChange={cambiar('correo')}
            error={errores.correo}
            autoComplete="email"
            placeholder="tu.correo@example.com"
            required
          />

          <Campo
            id="registro-contrasena"
            etiqueta="Contraseña"
            tipo="password"
            value={valores.contrasena}
            onChange={cambiar('contrasena')}
            error={errores.contrasena}
            ayuda="Mínimo 8 caracteres."
            autoComplete="new-password"
            required
          />

          <Boton tipo="submit" cargando={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
          </Boton>
        </form>

        <p className="pagina-acceso__pie">
          ¿Ya tienes cuenta? <Link to="/login">Entra aquí</Link>
        </p>
      </Tarjeta>
    </AccesoLayout>
  );
}
