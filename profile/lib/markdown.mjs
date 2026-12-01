const MARKDOWN_SPECIALS = /[\\`*_[\]()<>#|]/g;

export function escapeMarkdown(text) {
  return String(text ?? "").replace(MARKDOWN_SPECIALS, (char) => `\\${char}`);
}
