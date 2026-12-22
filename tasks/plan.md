# Plan de implementación: Modo "Copiar prompt" con guías por modelo

Especificación de origen: [spec/SPEC-copiar-prompt.md](../spec/SPEC-copiar-prompt.md)

## Resumen

Se añade un modo manual: el usuario elige Claude, ChatGPT o Gemini, ScriptFlow genera un prompt adaptado a ese modelo, el usuario lo pega en el chat y trae de vuelta el JSON. La app lo lee sin IA y solo recurre a Gemini si viene roto. El historial pasa a ser permanente y registra qué modelo escribió cada guion. Las plantillas de cada modelo salen de guías que Gemini investiga en Google y que se renuevan solas cada 7 días.

El orden busca tres cosas: probar pronto lo más arriesgado (que la búsqueda en Google funcione con la clave y el modelo actuales), tener cuanto antes el flujo completo copiar → pegar → ver funcionando con guías base, y dejar la investigación automática para el final. Esa parte solo mejora las plantillas; el resto no depende de ella.

## Decisiones de arquitectura

- **Una sola fuente para las reglas de guion.** `buildSystemInstruction`, `buildUserPrompt` y el esquema JSON se mueven a `server/promptBuilder.ts`. El modo automático y el manual los comparten, así que no pueden divergir.
- **El esquema JSON se convierte a texto en el código**, a partir de `scriptResponseSchema`. No se escribe a mano en el prompt, y si cambia el esquema, cambia el prompt.
- **Plantillas con marcadores fijos** (`{{ROLE_AND_RULES}}`, `{{TASK}}`, `{{OUTPUT_FORMAT}}`, `{{OUTPUT_RULES}}`). Gemini solo decide la forma del prompt, nunca el contenido de las reglas. Una plantilla sin los cuatro marcadores se rechaza.
- **Guías base versionadas en git**: la función es útil desde el primer arranque y sin conexión. La investigación las sustituye en `data/`, que está en `.gitignore`.
- **Parser en el cliente** (`src/utils/parseScriptResponse.ts`, función pura): importar no pasa por el servidor salvo que haga falta el respaldo.
- **Tests con `node:test` + `tsx`**, ya instalados. No se añaden dependencias.

## Grafo de dependencias

```
T1 módulos compartidos + tests ──┬── T3 endpoint del prompt ── T4 UI selector + copiar ── T5 importar (parser) ── T6 respaldo Gemini
                                 │                                                         │
T2 spike de búsqueda en Google ──┼─────────────────────────────────────────────────────────┼── T8 guardado de guías ── T9 investigación + planificador
                                 │                                                         │
                                 └──────────────────────────────────────────── T7 historial (localStorage + autor) ◄─┘
```

## Lista de tareas

### Fase 1: Base
- [x] T1: Extraer las reglas de guion y el conteo de palabras a módulos compartidos, con tests (S)
- [ ] T2: Spike: comprobar la búsqueda en Google con la clave y el modelo actuales (XS)

### Checkpoint 1
- [ ] `npm run lint` y `npm test` pasan
- [ ] El modo automático genera un guion exactamente igual que antes
- [ ] El resultado del spike decide si T9 sigue el plan o necesita otra estrategia

### Fase 2: Flujo copiar → pegar
- [ ] T3: Guías base y endpoint `POST /api/prompts/build` (M)
- [ ] T4: Selector "Generar con" y panel del prompt con botón copiar (M)
- [ ] T5: Importar la respuesta pegada con el parser tolerante (M)
- [ ] T6: Respaldo de Gemini para JSON roto (S)

### Checkpoint 2
- [ ] Prueba manual de extremo a extremo con claude.ai, chatgpt.com y gemini.google.com (criterios 1–5 de la especificación)
- [ ] Revisión con el usuario antes de seguir

### Fase 3: Historial
- [ ] T7: Historial en localStorage, campo `author`, etiqueta y búsqueda, autor en la exportación (M)

### Fase 4: Guías investigadas
- [ ] T8: Guardado de guías: validación, escritura atómica, `.previous` y caducidad (S)
- [ ] T9: Investigación con Google Search, planificador de 7 días / 24 h y origen de la guía en la UI (M)

### Checkpoint final
- [ ] Los 12 criterios de éxito de la especificación, comprobados uno a uno
- [ ] `npm run lint`, `npm test` y `npm run build` pasan
- [ ] Revisión con el usuario

## Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|---|---|---|
| `gemini-4-hydrogen` o la clave gratuita no admiten `googleSearch` | Alto | Spike T2 al principio. Alternativa: usar para investigar otro modelo de Gemini que sí lo admita. |
| `googleSearch` no se puede combinar con `responseSchema` | Medio | La investigación pide texto con dos secciones delimitadas (notas y plantilla) y el código las separa y valida. No depende de `responseSchema`. |
| Una plantilla investigada produce prompts peores | Medio | Validación de marcadores y longitud, `.previous.json` para volver atrás y guías base siempre disponibles. |
| Los chats parten o abrevian el JSON en guiones largos (+10 min) | Medio | El parser localiza la `}` de cierre correspondiente; si el JSON viene truncado, entra el respaldo de Gemini. Se prueba explícitamente en el checkpoint 2. |
| Cuota gratuita de búsqueda insuficiente | Bajo | Investigaciones de una en una, reintento diario y guías vigentes como respaldo (ver Open Questions de la especificación). |
| El JSON del historial guardado ocupa demasiado en localStorage | Bajo | Límite de 100 elementos; un error de cuota se ignora como hoy. |

## Paralelización

Una sola sesión de trabajo, así que el orden es secuencial. T7 (historial) es independiente de T8–T9 y podría hacerse en paralelo si hiciera falta.

## Open Questions

Ninguna bloqueante. El volumen de investigación se revisa si el spike o el uso real muestran problemas de cuota.
