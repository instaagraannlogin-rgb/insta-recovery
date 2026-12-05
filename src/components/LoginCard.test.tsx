import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {
  EMPTY_ACCOUNT_ERROR,
  EMPTY_PASSWORD_ERROR,
  INVALID_EMAIL_ERROR,
} from '../utils/recovery';
import {LoginCard} from './LoginCard';

describe('LoginCard', () => {
  it('validates email and password locally before signing in', async () => {
    const user = userEvent.setup();
    const onAuthSuccess = vi.fn();
    render(
      <LoginCard onForgotPassword={vi.fn()} onAuthSuccess={onAuthSuccess} />,
    );

    await user.click(screen.getByRole('button', {name: 'Log In'}));
    const alerts = screen.getAllByRole('alert');
    expect(alerts[0]).toHaveTextContent(EMPTY_ACCOUNT_ERROR);
    expect(alerts[1]).toHaveTextContent(EMPTY_PASSWORD_ERROR);
    expect(onAuthSuccess).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Email address'), 'bad@');
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.click(screen.getByRole('button', {name: 'Log In'}));
    expect(screen.getByRole('alert')).toHaveTextContent(INVALID_EMAIL_ERROR);
    expect(onAuthSuccess).not.toHaveBeenCalled();
  });

  it('signs in locally with valid email and password without backend storage', async () => {
    const user = userEvent.setup();
    const onAuthSuccess = vi.fn();
    const onNotify = vi.fn();

    render(
      <LoginCard
        onForgotPassword={vi.fn()}
        onAuthSuccess={onAuthSuccess}
        onNotify={onNotify}
      />,
    );

    await user.type(
      screen.getByLabelText('Email address'),
      '  alex@example.com  ',
    );
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.click(screen.getByRole('button', {name: 'Log In'}));

    expect(onAuthSuccess).toHaveBeenCalledWith({
      id: 'session-user',
      email: 'alex@example.com',
    });
    expect(onNotify).toHaveBeenCalledWith(
      'Signed in as alex@example.com.',
      'Welcome back',
    );
  });

  it('supports toggling between Sign In and Sign Up modes locally', async () => {
    const user = userEvent.setup();
    const onAuthSuccess = vi.fn();

    render(
      <LoginCard onForgotPassword={vi.fn()} onAuthSuccess={onAuthSuccess} />,
    );

    await user.click(
      screen.getByRole('button', {name: "Don't have an account? Sign up"}),
    );
    expect(
      screen.getByRole('heading', {name: 'Create account'}),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Email address'), 'new@example.com');
    await user.type(screen.getByLabelText('Password'), 'Secret123');
    await user.click(screen.getByRole('button', {name: 'Sign Up'}));

    expect(onAuthSuccess).toHaveBeenCalledWith({
      id: 'session-user',
      email: 'new@example.com',
    });
  });
});
