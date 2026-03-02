
import Dropdown from "../Dropdown/Dropdown.js";
import Storage from "../../modules/storage/storage.js";
import store from "../../modules/state/store.js";

export default class BoardDropdown extends Dropdown {
    constructor({ root }) {
        const boards = Storage.getBoards();

        super({
            root,
            items: boards.map(b => ({ id: b.id, title: b.title })),
            selectedId: Storage.getCurrentBoard(),
            onSelect: () => {}
        });

        store.subscribe((state) => {
            this.updateSelected(state.currentBoardId);
            this.updateItems(this._mapBoards(Storage.getBoards()));
        });
    }

    _mapBoards(boards) {
        return boards.map(b => ({ id: b.id, title: b.title }));
    }

    handleItemClick(boardId) {
        Storage.saveCurrentBoard(boardId);

        store.setState({ currentBoardId: boardId });

        super.handleItemClick(boardId);
    }
}
