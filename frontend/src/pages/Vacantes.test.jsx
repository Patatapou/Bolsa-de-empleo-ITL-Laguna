import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listarVacantes } from '../services/api.js';
import Vacantes from './Vacantes.jsx';

vi.mock('../services/api.js', () => ({
  listarVacantes: vi.fn(),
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

const RESULTADO = {
  vacantes: [
    {
      id: 'v1',
      titulo: 'Desarrollador Full Stack',
      empresa: 'Solar Laguna',
      descripcion: 'Construye la plataforma de la empresa.',
      modalidad: 'remoto',
      municipio: 'Torreón',
      salario: 25000,
      createdAt: '2026-12-13T12:00:00.000Z',
    },
    {
      id: 'v2',
      titulo: 'Recepcionista bilingüe',
      empresa: 'Instituto Lagunero',
      descripcion: 'Atiende a estudiantes y llamadas.',
      modalidad: 'presencial',
      municipio: 'Lerdo',
      salario: null,
      createdAt: '2026-12-12T12:00:00.000Z',
    },
  ],
  total: 2,
  pagina: 1,
  paginas: 1,
  limite: 10,
};

function Ubicacion() {
  const ubicacion = useLocation();
  return <p data-testid="ubicacion">{`${ubicacion.pathname}${ubicacion.search}`}</p>;
}

function renderizar(ruta = '/vacantes') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Ubicacion />
      <Routes>
        <Route path="/vacantes" element={<Vacantes />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Vacantes', () => {
  beforeEach(() => {
    listarVacantes.mockReset();
    listarVacantes.mockResolvedValue(RESULTADO);
  });

  it('muestra las vacantes con sus datos y el resumen', async () => {
    renderizar();

    expect(await screen.findByText('Desarrollador Full Stack')).toBeInTheDocument();
    expect(screen.getByText('Recepcionista bilingüe')).toBeInTheDocument();
    expect(screen.getByText('Solar Laguna')).toBeInTheDocument();
    expect(screen.getByText('$25,000')).toBeInTheDocument();
    expect(screen.getByText(/Mostrando 1–2 de 2 vacantes/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Desarrollador Full Stack' })).toHaveAttribute(
      'href',
      '/vacantes/v1',
    );
  });

  it('sincroniza la modalidad con la URL y vuelve a consultar', async () => {
    const usuario = userEvent.setup();
    renderizar();

    await screen.findByText('Desarrollador Full Stack');
    await usuario.selectOptions(screen.getByLabelText('Modalidad'), 'remoto');

    await waitFor(() =>
      expect(screen.getByTestId('ubicacion')).toHaveTextContent('/vacantes?modalidad=remoto'),
    );
    await waitFor(() =>
      expect(listarVacantes).toHaveBeenLastCalledWith(
        expect.objectContaining({ modalidad: 'remoto', page: 1, limit: 10 }),
      ),
    );
  });

  it('muestra un estado vacío distinto cuando hay filtros', async () => {
    listarVacantes.mockResolvedValue({ vacantes: [], total: 0, pagina: 1, paginas: 0, limite: 10 });
    renderizar('/vacantes?q=zzz');

    expect(await screen.findByText('No hay vacantes con estos filtros')).toBeInTheDocument();
    expect(screen.getByText('0 vacantes')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar filtros' })).toBeInTheDocument();
  });
});
