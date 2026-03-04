const Storage = {
  _save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`Storage save error for key "${key}":`, e);
    }
  },

  _load(key, defaultValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (e) {
      console.error(`Storage load error for key "${key}":`, e);
      return defaultValue;
    }
  },

  saveBoards(boards) {
    this._save("boards", boards);
  },

  getBoards() {
    return this._load("boards", []);
  },

  saveHiddenBoards(boardIds) {
    this._save("hiddenBoards", boardIds);
  },

  getHiddenBoards() {
    return this._load("hiddenBoards", []);
  },

  saveHiddenPins(pinIds) {
    this._save("hiddenPins", pinIds);
  },

  getHiddenPins() {
    return this._load("hiddenPins", []);
  },

  saveCurrentBoard(boardId) {
    this._save("currentBoardId", boardId);
  },

  getCurrentBoard() {
    return this._load("currentBoardId", null);
  },

  saveBoardPins(boardId, pinIds) {
    const all = this._load("boardPins", {});
    all[boardId] = pinIds;
    this._save("boardPins", all);
  },

  getBoardPins(boardId) {
    const all = this._load("boardPins", {});
    return all[boardId] || [];
  }
};

export default Storage;
