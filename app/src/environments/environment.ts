// Build de produção (APK): o celular acessa a API pelo IP do computador na rede Wi-Fi.
// Se o IP mudar, ajuste aqui e gere o app de novo (npm run android).
export const environment = {
  production: true,
  apiUrl: 'http://192.168.0.4:3333',
};
