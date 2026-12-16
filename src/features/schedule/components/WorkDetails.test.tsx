import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WorkDetails } from './WorkDetails';

/** The presenter is tested with plain props: no providers, no network. */
describe('WorkDetails', () => {
  it('reports the edited progress to its container', () => {
    const onUpdate = vi.fn();
    render(
      <WorkDetails
        work={{
          id: 'w',
          siteId: 's',
          crewId: 'c',
          name: 'Piling',
          start: '2026-03-02',
          end: '2026-03-11',
          progress: 40,
        }}
        site={undefined}
        crew={undefined}
        day="2026-03-06"
        saving={false}
        onUpdate={onUpdate}
        onDelete={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    const save = screen.getByRole('button', { name: 'Save progress' });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByRole('slider'), { target: { value: '75' } });
    fireEvent.click(save);
    expect(onUpdate).toHaveBeenCalledWith({ progress: 75 });
  });
});
