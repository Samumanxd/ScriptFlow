import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ScriptGenerationRequest } from '../src/types/script.ts';
import { buildSystemInstruction, buildUserPrompt } from '../server/promptBuilder.ts';

const base: ScriptGenerationRequest = {
  topic: '  3 errores al invertir  ',
  platform: 'tiktok',
  duration: '30s',
  format: 'talking_head',
  tone: 'educativo',
};

test('incluye tema, red, duración, formato y tono', () => {
  const { prompt } = buildUserPrompt(base);
  assert.match(prompt, /Tema del video: "3 errores al invertir"/);
  assert.match(prompt, /TikTok/);
  assert.match(prompt, /30 segundos/);
  assert.match(prompt, /aproximadamente 75 palabras/);
  assert.match(prompt, /Hablando a cámara/);
  assert.match(prompt, /Educativo/);
});

test('sin variación no añade la línea de variación ni semilla', () => {
  const { prompt, seed } = buildUserPrompt({ ...base, variationIndex: 0 });
  assert.doesNotMatch(prompt, /Variación solicitada/);
  assert.equal(seed, undefined);
});

test('con variación añade la línea y una semilla determinista', () => {
  const { prompt, seed } = buildUserPrompt({ ...base, variationIndex: 2 });
  assert.match(prompt, /Variación solicitada \(#2\)/);
  assert.equal(seed, 1000 + 2 * 73);
});

test('sin tono usa el tono equilibrado por defecto', () => {
  const { prompt } = buildUserPrompt({ ...base, tone: null });
  assert.match(prompt, /Natural y equilibrado/);
});

test('rechaza parámetros inválidos', () => {
  assert.throws(
    () => buildUserPrompt({ ...base, platform: 'myspace' as ScriptGenerationRequest['platform'] }),
    /INVALID_PARAMETERS/
  );
});

test('las reglas de sistema fijan el ritmo de 140 palabras por minuto', () => {
  assert.match(buildSystemInstruction(), /140 palabras por minuto/);
});
