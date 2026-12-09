import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { MediaImage } from '../components/MediaImage';
import { LightboxModal } from '../components/LightboxModal';
import { ProjectCard } from '../components/ProjectCard';
import { ErrorBanner, PageSkeleton } from '../components/States';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading, error, refresh } = usePortfolio();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const projectIndex = useMemo(() => {
    if (!data || !slug) return -1;
    return data.projects.findIndex((p) => p.slug === slug);
  }, [data, slug]);

  const project = projectIndex >= 0 && data ? data.projects[projectIndex] : null;

  useDocumentMeta({
    title: project
      ? project.seoTitle || `${project.title} — ${data?.settings?.brandName || 'Maya Linwood'}`
      : `Project Case Study — ${data?.settings?.brandName || 'Maya Linwood'}`,
    description:
      project?.seoDescription || project?.shortDescription || data?.settings?.seoDescription,
    ogImage: project?.coverImageUrl,
    faviconUrl: data?.settings?.faviconUrl,
  });

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  if (!project) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="font-mono text-xs text-[#555552]">404 · Case Study Not Found</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#151515]">
          This project is unavailable or unpublished.
        </h1>
        <Link
          to="/work"
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-[#151515] px-6 py-3 text-sm font-semibold text-[#F7F7F5] hover:bg-[#D5FF3F] hover:text-[#151515] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to All Projects</span>
        </Link>
      </div>
    );
  }

  const totalProjects = data.projects.length;
  const prevProject =
    totalProjects > 1 ? data.projects[(projectIndex - 1 + totalProjects) % totalProjects] : null;
  const nextProject =
    totalProjects > 1 ? data.projects[(projectIndex + 1) % totalProjects] : null;

  const relatedProjects = data.projects
    .filter((p) => p.id !== project.id)
    .sort((a, b) => {
      const aSame = a.categoryId === project.categoryId ? 1 : 0;
      const bSame = b.categoryId === project.categoryId ? 1 : 0;
      return bSame - aSame;
    })
    .slice(0, 2);

  const galleryImages =
    project.images.length > 0
      ? project.images.map((img) => ({ url: img.imageUrl, caption: img.caption }))
      : [{ url: project.coverImageUrl, caption: project.title }];

  return (
    <article>
      {/* Top Breadcrumb & Title Header */}
      <header className="mx-auto max-w-[1400px] px-6 pt-12 pb-10 md:px-10 md:pt-16">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#555552] hover:text-[#151515] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Selected Work</span>
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#555552]">
              <span className="font-medium text-[#151515]">{project.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
              {project.clientName && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{project.clientName}</span>
                </>
              )}
            </div>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#151515] md:text-6xl">
              {project.title}
            </h1>
          </div>
          <div className="lg:col-span-4">
            <p className="text-base leading-relaxed text-[#555552]">{project.shortDescription}</p>
          </div>
        </div>

        {/* Metadata Strip */}
        <div
          className={`mt-10 grid grid-cols-2 gap-6 border-y border-[#151515]/12 py-6 ${
            project.tools ? 'md:grid-cols-5' : 'md:grid-cols-4'
          }`}
        >
          <div>
            <p className="font-mono text-[11px] text-[#555552]">Client</p>
            <p className="mt-1 text-sm font-semibold text-[#151515]">
              {project.clientName || 'Independent Commission'}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] text-[#555552]">Discipline</p>
            <p className="mt-1 text-sm font-semibold text-[#151515]">{project.categoryName}</p>
          </div>
          <div>
            <p className="font-mono text-[11px] text-[#555552]">Year</p>
            <p className="mt-1 font-mono text-sm font-semibold text-[#151515] tabular-nums">
              {project.year}
            </p>
          </div>
          <div>
            <p className="font-mono text-[11px] text-[#555552]">Deliverables</p>
            <p className="mt-1 text-sm font-medium text-[#151515]">
              {project.deliverables || 'Visual Direction & Execution'}
            </p>
          </div>
          {project.tools && (
            <div className="col-span-2 md:col-span-1">
              <p className="font-mono text-[11px] text-[#555552]">Tools</p>
              <p className="mt-1 text-sm font-medium text-[#151515]">{project.tools}</p>
            </div>
          )}
        </div>
      </header>

      {/* Large Cover Image */}
      <section className="mx-auto max-w-[1400px] px-6 md:px-10">
        <button
          type="button"
          onClick={() => setLightboxIndex(0)}
          className="group relative block w-full overflow-hidden border border-[#151515]/10 bg-white text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
          aria-label={`Inspect ${project.title} cover image in fullscreen`}
        >
          <MediaImage
            src={project.coverImageUrl}
            alt={project.title}
            priority
            containerClassName="aspect-[16/10] w-full"
            className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
          <span className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-sm bg-[#151515]/85 px-3.5 py-2 text-xs font-medium text-[#F7F7F5] transition-colors group-hover:bg-[#D5FF3F] group-hover:text-[#151515]">
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Expand View</span>
          </span>
        </button>
      </section>

      {/* Editorial Case Study Narrative */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 md:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#151515]">
              Case Study Narrative
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#555552]">
              Strategic framing, creative constraints, and final visual architecture.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-8">
            <div className="border-t border-[#151515]/12 pt-5">
              <p className="font-mono text-xs text-[#555552]">01. Project Overview</p>
              <p className="mt-3 text-sm leading-relaxed text-[#151515]/90 md:text-base">
                {project.overview}
              </p>
            </div>
            <div className="border-t border-[#151515]/12 pt-5">
              <p className="font-mono text-xs text-[#555552]">02. The Challenge</p>
              <p className="mt-3 text-sm leading-relaxed text-[#151515]/90 md:text-base">
                {project.challenge}
              </p>
            </div>
            <div className="border-t border-[#151515]/12 pt-5">
              <p className="font-mono text-xs text-[#555552]">03. Creative Solution</p>
              <p className="mt-3 text-sm leading-relaxed text-[#151515]/90 md:text-base">
                {project.solution}
              </p>
            </div>
            <div className="border-t border-[#151515]/12 pt-5">
              <p className="font-mono text-xs text-[#555552]">04. Design Process</p>
              <p className="mt-3 text-sm leading-relaxed text-[#151515]/90 md:text-base">
                {project.designProcess}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Multi-Image Project Gallery */}
      {galleryImages.length > 0 && (
        <section className="border-t border-[#151515]/12 bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[1400px] px-6 md:px-10">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-xs text-[#555552]">Visual Documentation</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#151515] md:text-3xl">
                  Project Gallery
                </h2>
              </div>
              <span className="font-mono text-xs text-[#555552] tabular-nums">
                {galleryImages.length} {galleryImages.length === 1 ? 'frame' : 'frames'}
              </span>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {galleryImages.map((img, idx) => (
                <figure
                  key={`${img.url}-${idx}`}
                  className={idx === 0 && galleryImages.length % 2 === 1 ? 'md:col-span-2' : ''}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group block w-full overflow-hidden border border-[#151515]/10 bg-[#F7F7F5] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#151515]"
                  >
                    <MediaImage
                      src={img.url}
                      alt={img.caption || `${project.title} visual ${idx + 1}`}
                      containerClassName={
                        idx === 0 && galleryImages.length % 2 === 1
                          ? 'aspect-[16/9]'
                          : 'aspect-[4/3]'
                      }
                      className="transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                    />
                  </button>
                  {img.caption && (
                    <figcaption className="mt-3 flex items-center justify-between gap-4 text-xs text-[#555552]">
                      <span>{img.caption}</span>
                      <span className="font-mono tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Next / Previous Project Navigation */}
      {(prevProject || nextProject) && (
        <nav
          aria-label="Adjacent projects"
          className="border-t border-[#151515]/12 bg-[#F7F7F5]"
        >
          <div className="mx-auto grid max-w-[1400px] grid-cols-1 divide-y divide-[#151515]/12 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            {prevProject ? (
              <Link
                to={`/projects/${prevProject.slug}`}
                className="group flex flex-col justify-between px-6 py-10 transition-colors hover:bg-white md:px-10"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#555552]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Previous Project</span>
                </span>
                <span className="mt-3 font-display text-2xl font-bold tracking-tight text-[#151515] group-hover:underline underline-offset-4">
                  {prevProject.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextProject ? (
              <Link
                to={`/projects/${nextProject.slug}`}
                className="group flex flex-col items-end justify-between px-6 py-10 text-right transition-colors hover:bg-white md:px-10"
              >
                <span className="inline-flex items-center gap-2 font-mono text-xs text-[#555552]">
                  <span>Next Project</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-3 font-display text-2xl font-bold tracking-tight text-[#151515] group-hover:underline underline-offset-4">
                  {nextProject.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </div>
        </nav>
      )}

      {/* Related Projects */}
      {relatedProjects.length > 0 && (
        <section className="border-t border-[#151515]/12 bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[1400px] px-6 md:px-10">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-xs text-[#555552]">Continue Exploring</p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#151515] md:text-3xl">
                  Related Projects
                </h2>
              </div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#151515] hover:underline underline-offset-4"
              >
                <span>Inquire About Similar Work</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {relatedProjects.map((rel, idx) => (
                <ProjectCard key={rel.id} project={rel} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      <LightboxModal
        images={galleryImages}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </article>
  );
}
