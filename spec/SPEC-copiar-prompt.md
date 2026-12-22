# Spec: Modo "Copiar prompt" con guías por modelo — V1

Estado: aprobada (2026-12-22)

## Objetivo

ScriptFlow hoy genera cada guion llamando siempre al mismo modelo de Gemini por API (`gemini-4-hydrogen`, en `server.ts`). El usuario tiene acceso a Claude Pro, ChatGPT gratuito y Gemini para estudiantes, pero solo como suscripciones de chat, sin clave de API salvo la de Gemini. Quiere elegir en cada proyecto la IA que mejor escriba, sin pagar APIs.

Esta versión añade un modo manual:

1. El usuario elige el **modelo destino** (Claude, ChatGPT o Gemini) antes de generar.
2. ScriptFlow construye un prompt **adaptado a ese modelo**. Lleva las mismas reglas de guion de hoy y pide la respuesta en el formato JSON exacto que la app ya sabe mostrar.
3. El usuario copia el prompt, lo pega en el chat de esa IA y pega la respuesta de vuelta en ScriptFlow.
4. ScriptFlow lee el JSON **sin usar IA**. Solo si viene roto, recurre a Gemini para estructurarlo.
5. El guion se muestra, se guarda en el historial con el modelo que lo escribió y se exporta igual que uno generado.

La adaptación por modelo sale de unas **guías por modelo**. Gemini las investiga con Google Search y se guardan en el servidor. Se refrescan solas cuando tienen más de 7 días, así que generar un prompt no gasta tokens.

### Historias de usuario

- Como creador, elijo "Claude" y obtengo un prompt listo para pegar en claude.ai, escrito con la estructura que mejor funciona en Claude.
- Como creador, pego la respuesta tal cual la copié del chat, con texto o bloques de código alrededor, y ScriptFlow la muestra como un guion normal.
- Como creador, veo en el historial qué IA escribió cada guion, para saber cuál me funciona mejor según el proyecto.
- Como creador, no tengo que acordarme de actualizar nada: las guías se renuevan solas.

## Supuestos

1. ScriptFlow se ejecuta en local (`npm run dev`) y para un solo usuario. No hay autenticación.
2. La clave `GEMINI_API_KEY` del `.env` es del nivel gratuito de Google AI Studio e incluye la herramienta de búsqueda en Google (`googleSearch`, disponible en `@google/genai` 2.x). La cuota gratuita da de sobra para unas 3 búsquedas por semana más los respaldos ocasionales.
3. Las guías y su historial se guardan como archivos JSON en el servidor (`data/`), no en una base de datos.
4. Los modelos destino de V1 son tres: `claude`, `chatgpt` y `gemini`. No se distinguen versiones (Sonnet frente a Opus, GPT-4o frente a otros).
5. El modo automático actual ("Gemini automático") sigue existiendo y es el predeterminado.

## Diseño funcional

### 1. Selector de modelo (ControlPanel)

Encima del botón de generar se añade un selector "Generar con" con cuatro opciones:

| Id | Etiqueta | Comportamiento |
|---|---|---|
| `gemini_api` | Gemini · automático | Igual que hoy (predeterminado) |
| `claude` | Claude · copiar prompt | Modo manual |
| `chatgpt` | ChatGPT · copiar prompt | Modo manual |
| `gemini` | Gemini · copiar prompt | Modo manual |

En modo manual, el botón principal pasa a llamarse **"Generar prompt"**.

### 2. Generar el prompt (servidor, 0 tokens)

`POST /api/prompts/build` recibe los mismos parámetros que `/api/scripts/generate` (tema, red, duración, formato, tono, variationIndex) más `target`. Devuelve:

```json
{ "prompt": "…texto listo para copiar…", "guideUpdatedAt": "2026-12-20T09:00:00Z", "guideSource": "research" }
```

`guideSource` vale `research` si la guía viene de una investigación o `default` si es la guía base.

El prompt se construye **rellenando la plantilla de la guía** del modelo con estos marcadores:

- `{{ROLE_AND_RULES}}`: el contenido actual de `buildSystemInstruction()`.
- `{{TASK}}`: el contenido actual de `buildUserPrompt()`, incluida la línea de variación.
- `{{OUTPUT_FORMAT}}`: la descripción del JSON esperado, generada a partir del mismo esquema que hoy usa `scriptResponseSchema`. Hay una sola fuente para el esquema y no se duplica a mano.
- `{{OUTPUT_RULES}}`: "Responde únicamente con el JSON, sin texto antes ni después, en un único bloque de código".

`buildSystemInstruction()` y `buildUserPrompt()` se mueven a un módulo compartido. El modo automático y el manual usan exactamente las mismas reglas de guion.

### 3. Pantalla del prompt (ScriptViewer)

En lugar del guion se muestran:

- El prompt en un área de solo lectura, con un botón **"Copiar"** que confirma visualmente la copia.
- Una línea discreta con el origen de la guía: "Guía de Claude actualizada el 20/12/2026", o "Guía base (sin investigar aún)".
- Un área **"Pega aquí la respuesta"** y un botón **"Importar guion"**.

"Variación" en modo manual genera un prompt nuevo con `variationIndex + 1` para el mismo modelo destino.

### 4. Importar la respuesta

Primero se intenta en el cliente, sin IA, con una función pura `parseScriptResponse(text)` que:

1. Quita las marcas de bloque de código (` ```json … ``` `) si existen.
2. Si sigue sin poder leerse, toma el texto desde la primera `{` hasta su `}` de cierre correspondiente.
3. Hace `JSON.parse` y valida la forma contra `GeneratedScript`: campos obligatorios presentes, tipos correctos y `development` como lista no vacía.
4. Recalcula `technicalSummary.estimatedWords` con el conteo real de palabras habladas. Es la misma lógica que hoy tiene `countSpokenWords` en el servidor, que pasa a un módulo compartido.

Si falla, se recurre a Gemini: `POST /api/scripts/structure` con `{ rawText }` llama a Gemini con el mismo `responseSchema` de hoy. La instrucción le pide **conservar literalmente el texto de audio** y solo reorganizarlo. El resultado pasa por el mismo validador. En la interfaz se ve "Reparando formato con Gemini…".

Si también falla, se muestra un error claro y el texto pegado no se borra.

### 5. Historial

El historial pasa de `sessionStorage` a **`localStorage`** (clave `scriptflow_history`), con un máximo de 100 elementos, para que se conserve entre sesiones y permita comparar modelos con el tiempo. La primera vez que se carga, se migra lo que haya en `sessionStorage` (`scriptflow_session_history`).

`ScriptHistoryItem` gana un campo `author` con uno de estos valores: `gemini_api`, `claude`, `chatgpt` o `gemini`.

- Los elementos antiguos sin `author` se muestran como "Gemini · automático".
- Si un guion importado se estructuró con el respaldo de Gemini, conserva como autor el modelo elegido y se marca con `repairedByGemini: true` para que quede constancia.
- HistoryDrawer muestra el autor como una etiqueta en cada elemento. El buscador del historial también filtra por autor.

La exportación a Word y a TXT no cambia: reciben un `GeneratedScript` igual que hoy. El autor se añade a los metadatos exportados.

### 6. Guías por modelo

**Archivos:**

```
server/promptGuides/defaults/{claude,chatgpt,gemini}.json   → guías base, versionadas en git, escritas a mano
data/prompt-guides/{claude,chatgpt,gemini}.json             → guía vigente investigada (en .gitignore)
data/prompt-guides/{model}.previous.json                    → versión anterior, por si la nueva sale peor
```

**Formato de una guía:**

```json
{
  "model": "claude",
  "updatedAt": "2026-12-20T09:00:00Z",
  "source": "research",
  "notes": "Resumen en markdown de las buenas prácticas encontradas…",
  "template": "<role>\n{{ROLE_AND_RULES}}\n</role>\n<task>\n{{TASK}}\n</task>\n…",
  "sources": [{ "title": "…", "url": "https://…" }]
}
```

**Investigación (`refreshGuide(model)`):**

1. Una llamada a Gemini con la herramienta `googleSearch` pide buenas prácticas actuales para estructurar prompts en ese modelo, aplicadas a escribir guiones con salida JSON. Devuelve `notes` y una `template` con los cuatro marcadores.
2. Las fuentes (`sources`) se toman de los metadatos de búsqueda que devuelve Gemini (`groundingMetadata`).
3. **Validación antes de guardar:** la plantilla debe contener cada marcador exactamente una vez y medir menos de 8 000 caracteres. Si no pasa, se descarta y se mantiene la guía vigente.
4. Al guardar, la guía vigente pasa a `.previous.json`. La escritura es atómica: primero se escribe un archivo temporal y luego se renombra.

**Calendario:**

- Al arrancar el servidor, y después cada 24 h, se comprueba cada modelo y se investiga si su guía tiene más de 7 días o no existe.
- Las investigaciones se hacen de una en una y nunca bloquean el arranque ni las peticiones.
- Si una falla (cuota, red, clave), se registra en consola y se reintenta en la siguiente comprobación diaria. Mientras tanto se usa la guía vigente o la base.
- No hay botón manual en V1. Para forzar una investigación basta con borrar el archivo de `data/prompt-guides/` y reiniciar.

**Consulta:** `GET /api/prompts/guides` devuelve, por modelo, `updatedAt`, `source` y el número de fuentes. Así la interfaz puede mostrar la línea de origen.

## Tech Stack

- Node 26, Express 4, `tsx` (servidor en `server.ts`).
- React 19, Vite 8, Tailwind 4, `lucide-react`, `motion` (cliente en `src/`).
- `@google/genai` 2.x para Gemini: generación, búsqueda en Google y respaldo.
- TypeScript 7 (`npm run lint` = `tsc --noEmit`).
- No se añaden dependencias.

## Commands

```
Instalar:  npm install --legacy-peer-deps
Dev:       npm run dev                       # http://localhost:3000
Lint:      npm run lint
Build:     npm run build
Tests:     node --import tsx --test tests/   # test runner nativo de Node, sin dependencias nuevas
```

## Project Structure

```
server.ts                         → rutas Express (se añaden /api/prompts/build, /api/prompts/guides, /api/scripts/structure)
server/promptBuilder.ts           → reglas de guion compartidas, esquema a texto, relleno de plantillas
server/promptGuides/store.ts      → leer, validar y guardar guías (escritura atómica, .previous)
server/promptGuides/refresh.ts    → investigación con googleSearch y planificador de 7 días / 24 h
server/promptGuides/defaults/     → guías base versionadas
src/types/script.ts               → tipos ScriptTarget y PromptGuide, campo author en el historial
src/utils/parseScriptResponse.ts  → parser y validador tolerante (puro, compartido)
src/utils/scriptStats.ts          → countSpokenWords (movido desde server.ts)
src/components/PromptPanel.tsx    → prompt, botón copiar, área de pegar, importar
tests/                            → tests unitarios de las funciones puras
data/                             → guías investigadas (gitignored)
```

## Code Style

Se sigue el estilo del repo: TypeScript estricto, funciones con nombre en inglés, textos de interfaz en español, componentes de función con props tipadas y Tailwind con soporte de modo oscuro (`dark:`). Ejemplo de función pura esperada:

```ts
export type ParseResult =
  | { ok: true; script: GeneratedScript }
  | { ok: false; reason: 'NO_JSON' | 'INVALID_JSON' | 'INVALID_SHAPE'; detail?: string };

export function parseScriptResponse(raw: string): ParseResult {
  const candidate = extractJsonCandidate(raw);
  if (!candidate) return { ok: false, reason: 'NO_JSON' };
  // …
}
```

Los errores que ve el usuario siguen el patrón actual: mensajes en español y concretos, con el código HTTP adecuado.

## Testing Strategy

No hay tests en el repo. Se añaden tests unitarios con el runner nativo de Node (`node:test`), sin dependencias nuevas, para las funciones puras:

- `parseScriptResponse`: JSON limpio; JSON dentro de ` ```json `; texto antes y después; JSON truncado; campos que faltan; `development` vacío; recálculo de `estimatedWords`.
- `fillTemplate`: sustituye los cuatro marcadores; rechaza plantillas con marcadores ausentes o duplicados.
- `isGuideStale`: guía de 6 días (no caducada), de 8 días (caducada) e inexistente (caducada).
- `validateGuide`: plantilla demasiado larga o `model` incorrecto.

Las llamadas a Gemini (investigación y respaldo) se verifican a mano, con la lista de comprobación de los criterios de éxito.

## Boundaries

- **Siempre:** usar las mismas reglas de guion en el modo automático y el manual; validar cualquier JSON (pegado, del respaldo o de una guía) antes de usarlo; mantener la guía vigente si una investigación falla; ejecutar `npm run lint` y los tests antes de dar una tarea por terminada.
- **Preguntar antes:** añadir dependencias; cambiar el modelo de Gemini de `gemini-4-hydrogen`; tocar el flujo del modo automático más allá de mover funciones a módulos compartidos.
- **Nunca:** enviar la clave de Gemini al cliente ni incluirla en un prompt; subir `.env` o `data/` a git; romper el modo automático actual; reescribir el texto de audio de un guion pegado (el respaldo solo reorganiza).

## Success Criteria

1. Con "Claude · copiar prompt" seleccionado, "Generar prompt" muestra en menos de 1 s un prompt que contiene el tema, la red, la duración, el formato, el tono y la descripción del JSON, y **no hace ninguna llamada a Gemini**. Se comprueba en el log del servidor.
2. Los prompts de Claude, ChatGPT y Gemini para los mismos parámetros son distintos entre sí, porque cada uno usa su plantilla.
3. Pegar una respuesta real de claude.ai, de chatgpt.com y de gemini.google.com (copiada tal cual, con su bloque de código) se importa sin llamar al respaldo en al menos 2 de 3 casos por modelo, en una prueba manual con 3 temas.
4. Pegar un JSON roto a propósito (sin la última llave, por ejemplo) activa el respaldo y muestra el guion, con el texto de audio idéntico al pegado.
5. Pegar texto sin ningún JSON muestra un error en español y conserva el texto en el área de pegar.
6. El historial sobrevive a cerrar y reabrir el navegador y muestra la etiqueta del autor en cada elemento, los elementos antiguos aparecen como "Gemini · automático" y la búsqueda por "claude" filtra correctamente.
7. Un guion importado se exporta a Word y a TXT igual que uno generado e incluye el autor.
8. Arrancar sin `data/prompt-guides/` lanza las tres investigaciones en segundo plano: el servidor responde de inmediato y en unos minutos existen los tres archivos con `source: "research"` y al menos una fuente cada uno.
9. Con guías de menos de 7 días, reiniciar el servidor no lanza ninguna investigación. Con una guía modificada a mano a 8 días, sí se lanza para ese modelo.
10. Con una clave de Gemini inválida, el modo manual sigue funcionando con las guías vigentes o las base, y el error de investigación aparece solo en la consola.
11. El modo automático genera guiones exactamente como antes.
12. `npm run lint` y `node --import tsx --test tests/` pasan.

## Out of Scope (Deferred)

- Conectar las APIs de OpenAI y Anthropic para generar automáticamente (fase 2). Requiere hacer antes una estimación de costes.
- Estimar el coste por guion de cada API (va con la fase 2).
- Puntuar o comparar guiones entre modelos: el autor en el historial es el primer paso.
- Que la app elija el modelo automáticamente según el proyecto: necesita datos de comparación previos.
- Una pantalla para ver o editar las guías: en V1 las guías son archivos JSON legibles.
- Un botón para forzar la investigación: en V1 basta con borrar el archivo y reiniciar.
- Distinguir versiones de modelo (Sonnet frente a Opus, etc.).

## Decisiones

- Historial en `localStorage` (máximo 100 elementos, con migración desde `sessionStorage`). Decidido el 2026-12-22.
- `package-lock.json` y `data/` van al `.gitignore`. Decidido el 2026-12-22.

## Open Questions

1. **Volumen de la investigación.** Se mantiene una búsqueda por modelo y semana (3 en total). Si la cuota gratuita de búsqueda en Google se queda corta, se revisará: espaciarla a 14 días o hacer una sola llamada para los tres modelos.
