import { Link } from 'react-router-dom';
import { ArrowUpRight, Download } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { MediaImage } from '../components/MediaImage';
import { ErrorBanner, PageSkeleton } from '../components/States';

export function AboutPage() {
  const { data, loading, error, refresh } = usePortfolio();

  useDocumentMeta({
    title: `About — ${data?.settings?.brandName || 'Maya Linwood'}`,
    description:
      data?.profile?.aboutIntro?.slice(0, 155) ||
      'Learn about my design philosophy, skills, software expertise, work experience, and education.',
  });

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  const { profile, skills, experience, education } = data;
  const coreSkills = skills.filter((s) => s.skillGroup === 'core');
  const toolSkills = skills.filter((s) => s.skillGroup === 'tool');
  const resumeHref = profile.resumePdfUrl || '/api/resume/default';

  return (
    <div>
      {/* Editorial Bio Hero */}
      <section className="mx-auto max-w-[1400px] px-6 pt-14 pb-20 md:px-10 md:pt-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <div className="border border-[#151515]/12 bg-white p-3 lg:h-full">
              <MediaImage
                src={profile.profileImageUrl}
                alt={profile.fullName}
                priority
                containerClassName="aspect-[3/4] w-full lg:aspect-auto lg:h-full lg:min-h-[460px]"
              />
            </div>
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="font-mono text-xs text-[#555552]">About the Designer</p>
              <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#151515] md:text-6xl">
                {profile.fullName}
              </h1>
              <p className="mt-3 text-base font-medium text-[#555552]">{profile.roleTitle}</p>

              <p className="mt-8 text-base leading-relaxed text-[#151515]/90 md:text-lg">
                {profile.aboutIntro}
              </p>

              {/* Design Philosophy */}
              <div className="mt-10 border border-[#151515]/12 bg-white p-7 md:p-8">
                <p className="font-mono text-xs text-[#555552]">Design Philosophy</p>
                <blockquote className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight text-[#151515] md:text-2xl">
                  &ldquo;{profile.designPhilosophy}&rdquo;
                </blockquote>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href={resumeHref}
                download={profile.resumeFileName || 'Resume.pdf'}
                className="inline-flex items-center gap-2.5 rounded-sm bg-[#151515] px-7 py-4 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#151515]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Resume</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-sm border border-[#151515]/25 px-7 py-4 text-sm font-semibold text-[#151515] whitespace-nowrap transition-colors hover:border-[#151515] hover:bg-white"
              >
                <span>Get in Touch</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Skills & Software Tools */}
      <section className="border-t border-[#151515]/12 bg-white py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            {/* Core Expertise */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#555552]">Expertise</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515]">
                Core Disciplines
              </h2>
              <div className="mt-8 space-y-6">
                {coreSkills.map((skill) => (
                  <div key={skill.id} className="border-b border-[#151515]/10 pb-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-lg font-bold text-[#151515]">{skill.name}</h3>
                      <span className="font-mono text-xs text-[#555552] tabular-nums">
                        {skill.proficiency}%
                      </span>
                    </div>
                    {skill.description && (
                      <p className="mt-1.5 text-sm text-[#555552]">{skill.description}</p>
                    )}
                    <div className="mt-3 h-1.5 w-full bg-[#EFEFED]">
                      <div
                        className="h-full bg-[#151515]"
                        style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Software Tools */}
            <div className="lg:col-span-6">
              <p className="font-mono text-xs text-[#555552]">Toolkit</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515]">
                Software & Craft Tools
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {toolSkills.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex flex-col justify-between border border-[#151515]/12 bg-[#F7F7F5] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-xl font-bold text-[#151515]">
                          {tool.name}
                        </h3>
                        <span className="font-mono text-xs font-medium text-[#151515] tabular-nums">
                          {tool.proficiency}%
                        </span>
                      </div>
                      {tool.description && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[#555552]">
                          {tool.description}
                        </p>
                      )}
                    </div>
                    <div className="mt-5 h-1.5 w-full bg-[#151515]/10">
                      <div
                        className="h-full bg-[#D5FF3F] border-r-2 border-[#151515]"
                        style={{ width: `${Math.min(100, Math.max(0, tool.proficiency))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Work Experience Timeline */}
      <section className="border-t border-[#151515]/12 bg-[#F7F7F5] py-20 md:py-28">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-[#555552]">Career Timeline</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515] md:text-4xl">
                Work Experience
              </h2>
            </div>

            <div className="divide-y divide-[#151515]/12 border-t border-[#151515]/12 lg:col-span-8 lg:border-t-0">
              {experience.map((item) => (
                <div key={item.id} className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <p className="font-mono text-xs font-medium text-[#151515] tabular-nums">
                      {item.period}
                    </p>
                    {item.location && (
                      <p className="mt-1 text-xs text-[#555552]">{item.location}</p>
                    )}
                  </div>
                  <div className="sm:col-span-8">
                    <h3 className="font-display text-xl font-bold text-[#151515]">{item.role}</h3>
                    <p className="mt-1 text-sm font-semibold text-[#555552]">{item.company}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#555552]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Education */}
      <section className="border-t border-[#151515]/12 bg-white py-20 md:py-24">
        <div className="mx-auto max-w-[1400px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-[#555552]">Academic Foundation</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#151515] md:text-4xl">
                Education
              </h2>
            </div>

            <div className="divide-y divide-[#151515]/12 lg:col-span-8">
              {education.map((edu) => (
                <div key={edu.id} className="grid grid-cols-1 gap-4 py-7 first:pt-0 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <p className="font-mono text-xs font-medium text-[#151515] tabular-nums">
                      {edu.period}
                    </p>
                    {edu.location && (
                      <p className="mt-1 text-xs text-[#555552]">{edu.location}</p>
                    )}
                  </div>
                  <div className="sm:col-span-8">
                    <h3 className="font-display text-xl font-bold text-[#151515]">{edu.degree}</h3>
                    <p className="mt-1 text-sm font-semibold text-[#555552]">{edu.institution}</p>
                    {edu.details && (
                      <p className="mt-2.5 text-sm leading-relaxed text-[#555552]">{edu.details}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
