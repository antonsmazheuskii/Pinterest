import { store } from '../modules/state/store.js';
import { getPins } from '../modules/api/api.js';
import { PinCard } from '../components/PinCard.js';
export class HomePage {
   constructor(container) {
      this.container = container;
      this.currentPage = 1;
      this.isLoading = false;
      this.hasMore = true;
      // Подписка на изменения store(рендерим  filteredPins)
      store.subscribe((state) => {
         this.renderPins(state.filteredPins);
      });
      // Начальная загрузка первой страницы
      this.loadPins();

      this.container.addEventListener('click', (e) => {

         const pinElement = e.target.closest('.pin-card');
         if (!pinElement) return;

         if (e.target.matches('.more-btn')) {
            const desc = pinElement.querySelector('.description-text');
            desc.classList.toggle('expanded');
            e.target.textContent = desc.classList.contains('expanded') ? 'скрыть' : '...ещё';
         }

      });

      // Intersection Observer для бесконечного скролла
      const sentinel = document.querySelector('#end-of-feed');
      const observer = new IntersectionObserver((entries) => {
         entries.forEach(entry => {
            if (entry.isIntersecting) {
               this.loadPins();
            }
         });
      }, {
         rootMargin: "300px"
      });

      observer.observe(sentinel);

   }
   async loadPins() {
      if (this.isLoading || !this.hasMore || !store.state.hasMorePins) return;

      this.isLoading = true;
      try {
         const pins = await getPins(this.currentPage, 20);
         this.hasMore = pins.length === 20;

         // Добавляем новые пины в store
         store.addMorePins(pins, this.hasMore);
         this.renderPins(store.getFilteredPins(), true); // append=true, чтобы добавлять новые пины

         this.currentPage++;
      } catch (error) {
         console.error('Ошибка загрузки пинов:', error);
      } finally {
         this.isLoading = false;
      }
   }
   renderPins(pins, append = false) {
      const sentinel = document.getElementById('end-of-feed');

      // Очищаем старые карточки
      if (!append) {
         this.container.querySelectorAll('.pin-card').forEach(el => el.remove());
      }


      const fragment = document.createDocumentFragment();

      pins.forEach(pin => {
         const card = new PinCard(pin);
         fragment.append(card.render());
      });

      // Вставляем перед маркером
      this.container.insertBefore(fragment, sentinel);
   }
}