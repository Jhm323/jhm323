// Lays out a section's blocks as text runs in texel space (TEXELS per field cell).
export const TEXELS = 12;
export const SECTION_CELLS = 34;
// Reading zoom: one texel of pixel-text per screen pixel, give or take.
export const READING_SCALE = TEXELS * 1.05;

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif';

const STYLE = {
  eyebrow: { font: `700 11px ${SANS}`, line: 18, spacing: "1.6px", upper: true },
  title: { font: `600 30px ${SERIF}`, line: 36 },
  text: { font: `500 14px ${SANS}`, line: 21 },
  meta: { font: `600 12.5px ${SANS}`, line: 19 },
  entryTitle: { font: `700 15px ${SANS}`, line: 20 },
  entryText: { font: `500 13.5px ${SANS}`, line: 19 },
  entryMeta: { font: `600 11.5px ${SANS}`, line: 16 },
  link: { font: `700 13.5px ${SANS}`, line: 24 },
};

const GAP_AFTER = { eyebrow: 4, title: 12, text: 8, meta: 8, entries: 4, links: 0 };
const ENTRY_GAP = 11;
const LINK_GAP = 18;

function createMeasure() {
  const ctx = document.createElement("canvas").getContext("2d");
  return (style, text) => {
    ctx.font = style.font;
    ctx.letterSpacing = style.spacing || "0px";
    return ctx.measureText(text).width;
  };
}

function wrap(measure, style, text, width) {
  const lines = [];
  let line = "";
  text.split(/\s+/).forEach((word) => {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(style, next) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if (line) lines.push(line);
  return lines;
}

// Mutable cursor that collects draw ops, underlines and link hit areas.
function createWriter(measure, width) {
  const out = { runs: [], underlines: [], links: [], height: 0 };
  let y = 0;

  function paragraph(styleName, rawText, action) {
    const style = STYLE[styleName];
    const text = style.upper ? rawText.toUpperCase() : rawText;
    wrap(measure, style, text, width).forEach((line) => {
      y += style.line;
      out.runs.push({ style, text: line, x: 0, y: y - style.line * 0.28 });
      if (action) addLink(0, y, measure(style, line), style.line, action, rawText);
    });
  }

  function addLink(x, baselineY, w, h, action, label) {
    const top = baselineY - h;
    out.underlines.push({ x, y: baselineY - h * 0.12, w });
    out.links.push({ x, y: top, w, h, action, label });
  }

  function linkRow(links) {
    const style = STYLE.link;
    let x = 0;
    y += style.line;
    links.forEach(([label, action]) => {
      const w = measure(style, label);
      if (x > 0 && x + w > width) {
        x = 0;
        y += style.line;
      }
      out.runs.push({ style, text: label, x, y: y - style.line * 0.32 });
      addLink(x, y - style.line * 0.08, w, style.line, action, label);
      x += w + LINK_GAP;
    });
  }

  const gap = (px) => {
    y += px;
  };
  const finish = () => {
    out.height = Math.ceil(y);
    return out;
  };
  return { paragraph, linkRow, gap, finish };
}

function writeEntries(writer, items) {
  items.forEach((item, i) => {
    if (i > 0) writer.gap(ENTRY_GAP);
    writer.paragraph("entryTitle", item.title, item.action);
    writer.paragraph("entryText", item.text);
    if (item.meta) writer.paragraph("entryMeta", item.meta);
  });
}

export function layoutSection(blocks) {
  const width = SECTION_CELLS * TEXELS;
  const writer = createWriter(createMeasure(), width);
  blocks.forEach((block) => {
    if (block.type === "entries") writeEntries(writer, block.items);
    else if (block.type === "links") writer.linkRow(block.links);
    else writer.paragraph(block.type, block.text);
    writer.gap(GAP_AFTER[block.type] ?? 0);
  });
  return { ...writer.finish(), width };
}
