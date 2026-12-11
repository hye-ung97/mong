import type { CapacitorConfig } from '@capacitor/cli';

/** The iOS app: the web bundle from `vite build --mode ios` (dist-ios/) inside a web view. `npm run build:ios`. */
const config: CapacitorConfig = {
  appId: 'app.mongtime.ios',
  appName: 'mong',
  webDir: 'dist-ios',
  backgroundColor: '#000000',
  ios: {
    // scenes run under the status bar and the home indicator; the CSS keeps the controls inside the safe area
    contentInset: 'never',
    allowsLinkPreview: false,
  },
};

export default config;
