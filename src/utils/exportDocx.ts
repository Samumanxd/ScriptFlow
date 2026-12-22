import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  PageNumber,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
  type GeneratedScript,
  type ScriptGenerationRequest,
} from '../types/script';

const COLORS = {
  indigo: '4F46E5',
  indigoDark: '312E81',
  indigoLight: 'EEF2FF',
  indigoBorder: 'A5B4FC',
  zinc900: '18181B',
  zinc700: '3F3F46',
  zinc500: '71717A',
  zinc200: 'E4E4E7',
  zinc100: 'F4F4F5',
  zinc50: 'FAFAFA',
  white: 'FFFFFF',
};

const FONT_MAIN = 'Calibri';
const FONT_MONO = 'Consolas';

const HAIRLINE_BORDER = {
  style: BorderStyle.SINGLE,
  size: 4,
  color: COLORS.zinc200,
};

const INDIGO_BORDER = {
  style: BorderStyle.SINGLE,
  size: 6,
  color: COLORS.indigoBorder,
};

const CELL_MARGINS = {
  top: 120,
  bottom: 120,
  left: 160,
  right: 160,
};

function makeSectionHeading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 280, after: 120 },
    border: {
      bottom: {
        style: BorderStyle.SINGLE,
        size: 6,
        color: COLORS.indigo,
        space: 4,
      },
    },
    children: [
      new TextRun({
        text,
        font: FONT_MAIN,
        size: 22,
        bold: true,
        color: COLORS.indigo,
      }),
    ],
  });
}

function makeLabelValueParagraph(
  label: string,
  value: string,
  options?: { quote?: boolean; valueColor?: string; boldValue?: boolean; size?: number }
): Paragraph {
  return new Paragraph({
    spacing: { before: 40, after: 80, line: 276 },
    children: [
      new TextRun({
        text: `${label}: `,
        font: FONT_MAIN,
        size: 19,
        bold: true,
        color: COLORS.zinc700,
      }),
      new TextRun({
        text: options?.quote ? `“${value}”` : value,
        font: FONT_MAIN,
        size: options?.size ?? 20,
        bold: options?.boldValue ?? false,
        italics: options?.quote ?? false,
        color: options?.valueColor ?? COLORS.zinc900,
      }),
    ],
  });
}

export async function downloadScriptDocx(
  script: GeneratedScript,
  meta: Pick<ScriptGenerationRequest, 'topic' | 'platform' | 'duration' | 'format' | 'tone'>
): Promise<void> {
  const platformLabel =
    PLATFORM_OPTIONS.find((p) => p.id === meta.platform)?.label ?? meta.platform;
  const durationLabel =
    DURATION_OPTIONS.find((d) => d.id === meta.duration)?.label ?? meta.duration;
  const formatLabel =
    FORMAT_OPTIONS.find((f) => f.id === meta.format)?.label ?? meta.format;
  const toneLabel = meta.tone
    ? TONE_OPTIONS.find((t) => t.id === meta.tone)?.label ?? meta.tone
    : 'Equilibrado';

  const metadataTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          { label: 'RED SOCIAL', value: platformLabel },
          {
            label: 'DURACIÓN / PALABRAS',
            value: `${script.technicalSummary.estimatedDuration} (${script.technicalSummary.estimatedWords} palabras)`,
          },
          { label: 'FORMATO', value: formatLabel },
          { label: 'TONO', value: toneLabel },
        ].map(
          (item) =>
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              margins: CELL_MARGINS,
              shading: {
                type: ShadingType.SOLID,
                color: COLORS.zinc100,
                fill: COLORS.zinc100,
              },
              borders: {
                top: HAIRLINE_BORDER,
                bottom: HAIRLINE_BORDER,
                left: HAIRLINE_BORDER,
                right: HAIRLINE_BORDER,
              },
              children: [
                new Paragraph({
                  spacing: { after: 40 },
                  children: [
                    new TextRun({
                      text: item.label,
                      font: FONT_MAIN,
                      size: 15,
                      bold: true,
                      color: COLORS.zinc500,
                    }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: item.value,
                      font: FONT_MAIN,
                      size: 19,
                      bold: true,
                      color: COLORS.zinc900,
                    }),
                  ],
                }),
              ],
            })
        ),
      }),
    ],
  });

  const summaryTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      { label: 'Ritmo sugerido', value: script.technicalSummary.suggestedPacing },
      { label: 'Música y edición', value: script.technicalSummary.musicAndEditing },
      { label: `Enfoque ${platformLabel}`, value: script.technicalSummary.platformAdaptation },
    ].map(
      (row, idx) =>
        new TableRow({
          children: [
            new TableCell({
              width: { size: 26, type: WidthType.PERCENTAGE },
              margins: CELL_MARGINS,
              shading: {
                type: ShadingType.SOLID,
                color: idx % 2 === 0 ? COLORS.zinc50 : COLORS.white,
                fill: idx % 2 === 0 ? COLORS.zinc50 : COLORS.white,
              },
              borders: {
                top: HAIRLINE_BORDER,
                bottom: HAIRLINE_BORDER,
                left: HAIRLINE_BORDER,
                right: HAIRLINE_BORDER,
              },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: row.label,
                      font: FONT_MAIN,
                      size: 19,
                      bold: true,
                      color: COLORS.zinc700,
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 74, type: WidthType.PERCENTAGE },
              margins: CELL_MARGINS,
              shading: {
                type: ShadingType.SOLID,
                color: idx % 2 === 0 ? COLORS.zinc50 : COLORS.white,
                fill: idx % 2 === 0 ? COLORS.zinc50 : COLORS.white,
              },
              borders: {
                top: HAIRLINE_BORDER,
                bottom: HAIRLINE_BORDER,
                left: HAIRLINE_BORDER,
                right: HAIRLINE_BORDER,
              },
              children: [
                new Paragraph({
                  spacing: { line: 276 },
                  children: [
                    new TextRun({
                      text: row.value,
                      font: FONT_MAIN,
                      size: 19,
                      color: COLORS.zinc900,
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
    ),
  });

  const hookBoxTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 100, type: WidthType.PERCENTAGE },
            margins: { top: 160, bottom: 160, left: 200, right: 200 },
            shading: {
              type: ShadingType.SOLID,
              color: COLORS.indigoLight,
              fill: COLORS.indigoLight,
            },
            borders: {
              top: INDIGO_BORDER,
              bottom: INDIGO_BORDER,
              left: INDIGO_BORDER,
              right: INDIGO_BORDER,
            },
            children: [
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: 'HOOK / GANCHO INICIAL  ',
                    font: FONT_MAIN,
                    size: 20,
                    bold: true,
                    color: COLORS.indigoDark,
                  }),
                  new TextRun({
                    text: `[${script.hook.timeRange}]`,
                    font: FONT_MONO,
                    size: 19,
                    bold: true,
                    color: COLORS.indigo,
                  }),
                ],
              }),
              makeLabelValueParagraph('Lo que se dice (Audio)', script.hook.audio, {
                quote: true,
                boldValue: true,
                size: 22,
                valueColor: COLORS.zinc900,
              }),
              makeLabelValueParagraph('Lo que se ve (Cámara / B-Roll)', script.hook.visual),
              makeLabelValueParagraph('Texto en pantalla', script.hook.onScreenText, {
                boldValue: true,
                valueColor: COLORS.indigoDark,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const developmentHeaderRow = new TableRow({
    tableHeader: true,
    children: [
      { text: 'Tiempo / Bloque', width: 22 },
      { text: 'Audio (Locución)', width: 34 },
      { text: 'Visual (Cámara / B-Roll)', width: 24 },
      { text: 'Texto en Pantalla', width: 20 },
    ].map(
      (col) =>
        new TableCell({
          width: { size: col.width, type: WidthType.PERCENTAGE },
          margins: CELL_MARGINS,
          shading: {
            type: ShadingType.SOLID,
            color: COLORS.zinc900,
            fill: COLORS.zinc900,
          },
          borders: {
            top: HAIRLINE_BORDER,
            bottom: HAIRLINE_BORDER,
            left: HAIRLINE_BORDER,
            right: HAIRLINE_BORDER,
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: col.text,
                  font: FONT_MAIN,
                  size: 18,
                  bold: true,
                  color: COLORS.white,
                }),
              ],
            }),
          ],
        })
    ),
  });

  const developmentRows = script.development.map((block, index) => {
    const rowFill = index % 2 === 0 ? COLORS.white : COLORS.zinc50;
    const cellStyle = {
      margins: CELL_MARGINS,
      shading: {
        type: ShadingType.SOLID,
        color: rowFill,
        fill: rowFill,
      },
      borders: {
        top: HAIRLINE_BORDER,
        bottom: HAIRLINE_BORDER,
        left: HAIRLINE_BORDER,
        right: HAIRLINE_BORDER,
      },
    };

    return new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          width: { size: 22, type: WidthType.PERCENTAGE },
          ...cellStyle,
          children: [
            new Paragraph({
              spacing: { after: 60 },
              children: [
                new TextRun({
                  text: `[${block.timeRange}]`,
                  font: FONT_MONO,
                  size: 17,
                  bold: true,
                  color: COLORS.indigo,
                }),
              ],
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `${index + 1}. ${block.sectionTitle}`,
                  font: FONT_MAIN,
                  size: 18,
                  bold: true,
                  color: COLORS.zinc900,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 34, type: WidthType.PERCENTAGE },
          ...cellStyle,
          children: [
            new Paragraph({
              spacing: { line: 276 },
              children: [
                new TextRun({
                  text: block.audio,
                  font: FONT_MAIN,
                  size: 19,
                  color: COLORS.zinc900,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 24, type: WidthType.PERCENTAGE },
          ...cellStyle,
          children: [
            new Paragraph({
              spacing: { line: 264 },
              children: [
                new TextRun({
                  text: block.visual,
                  font: FONT_MAIN,
                  size: 18,
                  color: COLORS.zinc700,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          width: { size: 20, type: WidthType.PERCENTAGE },
          ...cellStyle,
          children: [
            new Paragraph({
              spacing: { line: 264 },
              children: [
                new TextRun({
                  text: block.onScreenText,
                  font: FONT_MAIN,
                  size: 18,
                  bold: true,
                  color: COLORS.zinc900,
                }),
              ],
            }),
          ],
        }),
      ],
    });
  });

  const developmentTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [developmentHeaderRow, ...developmentRows],
  });

  const closingBoxTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 100, type: WidthType.PERCENTAGE },
            margins: { top: 160, bottom: 160, left: 200, right: 200 },
            shading: {
              type: ShadingType.SOLID,
              color: COLORS.zinc100,
              fill: COLORS.zinc100,
            },
            borders: {
              top: HAIRLINE_BORDER,
              bottom: HAIRLINE_BORDER,
              left: HAIRLINE_BORDER,
              right: HAIRLINE_BORDER,
            },
            children: [
              new Paragraph({
                spacing: { after: 100 },
                children: [
                  new TextRun({
                    text: `CIERRE Y CTA (${platformLabel.toUpperCase()})  `,
                    font: FONT_MAIN,
                    size: 20,
                    bold: true,
                    color: COLORS.zinc900,
                  }),
                  new TextRun({
                    text: `[${script.closing.timeRange}]`,
                    font: FONT_MONO,
                    size: 19,
                    bold: true,
                    color: COLORS.indigo,
                  }),
                ],
              }),
              makeLabelValueParagraph('Lo que se dice (Audio)', script.closing.audio, {
                quote: true,
                boldValue: true,
                size: 21,
                valueColor: COLORS.zinc900,
              }),
              makeLabelValueParagraph('Lo que se ve (Cámara / B-Roll)', script.closing.visual),
              makeLabelValueParagraph('Texto en pantalla', script.closing.onScreenText, {
                boldValue: true,
              }),
              makeLabelValueParagraph('Estrategia CTA', script.closing.ctaStrategy, {
                valueColor: COLORS.zinc700,
                size: 18,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const doc = new Document({
    creator: 'ScriptFlow',
    title: script.title,
    description: `Guión audiovisual generado con ScriptFlow para ${platformLabel}`,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'ScriptFlow · Guión de Producción Audiovisual',
                    font: FONT_MAIN,
                    size: 16,
                    color: COLORS.zinc500,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'ScriptFlow · Ritmo calibrado a 140 ppm  |  Página ',
                    font: FONT_MAIN,
                    size: 16,
                    color: COLORS.zinc500,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_MAIN,
                    size: 16,
                    color: COLORS.zinc500,
                  }),
                  new TextRun({
                    text: ' de ',
                    font: FONT_MAIN,
                    size: 16,
                    color: COLORS.zinc500,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_MAIN,
                    size: 16,
                    color: COLORS.zinc500,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: 'SCRIPTFLOW · GUIÓN DE PRODUCCIÓN',
                font: FONT_MAIN,
                size: 17,
                bold: true,
                color: COLORS.indigo,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 80 },
            children: [
              new TextRun({
                text: script.title,
                font: FONT_MAIN,
                size: 36,
                bold: true,
                color: COLORS.zinc900,
              }),
            ],
          }),
          new Paragraph({
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: `Tema: ${meta.topic}`,
                font: FONT_MAIN,
                size: 20,
                color: COLORS.zinc500,
              }),
            ],
          }),
          metadataTable,
          makeSectionHeading('1. RESUMEN TÉCNICO'),
          summaryTable,
          makeSectionHeading('2. HOOK / GANCHO INICIAL'),
          hookBoxTable,
          makeSectionHeading('3. DESARROLLO POR BLOQUES DE TIEMPO'),
          developmentTable,
          makeSectionHeading('4. CIERRE Y LLAMADO A LA ACCIÓN (CTA)'),
          closingBoxTable,
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const slug = script.title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

  const filename = `scriptflow-${slug || 'guion'}.docx`;
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
