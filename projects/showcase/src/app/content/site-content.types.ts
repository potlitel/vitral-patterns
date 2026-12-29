import type { VitralLocale } from '@vitral/patterns/i18n';

/**
 * Texto bilingüe del contenido del showcase. Ambos campos son obligatorios.
 */
export interface LocalizedText {
  readonly es: string;
  readonly en: string;
}

/**
 * Bloque de código mostrado y copiado por el showcase.
 */
export interface CodeSnippet {
  readonly id: string;
  readonly language: string;
  readonly code: string;
  readonly title?: string;
}

export const GUIDE_SECTION_IDS = ['install', 'styles', 'i18n', 'testing', 'ngx-translate'] as const;

export type GuideSectionId = (typeof GUIDE_SECTION_IDS)[number];

export interface GuideSection {
  readonly id: GuideSectionId;
  readonly title: string;
  readonly summary: string;
  readonly paragraphs: readonly string[];
  readonly snippets: readonly CodeSnippet[];
}

export type GuideSections = Readonly<Record<GuideSectionId, GuideSection>>;

export type ShellNavKey = 'home' | 'guide' | 'patterns' | 'lab';

export interface ShellContent {
  readonly brandName: string;
  readonly brandSuffix: string;
  readonly skipToContent: string;
  readonly mainLabel: string;
  readonly primaryNavLabel: string;
  readonly nav: Readonly<Record<ShellNavKey, string>>;
  readonly localeLabel: string;
  readonly localeNames: Readonly<Record<VitralLocale, string>>;
  readonly themeToggle: string;
  readonly footer: string;
}

export interface HomeCardContent {
  readonly title: string;
  readonly description: string;
  readonly action: string;
}

export interface HomePageContent {
  readonly documentTitle: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly cards: Readonly<Record<'guide' | 'patterns' | 'lab', HomeCardContent>>;
  readonly statusTitle: string;
  readonly statusText: string;
}

export interface GuidePageContent {
  readonly documentTitle: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tocLabel: string;
  readonly sections: GuideSections;
}

export interface PatternsCatalogContent {
  readonly documentTitle: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly listLabel: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly viewPattern: string;
}

export interface PatternDetailContent {
  readonly documentTitleSuffix: string;
  readonly backToCatalog: string;
  readonly playgroundTitle: string;
  readonly snippetsTitle: string;
  readonly noSnippets: string;
}

export interface LabPreviewContent {
  readonly title: string;
  readonly loading: string;
  readonly error: string;
  readonly empty: string;
  readonly itemCount: string;
  readonly listLabel: string;
  readonly stateLabel: string;
  readonly states: Readonly<Record<'ready' | 'loading' | 'error', string>>;
  readonly statuses: Readonly<Record<'active' | 'inactive' | 'pending', string>>;
}

export interface LabPageContent {
  readonly documentTitle: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly notice: string;
  readonly demoTitle: string;
  readonly preview: LabPreviewContent;
}

export interface PlaygroundContent {
  readonly regionLabel: string;
  readonly scenarioLabel: string;
  readonly controlsLegend: string;
  readonly previewTitle: string;
  readonly noScenarios: string;
}

export interface MultiSelectPreviewContent {
  readonly title: string;
  readonly subtitle: string;
  readonly inspectorTitle: string;
  readonly fieldLabel: string;
  readonly fieldHelper: string;
  readonly emptyDatasetNotice: string;
  readonly selectedTitle: string;
  readonly selectedEmpty: string;
  readonly selectedCount: string;
  readonly controlTitle: string;
  readonly controlHint: string;
  readonly eventsTitle: string;
  readonly eventsCount: string;
  readonly eventsEmpty: string;
  readonly eventEntry: string;
  readonly statusActive: string;
  readonly statusDisabled: string;
  readonly disabledNotice: string;
  readonly keyboardTitle: string;
  readonly keyboardNavigate: string;
  readonly keyboardSelect: string;
  readonly keyboardClose: string;
  readonly keyboardSearch: string;
  readonly datasetNote: string;
  readonly itemsUnit: string;
}

export interface PreviewContent {
  readonly multiSelect: MultiSelectPreviewContent;
}

export interface CodeBlockContent {
  readonly copyAction: string;
  readonly copyLabel: string;
  readonly copiedLabel: string;
  readonly copiedMessage: string;
  readonly errorMessage: string;
}

export interface NotFoundContent {
  readonly documentTitle: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly backHome: string;
  readonly backCatalog: string;
}

export interface SiteContent {
  readonly shell: ShellContent;
  readonly pages: {
    readonly home: HomePageContent;
    readonly guide: GuidePageContent;
    readonly patterns: PatternsCatalogContent;
    readonly patternDetail: PatternDetailContent;
    readonly lab: LabPageContent;
    readonly notFound: NotFoundContent;
  };
  readonly playground: PlaygroundContent;
  readonly previews: PreviewContent;
  readonly codeBlock: CodeBlockContent;
}
