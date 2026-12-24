import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ToastProvider } from '../contexts/ToastContext';
import { renderWithTheme } from '../test/render';

const state = vi.hoisted(() => ({ userLevel: 'admin', elevated: true }));
const request = vi.fn();
vi.mock('../hooks/useWebsocket', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../hooks/useWebsocket')>()),
  useWebSocketActions: () => ({ request }),
  useWebSocketContext: () => state,
}));
vi.mock('@tanstack/react-router', () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/program">{children}</a>,
}));

const { Programs } = await import('./Programs');

const setup = async (level = 'admin') => {
  state.userLevel = level;
  const programs = [
    { id: 1, name: 'Abends', active: true, visible: true, operate: true },
    { id: 2, name: 'Urlaub', active: false, visible: true, operate: false },
  ];
  request.mockImplementation(async (message: { type: string; id: number; active?: boolean }) => {
    if (message.type === 'getPrograms') return { programs: programs.map((p) => ({ ...p })) };
    const program = programs.find((p) => p.id === message.id);
    if (program && message.type === 'setProgramActive') program.active = !!message.active;
    return { success: true };
  });
  renderWithTheme(
    <QueryClientProvider client={new QueryClient()}>
      <ToastProvider>
        <Programs />
      </ToastProvider>
    </QueryClientProvider>,
  );
  await screen.findByText('Urlaub');
};
// The row in the list, not the dialog of the same name
const row = (name: string) => within(screen.getByText(name, { selector: 'li *' }).closest('li') as HTMLElement);

beforeEach(() => {
  request.mockReset();
});

describe('Programs', () => {
  it('names only what differs from the usual', async () => {
    await setup();
    expect(row('Abends').queryByText(/^(inaktiv|inactive|nicht bedienbar|not operable)$/)).toBeNull();
    expect(row('Urlaub').getByText(/^(inaktiv|inactive)$/)).toBeTruthy();
    expect(row('Urlaub').getByText(/^(nicht bedienbar|not operable)$/)).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('switches a program on in its settings, at once and in the list too', async () => {
    await setup();
    fireEvent.click(row('Urlaub').getByRole('button', { name: /(Einstellungen von|Settings of) Urlaub/ }));
    const active = await screen.findByRole('switch', { name: /^(Aktiv|Active)$/ });
    expect(active.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(active);
    await waitFor(() => expect(active.getAttribute('aria-checked')).toBe('true'));
    expect(request).toHaveBeenCalledWith({ type: 'setProgramActive', id: 2, active: true }, { queue: false });
    expect(row('Urlaub').queryByText(/^(inaktiv|inactive)$/)).toBeNull();
  });

  it('lets others run operable programs only, without settings', async () => {
    await setup('user');
    expect(screen.queryByRole('button', { name: /Einstellungen von|Settings of/ })).toBeNull();
    expect(row('Urlaub').queryByRole('button')).toBeNull();
    fireEvent.click(row('Abends').getByRole('button', { name: /(Ausführen|Run) Abends/ }));
    await waitFor(() => expect(request).toHaveBeenCalledWith({ type: 'runProgram', id: 1 }, { queue: false }));
  });
});
