export type SocialPlatform =
  | 'tiktok'
  | 'instagram_reels'
  | 'youtube_shorts'
  | 'youtube_long'
  | 'linkedin';

export type VideoDuration =
  | '15s'
  | '30s'
  | '60s'
  | '3_5m'
  | '10m_plus';

export type VideoFormat =
  | 'talking_head'
  | 'voiceover_broll'
  | 'tutorial'
  | 'storytelling'
  | 'myth_vs_reality';

export type ScriptTone =
  | 'formal'
  | 'educativo'
  | 'polemico'
  | 'persuasivo'
  | 'dinamico';

export interface PlatformOption {
  id: SocialPlatform;
  label: string;
  shortLabel: string;
  aspectHint: string;
  algorithmFocus: string;
}

export interface DurationOption {
  id: VideoDuration;
  label: string;
  approxWords: number;
  wordsHint: string;
  blockGuidance: string;
}

export interface FormatOption {
  id: VideoFormat;
  label: string;
  description: string;
}

export interface ToneOption {
  id: ScriptTone;
  label: string;
  description: string;
}

export interface ScriptGenerationRequest {
  topic: string;
  platform: SocialPlatform;
  duration: VideoDuration;
  format: VideoFormat;
  tone?: ScriptTone | null;
  variationIndex?: number;
}

export interface ScriptDevelopmentBlock {
  timeRange: string;
  sectionTitle: string;
  audio: string;
  visual: string;
  onScreenText: string;
}

export interface GeneratedScript {
  title: string;
  technicalSummary: {
    estimatedWords: number;
    estimatedDuration: string;
    suggestedPacing: string;
    musicAndEditing: string;
    platformAdaptation: string;
  };
  hook: {
    timeRange: string;
    audio: string;
    visual: string;
    onScreenText: string;
  };
  development: ScriptDevelopmentBlock[];
  closing: {
    timeRange: string;
    audio: string;
    visual: string;
    onScreenText: string;
    ctaStrategy: string;
  };
}

export interface ScriptHistoryItem {
  id: string;
  createdAt: string;
  meta: Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>;
  script: GeneratedScript;
  variationIndex: number;
}

export const PLATFORM_OPTIONS: PlatformOption[] = [
  {
    id: 'tiktok',
    label: 'TikTok',
    shortLabel: 'TikTok',
    aspectHint: '9:16 Vertical',
    algorithmFocus: 'Gancho agresivo en 1.5s, cortes cada 2-3s y CTA a comentarios.',
  },
  {
    id: 'instagram_reels',
    label: 'Instagram Reels',
    shortLabel: 'Reels',
    aspectHint: '9:16 Vertical',
    algorithmFocus: 'Estética limpia, valor accionable y CTA a guardar o compartir.',
  },
  {
    id: 'youtube_shorts',
    label: 'YouTube Shorts',
    shortLabel: 'Shorts',
    aspectHint: '9:16 Vertical',
    algorithmFocus: 'Claridad inmediata, loop final y retención de principio a fin.',
  },
  {
    id: 'youtube_long',
    label: 'YouTube (Video Largo)',
    shortLabel: 'YouTube',
    aspectHint: '16:9 Horizontal',
    algorithmFocus: 'Promesa clara, capítulos con micro-recompensas y retención sostenida.',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'LinkedIn',
    aspectHint: '4:5 o 16:9',
    algorithmFocus: 'Autoridad profesional, aprendizaje concreto y CTA a debate.',
  },
];

export const DURATION_OPTIONS: DurationOption[] = [
  {
    id: '15s',
    label: '15 segundos',
    approxWords: 35,
    wordsHint: '~35 palabras',
    blockGuidance: '2 bloques de desarrollo breves y directos.',
  },
  {
    id: '30s',
    label: '30 segundos',
    approxWords: 75,
    wordsHint: '~75 palabras',
    blockGuidance: '2 a 3 bloques de desarrollo ágiles.',
  },
  {
    id: '60s',
    label: '60 segundos',
    approxWords: 145,
    wordsHint: '~145 palabras',
    blockGuidance: '3 a 4 bloques de desarrollo bien ritmados.',
  },
  {
    id: '3_5m',
    label: '3 a 5 minutos',
    approxWords: 550,
    wordsHint: '~550 palabras',
    blockGuidance: '4 a 6 bloques estructurados por subtemas o capítulos.',
  },
  {
    id: '10m_plus',
    label: '+10 minutos',
    approxWords: 1400,
    wordsHint: '~1400 palabras',
    blockGuidance: '6 a 8 bloques profundos con transiciones de retención.',
  },
];

export const FORMAT_OPTIONS: FormatOption[] = [
  {
    id: 'talking_head',
    label: 'Hablando a cámara (Talking Head)',
    description: 'Conexión directa, encuadres dinámicos y énfasis gestual.',
  },
  {
    id: 'voiceover_broll',
    label: 'Voz en off + B-Roll (Imágenes de apoyo)',
    description: 'Narración envolvente sincronizada con tomas y clips de contexto.',
  },
  {
    id: 'tutorial',
    label: 'Tutorial / Paso a paso',
    description: 'Instrucciones secuenciales con demostración visual clara.',
  },
  {
    id: 'storytelling',
    label: 'Storytelling (Conflicto y aprendizaje)',
    description: 'Arco narrativo con tensión inicial, giro y moraleja práctica.',
  },
  {
    id: 'myth_vs_reality',
    label: 'Mito vs. Realidad / Lista Top 3',
    description: 'Contraste rápido que rompe creencias comunes o enumera claves.',
  },
];

export const TONE_OPTIONS: ToneOption[] = [
  {
    id: 'formal',
    label: 'Formal',
    description: 'Sobrio, estructurado y con lenguaje preciso.',
  },
  {
    id: 'educativo',
    label: 'Educativo',
    description: 'Didáctico, claro y orientado a enseñar paso a paso.',
  },
  {
    id: 'polemico',
    label: 'Polémico',
    description: 'Directo, provocador y diseñado para generar debate.',
  },
  {
    id: 'persuasivo',
    label: 'Persuasivo',
    description: 'Convincente, enfocado en beneficios y acción inmediata.',
  },
  {
    id: 'dinamico',
    label: 'Dinámico / Viral',
    description: 'Enérgico, coloquial y optimizado para retención rápida.',
  },
];

export const SAMPLE_TOPICS: string[] = [
  '3 errores al invertir por primera vez',
  'Por qué tus Reels no pasan de 200 vistas y cómo arreglarlo',
  'Cómo automatizar tu flujo de trabajo semanal en 15 minutos',
];
