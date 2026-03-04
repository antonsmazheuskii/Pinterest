import { store } from '../modules/state/store.js';
import { getPins } from '../modules/api/api.js';
import { PinCard } from '../components/PinCard/PinCard.js';

export class HomePage {
   constructor(container) {
      this.container = container;
      this.currentPage = 1;
      this.isLoading = false;
      this.hasMore = true;
      this.pinCards = [];
      this.loadedPinIds = new Set();
      this.noPinsMessage = null;
      this.observer = null;
      this.sentinel = null;

      this.unsubscribe = store.subscribe((state) => {
         this.renderPins(state.filteredPins, false);
      });

      this.loadPins();

      setTimeout(() => this.setupInfiniteScroll(), 100);
   }

   setupInfiniteScroll() {
      if (this.sentinel) {
         this.sentinel.remove();
      }

      this.sentinel = document.createElement('div');
      this.sentinel.id = 'end-of-feed';
      this.container.appendChild(this.sentinel);

      this.observer = new IntersectionObserver((entries) => {
         entries.forEach(entry => {
            if (entry.isIntersecting && !this.isLoading && this.hasMore) {
               this.loadPins();
            }
         });
      }, { rootMargin: "300px" });

      this.observer.observe(this.sentinel);
   }

   async loadPins() {
      if (this.isLoading || !this.hasMore) return;

      this.isLoading = true;
      try {
         const pins = await getPins(this.currentPage, 20);

         this.hasMore = pins.length === 20;
         const newPins = pins.filter(pin => !this.loadedPinIds.has(pin.id));

         if (newPins.length > 0) {
            newPins.forEach(pin => this.loadedPinIds.add(pin.id));

            const currentPins = store.state.allPins || [];

            // СОЗДАЕМ НОВЫЙ МАССИВ БЕЗ ДУБЛИКАТОВ
            const allCurrentIds = new Set(currentPins.map(p => p.id));
            const reallyNewPins = newPins.filter(pin => !allCurrentIds.has(pin.id));

            if (reallyNewPins.length > 0) {
               store.setState({
                  allPins: [...currentPins, ...reallyNewPins],
                  hasMorePins: this.hasMore,
                  isLoading: false
               });
            } else {
               store.setState({ isLoading: false });
            }
         } else {
            store.setState({ isLoading: false });
         }

         this.currentPage++;
      } catch (error) {
         console.error(' Ошибка загрузки пинов:', error);
         store.setState({ isLoading: false });
      } finally {
         this.isLoading = false;
      }
   }

   renderPins(pins, append = false) {

      if (this.noPinsMessage) {
         this.noPinsMessage.remove();
         this.noPinsMessage = null;
      }

      if (!append) {
         const cards = this.container.querySelectorAll('.pin-card');
         cards.forEach(el => el.remove());
         this.pinCards = [];
      }

      if (pins.length === 0) {
         const messageContainer = document.createElement('div');
         messageContainer.className = 'no-pins-container';

         const message = document.createElement('div');
         message.className = 'no-pins-message';

         if (store.state.currentBoardId) {
            const board = store.state.boards.find(b => b.id === store.state.currentBoardId);
            const boardName = board ? board.name : 'этой';
            message.innerHTML = `
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="9" y1="9" x2="15" y2="15"></line>
            <line x1="15" y1="9" x2="9" y2="15"></line>
          </svg>
          <h3>В доске «${boardName}» пока нет пинов</h3>
          <p>Добавьте пины в доску, нажав на кнопку «Добавить на доску»</p>
        `;
         } else {
            message.innerHTML = `
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h3>Пины не найдены</h3>
          <p>Попробуйте изменить параметры поиска</p>
        `;
         }

         messageContainer.appendChild(message);

         if (this.sentinel) {
            this.container.insertBefore(messageContainer, this.sentinel);
         } else {
            this.container.appendChild(messageContainer);
         }

         this.noPinsMessage = messageContainer;
         return;
      }

      // Убираем дубликаты из массива для рендеринга
      const uniquePins = [];
      const seenIds = new Set();

      pins.forEach(pin => {
         if (!seenIds.has(pin.id)) {
            seenIds.add(pin.id);
            uniquePins.push(pin);
         }
      });

      const fragment = document.createDocumentFragment();

      uniquePins.forEach(pin => {
         const card = new PinCard(pin);
         const cardElement = card.render();
         fragment.appendChild(cardElement);
         this.pinCards.push(card);
      });

      if (this.sentinel) {
         this.container.insertBefore(fragment, this.sentinel);
      } else {
         this.container.appendChild(fragment);
      }
   }

   destroy() {
      if (this.unsubscribe) {
         this.unsubscribe();
      }
      if (this.observer) {
         this.observer.disconnect();
      }
   }
}