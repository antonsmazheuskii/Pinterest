export const storage = {
  saveBoards(boards) {
    localStorage.setItem('boards', JSON.stringify(boards));
  },

  getBoards() {
    const data = localStorage.getItem('boards');
    return data ? JSON.parse(data) : [];
  },

  saveHiddenPins(pins) {
    localStorage.setItem('hiddenPins', JSON.stringify(pins));
  },

  getHiddenPins() {
    const data = localStorage.getItem('hiddenPins');
    return data ? JSON.parse(data) : [];
  },

  saveCurrentBoard(boardId) {
    if (boardId) {
      localStorage.setItem('currentBoard', boardId);
    } else {
      localStorage.removeItem('currentBoard');
    }
  },

  getCurrentBoard() {
    return localStorage.getItem('currentBoard') || null;
  }
};