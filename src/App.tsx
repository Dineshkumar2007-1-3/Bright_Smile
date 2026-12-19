import { useCallback, useEffect, useState } from 'react';
import { BackToTop } from './components/BackToTop';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { ToastStack } from './components/Toast';
import { useFirebase } from './firebase/authContext';
import { getFriendlyFirestoreMessage } from './firebase/errors';
import {
  cancelAppointmentAtomic,
  fetchUserAppointments,
} from './firebase/firestoreService';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { TestimonialsPage } from './pages/TestimonialsPage';
import {
  Appointment,
  DentalService,
  PageRoute,
  ToastNotice,
} from './types/clinic';

const VALID_ROUTES: PageRoute[] = [
  'home',
  'about',
  'services',
  'doctors',
  'booking',
  'testimonials',
  'contact',
  'admin',
];

function getInitialRoute(): PageRoute {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  if (VALID_ROUTES.includes(hash as PageRoute)) {
    return hash as PageRoute;
  }
  return 'home';
}

export default function App() {
  const { user, authReady } = useFirebase();
  const [currentPage, setCurrentPage] = useState<PageRoute>(getInitialRoute);
  const [myAppointments, setMyAppointments] = useState<Appointment[]>([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [selectedService, setSelectedService] = useState<DentalService | null>(null);
  const [presetServiceId, setPresetServiceId] = useState<string | undefined>();
  const [presetDoctorId, setPresetDoctorId] = useState<string | undefined>();
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const notify = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { ...notice, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const navigate = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentPage(getInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load the signed-in user's own appointments from Cloud Firestore
  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid) {
      setMyAppointments([]);
      return;
    }

    let cancelled = false;
    setAppointmentsLoading(true);
    fetchUserAppointments(uid)
      .then((rows) => {
        if (!cancelled) setMyAppointments(rows);
      })
      .catch((error) => {
        if (!cancelled) {
          notify({
            type: 'error',
            title: 'Could not load your bookings',
            message: getFriendlyFirestoreMessage(error),
          });
        }
      })
      .finally(() => {
        if (!cancelled) setAppointmentsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, notify]);

  const handleBookWithPreset = useCallback(
    (opts: { serviceId?: string; doctorId?: string }) => {
      if (opts.serviceId) setPresetServiceId(opts.serviceId);
      if (opts.doctorId) setPresetDoctorId(opts.doctorId);
      navigate('booking');
    },
    [navigate],
  );

  const handleAppointmentCreated = useCallback((booking: Appointment) => {
    setMyAppointments((prev) => [booking, ...prev]);
  }, []);

  const handleCancelAppointment = useCallback(
    async (appointment: Appointment) => {
      try {
        await cancelAppointmentAtomic(appointment);
        setMyAppointments((prev) =>
          prev.map((apt) =>
            apt.id === appointment.id
              ? { ...apt, status: 'Cancelled', updatedAt: new Date().toISOString() }
              : apt,
          ),
        );
        notify({
          type: 'info',
          title: 'Appointment cancelled',
          message: `Booking ${appointment.id} was updated and the slot released.`,
        });
      } catch (error) {
        notify({
          type: 'error',
          title: 'Could not cancel appointment',
          message: getFriendlyFirestoreMessage(error),
        });
      }
    },
    [notify],
  );

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0F2736]">
      <Navbar currentPage={currentPage} onNavigate={navigate} />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onSelectService={setSelectedService}
            onBookWithPreset={handleBookWithPreset}
          />
        )}

        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

        {currentPage === 'services' && (
          <ServicesPage
            onSelectService={setSelectedService}
            onBookService={(serviceId, doctorId) =>
              handleBookWithPreset({ serviceId, doctorId })
            }
          />
        )}

        {currentPage === 'doctors' && (
          <DoctorsPage
            onBookDoctor={(doctorId) => handleBookWithPreset({ doctorId })}
          />
        )}

        {currentPage === 'booking' && (
          <BookingPage
            myAppointments={myAppointments}
            appointmentsLoading={appointmentsLoading}
            presetServiceId={presetServiceId}
            presetDoctorId={presetDoctorId}
            onAppointmentCreated={handleAppointmentCreated}
            onCancelAppointment={handleCancelAppointment}
            onNavigate={navigate}
            onNotify={notify}
          />
        )}

        {currentPage === 'testimonials' && (
          <TestimonialsPage onNavigate={navigate} />
        )}

        {currentPage === 'contact' && <ContactPage onNotify={notify} />}

        {currentPage === 'admin' && (
          <AdminPage onNavigate={navigate} onNotify={notify} />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
        onBookService={(serviceId, doctorId) =>
          handleBookWithPreset({ serviceId, doctorId })
        }
      />

      <BackToTop />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
