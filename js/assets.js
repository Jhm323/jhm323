// Single-file builds can inline assets by defining window.FIELD_ASSETS.
export function assetUrl(path) {
  const inlined = window.FIELD_ASSETS && window.FIELD_ASSETS[path];
  return inlined || path;
}
