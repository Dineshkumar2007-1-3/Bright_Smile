import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  CLINIC_IMAGES,
  CLINIC_STATS,
  CLINIC_TECHNOLOGY,
  CLINIC_VALUES,
} from '../data/clinicData';
import { PageRoute } from '../types/clinic';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="animate-page-enter">
      {/* Page Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F1F8FC] via-white to-[#EAF6F6] py-16 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-[#0D7F87]">About BrightSmile</p>
              <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
                Modern dentistry built around clarity, comfort, and trust
              </h1>
              <p className="mt-5 text-[16px] leading-relaxed text-[#4A6475]">
                Founded as a calm alternative to rushed corporate clinics, BrightSmile brings preventive hygiene, restorative precision, and natural cosmetic dentistry together inside one sunlit practice.
              </p>
              <p className="mt-3 text-sm text-[#6C8596]">
                Note: Clinic history, figures, and descriptions on this page represent customizable sample copy for client demonstration.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C]"
                >
                  Schedule a Consultation
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('doctors')}
                  className="inline-flex min-h-[46px] cursor-pointer items-center rounded-xl border border-[#C6DCE5] bg-white px-5 py-2.5 text-sm font-semibold text-[#0F2736] transition-colors hover:bg-[#F3F9FC]"
                >
                  Meet Our Doctors
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white shadow-sm">
                <SafeImage
                  src={CLINIC_IMAGES.heroInterior}
                  alt="BrightSmile Dental Clinic reception space"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-2xl border border-[#DCE8EF] bg-[#F6FAFC] p-8">
              <p className="text-sm font-semibold text-[#0D7F87]">Our Mission</p>
              <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736]">
                Help every patient keep healthy, comfortable teeth for life
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A6475]">
                We deliver evidence-based dental care with transparent diagnosis, conservative treatments, and respectful pacing—removing uncertainty and anxiety so families actually look forward to maintaining their oral health.
              </p>
            </div>

            <div className="rounded-2xl border border-[#DCE8EF] bg-[#EFF7F7] p-8">
              <p className="text-sm font-semibold text-[#0D7F87]">Our Vision</p>
              <h2 className="mt-2 font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736]">
                A neighborhood practice held to modern clinical standards
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A6475]">
                To pair personal continuity—knowing your dentist by name—with thoughtful investments in digital diagnostics, low-radiation imaging, and quiet treatment environments designed for lasting peace of mind.
              </p>
            </div>
          </div>

          {/* Sample Figures Row */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#DCE8EF] py-8 md:grid-cols-4">
            {CLINIC_STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-[var(--font-display)] text-3xl font-bold text-[#0F2736] tabular-nums">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-[#3A5668]">{stat.label}</p>
                <p className="text-xs text-[#6C8596]">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities & Technology */}
      <section className="border-t border-[#DCE8EF] bg-[#F5FAFD] py-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold text-[#0D7F87]">Facilities &amp; Technology</p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#0F2736]">
                Equipped for accurate diagnosis and gentler appointments
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A6475]">
                Each suite combines natural daylight, acoustic insulation, and modern digital tools that replace guesswork and uncomfortable traditional impressions.
              </p>

              <div className="mt-8 space-y-5">
                {CLINIC_TECHNOLOGY.map((tech) => (
                  <div key={tech.title} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D7F87]" aria-hidden="true" />
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#0F2736]">{tech.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#4A6475]">
                        {tech.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white sm:col-span-2">
                <SafeImage
                  src={CLINIC_IMAGES.treatmentSuite}
                  alt="BrightSmile modern treatment room with ergonomic dental chair"
                  className="h-64 w-full object-cover sm:h-72"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white">
                <SafeImage
                  src={CLINIC_IMAGES.smileCare}
                  alt="Healthy smiling patient enjoying gentle dental results"
                  className="h-52 w-full object-cover"
                  objectPosition="object-[center_25%]"
                />
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-[#DCE8EF] bg-white p-6">
                <p className="text-xs font-semibold text-[#0D7F87]">Patient Comfort</p>
                <p className="mt-3 font-[var(--font-display)] text-lg font-bold text-[#0F2736]">
                  Dedicated quiet suites with HEPA air filtration and natural light.
                </p>
                <p className="mt-3 text-xs text-[#6C8596]">
                  Sterilization cycles logged between every appointment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#0D7F87]">Our Core Values</p>
            <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#0F2736]">
              Principles that guide every visit
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CLINIC_VALUES.map((val) => (
              <div
                key={val.index}
                className="flex flex-col rounded-2xl border border-[#DCE8EF] bg-[#FAFCFE] p-6"
              >
                <span className="font-[var(--font-mono)] text-xs font-semibold text-[#0D7F87] tabular-nums">
                  {val.index}.
                </span>
                <h3 className="mt-2 font-[var(--font-display)] text-lg font-bold text-[#0F2736]">
                  {val.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A6475]">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
