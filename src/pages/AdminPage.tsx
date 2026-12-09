import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  auth,
  authFetch,
  logOut,
  requestPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '../lib/firebase';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import type { AdminBootstrapPayload } from '../types/portfolio';
import { AdminOverviewPanel } from '../components/admin/AdminOverviewPanel';
import { AdminProjectsPanel } from '../components/admin/AdminProjectsPanel';
import { AdminMediaLibraryPanel } from '../components/admin/AdminMediaLibraryPanel';
import {
  AdminAboutPanel,
  AdminHeroPanel,
  AdminResumePanel,
  AdminSettingsPanel,
} from '../components/admin/AdminContentPanels';
import {
  AdminCategoriesPanel,
  AdminEducationPanel,
  AdminExperiencePanel,
  AdminMessagesPanel,
  AdminServicesPanel,
  AdminSkillsPanel,
  AdminSocialPanel,
} from '../components/admin/AdminListsPanel';

type AdminTab =
  | 'overview'
  | 'projects'
  | 'categories'
  | 'media'
  | 'messages'
  | 'hero'
  | 'about'
  | 'skills'
  | 'services'
  | 'experience'
  | 'education'
  | 'resume'
  | 'social'
  | 'settings';

const TAB_LABELS: Record<AdminTab, string> = {
  overview: 'Dashboard Overview',
  projects: 'Projects',
  categories: 'Categories',
  media: 'Media Library',
  messages: 'Contact Messages',
  hero: 'Hero Section',
  about: 'About & Bio',
  skills: 'Skills & Tools',
  services: 'Services',
  experience: 'Experience',
  education: 'Education',
  resume: 'Resume PDF',
  social: 'Social Media',
  settings: 'Website Settings',
};

export function AdminPage() {
  const { refresh: refreshPublicPortfolio } = usePortfolio();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [adminData, setAdminData] = useState<AdminBootstrapPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Navigation & Shell UI state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [openCreateProject, setOpenCreateProject] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Login screen state
  const [authMode, setAuthMode] = useState<'login' | 'reset'>('login');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  useDocumentMeta({
    title: `${TAB_LABELS[activeTab]} — Portfolio CMS`,
    description:
      'Private enterprise CMS admin dashboard for managing portfolio projects, media assets, website content, SEO, and contact inquiries.',
  });

  const notify = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  const loadAdminBootstrap = useCallback(async () => {
    setLoadingData(true);
    try {
      const meRes = await authFetch('/api/auth/me');
      if (!meRes.ok) {
        setIsAdmin(false);
        return;
      }
      const me = await meRes.json();
      setIsAdmin(Boolean(me.isAdmin));
      if (!me.isAdmin) return;

      const bootRes = await authFetch('/api/admin/bootstrap');
      if (!bootRes.ok) {
        const errBody = await bootRes.json().catch(() => ({}));
        throw new Error(errBody.error || 'Failed to load CMS workspace.');
      }
      const payload: AdminBootstrapPayload = await bootRes.json();
      setAdminData(payload);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load CMS data.');
    } finally {
      setLoadingData(false);
    }
  }, [notify]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        void loadAdminBootstrap();
      } else {
        setIsAdmin(null);
        setAdminData(null);
      }
    });
    return () => unsub();
  }, [loadAdminBootstrap]);

  const handleDataChanged = async () => {
    await Promise.all([loadAdminBootstrap(), refreshPublicPortfolio()]);
  };

  const handleGoogleSignIn = async () => {
    setNotice(null);
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Google Sign-In failed or was cancelled.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setAuthBusy(true);
    try {
      await signInWithEmail(emailInput.trim(), passwordInput);
    } catch (err) {
      notify(
        'error',
        err instanceof Error
          ? err.message
          : 'Invalid credentials or Email/Password login is not enabled in Firebase Console.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setAuthBusy(true);
    try {
      await requestPasswordReset(emailInput.trim());
      notify('success', 'Password reset email sent. Check your inbox for reset instructions.');
      setAuthMode('login');
    } catch (err) {
      notify(
        'error',
        err instanceof Error ? err.message : 'Could not send password reset email.'
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const navigateTab = (tab: string) => {
    setActiveTab(tab as AdminTab);
    setMobileMenuOpen(false);
    setNotice(null);
  };

  const triggerNewProject = () => {
    setOpenCreateProject(true);
    setActiveTab('projects');
    setMobileMenuOpen(false);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F8] text-xs font-medium text-neutral-500">
        Verifying admin session...
      </div>
    );
  }

  // Private Admin Authentication Screen (No public registration)
  if (!firebaseUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6F8] px-4 py-12">
        <div className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-[#171717]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Public Portfolio</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-neutral-500">
              <Lock className="h-3 w-3" />
              <span>Private CMS</span>
            </span>
          </div>

          <h1 className="mt-6 font-display text-2xl font-bold tracking-tight text-[#171717]">
            {authMode === 'login' ? 'Admin Sign In' : 'Reset Admin Password'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">
            {authMode === 'login'
              ? 'Authorized administrators only. Public registration is disabled.'
              : 'Enter your administrator email address to receive a password reset link.'}
          </p>

          {notice && (
            <div
              role="alert"
              className={`mt-5 flex items-start gap-2 rounded-md border p-3 text-xs ${
                notice.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {notice.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
          )}

          {authMode === 'login' ? (
            <div className="mt-6 space-y-5">
              <button
                type="button"
                disabled={authBusy}
                onClick={handleGoogleSignIn}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#171717] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
              >
                <span>{authBusy ? 'Authenticating...' : 'Continue with Google (Recommended)'}</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-neutral-200" />
                <span className="mx-3 text-[11px] text-neutral-400">or email & password</span>
                <div className="flex-grow border-t border-neutral-200" />
              </div>

              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-semibold text-neutral-800">
                    Email Address
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="admin@studio.design"
                    className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="admin-password" className="block text-xs font-semibold text-neutral-800">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setNotice(null);
                        setAuthMode('reset');
                      }}
                      className="text-[11px] font-medium text-neutral-500 hover:text-[#171717] underline underline-offset-2"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-md border border-[#171717] bg-white px-4 py-2.5 text-xs font-semibold text-[#171717] transition-colors hover:bg-[#F5F6F8] disabled:opacity-50"
                >
                  {authBusy ? 'Signing In...' : 'Sign In with Email'}
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handlePasswordReset} className="mt-6 space-y-4">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-neutral-800">
                  Admin Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="admin@studio.design"
                  className="mt-1.5 w-full rounded-md border border-neutral-200 bg-[#F5F6F8] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authBusy}
                className="w-full rounded-md bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#D5FF3F] hover:text-[#171717] disabled:opacity-50"
              >
                {authBusy ? 'Sending Link...' : 'Send Password Reset Email'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNotice(null);
                  setAuthMode('login');
                }}
                className="w-full py-1 text-center text-xs font-medium text-neutral-500 hover:text-[#171717]"
              >
                Back to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F6F8] px-6">
        <div className="w-full max-w-md rounded-lg border border-neutral-200 bg-white p-8 text-center">
          <h1 className="font-display text-xl font-bold text-[#171717]">Unauthorized Account</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Signed in as <span className="font-mono text-[#171717]">{firebaseUser.email}</span>. Server-side role verification confirmed this account does not have administrator access.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              to="/"
              className="rounded-md border border-neutral-200 px-4 py-2 text-xs font-semibold text-neutral-700"
            >
              Return to Portfolio
            </Link>
            <button
              type="button"
              onClick={() => logOut()}
              className="rounded-md bg-[#171717] px-4 py-2 text-xs font-semibold text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = adminData?.analytics.unreadMessages ?? 0;

  const navGroups: Array<{
    group: string;
    items: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }>;
  }> = [
    {
      group: 'Workspace',
      items: [
        { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4 shrink-0" /> },
        {
          id: 'projects',
          label: 'Projects',
          icon: <FolderKanban className="h-4 w-4 shrink-0" />,
          badge: adminData?.analytics.totalProjects,
        },
        { id: 'categories', label: 'Categories', icon: <Layers className="h-4 w-4 shrink-0" /> },
        { id: 'media', label: 'Media Library', icon: <ImageIcon className="h-4 w-4 shrink-0" /> },
        {
          id: 'messages',
          label: 'Inbox',
          icon: <Inbox className="h-4 w-4 shrink-0" />,
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
      ],
    },
    {
      group: 'Website Content',
      items: [
        { id: 'hero', label: 'Hero Section', icon: <SlidersHorizontal className="h-4 w-4 shrink-0" /> },
        { id: 'about', label: 'About & Bio', icon: <UserIcon className="h-4 w-4 shrink-0" /> },
        { id: 'skills', label: 'Skills & Tools', icon: <Sparkles className="h-4 w-4 shrink-0" /> },
        { id: 'services', label: 'Services', icon: <Globe className="h-4 w-4 shrink-0" /> },
        { id: 'experience', label: 'Experience', icon: <Briefcase className="h-4 w-4 shrink-0" /> },
        { id: 'education', label: 'Education', icon: <GraduationCap className="h-4 w-4 shrink-0" /> },
        { id: 'resume', label: 'Resume PDF', icon: <FileText className="h-4 w-4 shrink-0" /> },
        { id: 'social', label: 'Social Media', icon: <Share2 className="h-4 w-4 shrink-0" /> },
      ],
    },
    {
      group: 'Configuration',
      items: [{ id: 'settings', label: 'Site Settings', icon: <Settings className="h-4 w-4 shrink-0" /> }],
    },
  ];

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex h-full flex-col justify-between bg-[#171717] text-white">
      <div className="flex flex-col overflow-y-auto">
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-2.5 w-2.5 shrink-0 rounded-xs bg-[#D5FF3F]" aria-hidden="true" />
              <span className="font-display text-sm font-bold tracking-tight truncate">
                Portfolio CMS
              </span>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex lg:hidden h-8 w-8 items-center justify-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="CMS sidebar navigation" className="space-y-5 p-3">
          {navGroups.map((grp) => (
            <div key={grp.group}>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                  {grp.group}
                </p>
              )}
              <div className="space-y-0.5">
                {grp.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed ? item.label : undefined}
                      onClick={() => navigateTab(item.id)}
                      className={`flex w-full items-center justify-between gap-2.5 rounded-md px-2.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#D5FF3F] font-semibold text-[#171717]'
                          : 'text-neutral-300 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {item.icon}
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.badge !== undefined && (
                        <span
                          className={`font-mono text-[11px] tabular-nums ${
                            active ? 'text-[#171717]' : 'text-[#D5FF3F]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Live Site Link */}
      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-neutral-200 transition-colors hover:border-[#D5FF3F] hover:text-[#D5FF3F]"
        >
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          {!collapsed && <span className="truncate">View Public Portfolio</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F6F8] text-[#171717]">
      {/* Fixed Desktop Sidebar */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block transition-[width] duration-200 ${
          sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-64'
        }`}
      >
        {renderSidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="fixed inset-0 bg-black/50" />
          <div
            className="relative z-10 h-full w-64 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(false)}
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div
        className={`flex min-h-screen flex-1 flex-col transition-[margin] duration-200 ${
          sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-64'
        }`}
      >
        {/* Top SaaS Navigation Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 md:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open sidebar navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-neutral-200 text-neutral-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-neutral-500 truncate">
              <span className="hidden sm:inline">Portfolio CMS</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-display text-sm font-bold text-[#171717] truncate">
                {TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={triggerNewProject}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#171717] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#171717]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Project</span>
            </button>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileDropdownOpen((v) => !v)}
                aria-expanded={profileDropdownOpen}
                className="flex items-center gap-2 rounded-md border border-neutral-200 bg-[#F5F6F8] px-3 py-1.5 text-xs font-semibold text-[#171717] hover:border-[#171717]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#171717] font-mono text-[10px] font-bold text-[#D5FF3F]">
                  {(firebaseUser.email || 'A').slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden md:inline max-w-[160px] truncate">
                  {firebaseUser.email}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-md border border-neutral-200 bg-white p-2 shadow-lg">
                  <div className="border-b border-neutral-100 px-3 py-2">
                    <p className="text-xs font-semibold text-[#171717] truncate">
                      {firebaseUser.displayName || 'Administrator'}
                    </p>
                    <p className="font-mono text-[11px] text-neutral-500 truncate">
                      {firebaseUser.email}
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        navigateTab('settings');
                      }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-neutral-700 hover:bg-neutral-100"
                    >
                      <Settings className="h-3.5 w-3.5" />
                      <span>Website Settings</span>
                    </button>
                    <Link
                      to="/"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs text-neutral-700 hover:bg-neutral-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open Public Portfolio</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileDropdownOpen(false);
                        void logOut();
                      }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Content Viewport */}
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 md:p-8">
          {notice && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between gap-3 rounded-md border px-4 py-3 text-xs font-medium ${
                notice.type === 'success'
                  ? 'border-[#171717] bg-[#D5FF3F]/35 text-[#171717]'
                  : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {notice.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{notice.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notification"
                className="text-neutral-600 hover:text-[#171717]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {loadingData && !adminData ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-28 animate-pulse rounded-lg border border-neutral-200 bg-white"
                />
              ))}
            </div>
          ) : !adminData ? null : (
            <>
              {activeTab === 'overview' && (
                <AdminOverviewPanel
                  data={adminData}
                  onNavigate={navigateTab}
                  onCreateProject={triggerNewProject}
                />
              )}
              {activeTab === 'projects' && (
                <AdminProjectsPanel
                  projects={adminData.projects}
                  categories={adminData.categories}
                  initialCreateOpen={openCreateProject}
                  onCreateConsumed={() => setOpenCreateProject(false)}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'categories' && (
                <AdminCategoriesPanel
                  items={adminData.categories}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'media' && (
                <AdminMediaLibraryPanel
                  media={adminData.media}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'messages' && (
                <AdminMessagesPanel
                  items={adminData.messages}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'hero' && (
                <AdminHeroPanel
                  settings={adminData.settings}
                  profile={adminData.profile}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'about' && (
                <AdminAboutPanel
                  profile={adminData.profile}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'skills' && (
                <AdminSkillsPanel
                  items={adminData.skills}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'services' && (
                <AdminServicesPanel
                  items={adminData.services}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'experience' && (
                <AdminExperiencePanel
                  items={adminData.experience}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'education' && (
                <AdminEducationPanel
                  items={adminData.education}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'resume' && (
                <AdminResumePanel
                  profile={adminData.profile}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'social' && (
                <AdminSocialPanel
                  items={adminData.socialLinks}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
              {activeTab === 'settings' && (
                <AdminSettingsPanel
                  settings={adminData.settings}
                  profile={adminData.profile}
                  onChanged={handleDataChanged}
                  onNotify={notify}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
