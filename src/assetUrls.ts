type RuntimeConfig = {
  _asset_urls?: Record<string, string>;
};

declare const __EVOMEME_REMOTE_ASSETS__: boolean;

export const isRemoteAssets = __EVOMEME_REMOTE_ASSETS__;

let assetUrls: Record<string, string> = {};

function normalizeAssetPath(path: string) {
  return path
    .replace(/^\.\//, '')
    .replace(/^\//, '')
    .replace(/^public\//, '')
    .replace(/^\.\.\/public\//, '');
}

function cssVariableName(path: string) {
  return `--asset-${normalizeAssetPath(path).replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/-+$/g, '')}`;
}

export function initializeAssetUrls(config: RuntimeConfig) {
  assetUrls = __EVOMEME_REMOTE_ASSETS__ ? config._asset_urls ?? {} : {};
  if (!__EVOMEME_REMOTE_ASSETS__) return;
  const root = document.documentElement;
  for (const [path, url] of Object.entries(assetUrls)) {
    root.style.setProperty(cssVariableName(path), `url("${url}")`);
  }
}

export function asset(path: string) {
  if (!__EVOMEME_REMOTE_ASSETS__) return path;
  if (/^(?:https?:|data:|blob:)/.test(path)) return path;
  return assetUrls[normalizeAssetPath(path)] ?? path;
}

export function assetCssImage(path: string) {
  return `url("${asset(path)}")`;
}
