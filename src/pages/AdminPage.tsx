import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarPlus,
  Database,
  Loader2,
  LogIn,
  LogOut,
  MessageCircle,
  Search,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { buildAppointmentWhatsAppUrl } from '../utils/whatsapp';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useFirebase } from '../firebase/authContext';
import { db } from '../firebase/config';
import {
  OperationType,
  getFriendlyFirestoreMessage,
  handleFirestoreError,
} from '../firebase/errors';
import {
  deleteAppointmentAdmin,
  deleteInquiryAdmin,
  mapAppointmentDoc,
  mapInquiryDoc,
  seedSampleAppointmentsAdmin,
  updateAppointmentStatusAdmin,
} from '../firebase/firestoreService';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../firebase/validation';
import {
  Appointment,
  AppointmentStatus,
  ContactInquiry,
  PageRoute,
  ToastNotice,
} from '../types/clinic';
import { formatReadableDate } from '../utils/storage';

interface AdminPageProps {
  onNavigate: (page: PageRoute) => void;
  onNotify: (notice: Omit<ToastNotice, 'id'>) => void;
}

const STATUS_FILTER_OPTIONS: ('All' | AppointmentStatus)[] = [
  'All',
  'Pending',
  'Confirmed',
  'Completed',
  'Cancelled',
];

const STATUS_COLOR_MAP: Record<AppointmentStatus, string> = {
  Pending: 'text-[#A16207]',
  Confirmed: 'text-[#0E7A65]',
  Completed: 'text-[#156C9E]',
  Cancelled: 'text-[#B42323]',
};

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, onNotify }) => {
  const { user, authReady, isAdmin, authBusy, signInWithGoogle, signOutUser } =
    useFirebase();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [activeTab, setActiveTab] = useState<'appointments' | 'inquiries'>('appointments');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [pendingDelete, setPendingDelete] = useState<Appointment | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const uid = user?.uid;

  // Live Firestore subscriptions scoped to verified admins only
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAppointments([]);
      setInquiries([]);
      return;
    }

    setLoadingData(true);
    const aptPath = 'appointments';
    const aptQuery = query(
      collection(db, aptPath),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const unsubApts = onSnapshot(
      aptQuery,
      (snap) => {
        setAppointments(snap.docs.map((d) => mapAppointmentDoc(d.id, d.data())));
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.LIST, aptPath);
      },
    );

    const inqPath = 'inquiries';
    const inqQuery = query(
      collection(db, inqPath),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const unsubInqs = onSnapshot(
      inqQuery,
      (snap) => {
        setInquiries(snap.docs.map((d) => mapInquiryDoc(d.id, d.data())));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, inqPath);
      },
    );

    return () => {
      unsubApts();
      unsubInqs();
    };
  }, [authReady, uid, isAdmin]);

  const stats = useMemo(() => {
    const total = appointments.length;
    const pending = appointments.filter((a) => a.status === 'Pending').length;
    const confirmed = appointments.filter((a) => a.status === 'Confirmed').length;
    const completed = appointments.filter((a) => a.status === 'Completed').length;
    const cancelled = appointments.filter((a) => a.status === 'Cancelled').length;
    return { total, pending, confirmed, completed, cancelled };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesStatus = statusFilter === 'All' || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.patientName.toLowerCase().includes(q) ||
        apt.id.toLowerCase().includes(q) ||
        apt.serviceName.toLowerCase().includes(q) ||
        apt.doctorName.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [appointments, searchQuery, statusFilter]);

  const handleGoogleSignIn = async () => {
    try {
      const signedIn = await signInWithGoogle();
      if (signedIn) {
        onNotify({
          type: 'success',
          title: 'Signed in with Google',
          message: signedIn.email || undefined,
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

  const handleStatusChange = async (apt: Appointment, status: AppointmentStatus) => {
    if (apt.status === status) return;
    setBusyId(apt.id);
    try {
      await updateAppointmentStatusAdmin(apt, status);
      onNotify({
        type: 'info',
        title: `Status updated to ${status}`,
        message: `Appointment ${apt.id} updated in Cloud Firestore.`,
      });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not update status',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setBusyId(target.id);
    setPendingDelete(null);
    try {
      await deleteAppointmentAdmin(target);
      onNotify({
        type: 'success',
        title: 'Appointment deleted',
        message: `Booking ${target.id} removed from Cloud Firestore.`,
      });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not delete appointment',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    setBusyId(id);
    try {
      await deleteInquiryAdmin(id);
      onNotify({
        type: 'success',
        title: 'Inquiry deleted',
        message: `Inquiry ${id} removed from Cloud Firestore.`,
      });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not delete inquiry',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSeedSamples = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      const count = await seedSampleAppointmentsAdmin(user);
      onNotify({
        type: 'success',
        title: 'Sample records added',
        message: `${count} sample appointments saved to Cloud Firestore.`,
      });
    } catch (error) {
      onNotify({
        type: 'error',
        title: 'Could not seed sample records',
        message: getFriendlyFirestoreMessage(error),
      });
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6FAFC] px-5">
        <div className="flex items-center gap-2.5 text-sm text-[#4A6475]">
          <Loader2 className="h-5 w-5 animate-spin text-[#0D7F87]" aria-hidden="true" />
          Checking authentication status...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="animate-page-enter bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-16 lg:py-24">
        <div className="mx-auto max-w-md px-5">
          <div className="rounded-2xl border border-[#DCE8EF] bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold text-[#0D7F87]">Clinic Staff Portal</p>
            <h1 className="mt-1.5 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736]">
              Admin Dashboard Sign In
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#4A6475]">
              Sign in with a verified administrator Google account to manage live appointments and inquiries stored in Cloud Firestore.
            </p>

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogleSignIn}
              className="mt-6 flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#0D7F87] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C] disabled:opacity-65"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden="true" />
              )}
              Sign In with Google
            </button>

            <p className="mt-5 rounded-xl border border-[#E4EEF3] bg-[#F6FAFC] p-3.5 text-xs leading-relaxed text-[#4A6475]">
              Configured clinic administrator email:{' '}
              <span className="font-[var(--font-mono)] font-medium text-[#0F2736]">
                {BOOTSTRAPPED_ADMIN_EMAIL}
              </span>
              . Additional admins can be added in Firestore under{' '}
              <span className="font-[var(--font-mono)]">/admins/&lt;uid&gt;</span>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="animate-page-enter bg-[#F6FAFC] py-16 lg:py-24">
        <div className="mx-auto max-w-md px-5">
          <div className="rounded-2xl border border-[#E6DFC5] bg-white p-8 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDFBF2] text-[#B08914]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
              Administrator Access Required
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4A6475]">
              You are signed in as <strong>{user.email}</strong>, which does not have clinic admin permissions. To grant access, sign in with{' '}
              <span className="font-[var(--font-mono)] text-xs">{BOOTSTRAPPED_ADMIN_EMAIL}</span> or add UID{' '}
              <span className="font-[var(--font-mono)] text-xs break-all">{user.uid}</span> to the{' '}
              <span className="font-[var(--font-mono)] text-xs">admins</span> collection in Firebase Console.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="min-h-[42px] cursor-pointer rounded-xl bg-[#0D7F87] px-4 text-xs font-semibold text-white hover:bg-[#09656C]"
              >
                View My Bookings
              </button>
              <button
                type="button"
                onClick={signOutUser}
                className="min-h-[42px] cursor-pointer rounded-xl border border-[#C8DCE6] bg-white px-4 text-xs font-semibold text-[#3C5666] hover:bg-[#F3F9FC]"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-page-enter min-h-[75vh] bg-[#F6FAFC]">
      {/* Dashboard Header */}
      <div className="border-b border-[#DCE8EF] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-5 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-xs font-semibold text-[#0D7F87]">
              BrightSmile Clinic · Live Cloud Firestore Dashboard
            </p>
            <h1 className="mt-1 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736] sm:text-3xl">
              Appointments &amp; Inquiries Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#6C8596]">
              Signed in as {user.email}. Updates sync in real time across devices.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl bg-[#0D7F87] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09656C] whitespace-nowrap"
            >
              <CalendarPlus className="h-4 w-4" aria-hidden="true" />
              New Booking
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedSamples}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#C8DCE6] bg-white px-3.5 py-2 text-xs font-semibold text-[#3C5666] transition-colors hover:bg-[#F3F9FC] disabled:opacity-60 whitespace-nowrap"
            >
              {seeding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Seed Sample Records
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#C8DCE6] bg-white px-3.5 py-2 text-xs font-semibold text-[#3C5666] transition-colors hover:border-[#ECC3C3] hover:text-[#B42323] whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-6 lg:px-8">
        {/* Dynamic KPI Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-[#DCE8EF] bg-white p-5">
            <p className="text-xs font-medium text-[#6C8596]">Total Appointments</p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#0F2736] tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1 text-xs text-[#6C8596] tabular-nums">
              {stats.cancelled} cancelled
            </p>
          </div>
          <div className="rounded-xl border border-[#DCE8EF] bg-white p-5">
            <p className="text-xs font-medium text-[#A16207]">Pending Review</p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#0F2736] tabular-nums">
              {stats.pending}
            </p>
            <p className="mt-1 text-xs text-[#6C8596]">Awaiting confirmation</p>
          </div>
          <div className="rounded-xl border border-[#DCE8EF] bg-white p-5">
            <p className="text-xs font-medium text-[#0E7A65]">Confirmed</p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#0F2736] tabular-nums">
              {stats.confirmed}
            </p>
            <p className="mt-1 text-xs text-[#6C8596]">Scheduled visits</p>
          </div>
          <div className="rounded-xl border border-[#DCE8EF] bg-white p-5">
            <p className="text-xs font-medium text-[#156C9E]">Completed</p>
            <p className="mt-2 font-[var(--font-display)] text-3xl font-bold text-[#0F2736] tabular-nums">
              {stats.completed}
            </p>
            <p className="mt-1 text-xs text-[#6C8596]">Finished visits</p>
          </div>
        </div>

        {/* Workspace Panel */}
        <div className="mt-7 overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white">
          <div className="flex flex-col gap-4 border-b border-[#E5EEF3] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex w-fit items-center gap-1 rounded-xl bg-[#F1F6FA] p-1">
              <button
                type="button"
                onClick={() => setActiveTab('appointments')}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === 'appointments'
                    ? 'bg-white text-[#0F2736] shadow-xs'
                    : 'text-[#4A6475] hover:text-[#0F2736]'
                }`}
              >
                Appointments ({appointments.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inquiries')}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                  activeTab === 'inquiries'
                    ? 'bg-white text-[#0F2736] shadow-xs'
                    : 'text-[#4A6475] hover:text-[#0F2736]'
                }`}
              >
                Contact Inquiries ({inquiries.length})
              </button>
            </div>

            {activeTab === 'appointments' && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C8596]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search patient, ID, service..."
                    aria-label="Search appointments by patient name"
                    className="min-h-[40px] w-full rounded-xl border border-[#C8DCE6] bg-white pl-9 pr-3 text-xs text-[#0F2736] placeholder:text-[#7D96A5] focus:border-[#0D7F87] focus:outline-none sm:w-60"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#E2ECF2] bg-[#F8FBFD] p-1">
                  {STATUS_FILTER_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setStatusFilter(option)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        statusFilter === option
                          ? 'bg-[#0D7F87] text-white'
                          : 'text-[#4A6475] hover:text-[#0F2736]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {activeTab === 'appointments' ? (
            loadingData ? (
              <div className="flex items-center justify-center gap-2 px-6 py-16 text-sm text-[#6C8596]">
                <Loader2 className="h-5 w-5 animate-spin text-[#0D7F87]" aria-hidden="true" />
                Loading appointments from Cloud Firestore...
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-[var(--font-display)] text-base font-bold text-[#0F2736]">
                  No appointments in database yet
                </p>
                <p className="mt-1 text-sm text-[#6C8596]">
                  Create a new booking or click Seed Sample Records to populate 4 sample rows for a demonstration.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {(searchQuery || statusFilter !== 'All') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('All');
                      }}
                      className="cursor-pointer rounded-xl border border-[#C8DCE6] bg-white px-4 py-2 text-xs font-semibold text-[#0F2736] hover:bg-[#F3F9FC]"
                    >
                      Clear Filters
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeedSamples}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C8DCE6] bg-white px-4 py-2 text-xs font-semibold text-[#0F2736] hover:bg-[#F3F9FC] disabled:opacity-60"
                  >
                    <Database className="h-3.5 w-3.5 text-[#0D7F87]" aria-hidden="true" />
                    Seed Sample Records
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('booking')}
                    className="cursor-pointer rounded-xl bg-[#0D7F87] px-4 py-2 text-xs font-semibold text-white hover:bg-[#09656C]"
                  >
                    Create Booking
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E5EEF3] bg-[#F8FBFD] text-xs font-semibold text-[#5A7585]">
                      <tr>
                        <th className="px-5 py-3.5">Booking ID</th>
                        <th className="px-5 py-3.5">Patient</th>
                        <th className="px-5 py-3.5">Service</th>
                        <th className="px-5 py-3.5">Dentist</th>
                        <th className="px-5 py-3.5">Date &amp; Time</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDF3F7]">
                      {filteredAppointments.map((apt) => (
                        <tr key={apt.id} className="transition-colors hover:bg-[#F9FCFE]">
                          <td className="px-5 py-3.5 font-[var(--font-mono)] text-xs font-medium text-[#4A6475] tabular-nums whitespace-nowrap">
                            {apt.id}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-[#0F2736]">{apt.patientName}</p>
                            <p className="text-xs text-[#6C8596]">{apt.email}</p>
                          </td>
                          <td className="px-5 py-3.5 text-[#2F4A5B]">{apt.serviceName}</td>
                          <td className="px-5 py-3.5 text-[#2F4A5B] whitespace-nowrap">
                            {apt.doctorName}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-[#2F4A5B] tabular-nums whitespace-nowrap">
                            <p className="font-medium text-[#0F2736]">
                              {formatReadableDate(apt.date)}
                            </p>
                            <p className="text-[#6C8596]">{apt.timeSlot}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              disabled={busyId === apt.id}
                              value={apt.status}
                              aria-label={`Change status for ${apt.patientName}`}
                              onChange={(e) =>
                                handleStatusChange(apt, e.target.value as AppointmentStatus)
                              }
                              className={`min-h-[36px] cursor-pointer rounded-lg border border-[#C8DCE6] bg-white px-2.5 text-xs font-semibold focus:border-[#0D7F87] focus:outline-none disabled:opacity-50 ${STATUS_COLOR_MAP[apt.status]}`}
                            >
                              <option value="Pending" className="text-[#A16207]">Pending</option>
                              <option value="Confirmed" className="text-[#0E7A65]">Confirmed</option>
                              <option value="Completed" className="text-[#156C9E]">Completed</option>
                              <option value="Cancelled" className="text-[#B42323]">Cancelled</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <a
                                href={buildAppointmentWhatsAppUrl(apt)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#168A5B] transition-colors hover:bg-[#EDF9F3]"
                                aria-label={`Send ${apt.id} to WhatsApp`}
                                title="Send booking details to WhatsApp"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                              <button
                                type="button"
                                disabled={busyId === apt.id}
                                onClick={() => setPendingDelete(apt)}
                                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#6C8596] transition-colors hover:bg-[#FDF2F2] hover:text-[#B42323] disabled:opacity-40"
                                aria-label={`Delete appointment ${apt.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-[#EBF2F6] md:hidden">
                  {filteredAppointments.map((apt) => (
                    <div key={apt.id} className="space-y-3 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-[var(--font-mono)] text-[11px] text-[#6C8596] tabular-nums">
                            {apt.id}
                          </p>
                          <p className="mt-0.5 text-base font-bold text-[#0F2736]">
                            {apt.patientName}
                          </p>
                          <p className="text-xs text-[#6C8596]">{apt.email} · {apt.phone}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <a
                            href={buildAppointmentWhatsAppUrl(apt)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#CBE6D9] text-[#168A5B] hover:bg-[#EDF9F3]"
                            aria-label={`Send ${apt.id} to WhatsApp`}
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(apt)}
                            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#E5EEF3] text-[#6C8596] hover:border-[#ECC3C3] hover:text-[#B42323]"
                            aria-label={`Delete ${apt.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs text-[#3E596A]">
                        <div>
                          <p className="text-[#6C8596]">Service</p>
                          <p className="font-medium text-[#0F2736]">{apt.serviceName}</p>
                        </div>
                        <div>
                          <p className="text-[#6C8596]">Dentist</p>
                          <p className="font-medium text-[#0F2736]">{apt.doctorName}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-[#6C8596]">Date &amp; Time</p>
                          <p className="font-medium text-[#0F2736] tabular-nums">
                            {formatReadableDate(apt.date)} · {apt.timeSlot}
                          </p>
                        </div>
                      </div>

                      <select
                        disabled={busyId === apt.id}
                        value={apt.status}
                        aria-label={`Change status for ${apt.patientName}`}
                        onChange={(e) =>
                          handleStatusChange(apt, e.target.value as AppointmentStatus)
                        }
                        className={`min-h-[42px] w-full rounded-xl border border-[#C8DCE6] bg-white px-3 text-xs font-semibold focus:border-[#0D7F87] focus:outline-none ${STATUS_COLOR_MAP[apt.status]}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  ))}
                </div>
              </>
            )
          ) : inquiries.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-[var(--font-display)] text-base font-bold text-[#0F2736]">
                No contact inquiries yet
              </p>
              <p className="mt-1 text-sm text-[#6C8596]">
                Submit a message on the Contact page to see it appear here live.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="mt-5 cursor-pointer rounded-xl bg-[#0D7F87] px-4 py-2 text-xs font-semibold text-white hover:bg-[#09656C]"
              >
                Open Contact Form
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EBF2F6]">
              {inquiries.map((inq) => (
                <div key={inq.id} className="flex items-start justify-between gap-4 p-5 sm:px-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <p className="text-sm font-bold text-[#0F2736]">
                        {inq.name}{' '}
                        <span className="font-normal text-[#6C8596]">· {inq.subject}</span>
                      </p>
                      <span className="font-[var(--font-mono)] text-xs text-[#6C8596] tabular-nums">
                        {inq.id}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6C8596]">
                      {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#2F4A5B]">
                      {inq.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === inq.id}
                    onClick={() => handleDeleteInquiry(inq.id)}
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#6C8596] transition-colors hover:bg-[#FDF2F2] hover:text-[#B42323] disabled:opacity-40"
                    aria-label={`Delete inquiry ${inq.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2736]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          onClick={() => setPendingDelete(null)}
        >
          <div
            className="animate-modal-enter w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F2] text-[#B42323]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="delete-modal-title" className="font-[var(--font-display)] text-lg font-bold text-[#0F2736]">
                  Delete appointment?
                </h2>
                <p className="mt-1.5 text-sm text-[#4A6475]">
                  This permanently removes <strong>{pendingDelete.patientName}</strong> ({pendingDelete.id}) from Cloud Firestore and frees the booked time slot.
                </p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="min-h-[42px] cursor-pointer rounded-xl border border-[#C8DCE6] bg-white px-4 text-sm font-semibold text-[#0F2736] hover:bg-[#F3F9FC]"
              >
                Keep
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="min-h-[42px] cursor-pointer rounded-xl bg-[#B42323] px-4 text-sm font-semibold text-white hover:bg-[#961B1B]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
