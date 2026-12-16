import { usePageTitle } from '@/shared/hooks';
import { CheckboxRow } from '../components/CheckboxRow';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { useSettings } from '../model/SettingsProvider';

export default function SettingsPage() {
  usePageTitle('Settings');
  const { settings, updateSettings } = useSettings();

  return (
    <div className="page page-narrow">
      <h1>Settings</h1>
      <p className="page-lead">Changes are saved in this browser as you make them.</p>

      <ChoiceGroup
        name="theme"
        legend="Theme"
        value={settings.theme}
        options={[
          { value: 'system', label: 'Same as the device' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
        onChange={(theme) => updateSettings({ theme })}
      />

      <fieldset className="choices">
        <legend>Notify me when</legend>
        <CheckboxRow
          label="A work is added to the schedule"
          checked={settings.notifyNewWork}
          onChange={(notifyNewWork) => updateSettings({ notifyNewWork })}
        />
        <CheckboxRow
          label="A work reaches 100%"
          checked={settings.notifyFinishedWork}
          onChange={(notifyFinishedWork) => updateSettings({ notifyFinishedWork })}
        />
      </fieldset>

      <ChoiceGroup
        name="mockFailure"
        legend="Server failures for the demo"
        value={settings.mockFailure}
        options={[
          { value: 'none', label: 'Off' },
          {
            value: 'writes',
            label: 'Reject changes',
            hint: 'Save progress on the Schedule page to see the old value come back.',
          },
          {
            value: 'all',
            label: 'Reject everything',
            hint: 'Reload the Schedule page to see the loading error.',
          },
        ]}
        onChange={(mockFailure) => updateSettings({ mockFailure })}
      />
    </div>
  );
}
