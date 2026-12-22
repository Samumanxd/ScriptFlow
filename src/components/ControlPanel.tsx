import React from 'react';
import {
  Briefcase,
  Clapperboard,
  Film,
  Loader2,
  PlaySquare,
  Smartphone,
  Video,
  Zap,
} from 'lucide-react';
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  PLATFORM_OPTIONS,
  SAMPLE_TOPICS,
  TONE_OPTIONS,
  type ScriptTone,
  type SocialPlatform,
  type VideoDuration,
  type VideoFormat,
} from '../types/script';

interface ControlPanelProps {
  topic: string;
  onTopicChange: (value: string) => void;
  platform: SocialPlatform;
  onPlatformChange: (value: SocialPlatform) => void;
  duration: VideoDuration;
  onDurationChange: (value: VideoDuration) => void;
  format: VideoFormat;
  onFormatChange: (value: VideoFormat) => void;
  tone: ScriptTone | null;
  onToneChange: (value: ScriptTone | null) => void;
  onSubmit: () => void;
  isLoading: boolean;
  topicError: string | null;
  topicInputRef: React.RefObject<HTMLTextAreaElement | null>;
}

function getPlatformIcon(id: SocialPlatform) {
  switch (id) {
    case 'tiktok':
      return <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'instagram_reels':
      return <Film className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'youtube_shorts':
      return <Zap className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'youtube_long':
      return <PlaySquare className="w-4 h-4 shrink-0" aria-hidden="true" />;
    case 'linkedin':
      return <Briefcase className="w-4 h-4 shrink-0" aria-hidden="true" />;
  }
}

export function ControlPanel({
  topic,
  onTopicChange,
  platform,
  onPlatformChange,
  duration,
  onDurationChange,
  format,
  onFormatChange,
  tone,
  onToneChange,
  onSubmit,
  isLoading,
  topicError,
  topicInputRef,
}: ControlPanelProps) {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      aria-label="Configuración del guión"
      className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-xl p-6"
    >
      <div className="mb-6 pb-4 border-b border-zinc-200 dark:border-zinc-800/80">
        <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Configuración del guión
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Define el tema, canal y estructura para calcular el ritmo exacto a 140 palabras por minuto.
        </p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-6" noValidate>
        {/* 1. Tema del video */}
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2">
            <label
              htmlFor="video-topic"
              className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
            >
              1. Tema del video
            </label>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {topic.trim().length} caracteres
            </span>
          </div>

          <textarea
            ref={topicInputRef}
            id="video-topic"
            rows={3}
            value={topic}
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="Ej. 3 errores al invertir por primera vez"
            aria-invalid={Boolean(topicError)}
            aria-describedby={topicError ? 'topic-error' : undefined}
            className={`w-full rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              topicError
                ? 'border-red-500 bg-red-50/40 dark:bg-red-950/20 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400'
                : 'border-zinc-300 dark:border-zinc-700/80 bg-zinc-50 dark:bg-zinc-900/70 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 hover:border-zinc-400 dark:hover:border-zinc-600'
            }`}
          />

          {topicError && (
            <p
              id="topic-error"
              role="alert"
              className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {topicError}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span>Ejemplos rápidos:</span>
            {SAMPLE_TOPICS.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => onTopicChange(sample)}
                className="text-left text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 underline decoration-indigo-500/30 underline-offset-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Red Social */}
        <div>
          <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2.5">
            2. Red Social
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label="Red social">
            {PLATFORM_OPTIONS.map((item) => {
              const isSelected = platform === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onPlatformChange(item.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-lg border px-3.5 py-2.5 text-left transition-all min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600/10 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100/80 dark:hover:bg-zinc-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={
                        isSelected
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }
                    >
                      {getPlatformIcon(item.id)}
                    </span>
                    <span className="text-sm font-medium truncate">{item.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Duración */}
        <div>
          <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2.5">
            3. Duración objetivo
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Duración">
            {DURATION_OPTIONS.map((item) => {
              const isSelected = duration === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onDurationChange(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all min-h-[40px] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600 text-white dark:bg-indigo-600 dark:text-white'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`tabular-nums ${
                      isSelected
                        ? 'text-indigo-100'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    ({item.wordsHint})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Formato del video */}
        <div>
          <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-2.5">
            4. Formato audiovisual
          </span>
          <div className="space-y-2" role="group" aria-label="Formato del video">
            {FORMAT_OPTIONS.map((item) => {
              const isSelected = format === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onFormatChange(item.id)}
                  className={`w-full flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-all min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-600/10 dark:bg-indigo-500/15'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  <span
                    className={`mt-0.5 shrink-0 ${
                      isSelected
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-zinc-400 dark:text-zinc-500'
                    }`}
                  >
                    {item.id === 'voiceover_broll' ? (
                      <Clapperboard className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Video className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-medium ${
                        isSelected
                          ? 'text-indigo-700 dark:text-indigo-200'
                          : 'text-zinc-800 dark:text-zinc-200'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Tono del guión (Opcional) */}
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-2.5">
            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              5. Tono del guión
            </span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">Opcional</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tono del guión">
            {TONE_OPTIONS.map((item) => {
              const isSelected = tone === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  title={item.description}
                  onClick={() => onToneChange(isSelected ? null : item.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all min-h-[40px] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:text-violet-200 dark:border-violet-400'
                      : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 6. Botón Principal */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-70 disabled:cursor-not-allowed px-5 py-3 text-sm font-semibold text-white transition-colors min-h-[48px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#111114]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Generando Guión...</span>
              </>
            ) : (
              <span>Generar Guión</span>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
