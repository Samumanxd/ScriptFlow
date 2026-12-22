import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
  type GeneratedScript,
  type ScriptGenerationRequest,
} from '../types/script';

export function formatScriptToPlainText(
  script: GeneratedScript,
  meta: Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>
): string {
  const platformLabel =
    PLATFORM_OPTIONS.find((p) => p.id === meta.platform)?.label ?? meta.platform;
  const durationLabel =
    DURATION_OPTIONS.find((d) => d.id === meta.duration)?.label ?? meta.duration;
  const formatLabel =
    FORMAT_OPTIONS.find((f) => f.id === meta.format)?.label ?? meta.format;
  const toneLabel = meta.tone
    ? TONE_OPTIONS.find((t) => t.id === meta.tone)?.label ?? meta.tone
    : 'Equilibrado';

  const lines: string[] = [
    `SCRIPTFLOW — GUIÓN DE VIDEO`,
    `============================================================`,
    `Título: ${script.title}`,
    `Tema: ${meta.topic}`,
    `Red Social: ${platformLabel}`,
    `Duración objetivo: ${durationLabel}`,
    `Formato: ${formatLabel}`,
    `Tono: ${toneLabel}`,
    ``,
    `1. RESUMEN TÉCNICO`,
    `------------------------------------------------------------`,
    `• Palabras habladas: ${script.technicalSummary.estimatedWords} palabras`,
    `• Duración estimada: ${script.technicalSummary.estimatedDuration}`,
    `• Ritmo sugerido: ${script.technicalSummary.suggestedPacing}`,
    `• Música y edición: ${script.technicalSummary.musicAndEditing}`,
    `• Enfoque de plataforma: ${script.technicalSummary.platformAdaptation}`,
    ``,
    `2. HOOK / GANCHO (${script.hook.timeRange})`,
    `------------------------------------------------------------`,
    `🎙️ Lo que se dice (Audio):`,
    `${script.hook.audio}`,
    ``,
    `🎬 Lo que se ve (Cámara / B-Roll):`,
    `${script.hook.visual}`,
    ``,
    `📱 Texto en pantalla:`,
    `${script.hook.onScreenText}`,
    ``,
    `3. DESARROLLO`,
    `------------------------------------------------------------`,
  ];

  script.development.forEach((block, index) => {
    lines.push(`[${block.timeRange}] ${index + 1}. ${block.sectionTitle}`);
    lines.push(`🎙️ Audio: ${block.audio}`);
    lines.push(`🎬 Visual: ${block.visual}`);
    lines.push(`📱 En pantalla: ${block.onScreenText}`);
    lines.push(``);
  });

  lines.push(`4. CIERRE Y CTA (${script.closing.timeRange})`);
  lines.push(`------------------------------------------------------------`);
  lines.push(`🎙️ Lo que se dice (Audio):`);
  lines.push(`${script.closing.audio}`);
  lines.push(``);
  lines.push(`🎬 Lo que se ve (Cámara / B-Roll):`);
  lines.push(`${script.closing.visual}`);
  lines.push(``);
  lines.push(`📱 Texto en pantalla:`);
  lines.push(`${script.closing.onScreenText}`);
  lines.push(``);
  lines.push(`Estrategia de CTA: ${script.closing.ctaStrategy}`);
  lines.push(`============================================================`);

  return lines.join('\n');
}

export function downloadScriptTxt(
  script: GeneratedScript,
  meta: Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>
): void {
  const textContent = formatScriptToPlainText(script, meta);
  const slug = script.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

  const filename = `scriptflow-${slug || 'guion'}.txt`;
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
