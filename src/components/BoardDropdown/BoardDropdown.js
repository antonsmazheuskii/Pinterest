import { store } from "../../modules/state/store.js";
import storage from "../../modules/storage/storage.js";
import Dropdown from "../Dropdown/Dropdown.js";

export default class BoardDropdown extends Dropdown {
   constructor({ root }) {
      const currentBoardId = storage.getCurrentBoard();
      const boards = store.state.boards || [];

      console.log('BoardDropdown constructor', { boards, currentBoardId });

      super({
         root,
         items: BoardDropdown._mapBoards(boards),
         selectedId: currentBoardId,
         onSelect: (boardId) => {
            console.log('Board selected:', boardId);
            storage.saveCurrentBoard(boardId);
            store.setState({ currentBoardId: boardId });
         }
      });

      store.subscribe((state) => {
         console.log('Store updated, boards:', state.boards);
         if (state.boards) {
            this.updateItems(BoardDropdown._mapBoards(state.boards));
         }
         if (state.currentBoardId) {
            this.updateSelected(state.currentBoardId);
         } else {
            // Сброс на "Выбрать доску"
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
}