import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  LogIn,
  MessageCircle,
  User,
  XCircle,
} from 'lucide-react';
import { CLINIC_INFO, DOCTORS, SERVICES, TIME_SLOTS } from '../data/clinicData';
import { useFirebase } from '../firebase/authContext';
import { getFriendlyFirestoreMessage } from '../firebase/errors';
import {
  createAppointmentAtomic,
  fetchBookedSlotsForDoctorDate,
} from '../firebase/firestoreService';
import { BLUEPRINT_LIMITS, EMAIL_PATTERN } from '../firebase/validation';
import { Appointment, PageRoute, ToastNotice } from '../types/clinic';
import {
  formatReadableDate,
  generateDemoBookingId,
  getTodayDateString,
} from '../utils/storage';
import {
  buildAppointmentWhatsAppMessage,
  buildAppointmentWhatsAppUrl,
} from '../utils/whatsapp';

interface BookingPageProps {
  myAppointments: Appointment[];
  appointmentsLoading: boolean;
  presetServiceId?: string;
  presetDoctorId?: string;
  onAppointmentCreated: (appointment: Appointment) => void;
  onCancelAppointment: (appointment: Appointment) => Promise<void>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (notice: Omit<ToastNotice, 'id'>) => void;
}

interface BookingErrors {
  patientName?: string;
  email?: string;
  phone?: string;
  serviceId?: string;
  doctorId?: string;
  date?: string;
  timeSlot?: string;
  message?: string;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  myAppointments,
  appointmentsLoading,
  presetServiceId,
  presetDoctorId,
  onAppointmentCreated,
  onCancelAppointment,
  onNavigate,
  onNotify,
}) => {
  const { user, authReady, authBusy, isAdmin, signInWithGoogle } = useFirebase();
  const today = getTodayDateString();

  const [patientName, setPatientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceId, setServiceId] = useState(presetServiceId || SERVICES[0].id);
  const [doctorId, setDoctorId] = useState(presetDoctorId || DOCTORS[0].id);
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<Appointment | null>(null);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Autofill name/email from Google account once signed in
  useEffect(() => {
    if (user) {
      setPatientName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  useEffect(() => {
    if (presetServiceId) setServiceId(presetServiceId);
  }, [presetServiceId]);

  useEffect(() => {
    if (presetDoctorId) setDoctorId(presetDoctorId);
  }, [presetDoctorId]);

  // Query real non-PII slot availability from Firestore for the selected dentist + date
  useEffect(() => {
    if (!authReady || !user || !doctorId || !date) {
      setBookedSlots(new Set());
      return;
    }

    let cancelled = false;
    setSlotsLoading(true);
    fetchBookedSlotsForDoctorDate(doctorId, date)
      .then((slots) => {
        if (!cancelled) {
          setBookedSlots(new Set(slots));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBookedSlots(new Set());
        }
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, doctorId, date]);

  // Clear time slot if switching doctor/date makes it unavailable
  useEffect(() => {
    if (timeSlot && bookedSlots.has(timeSlot)) {
      setTimeSlot('');
    }
  }, [bookedSlots, timeSlot]);

  const activeConfirmed = confirmed
    ? myAppointments.find((apt) => apt.id === confirmed.id) ?? confirmed
    : null;

  const selectedService = SERVICES.find((s) => s.id === serviceId);
  const selectedDoctor = DOCTORS.find((d) => d.id === doctorId);

  const validate = (): BookingErrors => {
    const next: BookingErrors = {};
    const trimmedName = patientName.trim();
    if (trimmedName.length < BLUEPRINT_LIMITS.nameMin || trimmedName.length > BLUEPRINT_LIMITS.nameMax) {
      next.patientName = 'Please enter the patient full name (2–120 characters).';
    }
    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > BLUEPRINT_LIMITS.emailMax) {
      next.email = 'Please enter a valid email address.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < BLUEPRINT_LIMITS.phoneMin || digits.length > 15 || phone.trim().length > BLUEPRINT_LIMITS.phoneMax) {
      next.phone = 'Please enter a valid mobile number (7–15 digits).';
    }
    if (!serviceId) next.serviceId = 'Please select a dental service.';
    if (!doctorId) next.doctorId = 'Please choose a preferred dentist.';
    if (!date) {
      next.date = 'Please select an appointment date.';
    } else if (date < today) {
      next.date = 'Past dates cannot be selected. Choose today or a future date.';
    }
    if (!timeSlot) {
      next.timeSlot = 'Please pick an available time slot.';
    } else if (bookedSlots.has(timeSlot)) {
      next.timeSlot = 'This time slot is already booked. Please choose another.';
    }
    if (message.trim().length > BLUEPRINT_LIMITS.messageAppointmentMax) {
      next.message = `Message must be ${BLUEPRINT_LIMITS.messageAppointmentMax} characters or fewer.`;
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
          message: `Ready to save appointments under ${signedIn.email}.`,
        });
      }
    } catch {
      onNotify({
        type: 'error',
        title: 'Sign-in cancelled or failed',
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
        message: 'Please sign in with Google to save your appointment to Cloud Firestore.',
      });
      return;
    }

    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      onNotify({
        type: 'error',
        title: 'Please complete required fields',
        message: 'Review the highlighted inputs before submitting your request.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createAppointmentAtomic({
        id: generateDemoBookingId(),
        userId: user.uid,
        patientName,
        email,
        phone,
        serviceId,
        serviceName: selectedService?.name ?? 'General Dental Checkup',
        doctorId,
        doctorName: selectedDoctor?.name ?? 'Dr. Elena Vance',
        date,
        timeSlot,
        message,
      });
      setBookedSlots((prev) => new Set([...prev, booking.timeSlot]));
      onAppointmentCreated(booking);
      setConfirmed(booking);
      onNotify({
        type: 'success',
        title: 'Appointment saved to database',
        message: `Booking ID ${booking.id} is confirmed in Cloud Firestore.`,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not save appointment',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelClick = async (apt: Appointment) => {
    setCancellingId(apt.id);
    try {
      await onCancelAppointment(apt);
      if (apt.doctorId === doctorId && apt.date === date) {
        setBookedSlots((prev) => {
          const next = new Set(prev);
          next.delete(apt.timeSlot);
          return next;
        });
      }
    } finally {
      setCancellingId(null);
    }
  };

  const handleBookAnother = () => {
    setConfirmed(null);
    setMessage('');
    setTimeSlot('');
    setErrors({});
    setCopiedSummary(false);
  };

  const handleCopySummary = async (appointment: Appointment) => {
    try {
      await navigator.clipboard.writeText(
        buildAppointmentWhatsAppMessage(appointment),
      );
      setCopiedSummary(true);
      onNotify({
        type: 'success',
        title: 'Booking details copied',
        message: 'Paste into WhatsApp anytime to share.',
      });
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      onNotify({
        type: 'error',
        title: 'Could not copy text',
        message: 'Use the Send on WhatsApp button to open the pre-filled message.',
      });
    }
  };

  return (
    <div className="animate-page-enter">
      {/* Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-14">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0D7F87]">Online Appointment Request</p>
          <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
            Book a Dental Appointment
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#4A6475]">
            Choose your preferred treatment, specialist, date, and open time slot. Requests are saved securely in Cloud Firestore with real-time slot conflict protection.
          </p>
          <div className="mt-5 flex max-w-2xl items-start gap-2.5 rounded-xl border border-[#C6DEE7] bg-white/90 px-4 py-3 text-xs leading-relaxed text-[#3B596A]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
            <span>
              Appointments persist in a real Firebase Cloud Firestore database and sync live with the Admin Dashboard. Sign in with Google to view your bookings and prevent double-booking.
            </span>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 lg:py-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Left: Confirmation Screen or Form */}
          <div className="lg:col-span-8">
            {activeConfirmed ? (
              <div className="rounded-2xl border border-[#BFE0E0] bg-gradient-to-br from-[#F1FAFA] to-white p-7 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    {activeConfirmed.status === 'Cancelled' ? (
                      <XCircle className="mt-0.5 h-9 w-9 shrink-0 text-[#C24141]" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="mt-0.5 h-9 w-9 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-xs font-semibold text-[#0D7F87]">
                        {activeConfirmed.status === 'Cancelled'
                          ? 'Booking Cancelled'
                          : 'Saved to Cloud Firestore'}
                      </p>
                      <h2 className="mt-1 font-[var(--font-display)] text-2xl font-bold text-[#0F2736] sm:text-3xl">
                        {activeConfirmed.status === 'Cancelled'
                          ? 'This appointment has been cancelled'
                          : 'Thank you, we recorded your request'}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-[#CFE5E6] py-4">
                  <div>
                    <p className="text-xs text-[#5E7B8B]">Booking ID</p>
                    <p className="mt-0.5 font-[var(--font-mono)] text-xl font-semibold text-[#0F2736] tabular-nums">
                      {activeConfirmed.id}
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-xs text-[#5E7B8B]">Current Status</p>
                    <p
                      className={`mt-0.5 text-sm font-semibold ${
                        activeConfirmed.status === 'Cancelled'
                          ? 'text-[#B42323]'
                          : activeConfirmed.status === 'Confirmed'
                            ? 'text-[#0E7A65]'
                            : 'text-[#A16207]'
                      }`}
                    >
                      {activeConfirmed.status}
                    </p>
                  </div>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#6C8596]">Patient Name</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F2736]">
                      {activeConfirmed.patientName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6C8596]">Contact</dt>
                    <dd className="mt-0.5 text-[#0F2736]">
                      {activeConfirmed.email} · <span className="tabular-nums">{activeConfirmed.phone}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6C8596]">Requested Service</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F2736]">
                      {activeConfirmed.serviceName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6C8596]">Preferred Dentist</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F2736]">
                      {activeConfirmed.doctorName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6C8596]">Date &amp; Time</dt>
                    <dd className="mt-0.5 font-semibold text-[#0F2736] tabular-nums">
                      {formatReadableDate(activeConfirmed.date)} · {activeConfirmed.timeSlot}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#6C8596]">Notes</dt>
                    <dd className="mt-0.5 text-[#4A6475]">
                      {activeConfirmed.message || 'No additional notes provided'}
                    </dd>
                  </div>
                </dl>

                {/* Primary WhatsApp Send Box */}
                <div className="mt-7 rounded-xl border border-[#B8DFCE] bg-[#F2FAF6] p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#0F2736]">
                        Send booking details on WhatsApp
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#3F6358]">
                        Opens WhatsApp with the patient name, contact, service, dentist, date, and time pre-filled for{' '}
                        <span className="font-semibold tabular-nums">{CLINIC_INFO.whatsappDisplay}</span>. Press Send in WhatsApp to complete.
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <a
                        href={buildAppointmentWhatsAppUrl(activeConfirmed)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#168A5B] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#117049] whitespace-nowrap"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Send to WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopySummary(activeConfirmed)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#B8DFCE] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1E5643] transition-colors hover:bg-[#E7F6EE] whitespace-nowrap"
                      >
                        {copiedSummary ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        {copiedSummary ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBookAnother}
                    className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C]"
                  >
                    Book Another Visit
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onNavigate('admin')}
                      className="inline-flex min-h-[44px] cursor-pointer items-center rounded-xl border border-[#C5D8E2] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2736] transition-colors hover:bg-[#F3F9FC]"
                    >
                      Open Admin Dashboard
                    </button>
                  )}
                  {activeConfirmed.status !== 'Cancelled' &&
                    activeConfirmed.status !== 'Completed' && (
                      <button
                        type="button"
                        disabled={cancellingId === activeConfirmed.id}
                        onClick={() => handleCancelClick(activeConfirmed)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#ECC3C3] bg-white px-5 py-2.5 text-sm font-semibold text-[#B42323] transition-colors hover:bg-[#FDF2F2] disabled:opacity-60"
                      >
                        {cancellingId === activeConfirmed.id && (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        )}
                        Cancel Appointment
                      </button>
                    )}
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="rounded-2xl border border-[#DCE8EF] bg-white p-6 sm:p-8"
              >
                {/* Google Sign-In prompt when unauthenticated */}
                {authReady && !user && (
                  <div className="mb-7 flex flex-col gap-4 rounded-xl border border-[#BFE0E2] bg-[#F1FAFA] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-sm text-[#0F2736]">
                      <p className="font-semibold">Sign in with Google to save your booking</p>
                      <p className="mt-0.5 text-xs text-[#4A6475]">
                        Required to view live slot availability, protect your personal data, and manage your appointments across devices.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={authBusy}
                      onClick={handleSignIn}
                      className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D7F87] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09656C] disabled:opacity-65 whitespace-nowrap"
                    >
                      {authBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                      )}
                      Sign In with Google
                    </button>
                  </div>
                )}

                <h2 className="font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
                  1. Patient Information
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="book-name" className="block text-sm font-semibold text-[#0F2736]">
                      Patient Full Name <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="book-name"
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.nameMax}
                      value={patientName}
                      onChange={(e) => {
                        setPatientName(e.target.value);
                        if (errors.patientName) setErrors((p) => ({ ...p, patientName: undefined }));
                      }}
                      placeholder="e.g., Jordan Taylor"
                      className={`mt-1.5 min-h-[46px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.patientName
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.patientName && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.patientName}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="book-email" className="block text-sm font-semibold text-[#0F2736]">
                      Email Address <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="book-email"
                      type="email"
                      maxLength={BLUEPRINT_LIMITS.emailMax}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      className={`mt-1.5 min-h-[46px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.email
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="book-phone" className="block text-sm font-semibold text-[#0F2736]">
                      Mobile Number <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="book-phone"
                      type="tel"
                      maxLength={BLUEPRINT_LIMITS.phoneMax}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                      }}
                      placeholder="+1 (555) 234-5678"
                      className={`mt-1.5 min-h-[46px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:outline-none ${
                        errors.phone
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.phone}</p>
                    )}
                  </div>
                </div>

                <h2 className="mt-9 border-t border-[#EBF2F6] pt-7 font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
                  2. Treatment &amp; Schedule
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="book-service" className="block text-sm font-semibold text-[#0F2736]">
                      Dental Service <span className="text-[#C24141]">*</span>
                    </label>
                    <select
                      id="book-service"
                      value={serviceId}
                      onChange={(e) => {
                        setServiceId(e.target.value);
                        if (errors.serviceId) setErrors((p) => ({ ...p, serviceId: undefined }));
                      }}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#C8DCE6] bg-white px-3.5 text-sm text-[#0F2736] focus:border-[#0D7F87] focus:outline-none"
                    >
                      {SERVICES.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.name} ({srv.duration})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="book-doctor" className="block text-sm font-semibold text-[#0F2736]">
                      Preferred Dentist <span className="text-[#C24141]">*</span>
                    </label>
                    <select
                      id="book-doctor"
                      value={doctorId}
                      onChange={(e) => {
                        setDoctorId(e.target.value);
                        if (errors.doctorId) setErrors((p) => ({ ...p, doctorId: undefined }));
                      }}
                      className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#C8DCE6] bg-white px-3.5 text-sm text-[#0F2736] focus:border-[#0D7F87] focus:outline-none"
                    >
                      {DOCTORS.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name} — {doc.specialization}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="book-date" className="block text-sm font-semibold text-[#0F2736]">
                      Appointment Date <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id="book-date"
                      type="date"
                      min={today}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                      }}
                      className={`mt-1.5 min-h-[46px] w-full rounded-xl border px-3.5 text-sm text-[#0F2736] tabular-nums focus:outline-none sm:max-w-xs ${
                        errors.date
                          ? 'border-[#C24141] focus:border-[#C24141]'
                          : 'border-[#C8DCE6] focus:border-[#0D7F87]'
                      }`}
                    />
                    {errors.date ? (
                      <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.date}</p>
                    ) : (
                      <p className="mt-1 text-xs text-[#6C8596]">
                        Past dates are blocked. Select today or any upcoming date.
                      </p>
                    )}
                  </div>
                </div>

                {/* Available Time Slots */}
                <div className="mt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F2736]">
                      Available Time Slots <span className="text-[#C24141]">*</span>
                    </p>
                    <p className="text-xs text-[#6C8596]">
                      {slotsLoading
                        ? 'Checking live availability...'
                        : `Availability for ${selectedDoctor?.name} on ${formatReadableDate(date)}`}
                    </p>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5">
                    {TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlots.has(slot);
                      const isSelected = timeSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isBooked}
                          onClick={() => {
                            setTimeSlot(slot);
                            if (errors.timeSlot) setErrors((p) => ({ ...p, timeSlot: undefined }));
                          }}
                          className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold tabular-nums transition-colors ${
                            isBooked
                              ? 'cursor-not-allowed border-[#E4ECF0] bg-[#F3F7F9] text-[#9BB0BC] line-through'
                              : isSelected
                                ? 'cursor-pointer border-[#0D7F87] bg-[#0D7F87] text-white shadow-xs'
                                : 'cursor-pointer border-[#C8DCE6] bg-white text-[#0F2736] hover:border-[#0D7F87] hover:bg-[#EDF7F8]'
                          }`}
                        >
                          {slot}
                          {isBooked && <span className="block text-[10px] font-normal no-underline">Booked</span>}
                        </button>
                      );
                    })}
                  </div>
                  {errors.timeSlot && (
                    <p className="mt-2 text-xs font-medium text-[#C24141]">{errors.timeSlot}</p>
                  )}
                </div>

                {/* Additional Message */}
                <div className="mt-6">
                  <label htmlFor="book-message" className="block text-sm font-semibold text-[#0F2736]">
                    Additional Message <span className="text-xs font-normal text-[#6C8596]">(optional)</span>
                  </label>
                  <textarea
                    id="book-message"
                    rows={3}
                    maxLength={BLUEPRINT_LIMITS.messageAppointmentMax}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any symptoms, tooth sensitivity, or comfort preferences..."
                    className="mt-1.5 w-full rounded-xl border border-[#C8DCE6] p-3.5 text-sm text-[#0F2736] placeholder:text-[#86A0AE] focus:border-[#0D7F87] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs font-medium text-[#C24141]">{errors.message}</p>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#EBF2F6] pt-6">
                  <p className="text-xs text-[#6C8596]">
                    {user
                      ? `Signed in as ${user.email}`
                      : 'Sign in with Google above before submitting.'}
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0D7F87] px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#09656C] disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Saving Appointment...
                      </>
                    ) : user ? (
                      'Submit Appointment Request'
                    ) : (
                      'Sign In Required to Submit'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right: Summary & Signed-in Patient Bookings */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-[#DCE8EF] bg-[#F6FAFC] p-6">
              <h3 className="font-[var(--font-display)] text-lg font-bold text-[#0F2736]">
                Selection Summary
              </h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6C8596]">Date</dt>
                    <dd className="font-medium text-[#0F2736] tabular-nums">
                      {date ? formatReadableDate(date) : 'Not selected'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6C8596]">Time Slot</dt>
                    <dd className="font-medium text-[#0F2736] tabular-nums">
                      {timeSlot || 'Choose a slot'}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#6C8596]">Specialist</dt>
                    <dd className="font-medium text-[#0F2736]">
                      {selectedDoctor?.name}
                    </dd>
                  </div>
                </div>
              </dl>

              {selectedService && (
                <div className="mt-5 border-t border-[#DCE8EF] pt-4 text-xs text-[#4A6475]">
                  <p className="font-semibold text-[#0F2736]">{selectedService.name}</p>
                  <p className="mt-1 tabular-nums">
                    Duration: {selectedService.duration} · Guide fee: {selectedService.demoPriceRange}
                  </p>
                </div>
              )}
            </div>

            {/* Patient's own Cloud Firestore bookings */}
            <div className="rounded-2xl border border-[#DCE8EF] bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-[var(--font-display)] text-base font-bold text-[#0F2736]">
                  My Appointments
                </h3>
                {user && (
                  <span className="font-[var(--font-mono)] text-xs text-[#6C8596] tabular-nums">
                    {myAppointments.length} saved
                  </span>
                )}
              </div>

              {!user ? (
                <p className="mt-2 text-xs leading-relaxed text-[#6C8596]">
                  Sign in with Google to view your saved appointment history from Cloud Firestore.
                </p>
              ) : appointmentsLoading ? (
                <div className="mt-4 flex items-center gap-2 text-xs text-[#6C8596]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#0D7F87]" aria-hidden="true" />
                  Loading your bookings...
                </div>
              ) : myAppointments.length === 0 ? (
                <p className="mt-2 text-xs leading-relaxed text-[#6C8596]">
                  You have no saved appointments yet. Submit the form to create your first booking.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#EBF2F6]">
                  {myAppointments.slice(0, 5).map((apt) => (
                    <div key={apt.id} className="py-3 first:pt-1 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0F2736]">
                            {apt.serviceName}
                          </p>
                          <p className="truncate text-xs text-[#4A6475]">{apt.doctorName}</p>
                          <p className="mt-0.5 text-[11px] text-[#6C8596] tabular-nums">
                            {apt.date} · {apt.timeSlot}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <span
                            className={`text-[11px] font-semibold ${
                              apt.status === 'Confirmed'
                                ? 'text-[#0E7A65]'
                                : apt.status === 'Completed'
                                  ? 'text-[#156C9E]'
                                  : apt.status === 'Cancelled'
                                    ? 'text-[#B42323]'
                                    : 'text-[#A16207]'
                            }`}
                          >
                            {apt.status}
                          </span>
                          {apt.status !== 'Cancelled' && (
                            <a
                              href={buildAppointmentWhatsAppUrl(apt)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#168A5B] hover:underline"
                            >
                              <MessageCircle className="h-3 w-3" aria-hidden="true" />
                              WhatsApp
                            </a>
                          )}
                          {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                            <button
                              type="button"
                              disabled={cancellingId === apt.id}
                              onClick={() => handleCancelClick(apt)}
                              className="cursor-pointer text-[11px] font-medium text-[#B42323] hover:underline disabled:opacity-50"
                            >
                              {cancellingId === apt.id ? 'Cancelling...' : 'Cancel'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="mt-4 w-full cursor-pointer rounded-xl border border-[#C8DCE6] bg-[#F6FAFC] px-4 py-2 text-xs font-semibold text-[#0F2736] transition-colors hover:border-[#0D7F87] hover:bg-[#E6F5F6] hover:text-[#0D7F87]"
                >
                  Manage All in Admin Dashboard
                </button>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
