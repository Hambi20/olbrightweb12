import originalLogo from './images/ol_bright_logo_1786535225542.jpg';

export interface MediaAssetConfig {
  id: string;
  filename: string;
  title: string;
  category: string;
  primaryPath: string;
  legacyPath: string;
  alt: string;
}

export interface InstitutionalAssets {
  logo: string;
  logoJpg: string;
  stamp: string;
  signature: string;
  mediaCenterBanner: string;
  mediaCenterFallback: string;
  aboutGrad: string;
  degreeCard: string;
  tvetCard: string;
  shortCard: string;
  graduation1: string;
  graduation10: string;
}

export const INSTITUTIONAL_ASSETS: InstitutionalAssets = {
  logo: '/logo.svg',
  logoJpg: '/logo.svg',
  stamp: '/images/stamp.png',
  signature: '/images/signature.png',
  mediaCenterBanner: '/images/graduation1.jpg',
  mediaCenterFallback: '/images/graduation10.jpg',
  aboutGrad: '/images/about_graduation.jpg',
  degreeCard: '/images/degree-card.jpg',
  tvetCard: '/images/tvet-card.jpg',
  shortCard: '/images/short-card.jpg',
  graduation1: '/images/graduation1.jpg',
  graduation10: '/images/graduation10.jpg',
};

export const OFFICIAL_MEDIA_ASSETS: Record<string, MediaAssetConfig> = {
  'graduation1.jpg': { id: 'graduation1', filename: 'graduation1.jpg', title: 'Commencement Ceremony Cohort 1', category: 'Graduation', primaryPath: '/images/graduation1.jpg', legacyPath: '/images/graduation1.jpg', alt: 'Graduation Ceremony Cohort 1' },
  'graduation2.jpg': { id: 'graduation2', filename: 'graduation2.jpg', title: 'Commencement Ceremony Cohort 2', category: 'Graduation', primaryPath: '/images/graduation2.jpg', legacyPath: '/images/graduation2.jpg', alt: 'Graduation Ceremony Cohort 2' },
  'graduation3.jpg': { id: 'graduation3', filename: 'graduation3.jpg', title: 'Commencement Ceremony Cohort 3', category: 'Graduation', primaryPath: '/images/graduation3.jpg', legacyPath: '/images/graduation3.jpg', alt: 'Graduation Ceremony Cohort 3' },
  'graduation4.jpg': { id: 'graduation4', filename: 'graduation4.jpg', title: 'Commencement Ceremony Cohort 4', category: 'Graduation', primaryPath: '/images/graduation4.jpg', legacyPath: '/images/graduation4.jpg', alt: 'Graduation Ceremony Cohort 4' },
  'graduation5.jpg': { id: 'graduation5', filename: 'graduation5.jpg', title: 'Commencement Ceremony Cohort 5', category: 'Graduation', primaryPath: '/images/graduation5.jpg', legacyPath: '/images/graduation5.jpg', alt: 'Graduation Ceremony Cohort 5' },
  'graduation6.jpg': { id: 'graduation6', filename: 'graduation6.jpg', title: 'Commencement Ceremony Cohort 6', category: 'Graduation', primaryPath: '/images/graduation6.jpg', legacyPath: '/images/graduation6.jpg', alt: 'Graduation Ceremony Cohort 6' },
  'graduation7.jpg': { id: 'graduation7', filename: 'graduation7.jpg', title: 'Commencement Ceremony Cohort 7', category: 'Graduation', primaryPath: '/images/graduation7.jpg', legacyPath: '/images/graduation7.jpg', alt: 'Graduation Ceremony Cohort 7' },
  'graduation8.jpg': { id: 'graduation8', filename: 'graduation8.jpg', title: 'Commencement Ceremony Cohort 8', category: 'Graduation', primaryPath: '/images/graduation8.jpg', legacyPath: '/images/graduation8.jpg', alt: 'Graduation Ceremony Cohort 8' },
  'graduation9.jpg': { id: 'graduation9', filename: 'graduation9.jpg', title: 'Commencement Ceremony Cohort 9', category: 'Graduation', primaryPath: '/images/graduation9.jpg', legacyPath: '/images/graduation9.jpg', alt: 'Graduation Ceremony Cohort 9' },
  'graduation10.jpg': { id: 'graduation10', filename: 'graduation10.jpg', title: 'Annual TVET & Degree Commencement', category: 'Graduation', primaryPath: '/images/graduation10.jpg', legacyPath: '/images/graduation10.jpg', alt: 'Annual TVET & Degree Commencement' },
  'graduation11.jpg': { id: 'graduation11', filename: 'graduation11.jpg', title: 'Graduation Celebration 11', category: 'Graduation', primaryPath: '/images/graduation11.jpg', legacyPath: '/images/graduation11.jpg', alt: 'Graduation Celebration 11' },
  'graduation12.jpg': { id: 'graduation12', filename: 'graduation12.jpg', title: 'Graduation Celebration 12', category: 'Graduation', primaryPath: '/images/graduation12.jpg', legacyPath: '/images/graduation12.jpg', alt: 'Graduation Celebration 12' },
  'graduation13.jpg': { id: 'graduation13', filename: 'graduation13.jpg', title: 'Graduation Celebration 13', category: 'Graduation', primaryPath: '/images/graduation13.jpg', legacyPath: '/images/graduation13.jpg', alt: 'Graduation Celebration 13' },
  'elders1.jpg': { id: 'elders1', filename: 'elders1.jpg', title: 'Running for Elders Solidarity Initiative 1', category: 'Community', primaryPath: '/images/elders1.jpg', legacyPath: '/images/elders1.jpg', alt: 'Running for Elders Solidarity Run 1' },
  'elders2.jpg': { id: 'elders2', filename: 'elders2.jpg', title: 'Running for Elders Solidarity Initiative 2', category: 'Community', primaryPath: '/images/elders2.jpg', legacyPath: '/images/elders2.jpg', alt: 'Running for Elders Solidarity Run 2' },
  'elders3.jpg': { id: 'elders3', filename: 'elders3.jpg', title: 'Running for Elders Solidarity Initiative 3', category: 'Community', primaryPath: '/images/elders3.jpg', legacyPath: '/images/elders3.jpg', alt: 'Running for Elders Solidarity Run 3' },
  'entrepreneur.jpg': { id: 'entrepreneur', filename: 'entrepreneur.jpg', title: 'Tech Entrepreneurship Presentation', category: 'Students', primaryPath: '/images/entrepreneur.jpg', legacyPath: '/images/entrepreneur.jpg', alt: 'Tech Entrepreneurship Presentation' },
  'karamara.jpg': { id: 'karamara', filename: 'karamara.jpg', title: 'Dire Dawa Ozzie Plaza Campus View', category: 'Campus', primaryPath: '/images/karamara.jpg', legacyPath: '/images/karamara.jpg', alt: 'Dire Dawa Ozzie Plaza Campus View' },
  'mou_2.jpg': { id: 'mou_2', filename: 'mou_2.jpg', title: 'Dire Dawa MoU Partnership Signing 2', category: 'Partnerships', primaryPath: '/images/mou_2.jpg', legacyPath: '/images/mou_2.jpg', alt: 'Dire Dawa MoU Partnership Signing 2' },
  'mou_3.jpg': { id: 'mou_3', filename: 'mou_3.jpg', title: 'Dire Dawa MoU Partnership Signing 3', category: 'Partnerships', primaryPath: '/images/mou_3.jpg', legacyPath: '/images/mou_3.jpg', alt: 'Dire Dawa MoU Partnership Signing 3' },
  'mou_4.jpg': { id: 'mou_4', filename: 'mou_4.jpg', title: 'Dire Dawa MoU Partnership Signing 4', category: 'Partnerships', primaryPath: '/images/mou_4.jpg', legacyPath: '/images/mou_4.jpg', alt: 'Dire Dawa MoU Partnership Signing 4' },
  'mou_5.jpg': { id: 'mou_5', filename: 'mou_5.jpg', title: 'Dire Dawa MoU Partnership Signing 5', category: 'Partnerships', primaryPath: '/images/mou_5.jpg', legacyPath: '/images/mou_5.jpg', alt: 'Dire Dawa MoU Partnership Signing 5' },
  'mou_6.jpg': { id: 'mou_6', filename: 'mou_6.jpg', title: 'Dire Dawa MoU Partnership Signing 6', category: 'Partnerships', primaryPath: '/images/mou_6.jpg', legacyPath: '/images/mou_6.jpg', alt: 'Dire Dawa MoU Partnership Signing 6' },
  'mou_7.jpg': { id: 'mou_7', filename: 'mou_7.jpg', title: 'Dire Dawa MoU Partnership Signing 7', category: 'Partnerships', primaryPath: '/images/mou_7.jpg', legacyPath: '/images/mou_7.jpg', alt: 'Dire Dawa MoU Partnership Signing 7' },
  'about_graduation.jpg': { id: 'about_graduation', filename: 'about_graduation.jpg', title: 'OL-BRIGHT Heritage & Academic Excellence', category: 'Graduation', primaryPath: '/images/about_graduation.jpg', legacyPath: '/images/about_graduation.jpg', alt: 'OL-BRIGHT Heritage & Academic Excellence' },
  'degree-card.jpg': { id: 'degree-card', filename: 'degree-card.jpg', title: 'Undergraduate Degree Banner', category: 'Programs', primaryPath: '/images/degree-card.jpg', legacyPath: '/images/degree-card.jpg', alt: 'Undergraduate Degree Banner' },
  'tvet-card.jpg': { id: 'tvet-card', filename: 'tvet-card.jpg', title: 'TVET Occupational Diplomas Banner', category: 'Programs', primaryPath: '/images/tvet-card.jpg', legacyPath: '/images/tvet-card.jpg', alt: 'TVET Occupational Diplomas Banner' },
  'short-card.jpg': { id: 'short-card', filename: 'short-card.jpg', title: 'Short-Term Certificate Banner', category: 'Programs', primaryPath: '/images/short-card.jpg', legacyPath: '/images/short-card.jpg', alt: 'Short-Term Certificate Banner' }
};

/**
 * Resolves an image path cleanly across Vite, Express, and static assets using authorized original public images.
 */
export function resolveMediaUrl(rawPath?: string | null): { primary: string; fallback: string; alt: string } {
  if (!rawPath || typeof rawPath !== 'string') {
    return {
      primary: '/images/graduation1.jpg',
      fallback: '/images/graduation10.jpg',
      alt: 'OL-BRIGHT International College Official Media'
    };
  }

  const clean = rawPath.trim();
  if (clean.startsWith('http://') || clean.startsWith('https://') || clean.startsWith('data:')) {
    return { primary: clean, fallback: '/images/graduation10.jpg', alt: 'OL-BRIGHT Media Asset' };
  }

  const filename = clean.split('/').pop() || 'graduation1.jpg';
  const matched = OFFICIAL_MEDIA_ASSETS[filename];

  if (matched) {
    return {
      primary: matched.primaryPath,
      fallback: matched.legacyPath,
      alt: matched.alt
    };
  }

  return {
    primary: clean.startsWith('/') ? clean : `/images/${filename}`,
    fallback: '/images/graduation10.jpg',
    alt: filename
  };
}
