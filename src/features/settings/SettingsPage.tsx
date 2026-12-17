import { Card } from '@/shared/ui';
import { type Theme, useSettings } from './SettingsContext';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function SettingsPage() {
  const { theme, setTheme, simulateErrors, setSimulateErrors } = useSettings();

  return (
    <div className="page narrow">
      <h2>Settings</h2>

      <Card title="Appearance">
        <div className="row">
          {THEMES.map((t) => (
            <label key={t.value} className="radio">
              <input
                type="radio"
                name="theme"
                value={t.value}
                checked={theme === t.value}
                onChange={() => setTheme(t.value)}
              />
              {t.label}
            </label>
          ))}
        </div>
      </Card>

      <Card title="Developer">
        <label className="checkbox">
          <input
            type="checkbox"
            checked={simulateErrors}
            onChange={(e) => setSimulateErrors(e.target.checked)}
          />
          Simulate network errors (about 30% of requests fail)
        </label>
        <p className="muted small">
          Useful to check error states and the rollback of optimistic updates. Works only with the mock API.
        </p>
      </Card>
    </div>
  );
}
