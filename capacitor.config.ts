import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.risterz.roastandrun',
  appName: 'Roast & Run',
  webDir: 'dist',
  backgroundColor: '#F7F3EC',
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 900,
      backgroundColor: '#1E1612',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#F7F3EC',
    },
  },
};

export default config;
