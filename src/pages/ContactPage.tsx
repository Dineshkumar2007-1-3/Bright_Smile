import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  LogIn,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import { useFirebase } from '../firebase/authContext';
import { getFriendlyFirestoreMessage } from '../firebase/errors';
import { createInquiry } from '../firebase/firestoreService';
import { BLUEPRINT_LIMITS, EMAIL_PATTERN } from '../firebase/validation';
import { ContactInquiry, ToastNotice } from '../types/clinic';
import { generateInquiryId } from '../utils/storage';

interface ContactPageProps {
  onNotify: (notice: Omit<ToastNotice, 'id'>) => void;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNotify }) => {
  const { user, authReady, authBusy, signInWithGoogle } = useFirebase();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('General Question');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState<ContactInquiry | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const whatsappUrl = `https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
    CLINIC_INFO.whatsappPrefill,
  )}`;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < BLUEPRINT_LIMITS.nameMin || name.trim().length > BLUEPRINT_LIMITS.nameMax) {
      next.name = 'Please enter your full name (2–120 characters).';
    }
    if (!EMAIL_PATTERN.test(email.trim()) || email.trim().length > BLUEPRINT_LIMITS.emailMax) {
      next.email = 'Please enter a valid email address.';
    }
    const digits = phone.replace(/\D/g, '');
    if (phone.trim() && (digits.length < 7 || digits.length > 15 || phone.trim().length > BLUEPRINT_LIMITS.phoneMax)) {
      next.phone = 'Please enter a valid phone number (7–15 digits).';
    }
    if (subject.trim().length < BLUEPRINT_LIMITS.subjectMin) {
      next.subject = 'Please choose a topic.';
    }
    if (
      message.trim().length < BLUEPRINT_LIMITS.messageInquiryMin ||
      message.trim().length > BLUEPRINT_LIMITS.messageInquiryMax
    ) {
      next.message = `Please enter a message between ${BLUEPRINT_LIMITS.messageInquiryMin} and ${BLUEPRINT_LIMITS.messageInquiryMax} characters.`;
    }
    return next;
  };

  const handleSignIn = async () => {
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        onNotify({
          type: 'success',
          title: 'Signed in with Google',
          message: 'You can now submit your inquiry to Cloud Firestore.',
        });
      }
    } catch {
      onNotify({
        type: 'error',
        title: 'Sign-in failed',
        message: 'Please allow the Google sign-in popup and try again.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onNotify({
        type: 'info',
        title: 'Sign in required',
        message: 'Please sign in with Google before submitting your inquiry.',
      });
      return;
    }

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      onNotify({
        type: 'error',
        title: 'Please check the contact form',
        message: 'Some required fields need your attention.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const inquiry = await createInquiry({
        id: generateInquiryId(),
        userId: user.uid,
        name,
        email,
        phone: phone.trim(),
        subject,
        message,
      });
      setSubmittedInquiry(inquiry);
      setMessage('');
      setPhone('');
      onNotify({
        type: 'success',
        title: 'Inquiry saved to database',
        message: `Reference ${inquiry.id} is visible to clinic admins.`,
      });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not save inquiry',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-page-enter">
      {/* Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-16">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0D7F87]">Contact BrightSmile</p>
          <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
            Questions, directions, and general inquiries
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#4A6475]">
            Inquiries submitted below are stored securely in Cloud Firestore and reviewed inside the Admin Dashboard. Clinic address and phone details are customizable placeholders.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details Column */}
          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-2xl border border-[#DCE8EF] bg-[#F7FBFE] p-7">
              <h2 className="font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
                Clinic Details (Placeholder)
              </h2>
              <div className="mt-5 space-y-5 text-sm text-[#3E596A]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F2736]">Address</p>
                    <p className="mt-0.5 leading-relaxed">
                      {CLINIC_INFO.addressLine1}
                      <br />
                      {CLINIC_INFO.addressLine2}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F2736]">Phone</p>
                    <a
                      href={`tel:${CLINIC_INFO.phoneHref}`}
                      className="mt-0.5 inline-block tabular-nums transition-colors hover:text-[#0D7F87]"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F2736]">Email</p>
                    <a
                      href={`mailto:${CLINIC_INFO.email}`}
                      className="mt-0.5 inline-block transition-colors hover:text-[#0D7F87]"
                    >
                      {CLINIC_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div className="w-full">
                    <p className="font-semibold text-[#0F2736]">Opening Hours</p>
                    <dl className="mt-1.5 space-y-1.5 text-xs">
                      {CLINIC_INFO.hours.map((entry) => (
                        <div key={entry.days} className="flex justify-between gap-4">
                          <dt className="text-[#4A6475]">{entry.days}</dt>
                          <dd className="font-medium text-[#0F2736] tabular-nums">{entry.time}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>

              <div className="mt-7 border-t border-[#DCE8EF] pt-5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0E8A72] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B715D]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
                <p className="mt-2 text-center text-xs text-[#6C8596] tabular-nums">
                  WhatsApp: {CLINIC_INFO.whatsappDisplay}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#DCE8EF] bg-white p-7 sm:p-9">
              <h2 className="font-[var(--font-display)] text-2xl font-bold text-[#0F2736]">
                Send an Inquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#4A6475]">
                Messages are persisted in Cloud Firestore and accessible only to you and verified clinic administrators.
              </p>

              {authReady && !user && (
                <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#BFE0E2] bg-[#F1FAFA] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-[#2E4D5E]">
                    Sign in with Google to submit a verified inquiry.
                  </p>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={handleSignIn}
                    className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D7F87] px-4 text-xs font-semibold text-white hover:bg-[#09656C] disabled:opacity-65 whitespace-nowrap"
                  >
                    {authBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    Sign In with Google
                  </button>
                </div>
              )}

              {submittedInquiry && (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#B8DFDF] bg-[#EFF9F9] p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div className="text-sm text-[#0F2736]">
                    <p className="font-semibold">
                      Inquiry saved (Reference: <span className="font-[var(--font-mono)]">{submittedInquiry.id}</span>)
                    </p>
                    <p className="mt-0.5 text-[#3F5C6C]">
                      Thank you, {submittedInquiry.name}. Your message is stored in Cloud Firestore and visible inside the Admin Dashboard.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-[#0F2736]">
                      Full Name <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.nameMax}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                      }}
                      placeholder="Alex Rivera"
                      className={`mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.name
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-[#0F2736]">
                      Email Address <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={BLUEPRINT_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="you@example.com"
                      className={`mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.email
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-semibold text-[#0F2736]">
                      Phone Number <span className="text-xs font-normal text-[#6C8596]">(optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      maxLength={BLUEPRINT_LIMITS.phoneMax}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="+1 (555) 012-3456"
                      className={`mt-1.5 min-h-[44px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.phone
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.phone}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-sm font-semibold text-[#0F2736]">
                      Topic <span className="text-[#C24141]">*</span>
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C8DCE6] bg-white px-3.5 text-sm text-[#0F2736] focus:border-[#0D7F87] focus:outline-none"
                    >
                      <option>General Question</option>
                      <option>Treatment Pricing Guide</option>
                      <option>Insurance &amp; Payment Options</option>
                      <option>Pediatric First Visit</option>
                      <option>Clinic Directions &amp; Parking</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-[#0F2736]">
                    Message <span className="text-[#C24141]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    maxLength={BLUEPRINT_LIMITS.messageInquiryMax}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                    }}
                    placeholder="Share how our clinic can help you..."
                    className={`mt-1.5 w-full rounded-xl border p-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                      errors.message
                        ? 'border-[#C24141] focus:border-[#C24141]'
                        : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D7F87] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C] disabled:opacity-65"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving Inquiry...
                    </>
                  ) : (
                    'Send Inquiry'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Stylized Demo Location Map */}
      <section className="border-t border-[#DCE8EF] bg-[#F5FAFD] py-14 lg:py-16">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#0D7F87]">Clinic Map</p>
              <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[#0F2736]">
                Demo Location — Harborview Medical District
              </h2>
            </div>
            <p className="font-[var(--font-mono)] text-xs text-[#6C8596]">
              {CLINIC_INFO.coordinatesLabel}
            </p>
          </div>

          <div className="relative mt-6 overflow-hidden rounded-2xl border border-[#DCE8EF] bg-[#E8F2F7]">
            <svg
              viewBox="0 0 1200 360"
              className="block h-[300px] w-full object-cover sm:h-[360px]"
              role="img"
              aria-label="Illustrative demo map showing BrightSmile Dental Clinic placeholder location at 420 Harborview Avenue"
              preserveAspectRatio="xMidYMid slice"
            >
              <rect width="1200" height="360" fill="#E8F2F7" />
              <rect x="60" y="34" width="210" height="120" rx="16" fill="#D4EADF" />
              <rect x="860" y="210" width="260" height="125" rx="20" fill="#D4EADF" />
              <path d="M0 290 C 260 250, 440 340, 720 295 C 940 260, 1080 300, 1200 280 L 1200 360 L 0 360 Z" fill="#C9E3F0" />
              <g stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round">
                <line x1="0" y1="110" x2="1200" y2="110" />
                <line x1="0" y1="215" x2="1200" y2="215" />
                <line x1="305" y1="0" x2="305" y2="360" />
                <line x1="600" y1="0" x2="600" y2="360" />
                <line x1="890" y1="0" x2="890" y2="360" />
              </g>
              <g stroke="#FFFFFF" strokeWidth="6">
                <line x1="150" y1="0" x2="150" y2="360" />
                <line x1="455" y1="0" x2="455" y2="360" />
                <line x1="745" y1="0" x2="745" y2="360" />
                <line x1="1040" y1="0" x2="1040" y2="360" />
              </g>
              <path
                d="M305 215 L 600 215 L 600 162"
                fill="none"
                stroke="#0D7F87"
                strokeWidth="4"
                strokeDasharray="8 6"
              />
              <rect x="330" y="130" width="105" height="65" rx="8" fill="#D4E4ED" />
              <rect x="475" y="130" width="105" height="65" rx="8" fill="#CFE1EB" />
              <rect x="625" y="130" width="100" height="65" rx="8" fill="#D4E4ED" />
              <rect x="625" y="25" width="100" height="65" rx="8" fill="#D9E7EF" />
              <rect x="475" y="25" width="105" height="65" rx="8" fill="#D9E7EF" />
              <text x="390" y="103" fill="#5B788A" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
                North Terrace St
              </text>
              <text x="355" y="238" fill="#5B788A" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
                Harborview Avenue
              </text>
              <text x="112" y="98" fill="#4E7866" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
                Civic Park
              </text>
              <text x="935" y="268" fill="#4E7866" fontSize="12" fontFamily="DM Sans, sans-serif" fontWeight="600">
                Bayfront Plaza
              </text>
            </svg>

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="pointer-events-auto flex max-w-sm items-start gap-3.5 rounded-2xl border border-[#C5D8E2] bg-white/95 p-4 shadow-xl shadow-[#0F2736]/12 backdrop-blur-xs">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0D7F87] text-white">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#0D7F87]">Demo Location Pin</p>
                  <p className="font-[var(--font-display)] text-sm font-bold text-[#0F2736]">
                    {CLINIC_INFO.name}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4A6475]">
                    {CLINIC_INFO.addressLine1}
                    <br />
                    {CLINIC_INFO.addressLine2}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0D7F87]">
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    Replace with real Google Maps embed in production
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
