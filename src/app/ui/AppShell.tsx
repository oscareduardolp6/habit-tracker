import { DetailPage } from '../../features/detail/ui/containers/DetailPage';
import { EntrySheetContainer } from '../../features/entries/ui/containers/EntrySheetContainer';
import { HabitEditorContainer } from '../../features/habits/ui/containers/HabitEditorContainer';
import { LoopImportSection } from '../../features/loop-import/ui/containers/LoopImportSection';
import { SettingsPage } from '../../features/settings/ui/containers/SettingsPage';
import { TodayPage } from '../../features/today/ui/containers/TodayPage';
import { ToastStack } from '../../shared/ui/ToastStack';
import { useRoute } from '../router';
import type { Route } from '../router';
import { useAppStore } from '../store-context';
import { DemoBanner } from './DemoBanner';

function ActivePage({ route }: { route: Route }) {
  switch (route.name) {
    case 'today':
      return <TodayPage />;
    case 'habit':
      return <DetailPage habitId={route.id} />;
    case 'settings':
      return <SettingsPage importSection={<LoopImportSection />} />;
  }
}

/** Una columna centrada; las hojas y los toasts se montan siempre y cada
 *  container decide si le toca pintarse. */
export function AppShell() {
  const route = useRoute();
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  return (
    <>
      <main className="h-full overflow-y-auto">
        <div className="mx-auto max-w-2xl px-3 pb-24 pt-5 sm:px-6">
          <DemoBanner />
          <ActivePage route={route} />
        </div>
      </main>
      <HabitEditorContainer />
      <EntrySheetContainer />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
