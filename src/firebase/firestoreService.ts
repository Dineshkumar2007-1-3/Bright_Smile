import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Appointment, AppointmentStatus, ContactInquiry } from '../types/clinic';
import { db } from './config';
import { OperationType, handleFirestoreError } from './errors';
import { BLUEPRINT_LIMITS, buildSlotId, clampString } from './validation';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

function mapAppointmentDoc(id: string, data: Record<string, unknown>): Appointment {
  return {
    id,
    userId: String(data.userId ?? ''),
    patientName: String(data.patientName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    serviceId: String(data.serviceId ?? ''),
    serviceName: String(data.serviceName ?? ''),
    doctorId: String(data.doctorId ?? ''),
    doctorName: String(data.doctorName ?? ''),
    date: String(data.date ?? ''),
    timeSlot: String(data.timeSlot ?? ''),
    slotId: String(data.slotId ?? ''),
    message: String(data.message ?? ''),
    status: (data.status as AppointmentStatus) ?? 'Pending',
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function mapInquiryDoc(id: string, data: Record<string, unknown>): ContactInquiry {
  return {
    id,
    userId: String(data.userId ?? ''),
    name: String(data.name ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    subject: String(data.subject ?? ''),
    message: String(data.message ?? ''),
    createdAt: timestampToIso(data.createdAt),
  };
}

export async function fetchBookedSlotsForDoctorDate(
  doctorId: string,
  date: string,
): Promise<string[]> {
  const path = 'bookedSlots';
  try {
    const q = query(
      collection(db, path),
      where('date', '==', date),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs
      .filter((d) => String(d.data().doctorId ?? '') === doctorId)
      .map((d) => String(d.data().timeSlot ?? ''))
      .filter(Boolean);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAppointmentAtomic(input: {
  id: string;
  userId: string;
  patientName: string;
  email: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  timeSlot: string;
  message: string;
}): Promise<Appointment> {
  const slotId = buildSlotId(input.doctorId, input.date, input.timeSlot);
  const aptPath = `appointments/${input.id}`;
  const slotPath = `bookedSlots/${slotId}`;

  const sanitized = {
    userId: input.userId,
    patientName: clampString(input.patientName, BLUEPRINT_LIMITS.nameMax),
    email: clampString(input.email, BLUEPRINT_LIMITS.emailMax),
    phone: clampString(input.phone, BLUEPRINT_LIMITS.phoneMax),
    serviceId: clampString(input.serviceId, BLUEPRINT_LIMITS.serviceIdMax),
    serviceName: clampString(input.serviceName, BLUEPRINT_LIMITS.nameMax),
    doctorId: clampString(input.doctorId, BLUEPRINT_LIMITS.doctorIdMax),
    doctorName: clampString(input.doctorName, BLUEPRINT_LIMITS.nameMax),
    date: input.date,
    timeSlot: clampString(input.timeSlot, BLUEPRINT_LIMITS.timeSlotMax),
    slotId,
    message: clampString(input.message, BLUEPRINT_LIMITS.messageAppointmentMax),
    status: 'Pending' as AppointmentStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, aptPath), sanitized);
    batch.set(doc(db, slotPath), {
      doctorId: sanitized.doctorId,
      date: sanitized.date,
      timeSlot: sanitized.timeSlot,
      appointmentId: input.id,
      createdAt: serverTimestamp(),
    });
    await batch.commit();

    const nowIso = new Date().toISOString();
    return {
      ...sanitized,
      id: input.id,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, aptPath);
  }
}

export async function cancelAppointmentAtomic(
  appointment: Appointment,
): Promise<void> {
  const aptPath = `appointments/${appointment.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, aptPath), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
    if (appointment.slotId) {
      batch.delete(doc(db, 'bookedSlots', appointment.slotId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, aptPath);
  }
}

export async function updateAppointmentStatusAdmin(
  appointment: Appointment,
  status: AppointmentStatus,
): Promise<void> {
  const aptPath = `appointments/${appointment.id}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, aptPath), {
      status,
      updatedAt: serverTimestamp(),
    });
    if (
      appointment.slotId &&
      (status === 'Cancelled' || status === 'Completed')
    ) {
      batch.delete(doc(db, 'bookedSlots', appointment.slotId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, aptPath);
  }
}

export async function deleteAppointmentAdmin(
  appointment: Appointment,
): Promise<void> {
  const aptPath = `appointments/${appointment.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, aptPath));
    if (appointment.slotId) {
      batch.delete(doc(db, 'bookedSlots', appointment.slotId));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, aptPath);
  }
}

export async function createInquiry(input: {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}): Promise<ContactInquiry> {
  const inqPath = `inquiries/${input.id}`;
  const sanitized = {
    userId: input.userId,
    name: clampString(input.name, BLUEPRINT_LIMITS.nameMax),
    email: clampString(input.email, BLUEPRINT_LIMITS.emailMax),
    phone: clampString(input.phone, BLUEPRINT_LIMITS.phoneMax),
    subject: clampString(input.subject, BLUEPRINT_LIMITS.subjectMax),
    message: clampString(input.message, BLUEPRINT_LIMITS.messageInquiryMax),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, inqPath), sanitized);
    return {
      ...sanitized,
      id: input.id,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, inqPath);
  }
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  const inqPath = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, inqPath));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, inqPath);
  }
}

export async function fetchUserAppointments(uid: string): Promise<Appointment[]> {
  const path = 'appointments';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapAppointmentDoc(d.id, d.data()))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllAppointmentsAdmin(): Promise<Appointment[]> {
  const path = 'appointments';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapAppointmentDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllInquiriesAdmin(): Promise<ContactInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapInquiryDoc(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export { mapAppointmentDoc, mapInquiryDoc };

function offsetDate(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Explicit user-triggered seed utility for demoing the live Firestore dashboard.
 * Never called automatically on mount or empty snapshots.
 */
export async function seedSampleAppointmentsAdmin(adminUser: User): Promise<number> {
  const path = 'appointments';
  const samples: {
    id: string;
    patientName: string;
    email: string;
    phone: string;
    serviceId: string;
    serviceName: string;
    doctorId: string;
    doctorName: string;
    date: string;
    timeSlot: string;
    message: string;
    status: AppointmentStatus;
  }[] = [
    {
      id: 'BS-DEMO-1001',
      patientName: 'Claire Bennett',
      email: 'claire.bennett@example.demo',
      phone: '+1 555-234-8910',
      serviceId: 'general-checkup',
      serviceName: 'General Dental Checkup',
      doctorId: 'dr-elena-vance',
      doctorName: 'Dr. Elena Vance',
      date: offsetDate(1),
      timeSlot: '09:45 AM',
      message: 'Sample seeded record — first checkup in a year.',
      status: 'Confirmed',
    },
    {
      id: 'BS-DEMO-1002',
      patientName: 'Arjun Mehta',
      email: 'arjun.mehta@example.demo',
      phone: '+1 555-419-3302',
      serviceId: 'dental-implants',
      serviceName: 'Dental Implants',
      doctorId: 'dr-marcus-chen',
      doctorName: 'Dr. Marcus Chen',
      date: offsetDate(2),
      timeSlot: '11:15 AM',
      message: 'Sample seeded record — implant consultation.',
      status: 'Pending',
    },
    {
      id: 'BS-DEMO-1003',
      patientName: 'Nora Lindqvist',
      email: 'nora.l@example.demo',
      phone: '+1 555-680-7745',
      serviceId: 'teeth-whitening',
      serviceName: 'Teeth Whitening',
      doctorId: 'dr-elena-vance',
      doctorName: 'Dr. Elena Vance',
      date: offsetDate(3),
      timeSlot: '02:00 PM',
      message: 'Sample seeded record — shade brightening consultation.',
      status: 'Pending',
    },
    {
      id: 'BS-DEMO-1004',
      patientName: 'Rachel Kim',
      email: 'rachel.kim@example.demo',
      phone: '+1 555-311-6649',
      serviceId: 'teeth-cleaning',
      serviceName: 'Teeth Cleaning',
      doctorId: 'dr-priya-nair',
      doctorName: 'Dr. Priya Nair',
      date: offsetDate(-2),
      timeSlot: '10:30 AM',
      message: 'Sample seeded record — routine hygiene visit completed.',
      status: 'Completed',
    },
  ];

  try {
    const batch = writeBatch(db);
    for (const item of samples) {
      const slotId = buildSlotId(item.doctorId, item.date, item.timeSlot);
      batch.set(doc(db, 'appointments', item.id), {
        userId: adminUser.uid,
        patientName: item.patientName,
        email: item.email,
        phone: item.phone,
        serviceId: item.serviceId,
        serviceName: item.serviceName,
        doctorId: item.doctorId,
        doctorName: item.doctorName,
        date: item.date,
        timeSlot: item.timeSlot,
        slotId,
        message: item.message,
        status: item.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (item.status === 'Pending' || item.status === 'Confirmed') {
        batch.set(doc(db, 'bookedSlots', slotId), {
          doctorId: item.doctorId,
          date: item.date,
          timeSlot: item.timeSlot,
          appointmentId: item.id,
          createdAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    return samples.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
