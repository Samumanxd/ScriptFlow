/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { History, Moon, Sun } from 'lucide-react';
import { ControlPanel } from './components/ControlPanel';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ScriptViewer } from './components/ScriptViewer';
import {
  DURATION_OPTIONS,
  PLATFORM_OPTIONS,
  SAMPLE_TOPICS,
  type GeneratedScript,
  type ScriptGenerationRequest,
  type ScriptHistoryItem,
  type ScriptTone,
  type SocialPlatform,
  type VideoDuration,
  type VideoFormat,
} from './types/script';

const SESSION_HISTORY_KEY = 'scriptflow_session_history';
const MAX_HISTORY_ITEMS = 25;

function loadSessionHistory(): ScriptHistoryItem[] {
  try {
    const raw = sessionStorage.getItem(SESSION_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ScriptHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState<SocialPlatform>('tiktok');
  const [duration, setDuration] = useState<VideoDuration>('30s');
  const [format, setFormat] = useState<VideoFormat>('talking_head');
  const [tone, setTone] = useState<ScriptTone | null>('educativo');

  const [script, setScript] = useState<GeneratedScript | null>(null);
  const [lastMeta, setLastMeta] = useState<
    Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>
  >({
    topic: '',
    platform: 'tiktok',
    duration: '30s',
    format: 'talking_head',
    tone: 'educativo',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topicError, setTopicError] = useState<string | null>(null);
  const [variationIndex, setVariationIndex] = useState(0);

  const [history, setHistory] = useState<ScriptHistoryItem[]>(() => loadSessionHistory());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  const topicInputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [history]);

  const requestScript = async (
    overrideTopic?: string,
    nextVariationIndex = 0
  ) => {
    const activeTopic = (overrideTopic ?? topic).trim();

    if (activeTopic.length < 3) {
      setTopicError('Escribe el tema de tu video (mínimo 3 caracteres) para generar el guión.');
      topicInputRef.current?.focus();
      return;
    }

    setTopicError(null);
    setError(null);
    setIsLoading(true);

    const requestBody: ScriptGenerationRequest = {
      topic: activeTopic,
      platform,
      duration,
      format,
      tone,
      variationIndex: nextVariationIndex,
    };

    setLastMeta({
      topic: activeTopic,
      platform,
      duration,
      format,
      tone,
    });

    try {
      const res = await fetch('/api/scripts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const data = (await res.json()) as { script?: GeneratedScript; error?: string };

      if (!res.ok || !data.script) {
        throw new Error(
          data.error || 'No se pudo generar el guión en este momento. Intenta de nuevo.'
        );
      }

      const newItem: ScriptHistoryItem = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        meta: {
          topic: activeTopic,
          platform,
          duration,
          format,
          tone,
        },
        script: data.script,
        variationIndex: nextVariationIndex,
      };

      setScript(data.script);
      setVariationIndex(nextVariationIndex);
      setActiveHistoryId(newItem.id);
      setHistory((prev) => [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS));
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Error de conexión con el servidor. Verifica tu red e intenta de nuevo.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopicChange = (value: string) => {
    setTopic(value);
    if (topicError && value.trim().length >= 3) {
      setTopicError(null);
    }
  };

  const handleNewScript = () => {
    setTopic('');
    setTopicError(null);
    setError(null);
    setScript(null);
    setActiveHistoryId(null);
    setVariationIndex(0);
    topicInputRef.current?.focus();
  };

  const handleQuickStart = () => {
    const sample = SAMPLE_TOPICS[0];
    setTopic(sample);
    void requestScript(sample, 0);
  };

  const handleRegenerate = () => {
    void requestScript(undefined, variationIndex + 1);
  };

  const handleSelectHistoryItem = (item: ScriptHistoryItem) => {
    setTopic(item.meta.topic);
    setPlatform(item.meta.platform);
    setDuration(item.meta.duration);
    setFormat(item.meta.format);
    setTone(item.meta.tone ?? null);
    setLastMeta(item.meta);
    setScript(item.script);
    setVariationIndex(item.variationIndex);
    setActiveHistoryId(item.id);
    setTopicError(null);
    setError(null);
    setIsHistoryOpen(false);
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeHistoryId === id) {
      setActiveHistoryId(null);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveHistoryId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 dark:bg-[#09090B] dark:text-zinc-100 transition-colors">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-zinc-200 dark:border-zinc-800/80 bg-white/90 dark:bg-[#09090B]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <a
            href="#estudio"
            className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 whitespace-nowrap shrink-0"
          >
            ScriptFlow
          </a>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <a
              href="#estudio"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Estudio
            </a>
            <a
              href="#reglas-plataforma"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Redes Sociales
            </a>
            <a
              href="#ritmo-palabras"
              className="hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors whitespace-nowrap shrink-0"
            >
              Ritmo 140 PPM
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewScript}
              className="rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Nuevo Guión
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main id="estudio" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        {/* Workspace Header + Integrated Theme Toggle */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 [text-wrap:balance]">
              Guiones listos para grabar, calibrados por plataforma
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
              Genera bloques cronometrados con indicaciones de audio, cámara y texto en pantalla para cada red social.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Historial</span>
              {history.length > 0 && (
                <span className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 tabular-nums">
                  ({history.length})
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              {isDark ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
                  <span>Modo Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>Modo Oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <ControlPanel
              topic={topic}
              onTopicChange={handleTopicChange}
              platform={platform}
              onPlatformChange={setPlatform}
              duration={duration}
              onDurationChange={setDuration}
              format={format}
              onFormatChange={setFormat}
              tone={tone}
              onToneChange={setTone}
              onSubmit={() => void requestScript(undefined, 0)}
              isLoading={isLoading}
              topicError={topicError}
              topicInputRef={topicInputRef}
            />
          </div>

          <div className="lg:col-span-7">
            <ScriptViewer
              script={script}
              meta={lastMeta}
              isLoading={isLoading}
              error={error}
              onRegenerate={handleRegenerate}
              onQuickStart={handleQuickStart}
            />
          </div>
        </div>

        {/* Reference Sections for Nav Anchors */}
        <section
          id="reglas-plataforma"
          className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800/80"
        >
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-4">
            Reglas de retención por plataforma
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {PLATFORM_OPTIONS.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4"
              >
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.label}
                </div>
                <div className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 tabular-nums">
                  {item.aspectHint}
                </div>
                <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.algorithmFocus}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="ritmo-palabras"
          className="mt-10 pt-8 border-t border-zinc-200 dark:border-zinc-800/80"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              Referencia de duración a 140 palabras por minuto
            </h2>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Calibración automática de lectura natural
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {DURATION_OPTIONS.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4"
              >
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-base font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {item.approxWords} palabras
                </div>
                <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.blockGuidance}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 dark:border-zinc-800/80 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
          <span>ScriptFlow — Generador de guiones audiovisuales</span>
          <span>Ritmo calibrado a 140 ppm</span>
        </div>
      </footer>

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        items={history}
        activeId={activeHistoryId}
        onSelect={handleSelectHistoryItem}
        onDelete={handleDeleteHistoryItem}
        onClearAll={handleClearHistory}
      />
    </div>
  );
}
