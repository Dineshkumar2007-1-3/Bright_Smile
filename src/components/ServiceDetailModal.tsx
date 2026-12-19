import React, { useEffect } from 'react';
import { ArrowRight, Check, Clock, X } from 'lucide-react';
import { DOCTORS } from '../data/clinicData';
import { DentalService } from '../types/clinic';
import { ServiceArtwork } from './ServiceArtwork';
import { SafeImage } from './SafeImage';

interface ServiceDetailModalProps {
  service: DentalService | null;
  onClose: () => void;
  onBookService: (serviceId: string, doctorId?: string) => void;
}

export const ServiceDetailModal: React.FC<ServiceDetailModalProps> = ({
  service,
  onClose,
  onBookService,
}) => {
  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [service, onClose]);

  if (!service) return null;

  const doctor = DOCTORS.find((doc) => doc.id === service.recommendedDoctorId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2736]/55 p-3 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl shadow-[#0F2736]/25"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image/artwork */}
        <div className="relative shrink-0">
          <ServiceArtwork
            service={service}
            preferPhoto={true}
            className="h-52 w-full sm:h-60"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#0F2736] shadow-md transition-colors hover:bg-white hover:text-[#0D7F87]"
            aria-label="Close service details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#0D7F87]">
            <span>{service.category}</span>
            <span className="text-[#B8CFD9]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#4A6475]">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {service.duration}
            </span>
            <span className="text-[#B8CFD9]" aria-hidden="true">·</span>
            <span className="text-[#4A6475] tabular-nums">{service.demoPriceRange}</span>
          </div>

          <h2
            id="service-detail-title"
            className="mt-2 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736] sm:text-3xl"
          >
            {service.name}
          </h2>

          <p className="mt-3 text-[15px] leading-relaxed text-[#4A6475]">
            {service.fullDescription}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-7 border-t border-[#E6EFF4] pt-6 sm:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-[#0F2736]">
                What to Expect
              </h3>
              <ol className="mt-3 space-y-2.5">
                {service.steps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4A6475]">
                    <span className="mt-0.5 font-[var(--font-mono)] text-xs font-semibold text-[#0D7F87] tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#0F2736]">
                Key Patient Benefits
              </h3>
              <ul className="mt-3 space-y-2.5">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4A6475]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {service.faq.length > 0 && (
            <div className="mt-7 border-t border-[#E6EFF4] pt-6">
              <h3 className="text-sm font-semibold text-[#0F2736]">
                Common Questions
              </h3>
              <div className="mt-3 space-y-3">
                {service.faq.map((entry) => (
                  <div key={entry.question}>
                    <p className="text-sm font-semibold text-[#0F2736]">
                      {entry.question}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#4A6475]">
                      {entry.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {doctor && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6EFF4] pt-6">
              <div className="flex items-center gap-3">
                <SafeImage
                  src={doctor.image}
                  alt={doctor.name}
                  fallbackTitle={doctor.name}
                  className="h-12 w-12 rounded-full object-cover"
                  objectPosition="object-top"
                />
                <div>
                  <p className="text-xs text-[#6C8596]">Recommended specialist (demo)</p>
                  <p className="text-sm font-semibold text-[#0F2736]">{doctor.name}</p>
                  <p className="text-xs text-[#4A6475]">{doctor.specialization}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookService(service.id, doctor.id);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C] whitespace-nowrap shrink-0"
              >
                Book This Service
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
