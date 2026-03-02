import { store } from '../../../modules/state/store.js';
import { storage } from '../../../modules/state/storage.js';

export class Header {
  constructor() {
    this.element = null;
    this.dropdownMenu = null;
    this.render();
    this.attachEvents();
  }

  render() {
    this.element = document.createElement('header');
    this.element.className = 'app-header';

    this.element.innerHTML = `
            <div class="header-container">
                <div class="logo">
                    <h1>PinterestClone</h1>
                </div>
                
                <div class="search-container">
                    <input type="text" 
                           class="search-input" 
                           placeholder="Поиск по описанию и тегам..."
                           value="${store.state.searchQuery || ''}">
                </div>
                
                <div class="board-dropdown-container">
                    <button class="board-dropdown-btn">
                        <span class="board-name">${this.getCurrentBoardName()}</span>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="6 9 12 15 18 9"></polyline>
                        </svg>
                    </button>
                    
                    <div class="board-dropdown-menu hidden">
                        <div class="board-option" data-board-id="all">Все доски</div>
                        ${this.renderBoardOptions()}
                    </div>
                </div>
            </div>
        `;

    this.dropdownMenu = this.element.querySelector('.board-dropdown-menu');
  }

  getCurrentBoardName() {
    const boardId = store.state.currentBoardId;
    if (!boardId) return 'Все доски';

    const board = store.state.boards.find(b => b.id === boardId);
    return board ? board.name : 'Все доски';
  }

  renderBoardOptions() {
    const boards = store.state.boards;
    if (!boards || boards.length === 0) {
      return '<div class="board-option empty">Нет досок</div>';
    }

    return boards.map(board => `
            <div class="board-option" data-board-id="${board.id}">${board.name}</div>
        `).join('');
  }

  attachEvents() {
    if (!this.element) return;

    // Поиск с debounce
    const searchInput = this.element.querySelector('.search-input');
    let searchTimeout;

    searchInput.addEventListener('input', (e) => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        store.setState({ searchQuery: e.target.value });
      }, 300);
    });

    // Дропдаун досок
    const dropdownBtn = this.element.querySelector('.board-dropdown-btn');

    // Открытие/закрытие по клику на кнопку
    dropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.dropdownMenu.classList.toggle('hidden');
    });

    // Выбор доски
    this.dropdownMenu.addEventListener('click', (e) => {
      const option = e.target.closest('.board-option');
      if (!option || option.classList.contains('empty')) return;

      const boardId = option.dataset.boardId === 'all' ? null : option.dataset.boardId;

      // Обновляем store
      store.setState({ currentBoardId: boardId });

      // Сохраняем в localStorage
      storage.saveCurrentBoard(boardId);

      // Обновляем текст кнопки
      const boardNameSpan = this.element.querySelector('.board-name');
      boardNameSpan.textContent = option.textContent;

      // Закрываем дропдаун
      this.dropdownMenu.classList.add('hidden');
    });

    // Закрытие по клику вне
    document.addEventListener('click', (e) => {
      if (this.element && !this.element.contains(e.target)) {
        this.dropdownMenu.classList.add('hidden');
      }
    });

    // Подписка на изменения store для обновления списка досок
    store.subscribe(() => {
      const boardNameSpan = this.element?.querySelector('.board-name');
      if (boardNameSpan) {
        boardNameSpan.textContent = this.getCurrentBoardName();
      }

      // Обновляем список досок в дропдауне
      const dropdownMenu = this.element?.querySelector('.board-dropdown-menu');
      if (dropdownMenu) {
        dropdownMenu.innerHTML = `
                    <div class="board-option" data-board-id="all">Все доски</div>
                    ${this.renderBoardOptions()}
                `;
      }
    });
  }
}