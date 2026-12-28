export interface ExperienceRow {
  dateRange: string;
  role: string;
  organization: string;
  location?: string;
  focus?: string;
  summary: string;
  stack?: string[];
}

export interface StatItem {
  value: string;
  label: string;
  caption: string;
}

export interface SkillCategory {
  label: string;
  items: string[];
}

export interface ProjectItem {
  slug: string;
  title: string;
  fullTitle: string;
  category: string;
  recognition?: string;
  image: string;
  imageAlt: string;
  summary: string;
  details: string[];
  stack: string[];
  githubUrl?: string;
  liveUrl?: string;
  /** Optional YouTube URL or 11-char video ID to embed on the project detail page */
  youtubeUrl?: string;
}

export interface BlogSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  readingTime: string;
  category: string;
  coverImage: string;
  coverAlt: string;
  inlineImage: string;
  inlineAlt: string;
  intro: string;
  sections: BlogSection[];
  conclusion: string;
  /** Optional YouTube URL or 11-char video ID to embed inside the article */
  youtubeUrl?: string;
}

export interface PhotoItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  image: string;
  alt: string;
  exif: string;
}

export interface EditorialPortfolioData {
  profile: {
    firstName: string;
    lastName: string;
    fullName: string;
    wordmarkLine1: string;
    wordmarkLine2: string;
    heroEyebrow: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    greeting: string;
    portraitImage: string;
    portraitAlt: string;
    tagline: string;
    education: string;
    location: string;
    email: string;
    githubUrl: string;
    githubLabel: string;
    linkedinUrl: string;
    linkedinLabel: string;
  };
  bio: {
    headline: string;
    introBlurb: string;
    paragraphs: string[];
  };
  experiencesEyebrow: string;
  experiencesTitleLine1: string;
  experiencesTitleLine2: string;
  experiencesImage: string;
  experiencesImageAlt: string;
  experiences: ExperienceRow[];
  metricsImage: string;
  metricsImageAlt: string;
  metrics: StatItem[];
  awardsEyebrow: string;
  awards: string[];
  skills: SkillCategory[];
  certifications: string[];
  work: {
    eyebrow: string;
    title: string;
    subtitle: string;
    indexEyebrowLine1: string;
    indexEyebrowLine2: string;
  };
  projects: ProjectItem[];
  blog: {
    title: string;
    subtitle: string;
  };
  posts: BlogPost[];
  photos: PhotoItem[];
  cta: {
    headline: string;
    subcopyLine1: string;
    subcopyLine2: string;
    linkLabel: string;
    backgroundImage: string;
    backgroundAlt: string;
  };
}
