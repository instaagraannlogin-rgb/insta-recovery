import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {
  EMPTY_ACCOUNT_ERROR,
  EMPTY_OTP_ERROR,
  INVALID_EMAIL_ERROR,
  INVALID_OTP_ERROR,
  LINK_SENT_MESSAGE,
  MAX_ACCOUNT_LENGTH,
} from '../utils/recovery';
import {RecoveryCard} from './RecoveryCard';

describe('RecoveryCard', () => {
  it('validates empty, non-email, and malformed email entries', async () => {
    const user = userEvent.setup();
    render(<RecoveryCard />);

    const input = screen.getByRole('textbox', {name: 'Email address'});
    const submitBtn = screen.getByRole('button', {name: 'Continue'});

    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_ACCOUNT_ERROR);
    expect(input).toHaveAttribute('aria-invalid', 'true');

    await user.type(input, 'alex_dev');
    await user.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(INVALID_EMAIL_ERROR);
  });

  it('shows approaching character limit counter at 50+ characters and enforces 64-char max', async () => {
    const user = userEvent.setup();
    render(<RecoveryCard />);

    const input = screen.getByRole('textbox', {name: 'Email address'});
    await user.type(input, 'a'.repeat(50));
    expect(screen.getByText('50/64')).toBeInTheDocument();

    await user.type(input, 'b'.repeat(20));
    expect(input).toHaveValue('a'.repeat(50) + 'b'.repeat(14));
    expect(
      screen.getByText(`${MAX_ACCOUNT_LENGTH}/${MAX_ACCOUNT_LENGTH}`),
    ).toBeInTheDocument();
  });

  it('advances to 8-digit OTP verification and forwards verified email', async () => {
    const user = userEvent.setup();
    const onNotify = vi.fn();
    const onBackToLogin = vi.fn();
    const onOtpVerified = vi.fn();

    render(
      <RecoveryCard
        onBackToLogin={onBackToLogin}
        onOtpVerified={onOtpVerified}
        onNotify={onNotify}
      />,
    );

    await user.type(
      screen.getByRole('textbox', {name: 'Email address'}),
      '  alex@example.com  ',
    );
    await user.click(screen.getByRole('button', {name: 'Continue'}));

    expect(
      screen.getByRole('heading', {name: 'Check your email'}),
    ).toBeInTheDocument();
    expect(onNotify).toHaveBeenCalledWith(
      LINK_SENT_MESSAGE,
      'Reset email sent',
    );

    const otpInput = screen.getByRole('textbox', {
      name: '8-digit verification code',
    });
    expect(otpInput).toHaveAttribute('maxLength', '8');
    expect(screen.getByText('0/8 digits')).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: 'Verify code'}));
    expect(screen.getByRole('alert')).toHaveTextContent(EMPTY_OTP_ERROR);
    expect(onOtpVerified).not.toHaveBeenCalled();

    await user.type(otpInput, '12ab3456');
    expect(otpInput).toHaveValue('123456');
    expect(screen.getByText('6/8 digits')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Verify code'}));
    expect(screen.getByRole('alert')).toHaveTextContent(INVALID_OTP_ERROR);
    expect(onOtpVerified).not.toHaveBeenCalled();

    await user.type(otpInput, '7890');
    expect(otpInput).toHaveValue('12345678');
    expect(screen.getByText('8/8 digits')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Verify code'}));

    expect(onOtpVerified).toHaveBeenCalledWith('alex@example.com');

    await user.click(screen.getByRole('link', {name: 'Back to login'}));
    expect(onBackToLogin).toHaveBeenCalledTimes(1);
  });
});
