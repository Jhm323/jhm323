const markerPattern = (name) =>
  new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);

export function replaceSection(readme, name, content) {
  const pattern = markerPattern(name);
  if (!pattern.test(readme)) {
    throw new Error(`README is missing the "${name}" start/end markers.`);
  }
  return readme.replace(pattern, (_match, start, end) => `${start}\n${content}\n${end}`);
}
