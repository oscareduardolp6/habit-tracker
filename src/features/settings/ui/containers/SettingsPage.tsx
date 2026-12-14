import { ArrowLeft } from 'lucide-react';
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { useAuth } from '../../../../app/auth-context';
import { navigate } from '../../../../app/router';
import { useAppStore } from '../../../../app/store-context';
import { DAY_START_HOURS, DAYS_SHOWN_OPTIONS } from '../../domain/settings';
import { BackupSection } from './BackupSection';

const card = 'mt-4 rounded-2xl border border-border bg-surface p-4';
const select = 'rounded-lg border border-border bg-surface-2 px-2 py-1.5 text-sm';
const button = 'rounded-lg border border-border px-3 py-2 text-sm text-muted hover:bg-surface-2';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={card}>
      <h2 className="mb-3 text-sm font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** `importSection` la pone el shell: es UI de otra feature. */
export function SettingsPage({ importSection }: { importSection?: ReactNode }) {
  const { user, signIn, signOut } = useAuth();
  const settings = useAppStore((s) => s.settings);
  const habits = useAppStore((s) => s.habits);
  const changeSettings = useAppStore((s) => s.changeSettings);
  const archived = useMemo(() => habits.filter((h) => h.archived), [habits]);

  return (
    <>
      <header className="flex items-center gap-2">
        <button type="button" aria-label="Volver" onClick={() => navigate({ name: 'today' })} className="-ml-2 rounded-lg p-2 text-muted hover:bg-surface-2">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Ajustes</h1>
      </header>

      <Section title="Preferencias">
        <label className="flex items-center justify-between gap-3 text-sm">
          El día empieza a las
          <select className={select} value={settings.dayStartHour} onChange={(e) => changeSettings({ dayStartHour: Number(e.target.value) })}>
            {DAY_START_HOURS.map((h) => (
              <option key={h} value={h}>
                {h === 0 ? 'medianoche' : `${h} a. m.`}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-3 flex items-center justify-between gap-3 text-sm">
          Días en la lista
          <select className={select} value={settings.daysShown} onChange={(e) => changeSettings({ daysShown: Number(e.target.value) })}>
            {DAYS_SHOWN_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </Section>

      {archived.length > 0 && (
        <Section title="Archivados">
          <ul>
            {archived.map((h) => (
              <li key={h.id}>
                <button type="button" onClick={() => navigate({ name: 'habit', id: h.id })} className="w-full py-2 text-left text-sm text-muted hover:text-fg">
                  {h.name}
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="Respaldo">
        <BackupSection />
      </Section>

      {importSection && <Section title="Importar desde Loop">{importSection}</Section>}

      <Section title="Cuenta">
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="min-w-0 truncate text-sm text-muted">{user.email ?? user.displayName}</p>
            <button type="button" onClick={signOut} className={button}>
              Cerrar sesión
            </button>
          </div>
        ) : (
          <button type="button" onClick={signIn} className={button}>
            Iniciar sesión con Google
          </button>
        )}
      </Section>
    </>
  );
}
