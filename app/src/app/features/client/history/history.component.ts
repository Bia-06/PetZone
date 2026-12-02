import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AlertController, IonContent, IonIcon, IonRefresher, IonRefresherContent, ViewWillEnter } from '@ionic/angular';
import { ApiService, apiError } from '../../../core/services/api';
import { Appointment, STATUS_LABEL, servicesTitle } from '../../../core/models/appointment.model';
import { ClientHeaderComponent } from '../../../shared/components/client-header/client-header.component';
import { longDate, money, parseLocal, relativeDay, timeOf, toIsoDate } from '../../../shared/utils/format';
import { serviceClass, serviceIcon } from '../../../shared/utils/service-icon';

type View = 'proximos' | 'anteriores';

const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });

/** Histórico do cliente: próximos agendamentos e atendimentos anteriores */
@Component({
  selector: 'app-history',
  imports: [RouterLink, IonContent, IonIcon, IonRefresher, IonRefresherContent, ClientHeaderComponent],
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.scss'],
})
export class HistoryComponent implements ViewWillEnter {
  private api = inject(ApiService);
  private alerts = inject(AlertController);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly STATUS_LABEL = STATUS_LABEL;
  readonly relativeDay = relativeDay;
  readonly longDate = longDate;
  readonly timeOf = timeOf;
  readonly money = money;
  readonly serviceIcon = serviceIcon;
  readonly serviceClass = serviceClass;
  readonly servicesTitle = servicesTitle;

  view = signal<View>('anteriores');
  loading = signal(true);
  error = signal('');
  message = signal('');
  items = signal<Appointment[]>([]);

  private nowKey() {
    const d = new Date();
    return `${toIsoDate(d)}T${String(d.getHours()).padStart(2, '0')}`;
  }

  /** Futuros e ainda ativos, do mais próximo para o mais distante */
  upcoming = computed(() => {
    const now = this.nowKey();
    return this.items().filter(
      (a) => a.date_time.slice(0, 13) >= now && (a.status === 'CONFIRMED' || a.status === 'IN_PROGRESS')
    );
  });

  /** Já passaram, foram concluídos ou cancelados, do mais recente para o mais antigo */
  past = computed(() => {
    const ids = new Set(this.upcoming().map((a) => a.id));
    return this.items().filter((a) => !ids.has(a.id)).reverse();
  });

  list = computed(() => (this.view() === 'proximos' ? this.upcoming() : this.past()));

  /** Agrupa por mês: "Dezembro de 2026" */
  groups = computed(() => {
    const out: { label: string; items: Appointment[] }[] = [];
    for (const a of this.list()) {
      const raw = monthFmt.format(parseLocal(a.date_time));
      const label = raw.charAt(0).toUpperCase() + raw.slice(1);
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(a);
      else out.push({ label, items: [a] });
    }
    return out;
  });

  /** Resumo dos atendimentos concluídos */
  completed = computed(() => this.items().filter((a) => a.status === 'COMPLETED'));
  spent = computed(() => this.completed().reduce((sum, a) => sum + Number(a.total), 0));

  ionViewWillEnter() {
    const ver = this.route.snapshot.queryParamMap.get('ver');
    this.view.set(ver === 'proximos' ? 'proximos' : 'anteriores');
    this.message.set('');
    this.load();
  }

  async load(event?: CustomEvent) {
    this.error.set('');
    try {
      this.items.set(await this.api.myAppointments());
    } catch (e) {
      this.error.set(apiError(e, 'Não foi possível carregar seu histórico. Puxe a tela para tentar de novo.'));
    } finally {
      this.loading.set(false);
      (event?.target as HTMLIonRefresherElement | undefined)?.complete();
    }
  }

  setView(v: View) {
    this.view.set(v);
    this.message.set('');
    // Mantém a aba escolhida na URL (voltar do navegador funciona)
    this.router.navigate([], { queryParams: { ver: v }, replaceUrl: true });
  }

  /** Abas com setas do teclado */
  onTabKey(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next: View = this.view() === 'proximos' ? 'anteriores' : 'proximos';
    this.setView(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  /** Agendamento que já passou sem baixa da loja: não é mais "Confirmado" para o cliente */
  private isOverdue(a: Appointment) {
    return (a.status === 'CONFIRMED' || a.status === 'IN_PROGRESS') && a.date_time.slice(0, 13) < this.nowKey();
  }

  statusLabel = (a: Appointment) => (this.isOverdue(a) ? 'Aguardando conclusão' : STATUS_LABEL[a.status]);
  statusClass = (a: Appointment) => (this.isOverdue(a) ? 'COMPLETED' : a.status);

  bookAgain(a: Appointment) {
    this.router.navigate(['/client/booking'], { queryParams: { pet: a.pet.id } });
  }

  async cancel(a: Appointment) {
    const alert = await this.alerts.create({
      header: 'Cancelar agendamento?',
      message: `${servicesTitle(a)} de ${a.pet.name}, ${relativeDay(a.date_time).toLowerCase()} às ${timeOf(a.date_time)}.`,
      buttons: [
        { text: 'Manter', role: 'cancel' },
        { text: 'Cancelar agendamento', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;

    try {
      await this.api.cancel(a.id);
      this.items.update((list) => list.map((x) => (x.id === a.id ? { ...x, status: 'CANCELLED' } : x)));
      this.message.set('Agendamento cancelado. Ele agora aparece em Anteriores.');
    } catch (e) {
      this.error.set(apiError(e, 'Não foi possível cancelar. Tente de novo.'));
    }
  }
}
