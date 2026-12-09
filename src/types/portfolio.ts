export type MediaBucket =
  | 'portfolio-images'
  | 'project-gallery'
  | 'profile-assets'
  | 'documents';

export interface ProfileData {
  id: number;
  fullName: string;
  roleTitle: string;
  shortIntro: string;
  aboutIntro: string;
  designPhilosophy: string;
  location: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  availabilityText: string;
  isAvailable: boolean;
  yearsExperience: string;
  projectsDelivered: string;
  awardsWon: string;
  profileImageUrl: string;
  resumePdfUrl: string;
  resumeFileName: string;
  updatedAt: string;
}

export interface SiteSettingsData {
  id: number;
  brandName: string;
  logoUrl: string;
  faviconUrl: string;
  accentColor: string;
  heroHeading: string;
  heroSubtitle: string;
  heroDescription: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  footerNote: string;
  updatedAt: string;
}

export interface CategoryData {
  id: number;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface ProjectImageData {
  id: number;
  projectId: number;
  imageUrl: string;
  caption: string;
  sortOrder: number;
  createdAt: string;
}

export interface ProjectData {
  id: number;
  title: string;
  slug: string;
  categoryId: number | null;
  categoryName?: string;
  categorySlug?: string;
  shortDescription: string;
  overview: string;
  challenge: string;
  solution: string;
  designProcess: string;
  clientName: string;
  deliverables: string;
  tools: string;
  seoTitle: string;
  seoDescription: string;
  year: string;
  coverImageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  images: ProjectImageData[];
  createdAt: string;
  updatedAt: string;
}

export interface SkillData {
  id: number;
  name: string;
  skillGroup: 'core' | 'tool';
  proficiency: number;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface ServiceData {
  id: number;
  title: string;
  description: string;
  deliverables: string;
  imageUrl: string;
  sortOrder: number;
  isVisible: boolean;
  createdAt: string;
}

export interface ExperienceData {
  id: number;
  role: string;
  company: string;
  location: string;
  period: string;
  isCurrent: boolean;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface EducationData {
  id: number;
  degree: string;
  institution: string;
  location: string;
  period: string;
  details: string;
  sortOrder: number;
  createdAt: string;
}

export interface SocialLinkData {
  id: number;
  platform: string;
  label: string;
  url: string;
  sortOrder: number;
  isVisible: boolean;
  createdAt: string;
}

export interface ContactMessageData {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export interface MediaAssetItem {
  id: number;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  bucket: MediaBucket;
  url: string;
  createdAt: string;
}

export interface AdminAnalyticsData {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  featuredProjects: number;
  totalMessages: number;
  unreadMessages: number;
  totalCategories: number;
  totalMedia: number;
  projectsByCategory: Array<{ name: string; published: number; draft: number; total: number }>;
  activityByYear: Array<{ year: string; published: number; draft: number }>;
}

export interface PortfolioPayload {
  profile: ProfileData;
  settings: SiteSettingsData;
  categories: CategoryData[];
  projects: ProjectData[];
  skills: SkillData[];
  services: ServiceData[];
  experience: ExperienceData[];
  education: EducationData[];
  socialLinks: SocialLinkData[];
}

export interface AdminBootstrapPayload extends PortfolioPayload {
  messages: ContactMessageData[];
  media: MediaAssetItem[];
  analytics: AdminAnalyticsData;
  adminEmail: string;
}
