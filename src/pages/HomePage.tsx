import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Asterisk } from 'lucide-react';
import { motion } from 'motion/react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { MediaImage } from '../components/MediaImage';
import { ProjectCard } from '../components/ProjectCard';
import { ErrorBanner, PageSkeleton } from '../components/States';

const MARQUEE_ITEMS = [
  'Brand Identity Design',
  'Visual Systems',
  'UI/UX Architecture',
  'Packaging Design',
  'Editorial Typography',
  'Advertising Campaigns',
  'Print & Outdoor',
];

export function HomePage() {
  const { data, loading, error, refresh } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useDocumentMeta({
    title: data?.settings?.seoTitle || 'Maya Linwood — Graphic Designer & UI/UX Designer Portfolio',
    description:
      data?.settings?.seoDescription ||
      'Portfolio of a Graphic Designer, Visual Designer, and UI/UX Designer crafting brand identities, packaging, campaigns, and digital experiences.',
    ogImage: data?.settings?.ogImageUrl,
    faviconUrl: data?.settings?.faviconUrl,
  });

  const featuredProjects = useMemo(() => {
    if (!data) return [];
    const featured = data.projects.filter((p) => p.isFeatured);
    const pool = featured.length > 0 ? featured : data.projects;
    if (selectedCategory === 'all') return pool;
    return data.projects.filter((p) => p.categorySlug === selectedCategory);
  }, [data, selectedCategory]);

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  const { profile, settings, categories, services } = data;

  return (
    <div>
      {/* Hero Split */}
      <section className="mx-auto max-w-[1400px] px-6 pt-12 pb-16 md:px-10 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              {/* Animated Swiss availability indicator */}
              <div className="inline-flex items-center gap-3 border border-[#151515]/12 bg-white px-3.5 py-2 text-xs font-medium text-[#151515]">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center ${
                    profile.isAvailable ? 'bg-[#D5FF3F] text-[#151515]' : 'bg-[#EAEAE6] text-[#555552]'
                  }`}
                  aria-hidden="true"
                >
                  <Asterisk className={`h-3.5 w-3.5 ${profile.isAvailable ? 'animate-spin-slow' : ''}`} />
                </span>
                <span>{profile.availabilityText}</span>
              </div>

              <p className="mt-7 font-mono text-xs tracking-wide text-[#555552] sm:text-sm">
                {settings.heroSubtitle}
              </p>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#151515]"
              >
                {settings.heroHeading}
              </motion.h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#555552] md:text-lg">
                {settings.heroDescription}
              </p>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4 pt-2">
              {(() => {
                const primaryHref = settings.primaryCtaLink || '#featured-work';
                const primaryLabel = settings.primaryCtaLabel || 'Explore My Work';
                const isInternalRoute = primaryHref.startsWith('/');
                const isSafeExternal =
                  primaryHref.startsWith('https://') || primaryHref.startsWith('http://');
                const safeHref =
                  isInternalRoute || primaryHref.startsWith('#') || isSafeExternal
                    ? primaryHref
                    : '#featured-work';
                const primaryClasses =
                  'inline-flex items-center gap-2.5 rounded-sm bg-[#151515] px-7 py-4 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap transition-colors duration-150 hover:bg-[#D5FF3F] hover:text-[#151515] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]';

                return isInternalRoute ? (
                  <Link to={safeHref} className={primaryClasses}>
                    <span>{primaryLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <a
                    href={safeHref}
                    target={isSafeExternal ? '_blank' : undefined}
                    rel={isSafeExternal ? 'noopener noreferrer' : undefined}
                    className={primaryClasses}
                  >
                    <span>{primaryLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })()}
              {(() => {
                const secondaryHref = settings.secondaryCtaLink || '/contact';
                const secondaryLabel = settings.secondaryCtaLabel || "Let's Talk";
                const isInternalRoute = secondaryHref.startsWith('/');
                const isSafeExternal =
                  secondaryHref.startsWith('https://') || secondaryHref.startsWith('http://');
                const safeHref =
                  isInternalRoute || secondaryHref.startsWith('#') || isSafeExternal
                    ? secondaryHref
                    : '/contact';
                const secondaryClasses =
                  'inline-flex items-center gap-2 rounded-sm border border-[#151515]/25 bg-transparent px-7 py-4 text-sm font-semibold text-[#151515] whitespace-nowrap transition-colors duration-150 hover:border-[#151515] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]';

                return isInternalRoute ? (
                  <Link to={safeHref} className={secondaryClasses}>
                    <span>{secondaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <a
                    href={safeHref}
                    target={isSafeExternal ? '_blank' : undefined}
                    rel={isSafeExternal ? 'noopener noreferrer' : undefined}
                    className={secondaryClasses}
                  >
                    <span>{secondaryLabel}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })()}
            </div>
          </div>

          {/* Right Editorial Portrait Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col lg:col-span-5"
          >
            <div className="flex flex-1 flex-col border border-[#151515]/12 bg-white p-3">
              <MediaImage
                src={profile.profileImageUrl}
                alt={`${profile.fullName} — ${profile.roleTitle}`}
                fallbackLabel={profile.fullName}
                priority
                containerClassName="aspect-[3/4] w-full lg:aspect-auto lg:h-full lg:min-h-[460px]"
              />
              <div className="flex items-center justify-between gap-4 pt-3 px-1 text-xs text-[#555552]">
                <span className="font-semibold text-[#151515]">{profile.fullName}</span>
                <span className="truncate font-mono">{profile.location}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Quantitative Proof Strip Below Split */}
        <div className="mt-14 grid grid-cols-1 divide-y divide-[#151515]/10 border-y border-[#151515]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="py-6 sm:pr-8">
            <p className="font-display text-3xl font-bold tracking-tight text-[#151515] tabular-nums md:text-4xl">
              {profile.yearsExperience}
            </p>
            <p className="mt-1 text-sm text-[#555552]">Years of Graphic & Product Design</p>
          </div>
          <div className="py-6 sm:px-8">
            <p className="font-display text-3xl font-bold tracking-tight text-[#151515] tabular-nums md:text-4xl">
              {profile.projectsDelivered}
            </p>
            <p className="mt-1 text-sm text-[#555552]">Brand Identities, Campaigns & UI Systems</p>
          </div>
          <div className="flex items-center justify-between py-6 sm:pl-8">
            <div>
              <p className="font-display text-3xl font-bold tracking-tight text-[#151515] tabular-nums md:text-4xl">
                {profile.awardsWon}
              </p>
              <p className="mt-1 text-sm text-[#555552]">International Features & Honors</p>
            </div>
            <Link
              to="/about"
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-[#151515]/15 text-[#151515] transition-colors hover:bg-[#D5FF3F] hover:border-[#151515]"
              aria-label="Learn more about the designer"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Editorial Marquee Section Divider */}
      <div
        className="overflow-hidden border-y border-[#151515]/12 bg-[#151515] py-3.5 text-[#F7F7F5]"
        aria-hidden="true"
      >
        <div className="flex w-max animate-swiss-marquee items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="flex items-center gap-8 font-mono text-xs tracking-wider uppercase whitespace-nowrap">
              <span>{item}</span>
              <span className="h-1.5 w-1.5 bg-[#D5FF3F]" />
            </span>
          ))}
        </div>
      </div>

      {/* Featured Projects Section */}
      <section id="featured-work" className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-xs text-[#555552]">Selected Portfolio</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515] md:text-5xl">
              Featured Projects
            </h2>
          </div>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#151515] hover:underline underline-offset-4 whitespace-nowrap w-fit"
          >
            <span>View Full Archive ({data.projects.length})</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Interactive Category Filter Controls */}
        <div
          role="tablist"
          aria-label="Filter featured projects by category"
          className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#151515]/10 pb-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-sm px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#151515] text-[#F7F7F5]'
                : 'bg-white border border-[#151515]/12 text-[#555552] hover:text-[#151515] hover:border-[#151515]/35'
            }`}
          >
            All Featured
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug}
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-sm px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? 'bg-[#D5FF3F] text-[#151515] border border-[#151515]'
                  : 'bg-white border border-[#151515]/12 text-[#555552] hover:text-[#151515] hover:border-[#151515]/35'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        {featuredProjects.length === 0 ? (
          <div className="mt-12 border border-[#151515]/12 bg-white p-12 text-center">
            <p className="font-display text-xl font-bold text-[#151515]">
              No projects in this category yet
            </p>
            <p className="mt-2 text-sm text-[#555552]">
              Select another discipline above or publish new projects from the Admin Dashboard.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-6 rounded-sm bg-[#151515] px-5 py-2.5 text-xs font-semibold text-[#F7F7F5] hover:bg-[#D5FF3F] hover:text-[#151515] transition-colors"
            >
              Show All Projects
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
            {featuredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id}
                project={project}
                featuredWide={selectedCategory === 'all' && idx === 0 && featuredProjects.length > 2}
                index={idx}
              />
            ))}
          </div>
        )}
      </section>

      {/* Services Section */}
      <section className="border-t border-[#151515]/12 bg-white">
        <div className="mx-auto max-w-[1400px] px-6 py-20 md:px-10 md:py-28">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-[#555552]">Capabilities</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515] md:text-4xl">
                Design Services Built for Clarity & Impact
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#555552]">
                {profile.shortIntro}
              </p>
              <Link
                to="/services"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#151515] underline underline-offset-4 hover:text-[#555552]"
              >
                <span>Explore Full Service Scope</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="divide-y divide-[#151515]/10 border-t border-[#151515]/10 lg:col-span-8 lg:border-t-0">
              {services.map((service, idx) => (
                <div
                  key={service.id}
                  className="group grid grid-cols-1 gap-4 py-7 transition-colors sm:grid-cols-12 sm:items-start"
                >
                  <div className="font-mono text-xs font-medium text-[#555552] tabular-nums sm:col-span-2 sm:pt-1">
                    {String(idx + 1).padStart(2, '0')}.
                  </div>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-xl font-bold tracking-tight text-[#151515] md:text-2xl">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#555552]">
                      {service.description}
                    </p>
                    {service.deliverables && (
                      <p className="mt-3 text-xs font-medium text-[#151515]/75">
                        {service.deliverables}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* High-Contrast Electric Lime Closing CTA */}
      <section className="border-t border-[#151515]/12 bg-[#D5FF3F] text-[#151515]">
        <div className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs font-medium text-[#151515]/75">
                New Commissions & Roles
              </p>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#151515] md:text-5xl">
                Have a brand, product, or campaign ready for a distinct visual identity?
              </h2>
            </div>
            <div className="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-sm bg-[#151515] px-7 py-4 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap transition-opacity hover:opacity-90"
              >
                <span>Start a Conversation</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-sm border border-[#151515] px-6 py-4 text-sm font-semibold text-[#151515] whitespace-nowrap transition-colors hover:bg-[#151515]/8"
              >
                <span>About & Resume</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
