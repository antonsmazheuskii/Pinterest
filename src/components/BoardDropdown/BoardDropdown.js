import { store } from "../../modules/state/store.js";
import storage from "../../modules/storage/storage.js";
import Dropdown from "../Dropdown/Dropdown.js";

export default class BoardDropdown extends Dropdown {
   constructor({ root }) {
      const currentBoardId = storage.getCurrentBoard();
      const boards = store.state.boards || [];

      super({
         root,
         items: BoardDropdown._mapBoards(boards),
         selectedId: currentBoardId,
         onSelect: (boardId) => {
            storage.saveCurrentBoard(boardId);
            store.setState({ currentBoardId: boardId });
         }
      });

      store.subscribe((state) => {
         if (state.boards) {
            this.updateItems(BoardDropdown._mapBoards(state.boards));
         }
         if (state.currentBoardId) {
            this.updateSelected(state.currentBoardId);
         } else {
            this.selectedId = null;
            const label = this.button?.querySelector('.dropdown__label');
            if (label) label.textContent = "Выбрать доску";
         }
      });
   }

   static _mapBoards(boards) {
      if (!boards || !Array.isArray(boards)) return [];
      return boards.map(b => ({
         id: b.id,
         title: b.name || b.title || "Без названия"
      }));
   }

   renderList() {
      this.list.innerHTML = '';

      if (!this.items.length) {
         const emptyItem = document.createElement('li');
         emptyItem.className = "dropdown__item empty";
         emptyItem.textContent = "Нет досок";
         this.list.appendChild(emptyItem);
         return;
      }

      this.items.forEach(item => {
         const li = document.createElement('li');
         li.className = "dropdown__item";
         li.dataset.id = item.id;

         const inner = document.createElement('div');
         inner.className = 'dropdown__item-inner';

         const titleSpan = document.createElement('span');
         titleSpan.className = 'dropdown__item-title';
         titleSpan.textContent = item.title;

         const deleteBtn = document.createElement('button');
         deleteBtn.className = 'dropdown__delete';
         deleteBtn.textContent = 'Удалить';
         deleteBtn.dataset.id = item.id;

         inner.appendChild(titleSpan);
         inner.appendChild(deleteBtn);
         li.appendChild(inner);
         this.list.appendChild(li);
      });
   }

   attachEvents() {
      if (this.list) {
         this.list.addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('.dropdown__delete');
            if (!deleteBtn) return;

            e.stopPropagation();
            e.preventDefault();

            const boardId = deleteBtn.dataset.id;
            if (!boardId) return;

            const hiddenBoardIds = store.state.hiddenBoardIds || [];
            const updatedHidden = hiddenBoardIds.includes(boardId)
               ? hiddenBoardIds
               : [...hiddenBoardIds, boardId];

            const visibleBoards = (store.state.boards || []).filter(b => b.id !== boardId);

            const newState = {
               hiddenBoardIds: updatedHidden,
               boards: visibleBoards
            };

            if (store.state.currentBoardId === boardId) {
               newState.currentBoardId = null;
               storage.saveCurrentBoard(null);
            }

            store.setState(newState);
            storage.saveHiddenBoards(updatedHidden);
            storage.saveBoards(visibleBoards);
         });
      }

      Dropdown.prototype.attachEvents.call(this);
   }
}
