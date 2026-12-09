import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ProjectCard } from '../components/ProjectCard';
import { ErrorBanner, PageSkeleton } from '../components/States';

export function WorkPage() {
  const { data, loading, error, refresh } = usePortfolio();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  useDocumentMeta({
    title: `Selected Work — ${data?.settings?.brandName || 'Maya Linwood'}`,
    description:
      'Browse branding, logo design, packaging, social media creative, print & outdoor advertising, and UI/UX design case studies.',
  });

  const filteredProjects = useMemo(() => {
    if (!data) return [];
    return data.projects.filter((project) => {
      const matchesCat =
        selectedCategory === 'all' || project.categorySlug === selectedCategory;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        (project.categoryName || '').toLowerCase().includes(q) ||
        project.year.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [data, selectedCategory, query]);

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-14 md:px-10 md:py-20">
      <div className="flex flex-col gap-6 border-b border-[#151515]/12 pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs text-[#555552]">Portfolio Archive</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#151515] md:text-6xl">
            Selected Work
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#555552]">
            Published case studies across identity systems, packaging, digital interfaces, and editorial campaigns.
          </p>
        </div>

        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#555552]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, year, or category..."
            aria-label="Search portfolio projects"
            className="w-full rounded-sm border border-[#151515]/18 bg-white py-3 pl-10 pr-10 text-sm text-[#151515] placeholder:text-[#555552]/70 focus:border-[#151515] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555552] hover:text-[#151515]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="mt-8 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`rounded-sm px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#151515] text-[#F7F7F5]'
                : 'bg-white border border-[#151515]/12 text-[#555552] hover:text-[#151515]'
            }`}
          >
            All ({data.projects.length})
          </button>
          {data.categories.map((cat) => {
            const count = data.projects.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat.slug}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-sm px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors tabular-nums ${
                  selectedCategory === cat.slug
                    ? 'bg-[#D5FF3F] text-[#151515] border border-[#151515]'
                    : 'bg-white border border-[#151515]/12 text-[#555552] hover:text-[#151515]'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="mt-12 border border-[#151515]/12 bg-white p-14 text-center">
          <p className="font-display text-2xl font-bold text-[#151515]">No matching projects found</p>
          <p className="mt-2 text-sm text-[#555552]">
            Try resetting your category filter or search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setQuery('');
            }}
            className="mt-6 rounded-sm bg-[#151515] px-5 py-2.5 text-xs font-semibold text-[#F7F7F5] hover:bg-[#D5FF3F] hover:text-[#151515] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {filteredProjects.map((project, idx) => (
            <ProjectCard key={project.id} project={project} index={idx} />
          ))}
        </div>
      )}
    </section>
  );
}
