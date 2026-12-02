import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, IonContent, IonIcon, IonModal, ViewWillEnter } from '@ionic/angular';
import { ApiService, apiError } from '../../../core/services/api';
import { Pet } from '../../../core/models/pet.model';
import { ClientHeaderComponent } from '../../../shared/components/client-header/client-header.component';
import { PetCardComponent } from '../../../shared/components/pet-card/pet-card.component';
import { PetFormComponent } from '../pet-form/pet-form.component';
import { resizeImage } from '../../../shared/utils/image';

@Component({
  selector: 'app-pets',
  imports: [IonContent, IonIcon, IonModal, ClientHeaderComponent, PetCardComponent, PetFormComponent],
  templateUrl: './pets.component.html',
  styleUrls: ['./pets.component.scss'],
})
export class PetsComponent implements ViewWillEnter {
  private api = inject(ApiService);
  private alerts = inject(AlertController);
  private router = inject(Router);

  loading = signal(true);
  error = signal('');
  message = signal('');
  pets = signal<Pet[]>([]);
  formOpen = signal(false);
  uploadingId = signal<number | null>(null);

  ionViewWillEnter() {
    this.load();
  }

  async load() {
    this.error.set('');
    try {
      this.pets.set(await this.api.pets());
    } catch (e) {
      this.error.set(apiError(e, 'Não foi possível carregar seus pets.'));
    } finally {
      this.loading.set(false);
    }
  }

  onSaved(pet: Pet) {
    this.formOpen.set(false);
    this.pets.update((list) => [...list, pet].sort((a, b) => a.name.localeCompare(b.name)));
    this.message.set(`${pet.name} foi cadastrado.`);
  }

  /** Foto escolhida da galeria ou câmera: reduz no aparelho e envia */
  async changePhoto(pet: Pet, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.uploadingId.set(pet.id);
    this.error.set('');
    this.message.set(`Enviando foto de ${pet.name}…`);
    try {
      const updated = await this.api.uploadPetPhoto(pet.id, await resizeImage(file));
      this.pets.update((list) => list.map((p) => (p.id === pet.id ? updated : p)));
      this.message.set(`Foto de ${pet.name} atualizada.`);
    } catch (e: any) {
      this.message.set('');
      this.error.set(e?.message && !e?.status ? e.message : apiError(e, 'Não foi possível enviar a foto.'));
    } finally {
      this.uploadingId.set(null);
    }
  }

  book(pet: Pet) {
    this.router.navigate(['/client/booking'], { queryParams: { pet: pet.id } });
  }

  async remove(pet: Pet) {
    const alert = await this.alerts.create({
      header: `Remover ${pet.name}?`,
      message: 'Os dados deste pet serão apagados.',
      buttons: [
        { text: 'Manter', role: 'cancel' },
        { text: 'Remover pet', role: 'destructive' },
      ],
    });
    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;

    this.error.set('');
    try {
      await this.api.deletePet(pet.id);
      this.pets.update((list) => list.filter((p) => p.id !== pet.id));
      this.message.set(`${pet.name} foi removido.`);
    } catch (e) {
      this.error.set(apiError(e, 'Não foi possível remover o pet.'));
    }
  }
}
