import { Type } from '@google/genai';
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
  type ScriptGenerationRequest,
} from '../src/types/script.ts';

export function buildSystemInstruction(): string {
  return [
    'Eres un director creativo y guionista experto en retención de audiencia, narrativa audiovisual y algoritmos de redes sociales.',
    'Tu misión es crear guiones listos para grabar con precisión matemática en su duración y alta calidad de producción.',
    'Reglas obligatorias:',
    '1. Calcula estrictamente la longitud del texto hablado (la suma de todos los campos "audio": Hook + Desarrollo + Cierre) basándote en un ritmo natural de 140 palabras por minuto según la duración solicitada.',
    '2. Adapta el ritmo, la estructura de retención y el Call to Action (CTA) estrictamente a la red social seleccionada:',
    '   - TikTok: gancho agresivo en los primeros 1.5 segundos (00:00 - 00:02), frases cortas de alto impacto, cambios visuales cada 2-3 segundos y CTA enfocado en generar comentarios o debate.',
    '   - Instagram Reels: apertura visual estética y clara, información práctica fácil de digerir y CTA enfocado en guardar el video o compartirlo.',
    '   - YouTube Shorts: entrada directa sin saludos ni rodeos, tensión continua hasta el último segundo (idealmente conectando el cierre con el inicio) y CTA sutil a suscribirse o comentar.',
    '   - YouTube (Video Largo): gancho con promesa de valor concreta, mapa rápido del video, desarrollo por bloques con micro-recompensas de retención y CTA orgánico a suscripción o siguiente video.',
    '   - LinkedIn: enfoque de valor profesional, insights accionables o casos reales sin sensacionalismo vacío, y CTA que invite a una reflexión o conversación profesional.',
    '3. Adapta todas las indicaciones técnicas de "visual" (Lo que se ve) y "onScreenText" (Texto en pantalla) al formato elegido:',
    '   - Si es "Voz en off + B-Roll", separa con precisión quirúrgica qué se escucha en off y qué planos B-Roll exactos, transiciones o gráficos se muestran en pantalla.',
    '   - Si es "Hablando a cámara", indica encuadres (plano medio, primer plano, zoom-in), lenguaje corporal y cortes de ritmo.',
    '   - Si es "Tutorial / Paso a paso", especifica demostraciones, capturas, señalamientos en pantalla y pasos numerados.',
    '   - Si es "Storytelling", construye conflicto, desarrollo emocional/tensión y aprendizaje accionable.',
    '   - Si es "Mito vs. Realidad / Lista Top 3", contrasta creencias erróneas con datos claros o enumera puntos memorables.',
    '4. El campo "audio" debe contener ÚNICAMENTE el texto exacto que dirá el locutor o creador (sin acotaciones entre corchetes dentro del audio), listo para leer en teleprompter.',
    '5. Responde siempre en español natural, directo y profesional según el tono seleccionado, salvo que el tema venga redactado explícitamente en otro idioma.',
  ].join('\n');
}

export function buildUserPrompt(payload: ScriptGenerationRequest): {
  prompt: string;
  seed?: number;
} {
  const platform = PLATFORM_OPTIONS.find((p) => p.id === payload.platform);
  const duration = DURATION_OPTIONS.find((d) => d.id === payload.duration);
  const format = FORMAT_OPTIONS.find((f) => f.id === payload.format);
  const tone = payload.tone
    ? TONE_OPTIONS.find((t) => t.id === payload.tone)
    : null;

  if (!platform || !duration || !format) {
    throw new Error('INVALID_PARAMETERS');
  }

  const variationLine =
    payload.variationIndex && payload.variationIndex > 0
      ? `\nVariación solicitada (#${payload.variationIndex}): Propón un ángulo creativo diferente, un gancho distinto y ejemplos frescos respecto a versiones previas manteniendo exactamente los mismos parámetros.`
      : '';

  const toneLine = tone
    ? `${tone.label} (${tone.description})`
    : 'Natural y equilibrado para la plataforma seleccionada';

  const prompt = [
    `Genera un guión completo y listo para grabar con las siguientes especificaciones:`,
    `- Tema del video: "${payload.topic.trim()}"`,
    `- Red social objetivo: ${platform.label} (${platform.aspectHint}). Enfoque algorítmico: ${platform.algorithmFocus}`,
    `- Duración exacta objetivo: ${duration.label}. Meta estricta de palabras habladas totales (sumando Hook + Desarrollo + Cierre): aproximadamente ${duration.approxWords} palabras (calculado a 140 palabras/minuto).`,
    `- Estructura de bloques de desarrollo: ${duration.blockGuidance}`,
    `- Formato audiovisual: ${format.label} — ${format.description}`,
    `- Tono del guión: ${toneLine}`,
    variationLine,
    `\nAsegúrate de que las marcas de tiempo (timeRange) sean coherentes y continuas desde 00:00 hasta cubrir la duración elegida (${duration.label}), sin saltos ni solapamientos.`,
  ].join('\n');

  const seed =
    payload.variationIndex && payload.variationIndex > 0
      ? 1000 + payload.variationIndex * 73
      : undefined;

  return { prompt, seed };
}

export const scriptResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: 'Título atractivo y conciso sugerido para el video.',
    },
    technicalSummary: {
      type: Type.OBJECT,
      properties: {
        estimatedWords: {
          type: Type.INTEGER,
          description: 'Cantidad total estimada de palabras habladas.',
        },
        estimatedDuration: {
          type: Type.STRING,
          description: 'Duración total formateada (ej. "00:30" o "4 min 00 s").',
        },
        suggestedPacing: {
          type: Type.STRING,
          description: 'Indicaciones de ritmo de voz, energía y velocidad de lectura.',
        },
        musicAndEditing: {
          type: Type.STRING,
          description: 'Recomendación de música de fondo, efectos sonoros y frecuencia de cortes.',
        },
        platformAdaptation: {
          type: Type.STRING,
          description: 'Resumen de cómo se optimizó el guión para el algoritmo de la red elegida.',
        },
      },
      required: [
        'estimatedWords',
        'estimatedDuration',
        'suggestedPacing',
        'musicAndEditing',
        'platformAdaptation',
      ],
    },
    hook: {
      type: Type.OBJECT,
      properties: {
        timeRange: {
          type: Type.STRING,
          description: 'Marca de tiempo del gancho (ej. "00:00 - 00:03" o "00:00 - 00:02").',
        },
        audio: {
          type: Type.STRING,
          description: 'Frase inicial disruptiva hablada, lista para leer.',
        },
        visual: {
          type: Type.STRING,
          description: 'Indicación visual precisa de cámara, acción o B-Roll.',
        },
        onScreenText: {
          type: Type.STRING,
          description: 'Texto o titular clave superpuesto en pantalla.',
        },
      },
      required: ['timeRange', 'audio', 'visual', 'onScreenText'],
    },
    development: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          timeRange: {
            type: Type.STRING,
            description: 'Marca de tiempo del bloque (ej. "00:03 - 00:15").',
          },
          sectionTitle: {
            type: Type.STRING,
            description: 'Nombre breve del bloque o punto clave.',
          },
          audio: {
            type: Type.STRING,
            description: 'Lo que se dice exactamente en este bloque.',
          },
          visual: {
            type: Type.STRING,
            description: 'Lo que se ve en cámara o B-Roll durante este bloque.',
          },
          onScreenText: {
            type: Type.STRING,
            description: 'Subtítulos destacados o textos clave en pantalla.',
          },
        },
        required: ['timeRange', 'sectionTitle', 'audio', 'visual', 'onScreenText'],
      },
    },
    closing: {
      type: Type.OBJECT,
      properties: {
        timeRange: {
          type: Type.STRING,
          description: 'Marca de tiempo final de cierre y CTA.',
        },
        audio: {
          type: Type.STRING,
          description: 'Frase final y llamado a la acción optimizado para la plataforma.',
        },
        visual: {
          type: Type.STRING,
          description: 'Indicación visual de cierre.',
        },
        onScreenText: {
          type: Type.STRING,
          description: 'Texto en pantalla para reforzar el CTA.',
        },
        ctaStrategy: {
          type: Type.STRING,
          description: 'Breve explicación de por qué este CTA impulsa la métrica clave en la red elegida.',
        },
      },
      required: ['timeRange', 'audio', 'visual', 'onScreenText', 'ctaStrategy'],
    },
  },
  required: ['title', 'technicalSummary', 'hook', 'development', 'closing'],
};
