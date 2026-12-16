import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AccesoLayout from '../components/AccesoLayout.jsx';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Campo from '../components/Campo.jsx';
import Tarjeta from '../components/Tarjeta.jsx';
import { useAuth } from '../context/useAuth.js';
import { hayErrores, validarLogin } from '../utils/validacion.js';

const VALORES_INICIALES = { correo: '', contrasena: '' };

export default function Login() {
  const { autenticado, iniciarSesion } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = ubicacion.state?.desde ?? '/';

  const [valores, setValores] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (autenticado) {
    return <Navigate to={destino} replace />;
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

    const nuevosErrores = validarLogin(valores);
    setErrores(nuevosErrores);

    if (hayErrores(nuevosErrores)) return;

    setEnviando(true);
    setErrorServidor('');

    try {
      await iniciarSesion({
        correo: valores.correo.trim().toLowerCase(),
        contrasena: valores.contrasena,
      });
      navegar(destino, { replace: true });
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <AccesoLayout>
      <Tarjeta className="pagina-acceso__tarjeta">
        <h1>Entrar</h1>
        <p className="pagina-acceso__texto">Accede para publicar vacantes.</p>

        {errorServidor && (
          <Alerta tipo="error" titulo="No pudimos iniciar tu sesión">
            {errorServidor}
          </Alerta>
        )}

        <form className="formulario" onSubmit={enviar} noValidate>
          <Campo
            id="login-correo"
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
            id="login-contrasena"
            etiqueta="Contraseña"
            tipo="password"
            value={valores.contrasena}
            onChange={cambiar('contrasena')}
            error={errores.contrasena}
            autoComplete="current-password"
            required
          />

          <Boton tipo="submit" cargando={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </Boton>
        </form>

        <p className="pagina-acceso__pie">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </Tarjeta>
    </AccesoLayout>
  );
}
