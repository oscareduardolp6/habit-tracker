import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NO, NUMERIC_SKIP, SKIP, YES } from '../features/entries/domain/entry';
import { habit } from '../test/factories';
import { fixtureZip } from '../test/loop-fixture';
import { renderApp } from '../test/render-app';

const read = habit({ id: 'read', name: 'Leer' });
const water = habit({ id: 'water', name: 'Agua', kind: 'numeric', unit: 'vasos', target: 8, order: 1 });
const seed = { habits: [read, water] };

const cell = (name: RegExp) => screen.getByRole('button', { name });

describe('lista de hoy', () => {
  it('muestra los días en orden, con hoy a la derecha', () => {
    renderApp(seed);
    const days = screen
      .getAllByRole('button', { name: /^Leer, / })
      .map((button) => Number(/ (\d+) de /.exec(button.getAttribute('aria-label')!)![1]));
    expect(days).toEqual([9, 10, 11, 12, 13]);
  });

  it('un toque en un día reciente cicla sí → no → omitir → vacío', async () => {
    const user = userEvent.setup();
    const { entryRepository } = renderApp(seed);
    const target = () => cell(/^Leer, Sábado 12 de diciembre/);
    const value = () => entryRepository.snapshot().read?.['2026-12-12']?.value;

    await user.click(target());
    expect(value()).toBe(YES);
    expect(target()).toHaveAccessibleName(/: sí$/);
    await user.click(target());
    expect(value()).toBe(NO);
    await user.click(target());
    expect(value()).toBe(SKIP);
    await user.click(target());
    expect(value()).toBeUndefined();
  });

  it('captura una cantidad con su nota', async () => {
    const user = userEvent.setup();
    const { entryRepository } = renderApp(seed);

    await user.click(cell(/^Agua, Domingo 13 de diciembre/));
    await user.type(screen.getByRole('textbox', { name: 'Cantidad' }), '6,5');
    await user.type(screen.getByRole('textbox', { name: 'Nota' }), 'calor');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(entryRepository.snapshot().water?.['2026-12-13']).toEqual({ value: 6.5, note: 'calor' });
    expect(cell(/^Agua, Domingo 13 de diciembre: 6.5 vasos, con nota$/)).toBeInTheDocument();
  });

  it('omite un día de cantidad', async () => {
    const user = userEvent.setup();
    const { entryRepository } = renderApp(seed);
    await user.click(cell(/^Agua, Domingo 13/));
    await user.click(screen.getByRole('button', { name: 'Omitir' }));
    expect(entryRepository.snapshot().water?.['2026-12-13']).toEqual({ value: NUMERIC_SKIP });
  });

  it('el clic derecho (pulsación larga) edita la nota sin cambiar el estado', async () => {
    const user = userEvent.setup();
    const { entryRepository } = renderApp({ ...seed, entries: { read: { '2026-12-13': { value: YES } } } });

    fireEvent.contextMenu(cell(/^Leer, Domingo 13/));
    await user.type(screen.getByRole('textbox', { name: 'Nota' }), 'capítulo 3');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(entryRepository.snapshot().read?.['2026-12-13']).toEqual({ value: YES, note: 'capítulo 3' });
  });

  it('crea un hábito de cantidad y lo reordena', async () => {
    const user = userEvent.setup();
    const { habitRepository } = renderApp(seed);

    await user.click(screen.getByRole('button', { name: 'Nuevo hábito' }));
    await user.click(screen.getByRole('button', { name: 'Cantidad' }));
    await user.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Correr');
    await user.type(screen.getByRole('textbox', { name: 'Meta' }), '5');
    await user.type(screen.getByRole('textbox', { name: 'Unidad' }), 'km');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    const created = () => habitRepository.snapshot().find((h) => h.name === 'Correr');
    expect(created()).toMatchObject({ kind: 'numeric', target: 5, unit: 'km', order: 2 });

    await user.click(screen.getByRole('button', { name: 'Ordenar' }));
    await user.click(screen.getByRole('button', { name: 'Subir Correr' }));
    await waitFor(() => expect(created()?.order).toBe(1));
  });

  it('no guarda un hábito sin nombre', async () => {
    const user = userEvent.setup();
    const { habitRepository } = renderApp(seed);
    await user.click(screen.getByRole('button', { name: 'Nuevo hábito' }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ponle un nombre');
    expect(habitRepository.snapshot()).toHaveLength(2);
  });
});

describe('detalle', () => {
  it('marca un día de un mes pasado desde el calendario', async () => {
    const user = userEvent.setup();
    const { entryRepository } = renderApp(seed);

    await user.click(screen.getByRole('button', { name: /Leer$/ }));
    await user.click(await screen.findByRole('button', { name: 'Mes anterior' }));
    expect(screen.getByRole('heading', { name: 'Noviembre 2026' })).toBeInTheDocument();
    await user.click(cell(/^Martes 10 de noviembre/));

    expect(entryRepository.snapshot().read?.['2026-11-10']?.value).toBe(YES);
    expect(screen.getByText(/^1 sí · 0 omitidos · 0 no$/)).toBeInTheDocument();
  });

  it('no deja marcar días futuros', async () => {
    renderApp(seed, '#/habito/read');
    expect(cell(/^Lunes 14 de diciembre/)).toBeDisabled();
  });

  it('borra el hábito con sus registros tras confirmar', async () => {
    const user = userEvent.setup();
    const { habitRepository, entryRepository } = renderApp(
      { ...seed, entries: { read: { '2025-01-01': { value: YES }, '2026-12-01': { value: YES } } } },
      '#/habito/read',
    );

    await user.click(screen.getByRole('button', { name: 'Editar hábito' }));
    await user.click(screen.getByRole('button', { name: 'Borrar' }));
    expect(habitRepository.snapshot()).toHaveLength(2);
    await user.click(screen.getByRole('button', { name: '¿Borrar con todo su historial?' }));

    expect(habitRepository.snapshot().map((h) => h.id)).toEqual(['water']);
    expect(entryRepository.snapshot().read).toBeUndefined();
    expect(await screen.findByRole('heading', { name: 'Hábitos' })).toBeInTheDocument();
  });
});

describe('ajustes', () => {
  it('exporta un respaldo y lo restaura reemplazando todo', async () => {
    const user = userEvent.setup();
    const entries = { read: { '2025-12-31': { value: YES }, '2026-12-01': { value: NO, note: 'x' } } };
    const { downloads, habitRepository, entryRepository } = renderApp({ ...seed, entries }, '#/ajustes');

    await user.click(screen.getByRole('button', { name: 'Exportar' }));
    expect(downloads[0]?.filename).toBe('habitos-respaldo-2026-12-13.json');

    // Cambios posteriores al respaldo: deben desaparecer al restaurar.
    await act(async () => {
      await habitRepository.save(habit({ id: 'extra', name: 'Extra' }));
      await entryRepository.set('read', '2024-05-05', { value: YES });
      await entryRepository.set('read', '2026-12-01', { value: YES });
    });

    const file = new File([downloads[0]!.content], 'respaldo.json', { type: 'application/json' });
    await user.upload(screen.getByLabelText('Archivo de respaldo'), file);
    await user.click(await screen.findByRole('button', { name: 'Reemplazar todo' }));

    await waitFor(() => expect(habitRepository.snapshot().map((h) => h.id)).toEqual(['read', 'water']));
    expect(entryRepository.snapshot()).toEqual(entries);
  });

  it('importa el export de Loop agregando a lo que hay', async () => {
    const user = userEvent.setup();
    const { habitRepository, entryRepository } = renderApp(seed, '#/ajustes');

    const file = new File([fixtureZip() as BlobPart], 'loop.zip', { type: 'application/zip' });
    await user.upload(screen.getByLabelText('Export de Loop'), file);
    expect(await screen.findByText(/^6 hábitos, \d+ registros\.$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Agregar' }));

    await waitFor(() => expect(habitRepository.snapshot()).toHaveLength(8));
    const imported = habitRepository.snapshot().find((h) => h.name === 'Lectura 📚')!;
    expect(imported.order).toBe(2);
    expect(Object.keys(entryRepository.snapshot()[imported.id]!)).toHaveLength(133);
  });

  it('avisa si el archivo no es un respaldo', async () => {
    const user = userEvent.setup();
    renderApp(seed, '#/ajustes');
    await user.upload(screen.getByLabelText('Archivo de respaldo'), new File(['{}'], 'x.json', { type: 'application/json' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('no es un respaldo válido');
  });
});
