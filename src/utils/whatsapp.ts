import { CLINIC_INFO } from '../data/clinicData';
import { Appointment } from '../types/clinic';
import { formatReadableDate } from './storage';

export function buildAppointmentWhatsAppMessage(appointment: Appointment): string {
  const lines = [
    `*New Appointment Booking — ${CLINIC_INFO.name}*`,
    '',
    `Booking ID: ${appointment.id}`,
    `Patient Name: ${appointment.patientName}`,
    `Mobile: ${appointment.phone}`,
    `Email: ${appointment.email}`,
    `Service: ${appointment.serviceName}`,
    `Dentist: ${appointment.doctorName}`,
    `Date: ${formatReadableDate(appointment.date)} (${appointment.date})`,
    `Time Slot: ${appointment.timeSlot}`,
    `Status: ${appointment.status}`,
  ];

  if (appointment.message.trim()) {
    lines.push(`Notes: ${appointment.message.trim()}`);
  }

  return lines.join('\n');
}

export function buildAppointmentWhatsAppUrl(appointment: Appointment): string {
  const text = buildAppointmentWhatsAppMessage(appointment);
  return `https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
