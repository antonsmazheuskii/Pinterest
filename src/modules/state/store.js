//Единое хранилище состояния приложения
import Storage from "../../modules/storage/storage.js";

class Store {
   constructor() {
      this.state = {
         allPins: [],
         boards: [],

         // Отфильтрованные данные (то, что видит пользователь)
         filteredPins: [], // пины после применения всех фильтров

         // Текущие фильтры и состояние UI
         currentBoardId: null,
         hiddenPinIds: [],
         hiddenBoardIds: [],
         searchQuery: '',
         activeTags: [],

         // Для пагинации
         currentPage: 1,
         hasMorePins: true,
         isLoading: false,

         //Для отображения скрытых
         showHiddenPins: false
      };
      // Подписчики (компоненты, которые нужно обновлять при изменениях)
      this.subscribers = [];
   };


   //Подписка на изменения стора
   subscribe(callback) {
      this.subscribers.push(callback);

      return () => {
         this.subscribers = this.subscribers.filter(cb => cb !== callback);
      };
   }

   // Обновление состояния
   setState(newData) {
      this.state = {
         ...this.state,
         ...newData
      };

      this.applyFilters();
      this.notifySubscribers();
   }

   //Применение всех активных фильтров к пинам. Вызывается автоматически при любом изменении
   applyFilters() {
      let filtered = [...this.state.allPins];

      // Если включен режим "показать скрытые пины"
      if (this.state.showHiddenPins) {
         filtered = filtered.filter(pin => this.state.hiddenPinIds.includes(pin.id));
      } else {
         //Исключаем скрытые пины
         if (this.state.hiddenPinIds.length > 0) {
            filtered = filtered.filter(pin =>
               !this.state.hiddenPinIds.includes(pin.id)
            );
         }

         //Фильтр по выбранной доске
         if (this.state.currentBoardId) {
            filtered = filtered.filter(pin => {
               const hasBoard = pin.boardIds && pin.boardIds.includes(this.state.currentBoardId);
               return hasBoard;
            });
         }

         // Фильтр по поисковому запросу
         if (this.state.searchQuery && this.state.searchQuery.trim() !== '') {
            const query = this.state.searchQuery.toLowerCase().trim();
            filtered = filtered.filter(pin => {
               const matchesDescription = pin.description &&
                  pin.description.toLowerCase().includes(query);
               const matchesHashtags = pin.hashtags &&
                  pin.hashtags.some(tag => tag.toLowerCase().includes(query));
               return matchesDescription || matchesHashtags;
            });
         }

         // Фильтр по тегам
         if (this.state.activeTags && this.state.activeTags.length > 0) {
            filtered = filtered.filter(pin => {
               return this.state.activeTags.every(tag =>
                  pin.hashtags && pin.hashtags.includes(tag)
               );
            });
         }

      }
      this.state.filteredPins = filtered;
   }

   //Оповещение всех подписчиков
   notifySubscribers() {
      this.subscribers.forEach(callback => {
         try {
            callback(this.state);
         } catch (error) {
            console.error('Ошибка в подписчике store:', error);
         }
      });
   }

   //Получение отфильтрованных пинов для отображения
   getFilteredPins() {
      return this.state.filteredPins;
   }

   //Получить все доски
   getBoards() {
      return this.state.boards;
   }

   //Получить название текущей доски
   getCurrentBoardName() {
      if (!this.state.currentBoardId) {
         return 'Все доски';
      }

      const board = this.state.boards.find(b => b.id === this.state.currentBoardId);
      return board ? board.name : 'Все доски';
   }

   //Получить активные теги
   getActiveTags() {
      return this.state.activeTags;
   }

   //Добавить пин в скрытые
   hidePin(pinId) {
      if (!this.state.hiddenPinIds.includes(pinId)) {
         const updatedHidden = [...this.state.hiddenPinIds, pinId];

         this.setState({
            hiddenPinIds: updatedHidden
         });

         Storage.saveHiddenPins(updatedHidden);
      }
   }

   //Добавить тег в активные фильтры
   addTag(tag) {
      if (!this.state.activeTags.includes(tag)) {
         this.setState({
            activeTags: [...this.state.activeTags, tag]
         });
      }
   }

   //Удалить тег из активных фильтров
   removeTag(tag) {
      this.setState({
         activeTags: this.state.activeTags.filter(t => t !== tag)
      });
   }

   //Очистить все фильтры (поиск и теги)
   clearFilters() {
      this.setState({
         searchQuery: '',
         activeTags: []
      });
   }

   //Обновить данные после загрузки
   setPinsFromServer(pins, hasMore) {
      // Убедимся, что нет дубликатов
      const uniquePins = [];
      const seenIds = new Set();

      pins.forEach(pin => {
         if (!seenIds.has(pin.id)) {
            seenIds.add(pin.id);
            uniquePins.push(pin);
         }
      });

      this.setState({
         allPins: uniquePins,
         filteredPins: uniquePins,
         hasMorePins: hasMore,
         isLoading: false
      });
   }

   //Добавить новые пины (для бесконечной прокрутки)
   addMorePins(newPins, hasMore) {
      // Объединяем и убираем дубликаты
      const allPins = [...this.state.allPins, ...newPins];
      const uniquePins = [];
      const seenIds = new Set();

      allPins.forEach(pin => {
         if (!seenIds.has(pin.id)) {
            seenIds.add(pin.id);
            uniquePins.push(pin);
         }
      });

      this.setState({
         allPins: uniquePins,
         hasMorePins: hasMore,
         isLoading: false
      });
   }

   async refreshPins() {
      try {
         const pins = await getPins(1, 100); // загружаем все пины
         this.setState({ allPins: pins });
      } catch (error) {
         console.error('Ошибка обновления пинов:', error);
      }
   }
}

export const store = new Store();