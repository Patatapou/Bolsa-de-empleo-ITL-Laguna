import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import AltaVacante from './pages/AltaVacante.jsx';
import DetalleVacante from './pages/DetalleVacante.jsx';
import Inicio from './pages/Inicio.jsx';
import EditarVacante from './pages/EditarVacante.jsx';
import Login from './pages/Login.jsx';
import NoEncontrada from './pages/NoEncontrada.jsx';
import Registro from './pages/Registro.jsx';
import Vacantes from './pages/Vacantes.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="vacantes" element={<Vacantes />} />
        <Route path="vacantes/:id" element={<DetalleVacante />} />
        <Route
          path="vacantes/:id/editar"
          element={
            <RutaProtegida>
              <EditarVacante />
            </RutaProtegida>
          }
        />
        <Route
          path="vacantes/nueva"
          element={
            <RutaProtegida>
              <AltaVacante />
            </RutaProtegida>
          }
        />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
