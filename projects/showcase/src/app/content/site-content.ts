import type { VitralLocale } from '@vitral/patterns/i18n';

import { SITE_CONTENT_EN } from './site-content.en';
import { SITE_CONTENT_ES } from './site-content.es';
import type { SiteContent } from './site-content.types';

export const SITE_CONTENT: Readonly<Record<VitralLocale, SiteContent>> = {
  es: SITE_CONTENT_ES,
  en: SITE_CONTENT_EN,
};

export type {
  CodeBlockContent,
  CodeSnippet,
  GuidePageContent,
  GuideSection,
  GuideSectionId,
  GuideSections,
  HomeCardContent,
  HomePageContent,
  LabPageContent,
  LabPreviewContent,
  LocalizedText,
  NotFoundContent,
  PatternDetailContent,
  PatternsCatalogContent,
  PlaygroundContent,
  ShellContent,
  ShellNavKey,
  SiteContent,
} from './site-content.types';
export { GUIDE_SECTION_IDS } from './site-content.types';
