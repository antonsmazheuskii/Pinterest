//Единое хранилище состояния приложения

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
         searchQuery: '',
         activeTags: [],

         // Для пагинации
         currentPage: 1,
         hasMorePins: true,
         isLoading: false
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

      if (this.state.hiddenPinIds.length > 0) {
         filtered = filtered.filter(pin =>
            !this.state.hiddenPinIds.includes(pin.id)
         );
      }

      if (this.state.currentBoardId) {
         filtered = filtered.filter(pin =>
            pin.boardIds && pin.boardIds.includes(this.state.currentBoardId)
         );
      }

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

      if (this.state.activeTags && this.state.activeTags.length > 0) {
         filtered = filtered.filter(pin => {
            return this.state.activeTags.every(tag =>
               pin.hashtags && pin.hashtags.includes(tag)
            );
         });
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
         this.setState({
            hiddenPinIds: [...this.state.hiddenPinIds, pinId]
         });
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
      this.setState({
         allPins: pins,
         filteredPins: pins,
         hasMorePins: hasMore,
         isLoading: false
      });
   }

   //Добавить новые пины (для бесконечной прокрутки)
   addMorePins(newPins, hasMore) {
      this.setState({
         allPins: [...this.state.allPins, ...newPins],
         hasMorePins: hasMore,
         isLoading: false
      });
   }

}

export const store = new Store();