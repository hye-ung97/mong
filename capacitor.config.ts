import type { CapacitorConfig } from '@capacitor/cli';

/** The iOS app: the web bundle from `vite build --mode ios` (dist-ios/) inside a web view. `npm run build:ios`. */
const config: CapacitorConfig = {
  appId: 'app.mongtime.ios',
  // the name under the icon comes from ios/App/App/*.lproj/InfoPlist.strings: 멍타임 in Korean, mong time elsewhere
  appName: 'mong time',
  webDir: 'dist-ios',
  backgroundColor: '#000000',
  ios: {
    // scenes run under the status bar and the home indicator; the CSS keeps the controls inside the safe area
    contentInset: 'never',
    allowsLinkPreview: false,
  },
};

export default config;
