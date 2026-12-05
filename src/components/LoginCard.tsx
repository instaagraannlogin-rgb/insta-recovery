import {FormEvent, useRef, useState} from 'react';
import {Eye, EyeOff, Lock, User} from 'lucide-react';
import {
  MAX_ACCOUNT_LENGTH,
  getAccountCharacterStatus,
  validateLoginInput,
} from '../utils/recovery';

interface LoginCardProps {
  initialMode?: 'login' | 'signup';
  onForgotPassword: () => void;
  onAuthSuccess?: (account: {id: string; email: string}) => void;
  onNotify?: (message: string, title?: string) => void;
}

export function LoginCard({
  initialMode = 'login',
  onForgotPassword,
  onAuthSuccess,
  onNotify,
}: LoginCardProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const formWrapperRef = useRef<HTMLDivElement | null>(null);

  const charStatus = getAccountCharacterStatus(email);

  const triggerShake = () => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = formWrapperRef.current;
    if (el && typeof el.animate === 'function') {
      el.animate(
        [
          {transform: 'translateX(0)'},
          {transform: 'translateX(-6px)'},
          {transform: 'translateX(6px)'},
          {transform: 'translateX(-4px)'},
          {transform: 'translateX(4px)'},
          {transform: 'translateX(-2px)'},
          {transform: 'translateX(2px)'},
          {transform: 'translateX(0)'},
        ],
        {duration: 360, easing: 'ease-in-out'},
      );
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateLoginInput(email, password);
    setEmailError(validation.emailError);
    setPasswordError(validation.passwordError);

    if (!validation.isValid) {
      triggerShake();
      return;
    }

    const trimmedEmail = email.trim();
    setPassword('');
    onNotify?.(
      mode === 'signup'
        ? `Account created and signed in as ${trimmedEmail}.`
        : `Signed in as ${trimmedEmail}.`,
      mode === 'signup' ? 'Welcome' : 'Welcome back',
    );
    onAuthSuccess?.({
      id: 'session-user',
      email: trimmedEmail,
    });
  };

  return (
    <main className="min-h-[80vh] flex justify-center items-start py-[60px] px-[20px] max-[480px]:py-[45px]">
      <div className="w-full max-w-[390px] max-[480px]:max-w-[350px] text-center">
        <div
          className="w-[85px] h-[85px] border-2 border-[#262626] dark:border-[#e4e4e7] rounded-full mx-auto mb-[25px] flex justify-center items-center text-[#262626] dark:text-[#f3f4f6]"
          aria-hidden="true"
        >
          <User className="w-9 h-9 stroke-[1.75]" />
        </div>

        <h2 className="text-[22px] font-bold mb-[15px]">
          {mode === 'login' ? 'Sign in' : 'Create account'}
        </h2>

        <p className="text-[14px] leading-[1.5] text-[#737373] dark:text-[#a1a1aa] mb-[25px]">
          {mode === 'login'
            ? 'Enter your email and password to access your dashboard.'
            : 'Create an account with your email and password.'}
        </p>

        <div ref={formWrapperRef}>
          <form id="loginForm" onSubmit={handleSubmit} noValidate>
            <div
              className={`relative ${
                emailError || charStatus.showCounter ? 'mb-[8px]' : 'mb-[12px]'
              }`}
            >
              <input
                type="email"
                id="login-email"
                autoComplete="email"
                aria-label="Email address"
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'login-email-error' : undefined}
                placeholder="Email address"
                maxLength={MAX_ACCOUNT_LENGTH}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value.slice(0, MAX_ACCOUNT_LENGTH));
                  if (emailError) setEmailError('');
                }}
                required
                className={`peer w-full py-[14px] pr-[14px] pl-[42px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none ${
                  emailError
                    ? 'border-[#ed4956] dark:border-[#f87171] focus:border-[#ed4956]'
                    : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                }`}
              />
              <User
                className={`w-[18px] h-[18px] pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 transition-colors ${
                  emailError
                    ? 'text-[#ed4956] dark:text-[#f87171]'
                    : 'text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]'
                }`}
                aria-hidden="true"
              />
            </div>

            {(emailError || charStatus.showCounter) && (
              <div className="flex items-start justify-between gap-2 mb-[12px]">
                {emailError ? (
                  <p
                    id="login-email-error"
                    role="alert"
                    className="text-[#ed4956] dark:text-[#f87171] text-[13px] text-left"
                  >
                    {emailError}
                  </p>
                ) : (
                  <span />
                )}
                {charStatus.showCounter && (
                  <span
                    className={`text-[12px] tabular-nums whitespace-nowrap ${
                      charStatus.isAtLimit
                        ? 'text-[#ed4956] dark:text-[#f87171] font-bold'
                        : 'text-[#b45309] dark:text-[#fbbf24]'
                    }`}
                  >
                    {charStatus.count}/{charStatus.max}
                  </span>
                )}
              </div>
            )}

            <div
              className={`relative ${
                passwordError ? 'mb-[8px]' : 'mb-[15px]'
              }`}
            >
              <input
                type={showPassword ? 'text' : 'password'}
                id="login-password"
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                aria-label="Password"
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError ? 'login-password-error' : undefined
                }
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                }}
                required
                className={`peer w-full py-[14px] pr-[42px] pl-[42px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none ${
                  passwordError
                    ? 'border-[#ed4956] dark:border-[#f87171] focus:border-[#ed4956]'
                    : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                }`}
              />
              <Lock
                className={`w-[18px] h-[18px] pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 transition-colors ${
                  passwordError
                    ? 'text-[#ed4956] dark:text-[#f87171]'
                    : 'text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]'
                }`}
                aria-hidden="true"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-[12px] top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#a1a1aa] hover:text-[#262626] dark:hover:text-[#f3f4f6] p-1 cursor-pointer bg-transparent border-0"
              >
                {showPassword ? (
                  <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                ) : (
                  <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>

            {passwordError && (
              <p
                id="login-password-error"
                role="alert"
                className="text-[#ed4956] dark:text-[#f87171] text-[13px] text-left mb-[15px]"
              >
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              className="w-full p-[13px] bg-[#0095f6] hover:bg-[#1877f2] text-white border-0 rounded-[5px] text-[14px] font-bold cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              {mode === 'login' ? 'Log In' : 'Sign Up'}
            </button>
          </form>
        </div>

        <button
          type="button"
          onClick={onForgotPassword}
          className="inline-block mt-[25px] text-[#262626] dark:text-[#f3f4f6] bg-transparent border-0 text-[14px] font-bold cursor-pointer hover:underline"
        >
          Forgot password?
        </button>

        <div className="mt-[14px]">
          <button
            type="button"
            onClick={() => {
              setMode((prev) => (prev === 'login' ? 'signup' : 'login'));
              setEmailError('');
              setPasswordError('');
            }}
            className="text-[#0095f6] hover:text-[#1877f2] bg-transparent border-0 text-[13px] font-semibold cursor-pointer"
          >
            {mode === 'login'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Log in'}
          </button>
        </div>
      </div>
    </main>
  );
}
