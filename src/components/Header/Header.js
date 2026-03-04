import { store } from '../../modules/state/store.js';
import storage from '../../modules/storage/storage.js';
import BoardDropdown from '../BoardDropdown/BoardDropdown.js';

export class Header {
   constructor() {
      this.element = null;
      this.render();
      this.attachEvents();
   }

   render() {
      this.element = document.createElement('header');
      this.element.className = 'app-header';

      this.element.innerHTML = `
      <div class="header-container">
        <div class="logo">
          <h1 class="logo-link">PinterestClone</h1>
        </div>
        
        <div class="search-container">
          <input type="text" 
                 class="search-input" 
                 placeholder="Поиск по описанию и тегам..."
                 value="${store.state.searchQuery || ''}">
        </div>
        
        <div class="board-dropdown-container"></div>
        <button class="show-hidden-btn">Скрытые пины</button>
      </div>
    `;

      return this.element;
   }

   attachEvents() {
      const logo = this.element.querySelector('.logo h1');
      logo.addEventListener('click', (e) => {
         e.preventDefault();
         store.setState({ currentBoardId: null, showHiddenPins: false });
         storage.saveCurrentBoard(null);
      });

      const searchInput = this.element.querySelector('.search-input');
      let searchTimeout;

      searchInput.addEventListener('input', (e) => {
         clearTimeout(searchTimeout);
         searchTimeout = setTimeout(() => {
            store.setState({ searchQuery: e.target.value });
         }, 300);
      });

      const dropdownContainer = this.element.querySelector('.board-dropdown-container');
      if (dropdownContainer) {
         dropdownContainer.innerHTML = '';
         new BoardDropdown({ root: dropdownContainer });
      }
      const hiddenBtn = this.element.querySelector('.show-hidden-btn');

      hiddenBtn.addEventListener('click', () => {
         store.setState({ showHiddenPins: true });
      });

   }
}