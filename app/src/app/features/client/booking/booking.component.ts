import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IonContent, IonDatetime, IonFooter, IonIcon, IonModal, ViewWillEnter } from '@ionic/angular';
import { ApiService, apiError } from '../../../core/services/api';
import { Pet, SPECIES_LABEL } from '../../../core/models/pet.model';
import { Appointment, Service, Slot, servicesTitle } from '../../../core/models/appointment.model';
import { Profile, formatAddress } from '../../../core/models/user.model';
import { ClientHeaderComponent } from '../../../shared/components/client-header/client-header.component';
import { AddressFieldsComponent, addressGroup } from '../../../shared/components/address-fields/address-fields.component';
import { PetFormComponent } from '../pet-form/pet-form.component';
import { longDate, money, toIsoDate } from '../../../shared/utils/format';
import { onlyDigits } from '../../../shared/utils/masks';
import { serviceClass, serviceIcon } from '../../../shared/utils/service-icon';

type Step = 1 | 2 | 3 | 4 | 5;
type Delivery = 'store' | 'pickup';

const STEP_TITLES: Record<Step, string> = {
  1: 'Para qual pet?',
  2: 'Quais serviços?',
  3: 'Escolha o dia e o horário',
  4: 'Como o pet chega até nós?',
  5: 'Confira e confirme',
};

@Component({
  selector: 'app-booking',
  imports: [
    FormsModule, ReactiveFormsModule, RouterLink, IonContent, IonFooter, IonIcon, IonDatetime, IonModal,
    ClientHeaderComponent, PetFormComponent, AddressFieldsComponent,
  ],
  templateUrl: './booking.component.html',
  styleUrls: ['./booking.component.scss'],
})
export class BookingComponent implements ViewWillEnter {
  private api = inject(ApiService);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private stepHeading = viewChild<ElementRef<HTMLElement>>('stepHeading');
  private content = viewChild(IonContent);

  readonly STEP_TITLES = STEP_TITLES;
  readonly SPECIES_LABEL = SPECIES_LABEL;
  readonly money = money;
  readonly longDate = longDate;
  readonly serviceIcon = serviceIcon;
  readonly serviceClass = serviceClass;
  readonly servicesTitle = servicesTitle;
  readonly formatAddress = formatAddress;
  readonly steps: Step[] = [1, 2, 3, 4, 5];

  step = signal<Step>(1);
  loading = signal(true);
  error = signal('');
  submitting = signal(false);
  done = signal<Appointment | null>(null);
  petFormOpen = signal(false);

  pets = signal<Pet[]>([]);
  services = signal<Service[]>([]);
  slots = signal<Slot[]>([]);
  slotsLoading = signal(false);
  profile = signal<Profile | null>(null);

  petId = signal<number | null>(null);
  serviceIds = signal<number[]>([]);
  date = signal<string>(this.firstOpenDay());
  time = signal<string | null>(null);
  delivery = signal<Delivery | null>(null);
  notes = '';

  // Endereço preenchido aqui mesmo, se o perfil ainda não tiver
  address = addressGroup(this.fb);
  savingAddress = signal(false);
  addressError = signal('');

  minDate = this.firstOpenDay();
  maxDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 60);
    return toIsoDate(d);
  })();

  pet = computed(() => this.pets().find((p) => p.id === this.petId()) ?? null);
  selected = computed(() => this.services().filter((s) => this.serviceIds().includes(s.id)));
  total = computed(() => this.selected().reduce((sum, s) => sum + Number(s.price), 0));
  duration = computed(() => this.selected().reduce((sum, s) => sum + s.duration_minutes, 0));
  freeSlots = computed(() => this.slots().filter((s) => s.available).length);
  savedAddress = computed(() => formatAddress(this.profile()?.address));

  canContinue = computed(() => {
    switch (this.step()) {
      case 1: return this.petId() !== null;
      case 2: return this.serviceIds().length > 0;
      case 3: return this.time() !== null;
      case 4: return this.delivery() === 'store' || (this.delivery() === 'pickup' && !!this.savedAddress());
      default: return true;
    }
  });

  /** Mensagem do rodapé quando o botão Continuar ainda não pode ser usado */
  hint = computed(() => {
    if (this.canContinue()) return '';
    switch (this.step()) {
      case 1: return 'Escolha um pet para continuar.';
      case 2: return 'Escolha pelo menos um serviço.';
      case 3: return 'Escolha um horário para continuar.';
      case 4: return this.delivery() === 'pickup' ? 'Salve o endereço para continuar.' : 'Escolha como o pet chega até nós.';
      default: return '';
    }
  });

  async ionViewWillEnter() {
    this.reset();
    this.loading.set(true);
    try {
      const [pets, services, profile] = await Promise.all([this.api.pets(), this.api.services(), this.api.me()]);
      this.pets.set(pets);
      this.services.set(services);
      this.profile.set(profile);
      this.address.reset(addressGroup(this.fb, profile.address).getRawValue());
      const fromQuery = Number(this.route.snapshot.queryParamMap.get('pet'));
      if (pets.some((p) => p.id === fromQuery)) {
        this.petId.set(fromQuery);
      } else if (pets.length === 1) {
        this.petId.set(pets[0].id);
      }
    } catch (e) {
      this.error.set(apiError(e, 'Não foi possível carregar os dados do agendamento.'));
    } finally {
      this.loading.set(false);
    }
  }

  private reset() {
    this.step.set(1);
    this.done.set(null);
    this.error.set('');
    this.petId.set(null);
    this.serviceIds.set([]);
    this.date.set(this.firstOpenDay());
    this.time.set(null);
    this.delivery.set(null);
    this.addressError.set('');
    this.notes = '';
  }

  /** Marca ou desmarca um serviço (vários podem ser escolhidos) */
  toggleService(id: number) {
    this.serviceIds.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  isSelected = (id: number) => this.serviceIds().includes(id);

  /** Domingo fechado */
  isOpenDay = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00`).getDay() !== 0;

  /** Primeiro dia com atendimento: depois das 17h já pula para amanhã; domingo é fechado */
  private firstOpenDay() {
    const d = new Date();
    if (d.getHours() >= 17) d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return toIsoDate(d);
  }

  async onDateChange(value: string | string[] | null | undefined) {
    if (typeof value !== 'string') return;
    this.date.set(value.slice(0, 10));
    this.time.set(null);
    await this.loadSlots();
  }

  async loadSlots() {
    this.slotsLoading.set(true);
    this.error.set('');
    try {
      this.slots.set(await this.api.slots(this.date()));
    } catch (e) {
      this.slots.set([]);
      this.error.set(apiError(e, 'Não foi possível carregar os horários.'));
    } finally {
      this.slotsLoading.set(false);
    }
  }

  /** Salva o endereço no perfil (necessário para busca e entrega) */
  async saveAddress() {
    if (this.address.invalid) {
      this.address.markAllAsTouched();
      return;
    }
    const p = this.profile();
    if (!p) return;
    this.savingAddress.set(true);
    this.addressError.set('');
    try {
      const a = this.address.getRawValue();
      const updated = await this.api.updateMe({
        name: p.name,
        phone: p.phone,
        cpf: p.cpf ?? '',
        address: { ...a, zip: onlyDigits(a.zip), state: a.state.toUpperCase() },
      });
      this.profile.set(updated);
    } catch (e) {
      const msg = apiError(e, 'Não foi possível salvar o endereço.');
      this.addressError.set(/cpf/i.test(msg) ? 'Complete seu CPF em Meu perfil antes de salvar o endereço.' : msg);
    } finally {
      this.savingAddress.set(false);
    }
  }

  async next() {
    if (!this.canContinue()) return;
    if (this.step() === 5) return this.confirm();
    const to = (this.step() + 1) as Step;
    if (to === 3) await this.loadSlots();
    this.goTo(to);
  }

  back() {
    if (this.step() > 1) this.goTo((this.step() - 1) as Step);
  }

  private goTo(step: Step) {
    this.error.set('');
    this.step.set(step);
    this.content()?.scrollToTop(0);
    // Leva o foco ao título do passo: o leitor de tela anuncia onde a pessoa está
    setTimeout(() => this.stepHeading()?.nativeElement.focus(), 0);
  }

  onPetSaved(pet: Pet) {
    this.petFormOpen.set(false);
    this.pets.update((list) => [...list, pet]);
    this.petId.set(pet.id);
  }

  async confirm() {
    this.submitting.set(true);
    this.error.set('');
    try {
      const appt = await this.api.book({
        pet_id: this.petId()!,
        service_ids: this.serviceIds(),
        date_time: `${this.date()}T${this.time()}`,
        notes: this.notes.trim() || undefined,
        pickup: this.delivery() === 'pickup',
      });
      this.done.set(appt);
      this.content()?.scrollToTop(0);
    } catch (e: any) {
      this.error.set(apiError(e, 'Não foi possível confirmar o agendamento. Tente de novo.'));
      if (e?.status === 409) {
        // Horário ocupado por outra pessoa: volta para a escolha de horário já atualizada
        this.time.set(null);
        await this.loadSlots();
        this.step.set(3);
      }
    } finally {
      this.submitting.set(false);
    }
  }
}
