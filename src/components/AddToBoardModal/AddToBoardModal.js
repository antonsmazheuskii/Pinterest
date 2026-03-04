import Modal from "../Modal/Modal.js";
import { store } from "../../modules/state/store.js";
import storage from "../../modules/storage/storage.js";
import { addPinToBoard, getBoards, getPins, createBoard } from "../../modules/api/api.js";

export default class AddToBoardModal extends Modal {
  constructor({ pinId, onSuccess }) {
    super({
      title: "Добавить в доску",
      content: AddToBoardModal.renderBoardsList(),
      onClose: () => { }
    });

    this.pinId = pinId;
    this.onSuccess = onSuccess || (() => { });
    this.selectedBoardId = null;

    this.attachBoardEvents();
    this.addCreateBoardButton();
    this.addSubmitButton();
  }

  static renderBoardsList() {
    const boards = store.state.boards || [];

    if (!boards.length) {
      return `<p class="modal-empty">У вас пока нет досок. Создайте первую!</p>`;
    }

    return `
      <ul class="modal-board-list">
        ${boards
        .map(
          (b) => `
          <li class="modal-board-item" data-id="${b.id}">
            <span class="modal-board-name">${b.name || b.title || "Без названия"}</span>
          </li>
        `
        )
        .join("")}
      </ul>
    `;
  }

  attachBoardEvents() {
    const list = this.overlay.querySelector(".modal-board-list");
    if (!list) return;

    list.addEventListener("click", (e) => {
      const li = e.target.closest(".modal-board-item");
      if (!li) return;

      list.querySelectorAll(".selected").forEach(el => el.classList.remove("selected"));
      li.classList.add("selected");
      this.selectedBoardId = li.dataset.id;
    });
  }

  addCreateBoardButton() {
    const footer = this.overlay.querySelector(".modal-footer");

    const createBtn = document.createElement("button");
    createBtn.className = "modal-create-btn";
    createBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
      </svg>
      Новая доска
    `;

    createBtn.addEventListener("click", () => this.handleCreateBoard());

    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = 'modal-buttons-left';
    buttonsContainer.appendChild(createBtn);

    footer.insertBefore(buttonsContainer, footer.firstChild);
  }

  addSubmitButton() {
    const footer = this.overlay.querySelector(".modal-footer");

    const submitBtn = document.createElement("button");
    submitBtn.className = "modal-submit";
    submitBtn.textContent = "Добавить";
    submitBtn.addEventListener("click", () => this.handleSubmit());

    footer.appendChild(submitBtn);
  }

  async handleCreateBoard() {
    const boardName = prompt("Введите название новой доски:", "Моя доска");

    if (!boardName || boardName.trim() === "") return;

    try {
      // Показываем состояние загрузки
      const createBtn = this.overlay.querySelector(".modal-create-btn");
      const originalText = createBtn.innerHTML;
      createBtn.innerHTML = '⏳ Создание...';
      createBtn.disabled = true;

      const newBoard = await createBoard(boardName.trim());

      const hiddenBoardIds = store.state.hiddenBoardIds || [];
      const allBoards = await getBoards();
      const visibleBoards = allBoards.filter(b => !hiddenBoardIds.includes(b.id));

      store.setState({ boards: visibleBoards });
      storage.saveBoards(visibleBoards);

      this.updateBoardList();

      this.selectedBoardId = newBoard.id;
      const newBoardItem = this.overlay.querySelector(`.modal-board-item[data-id="${newBoard.id}"]`);
      if (newBoardItem) {
        newBoardItem.classList.add('selected');
      }
      createBtn.innerHTML = originalText;
      createBtn.disabled = false;

    } catch (error) {
      console.error("Ошибка создания доски:", error);
      alert("Не удалось создать доску");

      // Восстанавливаем кнопку
      const createBtn = this.overlay.querySelector(".modal-create-btn");
      if (createBtn) {
        createBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Новая доска
        `;
        createBtn.disabled = false;
      }
    }
  }

  updateBoardList() {
    const body = this.overlay.querySelector(".modal-body");
    body.innerHTML = AddToBoardModal.renderBoardsList();
    this.attachBoardEvents();
  }

  async handleSubmit() {
    if (!this.selectedBoardId) {
      alert("Выберите доску");
      return;
    }

    try {
      const submitBtn = this.overlay.querySelector(".modal-submit");
      const originalText = submitBtn.textContent;
      submitBtn.textContent = "⏳ Добавление...";
      submitBtn.disabled = true;

      await addPinToBoard(this.pinId, this.selectedBoardId);

      await this.refreshPinData();

      if (store.state.currentBoardId === this.selectedBoardId) {
        store.applyFilters();
      }

      alert("Пин добавлен в доску!");
      this.onSuccess(this.pinId, this.selectedBoardId);
      this.close();

    } catch (error) {
      console.error("Ошибка добавления пина:", error);
      alert("Не удалось добавить пин в доску");

      const submitBtn = this.overlay.querySelector(".modal-submit");
      if (submitBtn) {
        submitBtn.textContent = "Добавить";
        submitBtn.disabled = false;
      }
    }
  }

  async refreshPinData() {
    try {
      const [updatedPins, updatedBoards] = await Promise.all([
        getPins(1, 100),
        getBoards()
      ]);

      const updatedPin = updatedPins.find(p => p.id === this.pinId);

      if (updatedPin) {
        const currentPins = store.state.allPins;
        const updatedPinsList = currentPins.map(p =>
          p.id === this.pinId ? updatedPin : p
        );

        const hiddenBoardIds = store.state.hiddenBoardIds || [];
        const visibleBoards = updatedBoards.filter(b => !hiddenBoardIds.includes(b.id));

        store.setState({
          allPins: updatedPinsList,
          boards: visibleBoards
        });
      }

      const hiddenBoardIds = store.state.hiddenBoardIds || [];
      const visibleBoards = updatedBoards.filter(b => !hiddenBoardIds.includes(b.id));
      storage.saveBoards(visibleBoards);

    } catch (error) {
      console.error('Ошибка обновления данных:', error);
    }
  }
}