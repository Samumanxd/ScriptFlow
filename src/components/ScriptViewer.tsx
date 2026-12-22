import { useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileDown,
  FileText,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
  type GeneratedScript,
  type ScriptGenerationRequest,
} from '../types/script';
import { downloadScriptDocx } from '../utils/exportDocx';
import { downloadScriptTxt, formatScriptToPlainText } from '../utils/formatScript';

interface ScriptViewerProps {
  script: GeneratedScript | null;
  meta: Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>;
  isLoading: boolean;
  error: string | null;
  onRegenerate: () => void;
  onQuickStart: () => void;
}

export function ScriptViewer({
  script,
  meta,
  isLoading,
  error,
  onRegenerate,
  onQuickStart,
}: ScriptViewerProps) {
  const [copied, setCopied] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const platformLabel =
    PLATFORM_OPTIONS.find((p) => p.id === meta.platform)?.label ?? meta.platform;
  const durationLabel =
    DURATION_OPTIONS.find((d) => d.id === meta.duration)?.label ?? meta.duration;
  const formatLabel =
    FORMAT_OPTIONS.find((f) => f.id === meta.format)?.label ?? meta.format;
  const toneLabel = meta.tone
    ? TONE_OPTIONS.find((t) => t.id === meta.tone)?.label
    : null;

  const handleCopy = async () => {
    if (!script) return;
    const plain = formatScriptToPlainText(script, meta);
    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = plain;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownloadTxt = () => {
    if (!script) return;
    downloadScriptTxt(script, meta);
  };

  const handleDownloadDocx = async () => {
    if (!script || isExportingDocx) return;
    setIsExportingDocx(true);
    try {
      await downloadScriptDocx(script, meta);
    } finally {
      setIsExportingDocx(false);
    }
  };

  return (
    <section
      aria-label="Visor del guión generado"
      className="bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col min-h-[640px]"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 truncate">
            {script ? script.title : 'Visor de Guión'}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{platformLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{durationLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate max-w-[220px]">{formatLabel}</span>
            {toneLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>Tono {toneLabel}</span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!script || isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiar Guión</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            disabled={!script || isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Regenerar</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadTxt}
            disabled={!script || isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Descargar .TXT</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadDocx()}
            disabled={!script || isLoading || isExportingDocx}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {isExportingDocx ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Generando Word...</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Descargar Word (.DOCX)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-6">
        {error && !isLoading && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 dark:border-red-900/70 bg-red-50 dark:bg-red-950/30 p-5 text-sm"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-red-900 dark:text-red-200">
                    No pudimos generar tu guión
                  </h3>
                  <p className="mt-1 text-red-700 dark:text-red-300 leading-relaxed">
                    {error}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRegenerate}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 hover:bg-red-500 px-3.5 py-2 text-xs font-medium text-white transition-colors min-h-[40px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Intentar de nuevo</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Generando guión">
            <div className="space-y-2">
              <div className="h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800/70" />
                <div className="h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800/70" />
                <div className="h-16 rounded-lg bg-zinc-100 dark:bg-zinc-800/70" />
              </div>
            </div>
            <div className="h-36 rounded-lg bg-indigo-500/10 border border-indigo-500/20" />
            <div className="space-y-4">
              <div className="h-28 rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="h-28 rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
              <div className="h-28 rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
            </div>
            <p className="text-xs text-center text-zinc-500 dark:text-zinc-400">
              Calculando duración a 140 palabras por minuto y optimizando gancho para {platformLabel}...
            </p>
          </div>
        )}

        {!isLoading && !error && !script && (
          <div className="h-full flex flex-col justify-center py-8 max-w-xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-600/10 dark:bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <FileText className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  Tu guión listo para teleprompter aparecerá aquí
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Completa el tema en el panel izquierdo o prueba con un ejemplo rápido.
                </p>
              </div>
            </div>

            <div className="mt-6 border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  01. Resumen Técnico
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Conteo real de palabras, ritmo y música sugerida
                </span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  02. Hook / Gancho inicial
                </span>
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
                  00:00 - 00:03
                </span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  03. Desarrollo cronometrado
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Audio, Cámara / B-Roll y Texto en pantalla por bloque
                </span>
              </div>
              <div className="py-3.5 flex items-baseline justify-between gap-4">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  04. Cierre y CTA optimizado
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  Llamado a la acción nativo de {platformLabel}
                </span>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={onQuickStart}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-600/10 dark:bg-indigo-500/15 hover:bg-indigo-600/20 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-colors min-h-[40px]"
              >
                Probar con tema de ejemplo y generar
              </button>
            </div>
          </div>
        )}

        {!isLoading && !error && script && (
          <div className="space-y-8">
            {/* 1. Resumen Técnico */}
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                1. Resumen Técnico
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    Palabras habladas
                  </span>
                  <span className="mt-1 block font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {script.technicalSummary.estimatedWords}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    Duración estimada
                  </span>
                  <span className="mt-1 block font-mono text-xl font-semibold text-zinc-900 dark:text-zinc-50 tabular-nums">
                    {script.technicalSummary.estimatedDuration}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                    Cadencia base
                  </span>
                  <span className="mt-1 block font-mono text-xl font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    140 ppm
                  </span>
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:gap-3">
                  <dt className="font-medium text-zinc-800 dark:text-zinc-200 sm:w-40 shrink-0">
                    Ritmo sugerido:
                  </dt>
                  <dd className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {script.technicalSummary.suggestedPacing}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-3">
                  <dt className="font-medium text-zinc-800 dark:text-zinc-200 sm:w-40 shrink-0">
                    Música y edición:
                  </dt>
                  <dd className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {script.technicalSummary.musicAndEditing}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:gap-3">
                  <dt className="font-medium text-zinc-800 dark:text-zinc-200 sm:w-40 shrink-0">
                    Enfoque {platformLabel}:
                  </dt>
                  <dd className="text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {script.technicalSummary.platformAdaptation}
                  </dd>
                </div>
              </dl>
            </div>

            {/* 2. Hook / Gancho */}
            <div className="rounded-lg border border-indigo-500/25 bg-indigo-500/[0.06] dark:bg-indigo-500/[0.08] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h3 className="font-display text-sm font-semibold text-indigo-700 dark:text-indigo-300">
                  2. Hook / Gancho inicial
                </h3>
                <span className="font-mono text-xs font-medium text-indigo-700 dark:text-indigo-300 tabular-nums">
                  [{script.hook.timeRange}]
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <div>
                  <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                    🎙️ Lo que se dice (Audio)
                  </span>
                  <p className="text-base font-medium text-zinc-900 dark:text-zinc-50 leading-relaxed">
                    “{script.hook.audio}”
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-indigo-500/15">
                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      🎬 Lo que se ve (Cámara / B-Roll)
                    </span>
                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {script.hook.visual}
                    </p>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                      📱 Texto en pantalla
                    </span>
                    <p className="font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {script.hook.onScreenText}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Desarrollo */}
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                3. Desarrollo por bloques de tiempo
              </h3>

              <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 border-t border-b border-zinc-200 dark:border-zinc-800/80">
                {script.development.map((block, index) => (
                  <article key={`${block.timeRange}-${index}`} className="py-5 space-y-3.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                        {index + 1}. {block.sectionTitle}
                      </h4>
                      <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                        [{block.timeRange}]
                      </span>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                        🎙️ Lo que se dice (Audio)
                      </span>
                      <p className="text-[15px] text-zinc-900 dark:text-zinc-100 leading-relaxed">
                        {block.audio}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-1">
                      <div>
                        <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                          🎬 Lo que se ve (Cámara / B-Roll)
                        </span>
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {block.visual}
                        </p>
                      </div>
                      <div>
                        <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                          📱 Texto en pantalla (Subtítulos / Títulos)
                        </span>
                        <p className="text-zinc-800 dark:text-zinc-200 leading-relaxed">
                          {block.onScreenText}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* 4. Cierre y CTA */}
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  4. Cierre y CTA ({platformLabel})
                </h3>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  [{script.closing.timeRange}]
                </span>
              </div>

              <div className="space-y-3.5 text-sm">
                <div>
                  <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    🎙️ Lo que se dice (Audio)
                  </span>
                  <p className="text-[15px] font-medium text-zinc-900 dark:text-zinc-50 leading-relaxed">
                    “{script.closing.audio}”
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                      🎬 Lo que se ve (Cámara / B-Roll)
                    </span>
                    <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {script.closing.visual}
                    </p>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                      📱 Texto en pantalla
                    </span>
                    <p className="font-medium text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {script.closing.onScreenText}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                  Estrategia CTA: {script.closing.ctaStrategy}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
