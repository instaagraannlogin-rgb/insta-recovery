import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {MESSAGE_ERROR, NAME_ERROR} from '../utils/recovery';
import {DashboardCard} from './DashboardCard';

describe('DashboardCard', () => {
  it('displays signed-in user email and logs out cleanly', async () => {
    const user = userEvent.setup();
    const onLoggedOut = vi.fn();

    render(
      <DashboardCard
        userId="session-user"
        userEmail="alex@example.com"
        onLoggedOut={onLoggedOut}
        onResetPassword={vi.fn()}
      />,
    );

    expect(screen.getByTestId('dashboard-user-email')).toHaveTextContent(
      'alex@example.com',
    );
    expect(screen.getByText(/No submissions yet/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: 'Log out'}));
    expect(onLoggedOut).toHaveBeenCalledTimes(1);
  });

  it('validates, renders, and removes inquiries in memory without backend storage', async () => {
    const user = userEvent.setup();
    const onNotify = vi.fn();

    render(
      <DashboardCard
        userId="session-user"
        userEmail="alex@example.com"
        onLoggedOut={vi.fn()}
        onResetPassword={vi.fn()}
        onNotify={onNotify}
      />,
    );

    await user.click(screen.getByRole('button', {name: 'Submit Form'}));
    const alerts = screen.getAllByRole('alert');
    expect(alerts[0]).toHaveTextContent(NAME_ERROR);
    expect(alerts[1]).toHaveTextContent(MESSAGE_ERROR);

    await user.type(screen.getByLabelText('Full name'), 'Alex Morgan');
    await user.type(screen.getByLabelText('Phone number'), '555-0100');
    await user.type(
      screen.getByLabelText('Message'),
      'Please send my invoice receipt.',
    );
    await user.click(screen.getByRole('button', {name: 'Submit Form'}));

    expect(
      screen.getByText('Please send my invoice receipt.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Your inquiry has been submitted for this session.'),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {name: 'Delete submission from Alex Morgan'}),
    );
    expect(
      screen.queryByText('Please send my invoice receipt.'),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/No submissions yet/i)).toBeInTheDocument();
  });
});
