import React from 'react';
import { ArrowRight, CalendarCheck, Star } from 'lucide-react';
import {
  CLINIC_IMAGES,
  CLINIC_STATS,
  CLINIC_VALUES,
  DOCTORS,
  GENERAL_FAQS,
  SERVICES,
  TESTIMONIALS,
} from '../data/clinicData';
import { DentalService, PageRoute } from '../types/clinic';
import { FaqAccordion } from '../components/FaqAccordion';
import { SafeImage } from '../components/SafeImage';
import { ServiceArtwork } from '../components/ServiceArtwork';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectService: (service: DentalService) => void;
  onBookWithPreset: (opts: { serviceId?: string; doctorId?: string }) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectService,
  onBookWithPreset,
}) => {
  const featuredServices = SERVICES.filter((s) => s.featured);
  const featuredTestimonials = TESTIMONIALS.slice(0, 3);

  return (
    <div className="animate-page-enter">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0F2736]">
        <div className="absolute inset-0">
          <SafeImage
            src={CLINIC_IMAGES.heroInterior}
            alt="Sunlit BrightSmile Dental Clinic reception and modern interior"
            className="h-full w-full object-cover"
            objectPosition="object-center"
            loading="eager"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#0B2230]/88 via-[#0B2230]/68 to-[#0B2230]/22"
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto flex min-h-[520px] max-w-[1200px] items-center px-5 py-20 sm:px-6 lg:min-h-[590px] lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-[#A4E2E6]">
              Modern Family, Restorative &amp; Cosmetic Dentistry
            </p>
            <h1 className="mt-4 font-[var(--font-display)] text-[clamp(2.35rem,4.4vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-white">
              Your Smile, Our Priority
            </h1>
            <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-[#E3EEF4] sm:text-[17px]">
              Calm, unhurried dental care supported by digital imaging, transparent treatment plans, and a team focused on lasting comfort for patients of every age.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-6 py-3 text-[15px] font-semibold text-white shadow-lg shadow-[#062326]/25 transition-all duration-150 hover:bg-[#1096A0] active:scale-[0.99] whitespace-nowrap"
              >
                Book an Appointment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-[15px] font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20 whitespace-nowrap"
              >
                Explore Services
              </button>
            </div>

            <p className="mt-6 text-xs text-[#C6DAE4]">
              Portfolio demo site · Bookings and clinic metrics shown below are simulated sample data.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Sample Clinic Statistics Band */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-b from-[#F3F9FC] to-white">
        <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-y-8 gap-x-6 md:grid-cols-4 md:gap-0 md:divide-x md:divide-[#DCE8EF]">
            {CLINIC_STATS.map((stat) => (
              <div key={stat.label} className="md:px-6 first:md:pl-0 last:md:pr-0">
                <p className="font-[var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#0F2736] tabular-nums lg:text-[34px]">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1D3B4D]">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-xs text-[#6C8596]">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Dental Treatments */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0D7F87]">Featured Treatments</p>
              <h2 className="mt-2 font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-[#0F2736]">
                Thoughtful care across prevention, restoration, and aesthetics
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-[#0D7F87] transition-colors hover:text-[#09656C] sm:self-auto whitespace-nowrap shrink-0"
            >
              View All 9 Services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
            {featuredServices.map((service, idx) => {
              const spanClass = idx === 0 || idx === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
              return (
                <article
                  key={service.id}
                  onClick={() => onSelectService(service)}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B6D5E0] hover:shadow-lg hover:shadow-[#0F2736]/5 ${spanClass}`}
                >
                  <ServiceArtwork
                    service={service}
                    preferPhoto={true}
                    className="h-56 w-full"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-[#6C8596]">
                      <span className="font-medium text-[#0D7F87]">{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{service.duration}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{service.demoPriceRange}</span>
                    </div>
                    <h3 className="mt-2.5 font-[var(--font-display)] text-xl font-bold tracking-[-0.015em] text-[#0F2736] transition-colors group-hover:text-[#0D7F87]">
                      {service.name}
                    </h3>
                    <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#4A6475]">
                      {service.shortDescription}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#EDF3F7] pt-4">
                      <span className="text-sm font-semibold text-[#0F2736] group-hover:text-[#0D7F87]">
                        View details
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookWithPreset({ serviceId: service.id, doctorId: service.recommendedDoctorId });
                        }}
                        className="cursor-pointer rounded-lg bg-[#E6F5F6] px-3.5 py-2 text-xs font-semibold text-[#0B666C] transition-colors hover:bg-[#0D7F87] hover:text-white whitespace-nowrap"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why Choose BrightSmile */}
      <section className="border-y border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-[#F7FBFC] to-[#ECF6F6] py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[320px] overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white">
                <SafeImage
                  src={CLINIC_IMAGES.treatmentSuite}
                  alt="Modern ergonomic dental treatment room bathed in natural daylight"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-semibold text-[#0D7F87]">Why Choose BrightSmile</p>
              <h2 className="mt-2 font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-[#0F2736]">
                Clinical precision paired with a calmer patient experience
              </h2>
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#4A6475]">
                Every detail—from low-dose digital diagnostics to quiet scheduling—is organized around helping you make informed decisions with confidence.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {CLINIC_VALUES.map((item) => (
                  <div
                    key={item.index}
                    className="border-t border-[#CBE0E8] pt-4"
                  >
                    <p className="font-[var(--font-mono)] text-xs font-semibold text-[#0D7F87] tabular-nums">
                      {item.index}.
                    </p>
                    <h3 className="mt-1.5 font-[var(--font-display)] text-[17px] font-bold text-[#0F2736]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A6475]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#0D7F87] transition-colors hover:text-[#09656C]"
                >
                  Learn more about our clinic &amp; technology
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Dentists */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0D7F87]">Our Dental Specialists</p>
              <h2 className="mt-2 font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-[#0F2736]">
                Meet the clinicians caring for your smile
              </h2>
              <p className="mt-2 text-sm text-[#6C8596]">
                Fictional demo doctor profiles created for this clinic website showcase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('doctors')}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-[#0D7F87] transition-colors hover:text-[#09656C] sm:self-auto whitespace-nowrap shrink-0"
            >
              View Full Profiles
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {DOCTORS.map((doc) => (
              <article
                key={doc.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white transition-all duration-200 hover:border-[#B6D5E0] hover:shadow-lg hover:shadow-[#0F2736]/5"
              >
                <div className="aspect-[4/4.6] overflow-hidden bg-[#EEF6FB]">
                  <SafeImage
                    src={doc.image}
                    alt={`${doc.name}, ${doc.specialization}`}
                    fallbackTitle={doc.name}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    objectPosition="object-top"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-[#0D7F87]">
                    {doc.qualification} · <span className="tabular-nums">{doc.experienceYears} yrs exp. (sample)</span>
                  </p>
                  <h3 className="mt-1.5 font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
                    {doc.name}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[#3A5668]">
                    {doc.specialization}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A6475]">
                    {doc.bio}
                  </p>
                  <button
                    type="button"
                    onClick={() => onBookWithPreset({ doctorId: doc.id })}
                    className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C6DCE5] bg-[#F5FAFD] px-4 py-2.5 text-sm font-semibold text-[#0F2736] transition-colors hover:border-[#0D7F87] hover:bg-[#0D7F87] hover:text-white"
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    Book with {doc.name.split(' ').slice(0, 2).join(' ')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Patient Testimonials (Sample Demo Content) */}
      <section className="border-t border-[#DCE8EF] bg-[#F6FAFC] py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-[#0D7F87]">Patient Stories</p>
              <h2 className="mt-2 font-[var(--font-display)] text-[clamp(1.75rem,3vw,2.35rem)] font-bold tracking-[-0.025em] text-[#0F2736]">
                Feedback from patients who visited us
              </h2>
              <p className="mt-2 text-sm text-[#6C8596]">
                All testimonials displayed below are sample demo content.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('testimonials')}
              className="inline-flex cursor-pointer items-center gap-1.5 self-start text-sm font-semibold text-[#0D7F87] transition-colors hover:text-[#09656C] sm:self-auto whitespace-nowrap shrink-0"
            >
              Read More Reviews
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredTestimonials.map((item) => (
              <figure
                key={item.id}
                className="flex flex-col rounded-2xl border border-[#DCE8EF] bg-white p-6"
              >
                <div className="flex items-center gap-1 text-[#D99B26]" aria-label={`${item.rating} out of 5 stars`}>
                  {Array.from({ length: item.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-[#2F4A5B]">
                  “{item.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t border-[#EDF3F7] pt-4">
                  <p className="text-sm font-semibold text-[#0F2736]">{item.patientName}</p>
                  <p className="mt-0.5 text-xs text-[#6C8596]">
                    {item.treatment} · {item.dateLabel} · Demo
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section className="bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-sm font-semibold text-[#0D7F87]">Common Questions</p>
              <h2 className="mt-2 font-[var(--font-display)] text-3xl font-bold tracking-[-0.025em] text-[#0F2736]">
                Helpful details before you book
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4A6475]">
                Answers to what new patients ask most about first visits, comfort options, and how this demo booking flow operates.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="mt-6 inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#0D7F87] transition-colors hover:text-[#09656C]"
              >
                Still have a question? Contact us
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="lg:col-span-8">
              <FaqAccordion items={GENERAL_FAQS} />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Final Booking CTA */}
      <section className="bg-gradient-to-br from-[#0D7F87] via-[#0F6E82] to-[#124563] py-16 lg:py-20">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-8 px-5 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-[var(--font-display)] text-[clamp(1.85rem,3vw,2.5rem)] font-bold tracking-[-0.025em] text-white">
              Ready to schedule your next dental visit?
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#D8EEF2]">
              Pick your preferred service, dentist, and time slot in under a minute. Bookings are saved directly to Cloud Firestore and sync live with the Admin Dashboard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl bg-white px-6 py-3 text-[15px] font-semibold text-[#0F2736] shadow-md transition-colors hover:bg-[#EAF6F7] whitespace-nowrap"
            >
              Book an Appointment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
            >
              Preview Admin Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
