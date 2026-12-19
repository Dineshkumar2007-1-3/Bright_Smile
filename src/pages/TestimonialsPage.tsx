import React, { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/clinicData';
import { PageRoute } from '../types/clinic';

interface TestimonialsPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const TestimonialsPage: React.FC<TestimonialsPageProps> = ({ onNavigate }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = TESTIMONIALS.length;
  const activeReview = TESTIMONIALS[activeIndex];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <div className="animate-page-enter">
      {/* Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-16">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0D7F87]">Patient Testimonials</p>
          <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
            Kind words from our demo patient reviews
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#4A6475]">
            Explore sample feedback across preventive cleanings, implants, orthodontics, root canal treatment, whitening, and pediatric care.
          </p>
          <p className="mt-2 text-xs font-medium text-[#6C8596]">
            Demo notice: Every testimonial, name, rating, and treatment outcome below is sample demonstration content.
          </p>
        </div>
      </section>

      {/* Interactive Slider / Carousel */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div
            className="relative overflow-hidden rounded-3xl border border-[#DCE8EF] bg-gradient-to-br from-[#0F2736] via-[#13384C] to-[#0D5F6A] p-8 text-white sm:p-12"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            aria-roledescription="carousel"
            aria-label="Featured patient review slider"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 text-[#F4C45D]" aria-label={`${activeReview.rating} out of 5 stars`}>
                {Array.from({ length: activeReview.rating }).map((_, idx) => (
                  <Star key={idx} className="h-5 w-5 fill-current" aria-hidden="true" />
                ))}
              </div>
              <p className="font-[var(--font-mono)] text-xs text-[#B5D6DF] tabular-nums">
                0{activeIndex + 1} / 0{count} · Sample Review
              </p>
            </div>

            <blockquote className="mt-6 max-w-3xl font-[var(--font-display)] text-[clamp(1.25rem,2.4vw,1.75rem)] font-medium leading-[1.42] tracking-[-0.015em] text-white">
              “{activeReview.quote}”
            </blockquote>

            <div className="mt-8 flex flex-col gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-base font-semibold text-white">{activeReview.patientName}</p>
                <p className="mt-0.5 text-sm text-[#B8D8E0]">
                  {activeReview.treatment} · {activeReview.dateLabel} · {activeReview.roleOrContext}
                </p>
                <p className="mt-1 text-xs text-[#8BC9D1]">{activeReview.outcome}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                  aria-label={paused ? 'Play slider' : 'Pause slider'}
                >
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
                  aria-label="Next review"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Dot indicators */}
            <div className="mt-6 flex items-center gap-2">
              {TESTIMONIALS.map((review, idx) => (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View review by ${review.patientName}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-2 cursor-pointer rounded-full transition-all duration-200 ${
                    idx === activeIndex
                      ? 'w-7 bg-[#73D2D8]'
                      : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* All Reviews Grid */}
          <div className="mt-14">
            <h2 className="font-[var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F2736]">
              All Sample Patient Reviews
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col rounded-2xl border border-[#DCE8EF] bg-[#FAFCFE] p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5 text-[#D99B26]" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: item.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="text-xs text-[#6C8596] tabular-nums">{item.dateLabel}</span>
                  </div>
                  <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-[#2F4A5B]">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="mt-5 border-t border-[#E6EFF4] pt-4">
                    <p className="text-sm font-semibold text-[#0F2736]">{item.patientName}</p>
                    <p className="mt-0.5 text-xs text-[#4A6475]">
                      {item.treatment} · Demo Review
                    </p>
                    <p className="mt-1 text-xs text-[#0D7F87]">{item.outcome}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#DCE8EF] bg-[#F2F9FC] p-8 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-[var(--font-display)] text-xl font-bold text-[#0F2736]">
                Experience calm dental care first-hand
              </h3>
              <p className="mt-1 text-sm text-[#4A6475]">
                Try the interactive booking flow to request a demo consultation.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('booking')}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C] whitespace-nowrap shrink-0"
            >
              Book an Appointment
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
