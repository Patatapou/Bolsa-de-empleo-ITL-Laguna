import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { crearVacante } from '../services/api.js';
import AltaVacante from './AltaVacante.jsx';

vi.mock('../context/useAuth.js', () => ({
  useAuth: () => ({ usuario: { nombre: 'Prueba Fase Seis' } }),
}));

vi.mock('../services/api.js', () => ({
  crearVacante: vi.fn(),
}));

vi.mock('../hooks/useCatalogos.js', () => ({
  useCatalogos: () => ({
    datos: {
      modalidades: ['presencial', 'remoto', 'híbrido'],
      municipios: ['Torreón', 'Lerdo'],
    },
    cargando: false,
    error: '',
    reintentar: vi.fn(),
  }),
}));

function renderizar() {
  return render(
    <MemoryRouter initialEntries={['/vacantes/nueva']}>
      <Routes>
        <Route path="/vacantes/nueva" element={<AltaVacante />} />
        <Route path="/vacantes/:id" element={<p>Detalle creado</p>} />
        <Route path="/vacantes" element={<p>Listado</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AltaVacante', () => {
  beforeEach(() => {
    crearVacante.mockReset();
    crearVacante.mockResolvedValue({ id: 'nueva-1' });
  });

  it('valida los campos obligatorios y enfoca el primero', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.click(screen.getByRole('button', { name: 'Publicar vacante' }));

    expect(screen.getByText('El título es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La empresa es obligatoria')).toBeInTheDocument();
    expect(
      screen.getByText('Elige una modalidad', { selector: '.campo__error' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Elige un municipio', { selector: '.campo__error' })).toBeInTheDocument();
    expect(screen.getByText('El contacto es obligatorio')).toBeInTheDocument();
    expect(screen.getByText('La descripción es obligatoria')).toBeInTheDocument();
    expect(document.getElementById('vacante-titulo')).toHaveFocus();
    expect(crearVacante).not.toHaveBeenCalled();
  });

  it('envía los datos recortados y redirige al detalle', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await usuario.type(screen.getByLabelText('Título del puesto'), '  Desarrollador  ');
    await usuario.type(screen.getByLabelText('Empresa'), '  Solar Laguna  ');
    await usuario.selectOptions(screen.getByLabelText('Modalidad'), 'híbrido');
    await usuario.selectOptions(screen.getByLabelText('Municipio'), 'Torreón');
    await usuario.type(screen.getByLabelText('Salario mensual'), '22000');
    await usuario.type(screen.getByLabelText('Contacto para postular'), '  correo@empresa.mx  ');
    await usuario.type(screen.getByLabelText('Descripción'), 'Descripción de prueba');

    await usuario.click(screen.getByRole('button', { name: 'Publicar vacante' }));

    await waitFor(() =>
      expect(crearVacante).toHaveBeenCalledWith({
        titulo: 'Desarrollador',
        empresa: 'Solar Laguna',
        descripcion: 'Descripción de prueba',
        modalidad: 'híbrido',
        municipio: 'Torreón',
        contacto: 'correo@empresa.mx',
        salario: 22000,
      }),
    );
    expect(await screen.findByText('Detalle creado')).toBeInTheDocument();
  });
});
