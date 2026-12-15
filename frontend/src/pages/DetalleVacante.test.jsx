import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eliminarVacante, obtenerVacante } from '../services/api.js';
import DetalleVacante from './DetalleVacante.jsx';

const sesion = vi.hoisted(() => ({ admin: true }));

vi.mock('../context/useAuth.js', () => ({
  useAuth: () => ({ esAdmin: sesion.admin }),
}));

vi.mock('../services/api.js', () => ({
  obtenerVacante: vi.fn(),
  eliminarVacante: vi.fn(),
}));

const VACANTE = {
  id: 'abc',
  titulo: 'Diseñador UX/UI',
  empresa: 'Estudio Nopal',
  descripcion: 'Diseña experiencias para clientes de la región.',
  requisitos: 'Figma, investigación de usuarios y diseño responsive.',
  modalidad: 'remoto',
  municipio: 'Torreón',
  salario: 18000,
  contacto: 'hola@estudionopal.mx',
  createdAt: '2026-12-13T12:00:00.000Z',
  autor: { nombre: 'Admin Demo' },
};

function renderizar() {
  return render(
    <MemoryRouter
      initialEntries={[
        { pathname: '/vacantes/abc', state: { desde: '/vacantes?modalidad=remoto' } },
      ]}
    >
      <Routes>
        <Route path="/vacantes/:id" element={<DetalleVacante />} />
        <Route path="/vacantes" element={<p>Listado destino</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('DetalleVacante', () => {
  beforeEach(() => {
    sesion.admin = true;
    obtenerVacante.mockReset();
    eliminarVacante.mockReset();
    obtenerVacante.mockResolvedValue(VACANTE);
    eliminarVacante.mockResolvedValue(undefined);
  });

  it('muestra la información completa y conserva los filtros al volver', async () => {
    renderizar();

    expect(await screen.findByRole('heading', { name: 'Diseñador UX/UI' })).toBeInTheDocument();
    expect(screen.getByText('Estudio Nopal')).toBeInTheDocument();
    expect(screen.getByText('$18,000')).toBeInTheDocument();
    expect(screen.getByText(VACANTE.descripcion)).toBeInTheDocument();
    expect(screen.getByText(VACANTE.requisitos)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al listado' })).toHaveAttribute(
      'href',
      '/vacantes?modalidad=remoto',
    );
    expect(screen.getByRole('link', { name: 'hola@estudionopal.mx' })).toHaveAttribute(
      'href',
      'mailto:hola@estudionopal.mx',
    );
  });

  it('pide confirmación y elimina como admin', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await screen.findByRole('heading', { name: 'Diseñador UX/UI' });
    expect(screen.queryByText(/no se puede deshacer/)).not.toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Eliminar vacante' }));
    expect(screen.getByText(/no se puede deshacer/)).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Sí, eliminar' }));

    await waitFor(() => expect(eliminarVacante).toHaveBeenCalledWith('abc'));
    expect(await screen.findByText('Listado destino')).toBeInTheDocument();
  });

  it('muestra un 404 amigable para un id inexistente', async () => {
    obtenerVacante.mockRejectedValue(
      Object.assign(new Error('Vacante no encontrada'), { estado: 404 }),
    );
    renderizar();

    expect(await screen.findByText('Esta vacante ya no está disponible')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver vacantes' })).toHaveAttribute('href', '/vacantes');
  });

  it('oculta la administración a un usuario normal', async () => {
    sesion.admin = false;
    renderizar();

    await screen.findByRole('heading', { name: 'Diseñador UX/UI' });
    expect(screen.queryByText('Administración')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Eliminar vacante' })).not.toBeInTheDocument();
  });
});
