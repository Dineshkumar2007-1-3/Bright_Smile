import React from 'react';
import { CalendarCheck, Clock, Globe2 } from 'lucide-react';
import { DOCTORS } from '../data/clinicData';
import { SafeImage } from '../components/SafeImage';

interface DoctorsPageProps {
  onBookDoctor: (doctorId: string) => void;
}

export const DoctorsPage: React.FC<DoctorsPageProps> = ({ onBookDoctor }) => {
  return (
    <div className="animate-page-enter">
      {/* Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-16">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0D7F87]">Our Dental Team</p>
          <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
            Specialists focused on calm, lasting oral health
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#4A6475]">
            Meet our multidisciplinary demo team covering preventive exams, cosmetic dentistry, implants, root canal therapy, orthodontics, and pediatric care.
          </p>
          <p className="mt-3 text-xs font-medium text-[#6C8596]">
            Sample content notice: All dentist names, qualifications, photos, and experience figures shown below are fictional demonstration profiles.
          </p>
        </div>
      </section>

      {/* Doctor Profiles */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] space-y-8 px-5 sm:px-6 lg:px-8">
          {DOCTORS.map((doc) => (
            <article
              key={doc.id}
              className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white lg:grid-cols-12"
            >
              <div className="bg-[#EEF6FB] lg:col-span-4">
                <div className="aspect-[4/4.6] h-full w-full overflow-hidden lg:aspect-auto lg:min-h-[380px]">
                  <SafeImage
                    src={doc.image}
                    alt={`${doc.name}, ${doc.qualification}`}
                    fallbackTitle={doc.name}
                    className="h-full w-full object-cover"
                    objectPosition="object-top"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-8">
                <div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#6C8596]">
                    <span className="text-[#0D7F87]">{doc.registrationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{doc.experienceYears} years experience (sample)</span>
                  </div>

                  <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736] sm:text-3xl">
                    {doc.name}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-[#0D7F87]">
                    {doc.qualification} · {doc.specialization}
                  </p>

                  <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4A6475]">
                    {doc.bio}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#E6EFF4] pt-5 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-[#0F2736]">Clinical Focus</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4A6475]">
                        {doc.focusAreas.join(' · ')}
                      </p>
                    </div>
                    <div className="space-y-2.5 text-sm text-[#4A6475]">
                      <p className="flex items-center gap-2">
                        <Globe2 className="h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                        <span>Languages: {doc.languages.join(', ')}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                        <span>Demo Schedule: {doc.availableDays}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#E6EFF4] pt-5">
                  <button
                    type="button"
                    onClick={() => onBookDoctor(doc.id)}
                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C]"
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    Book Appointment
                  </button>
                  <span className="text-xs text-[#6C8596]">
                    Preselects {doc.name} on the demo booking form
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
