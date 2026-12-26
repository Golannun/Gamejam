export type DisplayMode = 'window' | 'frameless' | 'fullscreen';
export type DisplayResolution = '1280x720' | '1600x900' | '1920x1080';
export type DisplaySettings = { mode: DisplayMode; resolution: DisplayResolution };

export const DISPLAY_MODES: Array<{ value: DisplayMode; label: string }> = [
  { value: 'window', label: '窗口' },
  { value: 'frameless', label: '无边框窗口' },
  { value: 'fullscreen', label: '全屏' },
];
export const DISPLAY_RESOLUTIONS: DisplayResolution[] = ['1280x720', '1600x900', '1920x1080'];
export const DEFAULT_DISPLAY_SETTINGS: DisplaySettings = { mode: 'window', resolution: '1280x720' };
const DISPLAY_SETTINGS_KEY = 'wangchuan.displaySettings';

export function loadDisplaySettings(): DisplaySettings {
  try {
    const saved = JSON.parse(localStorage.getItem(DISPLAY_SETTINGS_KEY) || 'null') as Partial<DisplaySettings> | null;
    const mode = DISPLAY_MODES.some((entry) => entry.value === saved?.mode) ? saved!.mode! : DEFAULT_DISPLAY_SETTINGS.mode;
    const resolution = DISPLAY_RESOLUTIONS.includes(saved?.resolution as DisplayResolution)
      ? saved!.resolution as DisplayResolution
      : DEFAULT_DISPLAY_SETTINGS.resolution;
    return { mode, resolution };
  } catch {
    return DEFAULT_DISPLAY_SETTINGS;
  }
}

export function saveDisplaySettings(settings: DisplaySettings) {
  try { localStorage.setItem(DISPLAY_SETTINGS_KEY, JSON.stringify(settings)); } catch { /* storage is unavailable */ }
  window.desktopSettings?.setDisplaySettings(settings);
}
