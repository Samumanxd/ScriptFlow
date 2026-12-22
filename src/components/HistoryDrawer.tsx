import { useEffect, useState } from 'react';
import { Clock, RotateCcw, Search, Trash2, X } from 'lucide-react';
import {
  DURATION_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
  type ScriptHistoryItem,
} from '../types/script';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ScriptHistoryItem[];
  activeId: string | null;
  onSelect: (item: ScriptHistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function HistoryDrawer({
  isOpen,
  onClose,
  items,
  activeId,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryDrawerProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const normalizedQuery = query.trim().toLowerCase();
  const filteredItems = normalizedQuery
    ? items.filter((item) => {
        const title = item.script.title.toLowerCase();
        const topic = item.meta.topic.toLowerCase();
        const platform =
          PLATFORM_OPTIONS.find((p) => p.id === item.meta.platform)?.label.toLowerCase() ?? '';
        return (
          title.includes(normalizedQuery) ||
          topic.includes(normalizedQuery) ||
          platform.includes(normalizedQuery)
        );
      })
    : items;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#111114] border-l border-zinc-200 dark:border-zinc-800 flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="min-w-0">
            <h2
              id="history-drawer-title"
              className="font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              Historial de la sesión
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
              {items.length === 0
                ? 'Sin guiones guardados'
                : `${items.length} ${items.length === 1 ? 'guión guardado' : 'guiones guardados'}`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="rounded-lg px-2.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Limpiar todo
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar historial"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Filter Search */}
        {items.length > 0 && (
          <div className="px-5 py-3 border-b border-zinc-200 dark:border-zinc-800/80">
            <div className="relative">
              <Search
                className="w-4 h-4 text-zinc-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por título, tema o red social..."
                aria-label="Buscar en el historial"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/70 pl-9 pr-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 min-h-[40px]"
              />
            </div>
          </div>
        )}

        {/* History Items */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-12">
              <div className="w-11 h-11 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 flex items-center justify-center text-zinc-400 dark:text-zinc-500 mb-3">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Aún no hay guiones en esta sesión
              </h3>
              <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                Cada guión que generes o regeneres se guardará aquí automáticamente para que puedas recuperarlo en un clic.
              </p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-12 px-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                No hay coincidencias para “{query}”.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <ul className="space-y-3" aria-label="Lista de guiones generados">
              {filteredItems.map((item) => {
                const isActive = item.id === activeId;
                const platformLabel =
                  PLATFORM_OPTIONS.find((p) => p.id === item.meta.platform)?.shortLabel ??
                  item.meta.platform;
                const durationLabel =
                  DURATION_OPTIONS.find((d) => d.id === item.meta.duration)?.label ??
                  item.meta.duration;
                const toneLabel = item.meta.tone
                  ? TONE_OPTIONS.find((t) => t.id === item.meta.tone)?.label
                  : null;
                const words = item.script.technicalSummary.estimatedWords;

                return (
                  <li key={item.id}>
                    <div
                      className={`rounded-lg border p-3.5 transition-colors ${
                        isActive
                          ? 'border-indigo-500/60 bg-indigo-500/[0.07] dark:bg-indigo-500/[0.1]'
                          : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="text-left min-w-0 flex-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
                        >
                          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-1">
                            <span className="font-mono tabular-nums">
                              {formatTime(item.createdAt)}
                            </span>
                            {isActive && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                                  Activo en visor
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2">
                            {item.script.title}
                          </h3>
                          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 truncate">
                            Tema: {item.meta.topic}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          aria-label={`Eliminar "${item.script.title}" del historial`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 min-w-0">
                          <span>{platformLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{durationLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{words} pal.</span>
                          {toneLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{toneLabel}</span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelect(item)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 dark:hover:text-indigo-300 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded px-1.5 py-1"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Recuperar</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
