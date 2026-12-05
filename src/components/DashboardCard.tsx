import {FormEvent, useEffect, useState} from 'react';
import {
  CheckCircle2,
  LogOut,
  Mail,
  MessageSquare,
  Phone,
  Trash2,
  User,
} from 'lucide-react';
import {validateContactSubmission} from '../utils/recovery';

export interface ContactSubmissionRecord {
  id: string;
  user_id: string;
  name: string;
  email: string;
  phone_number: string;
  message: string;
  created_at: string;
}

interface DashboardCardProps {
  userId: string;
  userEmail: string;
  onLoggedOut: () => void;
  onResetPassword: () => void;
  onNotify?: (message: string, title?: string) => void;
}

export function DashboardCard({
  userId,
  userEmail,
  onLoggedOut,
  onResetPassword,
  onNotify,
}: DashboardCardProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState(userEmail);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');

  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneNumberError, setPhoneNumberError] = useState('');
  const [messageError, setMessageError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [submissions, setSubmissions] = useState<ContactSubmissionRecord[]>([]);

  useEffect(() => {
    setEmail(userEmail);
  }, [userEmail]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = validateContactSubmission({
      name,
      email,
      phoneNumber,
      message,
    });
    setNameError(validation.nameError);
    setEmailError(validation.emailError);
    setPhoneNumberError(validation.phoneNumberError);
    setMessageError(validation.messageError);
    setFormSuccess('');

    if (!validation.isValid) {
      return;
    }

    const record: ContactSubmissionRecord = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `local-${Date.now()}`,
      user_id: userId,
      name: name.trim(),
      email: email.trim(),
      phone_number: phoneNumber.trim(),
      message: message.trim(),
      created_at: new Date().toISOString(),
    };

    setSubmissions((prev) => [record, ...prev]);
    setName('');
    setPhoneNumber('');
    setMessage('');
    setFormSuccess('Your inquiry has been submitted for this session.');
    onNotify?.('Your message has been added to this session.', 'Submitted');
  };

  const handleDelete = (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
    onNotify?.('Submission removed.', 'Removed');
  };

  const handleLogout = () => {
    setSubmissions([]);
    onNotify?.('You have been logged out.', 'Signed out');
    onLoggedOut();
  };

  return (
    <main className="min-h-[80vh] flex justify-center items-start py-[45px] px-[20px] max-[480px]:py-[30px]">
      <div className="w-full max-w-[540px] space-y-6">
        <section className="border border-[#dbdbdb] dark:border-[#27272a] rounded-[8px] p-5 bg-white dark:bg-[#18181b] flex flex-wrap items-center justify-between gap-4">
          <div className="text-left">
            <h2 className="text-[20px] font-bold text-[#262626] dark:text-[#f3f4f6]">
              User Dashboard
            </h2>
            <p className="text-[13px] text-[#737373] dark:text-[#a1a1aa] mt-1">
              Signed in as{' '}
              <span
                data-testid="dashboard-user-email"
                className="font-semibold text-[#262626] dark:text-[#f3f4f6]"
              >
                {userEmail}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResetPassword}
              className="px-3 py-2 text-[13px] font-semibold text-[#0095f6] hover:text-[#1877f2] bg-[#fafafa] dark:bg-[#1c1c20] hover:bg-[#f4f4f5] dark:hover:bg-[#27272a] border border-[#dbdbdb] dark:border-[#323238] rounded-[5px] cursor-pointer transition-colors"
            >
              Reset password
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-2 text-[13px] font-bold text-[#262626] dark:text-[#f3f4f6] hover:bg-[#fafafa] dark:hover:bg-[#27272a] bg-white dark:bg-[#1c1c20] border border-[#dbdbdb] dark:border-[#323238] rounded-[5px] cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Log out</span>
            </button>
          </div>
        </section>

        <section className="border border-[#dbdbdb] dark:border-[#27272a] rounded-[8px] p-6 bg-white dark:bg-[#18181b]">
          <h3 className="text-[18px] font-bold text-[#262626] dark:text-[#f3f4f6] mb-1">
            Submit an inquiry
          </h3>
          <p className="text-[13px] text-[#737373] dark:text-[#a1a1aa] mb-5">
            Preview the inquiry form in memory for your current session without
            backend storage.
          </p>

          {formSuccess && (
            <div
              role="status"
              className="flex items-start gap-2 text-[13px] text-[#16803c] dark:text-[#4ade80] bg-[#f0fdf4] dark:bg-[#052e16]/50 border border-[#bbf7d0] dark:border-[#166534] rounded-[5px] p-3 mb-4"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{formSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div>
              <div className="relative">
                <input
                  type="text"
                  id="submission-name"
                  aria-label="Full name"
                  aria-invalid={Boolean(nameError)}
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError('');
                  }}
                  required
                  className={`peer w-full py-[12px] pr-[14px] pl-[40px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none ${
                    nameError
                      ? 'border-[#ed4956] dark:border-[#f87171]'
                      : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                  }`}
                />
                <User
                  className="w-[17px] h-[17px] pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]"
                  aria-hidden="true"
                />
              </div>
              {nameError && (
                <p
                  role="alert"
                  className="text-[#ed4956] dark:text-[#f87171] text-[12px] mt-1"
                >
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <input
                  type="email"
                  id="submission-email"
                  aria-label="Contact email"
                  aria-invalid={Boolean(emailError)}
                  placeholder="Contact email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  required
                  className={`peer w-full py-[12px] pr-[14px] pl-[40px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none ${
                    emailError
                      ? 'border-[#ed4956] dark:border-[#f87171]'
                      : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                  }`}
                />
                <Mail
                  className="w-[17px] h-[17px] pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]"
                  aria-hidden="true"
                />
              </div>
              {emailError && (
                <p
                  role="alert"
                  className="text-[#ed4956] dark:text-[#f87171] text-[12px] mt-1"
                >
                  {emailError}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <input
                  type="tel"
                  id="submission-phone"
                  aria-label="Phone number"
                  aria-invalid={Boolean(phoneNumberError)}
                  placeholder="Phone number (optional)"
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    if (phoneNumberError) setPhoneNumberError('');
                  }}
                  className={`peer w-full py-[12px] pr-[14px] pl-[40px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none ${
                    phoneNumberError
                      ? 'border-[#ed4956] dark:border-[#f87171]'
                      : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                  }`}
                />
                <Phone
                  className="w-[17px] h-[17px] pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]"
                  aria-hidden="true"
                />
              </div>
              {phoneNumberError && (
                <p
                  role="alert"
                  className="text-[#ed4956] dark:text-[#f87171] text-[12px] mt-1"
                >
                  {phoneNumberError}
                </p>
              )}
            </div>

            <div>
              <div className="relative">
                <textarea
                  id="submission-message"
                  aria-label="Message"
                  aria-invalid={Boolean(messageError)}
                  placeholder="How can we help?"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (messageError) setMessageError('');
                  }}
                  required
                  className={`peer w-full py-[12px] pr-[14px] pl-[40px] bg-[#fafafa] dark:bg-[#1c1c20] text-[#262626] dark:text-[#f3f4f6] placeholder:text-[#737373] dark:placeholder:text-[#8e8e93] border rounded-[5px] text-[14px] outline-none resize-y ${
                    messageError
                      ? 'border-[#ed4956] dark:border-[#f87171]'
                      : 'border-[#dbdbdb] dark:border-[#323238] focus:border-[#a8a8a8] dark:focus:border-[#52525b]'
                  }`}
                />
                <MessageSquare
                  className="w-[17px] h-[17px] pointer-events-none absolute left-[13px] top-[14px] text-[#737373] dark:text-[#a1a1aa] peer-focus:text-[#262626] dark:peer-focus:text-[#f3f4f6]"
                  aria-hidden="true"
                />
              </div>
              {messageError && (
                <p
                  role="alert"
                  className="text-[#ed4956] dark:text-[#f87171] text-[12px] mt-1"
                >
                  {messageError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full p-[13px] bg-[#0095f6] hover:bg-[#1877f2] text-white border-0 rounded-[5px] text-[14px] font-bold cursor-pointer flex items-center justify-center gap-2 transition-colors"
            >
              Submit Form
            </button>
          </form>
        </section>

        <section className="border border-[#dbdbdb] dark:border-[#27272a] rounded-[8px] p-6 bg-white dark:bg-[#18181b]">
          <h3 className="text-[16px] font-bold text-[#262626] dark:text-[#f3f4f6] mb-3">
            Your submissions
          </h3>

          {submissions.length === 0 ? (
            <p className="text-[13px] text-[#737373] dark:text-[#a1a1aa]">
              No submissions yet. Use the form above to submit an inquiry.
            </p>
          ) : (
            <ul className="space-y-3 list-none p-0 m-0">
              {submissions.map((item) => (
                <li
                  key={item.id}
                  className="border border-[#efefef] dark:border-[#2e2e33] bg-[#fafafa] dark:bg-[#202024] rounded-[5px] p-3.5 text-left"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14px] font-semibold text-[#262626] dark:text-[#f3f4f6]">
                        {item.name}
                      </p>
                      <p className="text-[12px] text-[#737373] dark:text-[#a1a1aa]">
                        {item.email}
                        {item.phone_number ? ` · ${item.phone_number}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Delete submission from ${item.name}`}
                      onClick={() => handleDelete(item.id)}
                      className="text-[#737373] dark:text-[#a1a1aa] hover:text-[#ed4956] dark:hover:text-[#f87171] bg-transparent border-0 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-[13px] text-[#262626] dark:text-[#f3f4f6] mt-2 whitespace-pre-wrap">
                    {item.message}
                  </p>
                  <p className="text-[11px] text-[#737373] dark:text-[#a1a1aa] mt-2">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
