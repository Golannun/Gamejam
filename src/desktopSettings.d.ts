import type { DisplaySettings } from './displaySettings';

declare global {
  interface Window {
    desktopSettings?: {
      getDisplaySettings: () => Promise<DisplaySettings>;
      setDisplaySettings: (settings: DisplaySettings) => void;
    };
  }
}

export {};
