# Tareas: Modo "Copiar prompt"

Especificación: [spec/SPEC-copiar-prompt.md](../spec/SPEC-copiar-prompt.md) · Plan: [plan.md](plan.md)

Definición de terminado para todas las tareas: `npm run lint` y `npm test` pasan, el modo automático sigue funcionando y la tarea se ha comprobado como indica su apartado "Verificación".

---

## Fase 1: Base

## T1: Extraer las reglas de guion y el conteo de palabras a módulos compartidos

**Descripción:** mover `buildSystemInstruction`, `buildUserPrompt` y `scriptResponseSchema` de `server.ts` a `server/promptBuilder.ts`, y `countSpokenWords` a `src/utils/scriptStats.ts`, sin cambiar su comportamiento. Añadir el script `test` y los primeros tests.

**Criterios de aceptación:**
- [x] `server.ts` importa las funciones movidas; la ruta `/api/scripts/generate` no cambia
- [x] `package.json` tiene `"test": "node --import tsx --test tests/"`
- [x] Tests de `countSpokenWords` (guion vacío, normal, espacios múltiples) y de `buildUserPrompt` (incluye la línea de variación solo si `variationIndex > 0`)

**Verificación:**
- [x] `npm run lint` y `npm test` pasan
- [x] Manual: generar un guion en modo automático funciona igual que antes

**Dependencias:** ninguna

**Archivos:** `server.ts`, `server/promptBuilder.ts`, `src/utils/scriptStats.ts`, `tests/scriptStats.test.ts`, `tests/promptBuilder.test.ts`, `package.json`

**Tamaño:** S

---

## T2: Spike: búsqueda en Google con la clave y el modelo actuales

**Descripción:** script desechable en el scratchpad, fuera del repo, que llama a `gemini-4-hydrogen` con `tools: [{ googleSearch: {} }]` y pide buenas prácticas de prompts para Claude. Responde tres preguntas: ¿funciona con la clave gratuita?, ¿devuelve `groundingMetadata` con fuentes?, ¿se puede combinar con `responseSchema`?

**Criterios de aceptación:**
- [ ] Las tres respuestas quedan anotadas en `tasks/plan.md` (Riesgos)
- [ ] Si falla, queda identificado un modelo alternativo de Gemini que sí lo admita

**Verificación:**
- [ ] Manual: salida del script revisada; no queda ningún archivo nuevo en el repo

**Dependencias:** ninguna

**Archivos:** solo `tasks/plan.md` (anotación)

**Tamaño:** XS

---

### Checkpoint 1
- [ ] `npm run lint` y `npm test` pasan
- [ ] El modo automático genera igual que antes
- [ ] Decisión tomada sobre T9 según el spike

---

## Fase 2: Flujo copiar → pegar

## T3: Guías base y endpoint `POST /api/prompts/build`

**Descripción:** tipos `ScriptTarget` y `PromptGuide`; tres guías base escritas a mano (Claude con etiquetas XML, ChatGPT con secciones markdown y delimitadores, Gemini con instrucciones directas y el formato al final); `schemaToText` y `fillTemplate` en `promptBuilder`; lectura de guías (base, por ahora); endpoint que devuelve `{ prompt, guideUpdatedAt, guideSource }`.

**Criterios de aceptación:**
- [ ] Para los mismos parámetros, los tres modelos devuelven prompts distintos que contienen tema, red, duración, formato, tono y la descripción del JSON
- [ ] `fillTemplate` rechaza plantillas a las que les falta un marcador o lo tienen duplicado
- [ ] El endpoint no llama a Gemini; un `target` inválido devuelve 400 con un mensaje en español

**Verificación:**
- [ ] `npm test` (tests de `fillTemplate` y `schemaToText`)
- [ ] Manual: `curl` al endpoint con los tres `target`

**Dependencias:** T1

**Archivos:** `src/types/script.ts`, `server/promptBuilder.ts`, `server/promptGuides/store.ts`, `server/promptGuides/defaults/{claude,chatgpt,gemini}.json`, `server.ts`, `tests/promptBuilder.test.ts`

**Tamaño:** M

---

## T4: Selector "Generar con" y panel del prompt con botón copiar

**Descripción:** selector de cuatro opciones en `ControlPanel` (predeterminada: "Gemini · automático"). En modo manual el botón pasa a ser "Generar prompt" y `ScriptViewer` muestra `PromptPanel`: prompt de solo lectura, botón "Copiar" con confirmación y área "Pega aquí la respuesta" (el importado se activa en T5). "Variación" genera un prompt nuevo con `variationIndex + 1`.

**Criterios de aceptación:**
- [ ] Cambiar entre automático y manual no rompe el flujo automático
- [ ] "Copiar" pone el prompt completo en el portapapeles y lo confirma visualmente
- [ ] Funciona en modo claro y oscuro

**Verificación:**
- [ ] `npm run lint`
- [ ] Manual: generar el prompt de Claude, copiarlo y pegarlo en un editor; comprobar que está completo

**Dependencias:** T3

**Archivos:** `src/App.tsx`, `src/components/ControlPanel.tsx`, `src/components/ScriptViewer.tsx`, `src/components/PromptPanel.tsx`

**Tamaño:** M

---

## T5: Importar la respuesta pegada con el parser tolerante

**Descripción:** `parseScriptResponse` (quita los bloques de código, localiza la `{…}` correspondiente, `JSON.parse`, valida la forma y recalcula las palabras). "Importar guion" muestra el guion en `ScriptViewer` y lo añade al historial. Si el parser falla, por ahora muestra un error en español y conserva el texto pegado.

**Criterios de aceptación:**
- [ ] Tests: JSON limpio, dentro de ` ```json `, con texto antes y después, truncado, con campos que faltan, `development` vacío, recálculo de `estimatedWords`
- [ ] Un guion importado se exporta a Word y TXT sin cambios en el exportador
- [ ] Texto sin JSON → error claro y el área de pegar conserva el texto

**Verificación:**
- [ ] `npm test`
- [ ] Manual: pegar una respuesta real de claude.ai

**Dependencias:** T4

**Archivos:** `src/utils/parseScriptResponse.ts`, `tests/parseScriptResponse.test.ts`, `src/components/PromptPanel.tsx`, `src/App.tsx`

**Tamaño:** M

---

## T6: Respaldo de Gemini para JSON roto

**Descripción:** `POST /api/scripts/structure` con `{ rawText }` → Gemini con `responseSchema`, con la orden de conservar literalmente el texto de audio. El resultado pasa por el mismo validador. El cliente lo llama solo cuando `parseScriptResponse` falla con `INVALID_JSON` o `INVALID_SHAPE` (no con `NO_JSON` vacío), muestra "Reparando formato con Gemini…" y marca `repairedByGemini`.

**Criterios de aceptación:**
- [ ] JSON sin la última llave → se repara y el audio es idéntico al pegado
- [ ] Los errores de Gemini (clave, cuota) se muestran con los mismos mensajes que el modo automático
- [ ] Un JSON válido nunca llama al respaldo

**Verificación:**
- [ ] `npm run lint`, `npm test`
- [ ] Manual: pegar un JSON roto a propósito y revisar el log del servidor

**Dependencias:** T5

**Archivos:** `server.ts`, `server/promptBuilder.ts`, `src/components/PromptPanel.tsx`, `src/App.tsx`

**Tamaño:** S

---

### Checkpoint 2
- [ ] Prueba de extremo a extremo con claude.ai, chatgpt.com y gemini.google.com, con 3 temas por modelo, incluido un guion de +10 min (criterios 1–5)
- [ ] Revisión con el usuario antes de seguir

---

## Fase 3: Historial

## T7: Historial en localStorage, campo `author`, etiqueta y búsqueda, autor en la exportación

**Descripción:** pasar el historial a `localStorage` (`scriptflow_history`, máximo 100) migrando lo que haya en `sessionStorage`; añadir `author` y `repairedByGemini` a `ScriptHistoryItem`; mostrar la etiqueta en `HistoryDrawer` e incluirla en la búsqueda; añadir el autor a los metadatos de la exportación TXT y Word.

**Criterios de aceptación:**
- [ ] El historial sobrevive a cerrar y reabrir el navegador
- [ ] Los elementos antiguos sin `author` aparecen como "Gemini · automático"
- [ ] Buscar "claude" filtra solo los guiones de Claude

**Verificación:**
- [ ] `npm run lint`
- [ ] Manual: criterios 6 y 7 de la especificación

**Dependencias:** T5 (el autor se asigna al importar)

**Archivos:** `src/App.tsx`, `src/types/script.ts`, `src/components/HistoryDrawer.tsx`, `src/utils/formatScript.ts`, `src/utils/exportDocx.ts`

**Tamaño:** M

---

## Fase 4: Guías investigadas

## T8: Guardado de guías: validación, escritura atómica, `.previous` y caducidad

**Descripción:** completar `server/promptGuides/store.ts` con `validateGuide` (cuatro marcadores exactamente una vez, menos de 8 000 caracteres, `model` correcto), `saveGuide` (archivo temporal y luego renombrar; la guía vigente pasa a `.previous.json`), `loadGuide` (investigada válida → base) e `isGuideStale` (más de 7 días o inexistente).

**Criterios de aceptación:**
- [ ] Tests de `validateGuide` e `isGuideStale` (6 días, 8 días, inexistente)
- [ ] Una guía inválida en `data/` hace que se use la base sin romper nada
- [ ] `data/` está en `.gitignore` (ya hecho)

**Verificación:**
- [ ] `npm test`
- [ ] Manual: colocar a mano una guía corrupta en `data/prompt-guides/` y generar un prompt

**Dependencias:** T3

**Archivos:** `server/promptGuides/store.ts`, `tests/guideStore.test.ts`

**Tamaño:** S

---

## T9: Investigación con Google Search, planificador de 7 días / 24 h y origen de la guía en la UI

**Descripción:** `refreshGuide(model)` (según el resultado de T2): Gemini con `googleSearch` devuelve notas y plantilla en secciones delimitadas, las fuentes salen de `groundingMetadata`, se valida y se guarda. Planificador: al arrancar y cada 24 h, comprueba los tres modelos de uno en uno sin bloquear, y si algo falla lo anota en consola. `GET /api/prompts/guides`, y en `PromptPanel` la línea "Guía de X actualizada el …" o "Guía base".

**Criterios de aceptación:**
- [ ] Arrancar sin `data/prompt-guides/` responde de inmediato y en unos minutos crea las tres guías con `source: "research"` y al menos una fuente cada una
- [ ] Con guías de menos de 7 días no se investiga al reiniciar; con una guía de 8 días se investiga solo ese modelo
- [ ] Con una clave inválida, el modo manual sigue funcionando y el error aparece solo en consola

**Verificación:**
- [ ] `npm run lint`, `npm test`
- [ ] Manual: criterios 8, 9 y 10 de la especificación

**Dependencias:** T2, T8

**Archivos:** `server/promptGuides/refresh.ts`, `server.ts`, `src/components/PromptPanel.tsx`, `src/App.tsx`

**Tamaño:** M

---

### Checkpoint final
- [ ] Los 12 criterios de éxito de la especificación, comprobados
- [ ] `npm run lint`, `npm test` y `npm run build` pasan
- [ ] Revisión con el usuario
