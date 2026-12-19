import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { SERVICES } from '../data/clinicData';
import { DentalService, ServiceCategory } from '../types/clinic';
import { ServiceArtwork } from '../components/ServiceArtwork';

interface ServicesPageProps {
  onSelectService: (service: DentalService) => void;
  onBookService: (serviceId: string, doctorId?: string) => void;
}

const CATEGORIES: ServiceCategory[] = [
  'All',
  'Preventive',
  'Restorative',
  'Cosmetic',
  'Orthodontics',
  'Surgical',
  'Pediatric',
];

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onSelectService,
  onBookService,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategory>('All');
  const [query, setQuery] = useState('');

  const filteredServices = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return SERVICES.filter((service) => {
      const matchesCategory =
        selectedCategory === 'All' || service.category === selectedCategory;
      const matchesQuery =
        !trimmed ||
        service.name.toLowerCase().includes(trimmed) ||
        service.shortDescription.toLowerCase().includes(trimmed) ||
        service.category.toLowerCase().includes(trimmed);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, query]);

  return (
    <div className="animate-page-enter">
      {/* Header */}
      <section className="border-b border-[#DCE8EF] bg-gradient-to-br from-[#F2F9FC] via-white to-[#EAF6F6] py-16">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-[#0D7F87]">Dental Services</p>
          <h1 className="mt-2 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.12] tracking-[-0.03em] text-[#0F2736]">
            Comprehensive treatments tailored to every stage of care
          </h1>
          <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-[#4A6475]">
            Browse all 9 services by category or search below. Click any treatment card to view steps, benefits, common questions, and sample fee ranges.
          </p>

          {/* Filter & Search Toolbar */}
          <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DCE8EF] bg-white p-1.5"
              role="tablist"
              aria-label="Filter dental services by category"
            >
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(category)}
                    className={`cursor-pointer rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#0D7F87] text-white shadow-xs'
                        : 'text-[#4A6475] hover:bg-[#F1F8FC] hover:text-[#0F2736]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6C8596]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search treatments..."
                aria-label="Search dental services"
                className="min-h-[44px] w-full rounded-xl border border-[#C8DCE6] bg-white pl-10 pr-9 text-sm text-[#0F2736] placeholder:text-[#7D96A5] transition-colors focus:border-[#0D7F87] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-[#6C8596] hover:bg-[#EEF6FB] hover:text-[#0F2736]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between text-sm text-[#6C8596]">
            <p className="tabular-nums">
              Showing {filteredServices.length} of {SERVICES.length} treatments
              {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
            </p>
            {(selectedCategory !== 'All' || query) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setQuery('');
                }}
                className="cursor-pointer font-medium text-[#0D7F87] hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredServices.length === 0 ? (
            <div className="rounded-2xl border border-[#DCE8EF] bg-[#F6FAFC] px-6 py-16 text-center">
              <p className="font-[var(--font-display)] text-lg font-bold text-[#0F2736]">
                No treatments matched “{query}”
              </p>
              <p className="mt-2 text-sm text-[#4A6475]">
                Try clearing your search or selecting another category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setQuery('');
                }}
                className="mt-5 cursor-pointer rounded-xl bg-[#0D7F87] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#09656C]"
              >
                Show All Services
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <article
                  key={service.id}
                  onClick={() => onSelectService(service)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#DCE8EF] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B6D5E0] hover:shadow-lg hover:shadow-[#0F2736]/5"
                >
                  <ServiceArtwork
                    service={service}
                    preferPhoto={true}
                    className="h-48 w-full"
                  />
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6C8596]">
                      <span className="font-medium text-[#0D7F87]">{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{service.duration}</span>
                    </div>
                    <h2 className="mt-2 font-[var(--font-display)] text-xl font-bold tracking-[-0.015em] text-[#0F2736] transition-colors group-hover:text-[#0D7F87]">
                      {service.name}
                    </h2>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4A6475]">
                      {service.shortDescription}
                    </p>
                    <p className="mt-4 text-xs font-medium text-[#6C8596] tabular-nums">
                      Guide fee: {service.demoPriceRange}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EDF3F7] pt-4">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F2736] group-hover:text-[#0D7F87]">
                        Details
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookService(service.id, service.recommendedDoctorId);
                        }}
                        className="cursor-pointer rounded-xl bg-[#0D7F87] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#09656C] whitespace-nowrap"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
