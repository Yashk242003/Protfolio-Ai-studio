import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ErrorBanner, PageSkeleton } from '../components/States';

const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Discovery & Positioning',
    text: 'Audience research, competitive visual audit, and sharp creative brief alignment before opening any design canvas.',
  },
  {
    index: '02',
    title: 'Concept Architecture',
    text: 'Typographic pairing, structural grid studies, mood direction, and deliberate visual territory exploration.',
  },
  {
    index: '03',
    title: 'Precision Craft',
    text: 'High-fidelity identity systems, interactive Figma prototypes, packaging dielines, and campaign production artwork.',
  },
  {
    index: '04',
    title: 'System Handoff',
    text: 'Comprehensive brand books, press-ready print files, design tokens, and ongoing art direction support.',
  },
];

export function ServicesPage() {
  const { data, loading, error, refresh } = usePortfolio();

  useDocumentMeta({
    title: `Services — ${data?.settings?.brandName || 'Maya Linwood'}`,
    description:
      'Brand identity design, logo design, social media creatives, UI/UX design, marketing campaign design, and print & outdoor advertising.',
  });

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  return (
    <div>
      <section className="mx-auto max-w-[1400px] px-6 pt-14 pb-20 md:px-10 md:pt-20">
        <div className="max-w-3xl">
          <p className="font-mono text-xs text-[#555552]">Services & Practice</p>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#151515] md:text-6xl">
            Visual Systems Crafted for Lasting Distinction
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#555552] md:text-lg">
            Whether launching a flagship identity, refining a complex software interface, or directing a tactile print campaign, every engagement is tailored to business clarity.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.services.map((service, idx) => (
            <div
              key={service.id}
              className="flex flex-col justify-between border border-[#151515]/12 bg-white p-8 transition-colors hover:border-[#151515]"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs font-medium text-[#555552] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  {service.imageUrl && (
                    <img
                      src={service.imageUrl}
                      alt=""
                      className="h-10 w-10 rounded-sm border border-[#151515]/10 object-cover"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-[#151515]">
                  {service.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#555552]">
                  {service.description}
                </p>
              </div>
              {service.deliverables && (
                <div className="mt-8 border-t border-[#151515]/10 pt-5 text-xs font-medium text-[#151515]/80">
                  {service.deliverables}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Working Method */}
      <section className="border-t border-[#151515]/12 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <p className="font-mono text-xs text-[#555552]">Engagement Workflow</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515] md:text-4xl">
            How We Work Together
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.index} className="border-t border-[#151515]/20 pt-5">
                <p className="font-mono text-xs text-[#555552] tabular-nums">{step.index}.</p>
                <h3 className="mt-3 font-display text-xl font-bold text-[#151515]">{step.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#555552]">{step.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-6 border border-[#151515]/12 bg-[#D5FF3F] p-8 md:p-10">
            <div>
              <h3 className="font-display text-2xl font-bold text-[#151515]">
                Ready to scope your next design engagement?
              </h3>
              <p className="mt-1 text-sm text-[#151515]/80">
                Share your goals and timeline—responses within one business day.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-sm bg-[#151515] px-7 py-3.5 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap hover:opacity-90"
            >
              <span>Request a Proposal</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
