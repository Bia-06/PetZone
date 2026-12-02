import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.petzone.app',
  appName: 'PetZone',
  webDir: 'dist/app/browser',
  server: {
    // O app chama a API por http na rede local (http://IP-do-computador:3333)
    androidScheme: 'http',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
  },
};

export default config;
