import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  education,
  experience,
  profiles,
  projectImages,
  projects,
  services,
  siteSettings,
  skills,
  socialLinks,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;
let seededInMemory = false;

export async function ensureSeeded(): Promise<void> {
  if (seededInMemory) return;
  if (seedPromise) return seedPromise;

  seedPromise = runSeedIfEmpty()
    .then(() => {
      seededInMemory = true;
    })
    .catch((err) => {
      seedPromise = null;
      throw err;
    });

  return seedPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const existingSettings = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(siteSettings);

  if ((existingSettings[0]?.count ?? 0) > 0) {
    return;
  }

  await db.insert(siteSettings).values({
    brandName: 'Maya Linwood',
    heroHeading: 'I DESIGN IDEAS INTO VISUAL EXPERIENCES.',
    heroSubtitle: 'Graphic Designer | Visual Designer | UI/UX Designer',
    heroDescription:
      'Independent multidisciplinary designer crafting Swiss-inspired brand systems, tactile packaging, editorial campaigns, and high-craft digital products for ambitious studios and founders worldwide.',
    seoTitle: 'Maya Linwood — Graphic Designer & UI/UX Designer Portfolio',
    seoDescription:
      'Portfolio of Maya Linwood — Graphic Designer, Visual Designer, and UI/UX Designer creating timeless brand identities, packaging, campaigns, and digital experiences.',
    ogImageUrl: '/src/assets/images/project_kinetik_brand_1796831946626.jpg',
    footerNote: 'Independent Graphic & UI/UX Design Practice — Zurich & Remote.',
  });

  await db.insert(profiles).values({
    fullName: 'Maya Linwood',
    roleTitle: 'Graphic Designer, Visual Designer & UI/UX Designer',
    shortIntro:
      'Translating strategic positioning into sharp typography, coherent brand worlds, and effortless digital interfaces.',
    aboutIntro:
      'I am Maya Linwood, an independent Graphic Designer and UI/UX Designer with over eight years of experience partnering with architectural practices, modern consumer brands, cultural institutions, and software founders. Trained in International Typographic Style and human-centered interaction design, I bridge tactile print craft with scalable digital systems.',
    designPhilosophy:
      'Clarity is the highest form of visual ambition. Every mark, grid ratio, and micro-interaction should earn its place—stripping away ornament until only intent, proportion, and emotional resonance remain. Good design looks effortless because the structural thinking beneath it is rigorous.',
    location: 'Zurich, Switzerland · Working Worldwide',
    email: 'studio@mayalinwood.design',
    whatsappNumber: '+41795550192',
    availabilityText: 'Available for Q1 2027 projects',
    isAvailable: true,
    yearsExperience: '8+',
    projectsDelivered: '64+',
    awardsWon: '14',
    profileImageUrl: '/src/assets/images/designer_portrait_1796831947826.jpg',
    resumePdfUrl: '/api/resume/default',
    resumeFileName: 'Maya_Linwood_Portfolio_Resume.pdf',
  });

  const insertedCategories = await db
    .insert(categories)
    .values([
      {
        name: 'Branding & Logo Design',
        slug: 'branding-logo-design',
        description: 'Visual identity systems, custom wordmarks, and comprehensive brand guidelines.',
        sortOrder: 1,
      },
      {
        name: 'Social Media Design',
        slug: 'social-media-design',
        description: 'Cohesive editorial art direction and modular campaign systems for digital channels.',
        sortOrder: 2,
      },
      {
        name: 'Advertising & Campaigns',
        slug: 'advertising-campaigns',
        description: 'Integrated launch campaigns, art direction, and sculptural print lookbooks.',
        sortOrder: 3,
      },
      {
        name: 'UI/UX Design',
        slug: 'ui-ux-design',
        description: 'Design systems, product interfaces, and conversion-focused interactive web platforms.',
        sortOrder: 4,
      },
      {
        name: 'Packaging Design',
        slug: 'packaging-design',
        description: 'Tactile structural packaging, sustainable material systems, and shelf storytelling.',
        sortOrder: 5,
      },
      {
        name: 'Print & Outdoor Advertising',
        slug: 'print-outdoor-advertising',
        description: 'Exhibition posters, monographs, wayfinding, and large-format civic billboards.',
        sortOrder: 6,
      },
    ])
    .returning();

  const catMap = new Map(insertedCategories.map((c) => [c.slug, c.id]));

  const insertedProjects = await db
    .insert(projects)
    .values([
      {
        title: 'Kinetik Architecture Studio',
        slug: 'kinetik-architecture-studio',
        categoryId: catMap.get('branding-logo-design') ?? null,
        shortDescription:
          'A modular Swiss identity, embossed cotton stationery suite, and monograph system for a Zurich architectural studio.',
        overview:
          'Kinetik Architecture needed a cohesive identity capable of representing large-scale brutalist timber and concrete structures across printed monographs, architectural competition boards, and digital portfolios.',
        challenge:
          'Existing studio materials felt fragmented across three international offices. The partners required a strict typographic grammar that felt authoritative without overshadowing the quiet poetry of their architectural photography.',
        solution:
          'I engineered a 12-column Swiss editorial grid anchored by an angular custom wordmark, uncoated cotton stationery, and an electric lime edge-gilding detail that signals precision engineering in physical touchpoints.',
        designProcess:
          'Audit of 40+ past competition dossiers, typographic pairing studies, physical paper-stock prototyping with Swiss letterpress artisans, and a 90-page digital brand manual.',
        clientName: 'Kinetik Architekten AG',
        deliverables: 'Brand Strategy · Logo & Wordmark · Stationery Suite · Monograph Grid · Brand Guidelines',
        year: '2026',
        coverImageUrl: '/src/assets/images/project_kinetik_brand_1796831946626.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 1,
      },
      {
        title: 'Sola Botanical Apothecary',
        slug: 'sola-botanical-apothecary',
        categoryId: catMap.get('packaging-design') ?? null,
        shortDescription:
          'Tactile matte glass vessels, precision-ruled apothecary labels, and zero-plastic folding cartons for clinical botanical skincare.',
        overview:
          'Sola bridges laboratory-grade dermatology with wild-harvested alpine botanicals. I led the full structural packaging direction and typographic labeling system across 14 retail SKUs.',
        challenge:
          'The clean-beauty aisle is saturated with soft beige aesthetics and script fonts. Sola wanted unmistakable shelf authority that communicated formulation purity, exact concentrations, and architectural restraint.',
        solution:
          'We paired frosted acid-etched glass with uncoated mineral-white cartons divided by crisp hairline typographic tables, sealed by a single electric lime tamper sticker that elevates unboxing into a deliberate ritual.',
        designProcess:
          'Retail shelf eye-tracking audit, 3D bottle silhouette refinement, press-check color calibration, and dieline engineering for 100% recyclable mono-material cartons.',
        clientName: 'Sola Apothecary Copenhagen',
        deliverables: 'Packaging Architecture · Structural Dielines · Label Typography · Art Direction',
        year: '2026',
        coverImageUrl: '/src/assets/images/project_sola_packaging_1796831948744.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 2,
      },
      {
        title: 'Verve Design System & Product UI',
        slug: 'verve-design-system-ui',
        categoryId: catMap.get('ui-ux-design') ?? null,
        shortDescription:
          'Editorial web application architecture, responsive Figma component library, and real-time analytics interface for creative finance teams.',
        overview:
          'Verve is a financial operations platform built for independent creative agencies and architecture firms. I redesigned their end-to-end web and mobile experience alongside a token-driven Figma design system.',
        challenge:
          'Agency directors found traditional accounting dashboards visually overwhelming and disconnected from how studios track retainers, milestones, and project margins.',
        solution:
          'I introduced a calm off-white canvas with high-contrast tabular data typography, clear spatial rhythm, and disciplined lime chart accents—reducing weekly reporting friction by 42% in beta testing.',
        designProcess:
          '18 stakeholder interviews with studio founders, information architecture mapping, interactive Figma prototypes, WCAG AA contrast auditing, and engineering handoff tokens.',
        clientName: 'Verve Financial Technologies',
        deliverables: 'UX Research · Design System · Responsive Web UI · Mobile Companion · Prototyping',
        year: '2025',
        coverImageUrl: '/src/assets/images/project_verve_uiux_1796831949399.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 3,
      },
      {
        title: 'Monolith Retrospective Posters',
        slug: 'monolith-retrospective-posters',
        categoryId: catMap.get('print-outdoor-advertising') ?? null,
        shortDescription:
          'Large-format F4 Swiss exhibition poster triptych and civic outdoor campaign for a touring European architecture retrospective.',
        overview:
          'Commissioned for the Zurich, London, and Berlin stops of the Monolith Architectural Retrospective, this print and outdoor series celebrates structural concrete geometry through poster typography.',
        challenge:
          'The campaign had to command attention from 30 meters away on urban transit billboards while rewarding close inspection inside museum foyers and exhibition catalogs.',
        solution:
          'I constructed a generative structural grid overlaying archival architectural floor plans in deep black ink with vivid lime vector axes, creating a three-poster sequence that works solo or as a panoramic mural.',
        designProcess:
          'Archival blueprint curation, silkscreen spot-color proofing, scale legibility testing on street kiosks, and museum wayfinding extensions.',
        clientName: 'Kunsthalle Architecture Forum',
        deliverables: 'Poster Triptych · Outdoor Billboards · Exhibition Wayfinding · Print Production',
        year: '2025',
        coverImageUrl: '/src/assets/images/project_monolith_poster_1796831948991.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 4,
      },
      {
        title: 'Ascent No. 1 by Frame Campaign',
        slug: 'ascent-by-frame-campaign',
        categoryId: catMap.get('advertising-campaigns') ?? null,
        shortDescription:
          'Global launch art direction, hardcover editorial lookbook, and tactile invitation cards for a sculptural industrial furniture debut.',
        overview:
          'To introduce the Ascent No. 1 cantilevered aluminum chair during Milan Design Week, Frame Studio commissioned an integrated print and digital launch campaign.',
        challenge:
          'Positioning a debut furniture piece alongside heritage European houses required photography and editorial pacing with unmistakable gallery gravitas.',
        solution:
          'We directed stark chiaroscuro studio photography paired with bold uppercase editorial spreads and numbered press cards, achieving 2.4x target showroom bookings across Milan and Paris.',
        designProcess:
          'Campaign concepting, on-set photography art direction, editorial book pagination, tactile foil/spot-ink press supervision, and showroom collateral.',
        clientName: 'Frame Industrial Editions',
        deliverables: 'Campaign Concept · Art Direction · Hardcover Lookbook · Press Invitations',
        year: '2025',
        coverImageUrl: '/src/assets/images/project_forma_campaign_1796831950703.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 5,
      },
      {
        title: 'Nordic Sound Social Art Direction',
        slug: 'nordic-sound-social-direction',
        categoryId: catMap.get('social-media-design') ?? null,
        shortDescription:
          'Modular multi-format social media visual language, motion templates, and seasonal drop campaigns for an acoustic hardware brand.',
        overview:
          'Nordic Sound needed a high-velocity social media creative system capable of sustaining weekly artist interviews, product drops, and acoustic engineering stories across Instagram, LinkedIn, and YouTube.',
        challenge:
          'Their in-house marketing team struggled to maintain visual consistency across 60+ monthly assets without slowing down campaign launches.',
        solution:
          'I built a modular Figma + After Effects editorial grid kit featuring bold kinetic type locks, disciplined contrast ratios, and interchangeable photography frames that lifted organic engagement by 68%.',
        designProcess:
          'Channel performance audit, typographic legibility scaling for mobile feeds, 45 reusable campaign templates, and team brand-playbooks.',
        clientName: 'Nordic Sound Acoustics',
        deliverables: 'Social Design System · Editorial Carousels · Paid Ad Creatives · Figma Templates',
        year: '2024',
        coverImageUrl: '/src/assets/images/project_verve_uiux_1796831949399.jpg',
        isFeatured: true,
        isPublished: true,
        sortOrder: 6,
      },
    ])
    .returning();

  const galleryRows: Array<{
    projectId: number;
    imageUrl: string;
    caption: string;
    sortOrder: number;
  }> = [];

  for (const proj of insertedProjects) {
    galleryRows.push(
      {
        projectId: proj.id,
        imageUrl: proj.coverImageUrl,
        caption: `${proj.title} — Primary Hero System & Material Application`,
        sortOrder: 1,
      },
      {
        projectId: proj.id,
        imageUrl:
          proj.slug === 'kinetik-architecture-studio'
            ? '/src/assets/images/project_monolith_poster_1796831948991.jpg'
            : '/src/assets/images/project_kinetik_brand_1796831946626.jpg',
        caption: 'Editorial typography hierarchy, grid geometry, and secondary print collateral.',
        sortOrder: 2,
      },
      {
        projectId: proj.id,
        imageUrl:
          proj.slug === 'ascent-by-frame-campaign'
            ? '/src/assets/images/project_sola_packaging_1796831948744.jpg'
            : '/src/assets/images/project_forma_campaign_1796831950703.jpg',
        caption: 'Campaign art direction, surface contrast studies, and tactile finish details.',
        sortOrder: 3,
      }
    );
  }

  await db.insert(projectImages).values(galleryRows);

  await db.insert(skills).values([
    {
      name: 'Brand Identity & Visual Systems',
      skillGroup: 'core',
      proficiency: 98,
      description: 'End-to-end visual architectures, typography systems, and brand manuals.',
      sortOrder: 1,
    },
    {
      name: 'Editorial & Swiss Grid Typography',
      skillGroup: 'core',
      proficiency: 96,
      description: 'Asymmetric grids, publication hierarchy, posters, and monograph design.',
      sortOrder: 2,
    },
    {
      name: 'UI/UX & Design Systems',
      skillGroup: 'core',
      proficiency: 94,
      description: 'Responsive interfaces, component libraries, interactive flows, and UX architecture.',
      sortOrder: 3,
    },
    {
      name: 'Packaging & Tactile Print',
      skillGroup: 'core',
      proficiency: 92,
      description: 'Structural dielines, sustainable substrates, spot inks, and press supervision.',
      sortOrder: 4,
    },
    {
      name: 'Campaign Art Direction',
      skillGroup: 'core',
      proficiency: 90,
      description: 'Concept development, photography direction, and multi-channel launch systems.',
      sortOrder: 5,
    },
    {
      name: 'Adobe Photoshop',
      skillGroup: 'tool',
      proficiency: 96,
      description: 'High-end retouching, campaign compositing, and photorealistic packaging mockups.',
      sortOrder: 1,
    },
    {
      name: 'Adobe Illustrator',
      skillGroup: 'tool',
      proficiency: 98,
      description: 'Precision vector logo geometry, bespoke lettering, iconography, and dielines.',
      sortOrder: 2,
    },
    {
      name: 'Figma',
      skillGroup: 'tool',
      proficiency: 97,
      description: 'Design tokens, interactive prototypes, multi-brand component systems, and handoff.',
      sortOrder: 3,
    },
    {
      name: 'Adobe XD',
      skillGroup: 'tool',
      proficiency: 88,
      description: 'Interactive wireframing, responsive UI specifications, and micro-interaction flows.',
      sortOrder: 4,
    },
  ]);

  await db.insert(services).values([
    {
      title: 'Brand Identity Design',
      description:
        'Comprehensive visual identity systems built for longevity—from positioning and typographic architecture to stationery, digital guidelines, and art direction.',
      deliverables: 'Brand Strategy · Visual Identity · Typography & Color System · Brand Book',
      sortOrder: 1,
      isVisible: true,
    },
    {
      title: 'Logo Design',
      description:
        'Distinctive, geometrically balanced marks and custom wordmarks engineered for immediate recognition from tiny favicons to architectural signage.',
      deliverables: 'Concept Exploration · Primary & Secondary Marks · Grid Construction · Vector Kit',
      sortOrder: 2,
      isVisible: true,
    },
    {
      title: 'Social Media Creatives',
      description:
        'Editorial-grade social visual languages, modular carousel frameworks, and launch graphics that turn brand channels into curated publications.',
      deliverables: 'Content System · Campaign Graphics · Motion-Ready Templates · Channel Art Direction',
      sortOrder: 3,
      isVisible: true,
    },
    {
      title: 'UI/UX Design',
      description:
        'Human-centered web platforms, editorial websites, and SaaS interfaces backed by scalable Figma component libraries and crisp interaction detail.',
      deliverables: 'UX Architecture · High-Fidelity UI · Design Systems · Interactive Prototypes',
      sortOrder: 4,
      isVisible: true,
    },
    {
      title: 'Marketing Campaign Design',
      description:
        'Cohesive visual campaigns across digital, editorial lookbooks, and paid acquisition assets designed to elevate brand perception and drive measurable action.',
      deliverables: 'Key Visuals · Launch Lookbooks · Ad Creative Suites · Art Direction',
      sortOrder: 5,
      isVisible: true,
    },
    {
      title: 'Print and Outdoor Advertising',
      description:
        'Tactile print craft and large-format civic presence—including Swiss exhibition posters, product packaging, monographs, wayfinding, and billboards.',
      deliverables: 'Posters & Billboards · Packaging Dielines · Editorial Books · Print-Ready Artwork',
      sortOrder: 6,
      isVisible: true,
    },
  ]);

  await db.insert(experience).values([
    {
      role: 'Independent Brand & UI/UX Designer',
      company: 'Maya Linwood Studio',
      location: 'Zurich & Remote',
      period: '2023 — Present',
      description:
        'Leading visual identity, packaging, and digital product engagements for architecture studios, consumer wellness labels, and venture-backed technology companies across Europe and North America.',
      sortOrder: 1,
    },
    {
      role: 'Senior Visual & Product Designer',
      company: 'Atelier Nord / Creative Agency',
      location: 'Zurich, Switzerland',
      period: '2020 — 2023',
      description:
        'Directed multi-disciplinary rebrands, museum exhibition campaigns, and web design systems. Mentored four junior designers and established the agency Figma component framework.',
      sortOrder: 2,
    },
    {
      role: 'Graphic & UI Designer',
      company: 'Studio Kvadrat Digital',
      location: 'Copenhagen, Denmark',
      period: '2018 — 2020',
      description:
        'Crafted packaging systems, digital marketing campaigns, and responsive e-commerce storefronts for Scandinavian furniture and lifestyle brands.',
      sortOrder: 3,
    },
  ]);

  await db.insert(education).values([
    {
      degree: 'M.A. in Visual Communication & Iconic Research',
      institution: 'Basel Academy of Art and Design (FHNW)',
      location: 'Basel, Switzerland',
      period: '2016 — 2018',
      details: 'Thesis on contemporary Swiss typographic grids in interactive digital interfaces.',
      sortOrder: 1,
    },
    {
      degree: 'B.A. in Graphic Design & Typography',
      institution: 'Zurich University of the Arts (ZHdK)',
      location: 'Zurich, Switzerland',
      period: '2012 — 2016',
      details: 'Graduated with Distinction. Focus on editorial print design, identity systems, and packaging.',
      sortOrder: 2,
    },
  ]);

  await db.insert(socialLinks).values([
    {
      platform: 'Behance',
      label: 'Behance',
      url: 'https://www.behance.net/',
      sortOrder: 1,
      isVisible: true,
    },
    {
      platform: 'Dribbble',
      label: 'Dribbble',
      url: 'https://dribbble.com/',
      sortOrder: 2,
      isVisible: true,
    },
    {
      platform: 'LinkedIn',
      label: 'LinkedIn',
      url: 'https://www.linkedin.com/',
      sortOrder: 3,
      isVisible: true,
    },
    {
      platform: 'Instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/',
      sortOrder: 4,
      isVisible: true,
    },
  ]);
}
