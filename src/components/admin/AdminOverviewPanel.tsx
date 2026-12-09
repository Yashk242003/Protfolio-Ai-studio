import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  FilePlus2,
  FolderKanban,
  Image as ImageIcon,
  Inbox,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import type { AdminBootstrapPayload } from '../../types/portfolio';

interface AdminOverviewPanelProps {
  data: AdminBootstrapPayload;
  onNavigate: (tab: string) => void;
  onCreateProject: () => void;
}

export function AdminOverviewPanel({
  data,
  onNavigate,
  onCreateProject,
}: AdminOverviewPanelProps) {
  const { analytics, projects, messages, skills, services, experience, education, socialLinks } =
    data;

  const statCards = [
    { label: 'Total Projects', value: analytics.totalProjects, sub: `${analytics.featuredProjects} featured` },
    { label: 'Published Projects', value: analytics.publishedProjects, sub: 'Live on public site' },
    { label: 'Draft Projects', value: analytics.draftProjects, sub: 'Hidden from public' },
    { label: 'Total Messages', value: analytics.totalMessages, sub: 'Contact submissions' },
    {
      label: 'Unread Messages',
      value: analytics.unreadMessages,
      sub: analytics.unreadMessages > 0 ? 'Needs reply' : 'All caught up',
      highlight: analytics.unreadMessages > 0,
    },
    { label: 'Total Categories', value: analytics.totalCategories, sub: 'Portfolio disciplines' },
  ];

  const recentProjects = projects.slice(0, 5);
  const recentMessages = messages.slice(0, 5);

  const contentSummary = [
    { label: 'Skills & Tools', count: skills.length, tab: 'skills' },
    { label: 'Active Services', count: services.filter((s) => s.isVisible).length, tab: 'services' },
    { label: 'Experience Entries', count: experience.length, tab: 'experience' },
    { label: 'Education Records', count: education.length, tab: 'education' },
    { label: 'Social Channels', count: socialLinks.filter((s) => s.isVisible).length, tab: 'social' },
    { label: 'Media Library Files', count: analytics.totalMedia, tab: 'media' },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Actions Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-neutral-200 bg-white p-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#171717]">Quick Actions</h2>
          <p className="text-xs text-neutral-500">
            Jump straight into common publishing and content workflows.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onCreateProject}
            className="inline-flex items-center gap-2 rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#171717]"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>New Project</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('media')}
            className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 whitespace-nowrap hover:border-[#171717]"
          >
            <ImageIcon className="h-3.5 w-3.5" />
            <span>Upload Media</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('hero')}
            className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 whitespace-nowrap hover:border-[#171717]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Edit Hero</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('messages')}
            className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 whitespace-nowrap hover:border-[#171717]"
          >
            <Inbox className="h-3.5 w-3.5" />
            <span>Open Inbox</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="inline-flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 whitespace-nowrap hover:border-[#171717]"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Site Settings</span>
          </button>
        </div>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`rounded-lg border p-5 ${
              card.highlight
                ? 'border-[#171717] bg-[#D5FF3F]/25'
                : 'border-neutral-200 bg-white'
            }`}
          >
            <p className="text-xs font-medium text-neutral-500">{card.label}</p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-[#171717] tabular-nums">
              {card.value}
            </p>
            <p className="mt-1.5 text-[11px] text-neutral-600">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Recharts Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#171717]">
                Projects by Category
              </h3>
              <p className="text-xs text-neutral-500">
                Published vs. draft portfolio distribution from PostgreSQL
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-neutral-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#171717]" />
                Published
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#D5FF3F] border border-[#171717]/40" />
                Draft
              </span>
            </div>
          </div>

          <div className="mt-6 h-64 w-full">
            {analytics.projectsByCategory.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">
                Add categories and projects to populate analytics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.projectsByCategory}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: '#525252' }}
                    axisLine={{ stroke: '#E5E7EB' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#525252' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="published" name="Published" stackId="a" fill="#171717" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="draft" name="Draft" stackId="a" fill="#D5FF3F" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-neutral-200 bg-white p-6 lg:col-span-5">
          <div>
            <h3 className="font-display text-base font-bold text-[#171717]">
              Project Publishing Activity
            </h3>
            <p className="text-xs text-neutral-500">Case studies grouped by project year</p>
          </div>

          <div className="mt-6 h-64 w-full">
            {analytics.activityByYear.length === 0 ? (
              <div className="flex h-full items-center justify-center text-xs text-neutral-500">
                No project activity recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.activityByYear}
                  margin={{ top: 8, right: 12, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="year"
                    tick={{ fontSize: 11, fill: '#525252' }}
                    axisLine={{ stroke: '#E5E7EB' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#525252' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#171717',
                      border: 'none',
                      borderRadius: '6px',
                      color: '#FFFFFF',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="published" name="Published" fill="#171717" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="draft" name="Draft" fill="#A3A3A3" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Recent Projects & Recent Messages */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Recent Projects */}
        <div className="rounded-lg border border-neutral-200 bg-white lg:col-span-7">
          <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
            <h3 className="font-display text-base font-bold text-[#171717]">Recent Projects</h3>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
            >
              <span>Manage All</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-100 text-[11px] font-semibold text-neutral-500">
                  <th className="px-6 py-3">Project</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Year</th>
                  <th className="px-6 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {recentProjects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-xs text-neutral-500">
                      No projects found.
                    </td>
                  </tr>
                ) : (
                  recentProjects.map((project) => (
                    <tr
                      key={project.id}
                      onClick={() => onNavigate('projects')}
                      className="cursor-pointer transition-colors hover:bg-neutral-50"
                    >
                      <td className="px-6 py-3 font-medium text-[#171717]">{project.title}</td>
                      <td className="px-4 py-3 text-xs text-neutral-600">
                        {project.categoryName || 'Uncategorized'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-neutral-600 tabular-nums">
                        {project.year}
                      </td>
                      <td className="px-6 py-3 text-right text-xs font-semibold">
                        <span
                          className={
                            project.isPublished ? 'text-emerald-700' : 'text-amber-700'
                          }
                        >
                          {project.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Contact Messages */}
        <div className="rounded-lg border border-neutral-200 bg-white lg:col-span-5">
          <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
            <h3 className="font-display text-base font-bold text-[#171717]">
              Recent Contact Messages
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#171717] hover:underline"
            >
              <span>Open Inbox</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-neutral-100">
            {recentMessages.length === 0 ? (
              <div className="px-6 py-10 text-center text-xs text-neutral-500">
                No contact form submissions yet.
              </div>
            ) : (
              recentMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => onNavigate('messages')}
                  className="flex w-full items-start justify-between gap-4 px-6 py-3.5 text-left transition-colors hover:bg-neutral-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171717]">{msg.subject}</p>
                    <p className="mt-0.5 truncate text-xs text-neutral-500">
                      {msg.name} · {msg.email}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`text-[11px] font-semibold uppercase ${
                        msg.status === 'unread'
                          ? 'text-amber-700'
                          : msg.status === 'replied'
                          ? 'text-emerald-700'
                          : 'text-neutral-500'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <p className="mt-0.5 font-mono text-[11px] text-neutral-400 tabular-nums">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Website Content Overview */}
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-neutral-500" />
            <h3 className="font-display text-base font-bold text-[#171717]">
              Website Content Overview
            </h3>
          </div>
          <span className="text-xs text-neutral-500">
            Availability: <strong className="text-[#171717]">{data.profile.availabilityText}</strong>
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {contentSummary.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.tab)}
              className="rounded-md border border-neutral-200 bg-[#F5F6F8] p-4 text-left transition-colors hover:border-[#171717] hover:bg-white"
            >
              <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
                {item.count}
              </p>
              <p className="mt-1 text-xs font-medium text-neutral-600">{item.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
