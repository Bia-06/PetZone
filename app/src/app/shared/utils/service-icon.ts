export type ServiceTone = 'bath' | 'grooming' | 'vet' | 'vaccine' | 'other';

/** Tipo do serviço pelo nome (define ícone e cor) */
export const serviceTone = (title: string): ServiceTone => {
  const t = title.toLowerCase();
  if (t.includes('banho')) return 'bath';
  if (t.includes('tosa')) return 'grooming';
  if (t.includes('vacina')) return 'vaccine';
  if (t.includes('consulta')) return 'vet';
  return 'other';
};

const ICONS: Record<ServiceTone, string> = {
  bath: 'water-outline',
  grooming: 'cut-outline',
  vet: 'medkit-outline',
  vaccine: 'bandage-outline',
  other: 'paw-outline',
};

/** Ícone de linha para cada serviço do petshop */
export const serviceIcon = (title: string): string => ICONS[serviceTone(title)];

/** Classe de cor do serviço: aplica --svc-bg e --svc-fg (definidas no styles.scss) */
export const serviceClass = (title: string): string => `svc svc--${serviceTone(title)}`;
