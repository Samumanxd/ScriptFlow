import type { GeneratedScript } from '../types/script.ts';

export function countSpokenWords(script: GeneratedScript): number {
  const segments = [
    script.hook?.audio ?? '',
    ...(script.development ?? []).map((block) => block.audio ?? ''),
    script.closing?.audio ?? '',
  ];
  const combined = segments.join(' ').trim();
  if (!combined) return 0;
  return combined.split(/\s+/).filter(Boolean).length;
}
