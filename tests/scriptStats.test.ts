import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { GeneratedScript } from '../src/types/script.ts';
import { countSpokenWords } from '../src/utils/scriptStats.ts';

function makeScript(hook: string, blocks: string[], closing: string): GeneratedScript {
  return {
    title: 'Título',
    technicalSummary: {
      estimatedWords: 0,
      estimatedDuration: '00:30',
      suggestedPacing: '',
      musicAndEditing: '',
      platformAdaptation: '',
    },
    hook: { timeRange: '00:00 - 00:03', audio: hook, visual: '', onScreenText: '' },
    development: blocks.map((audio, i) => ({
      timeRange: `00:0${i + 3} - 00:0${i + 4}`,
      sectionTitle: `Bloque ${i + 1}`,
      audio,
      visual: '',
      onScreenText: '',
    })),
    closing: {
      timeRange: '00:25 - 00:30',
      audio: closing,
      visual: '',
      onScreenText: '',
      ctaStrategy: '',
    },
  };
}

test('cuenta 0 palabras en un guion sin audio', () => {
  assert.equal(countSpokenWords(makeScript('', [], '')), 0);
});

test('suma las palabras de hook, desarrollo y cierre', () => {
  const script = makeScript('Hola a todos', ['esto es un bloque', 'y otro'], 'Comenta abajo');
  assert.equal(countSpokenWords(script), 3 + 4 + 2 + 2);
});

test('ignora espacios múltiples y saltos de línea', () => {
  const script = makeScript('  Hola   mundo \n', ['\tuno\n\ndos  '], '');
  assert.equal(countSpokenWords(script), 4);
});

test('tolera secciones ausentes en un JSON incompleto', () => {
  const partial = { hook: { audio: 'solo el gancho' } } as unknown as GeneratedScript;
  assert.equal(countSpokenWords(partial), 3);
});
