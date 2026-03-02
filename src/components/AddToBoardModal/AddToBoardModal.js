
import Modal from "../Modal/Modal.js";
import store from "../../modules/state/store.js";
import Storage from "../../modules/storage/storage.js";

export default class AddToBoardModal extends Modal {
    constructor({ pinId, addPinToBoard }) {
        super({
            title: "Добавить в доску",
            content: AddToBoardModal.renderBoardsList(),
            onClose: () => {}
        });

        this.pinId = pinId;
        this.addPinToBoard = addPinToBoard;

        this.selectedBoardId = null;

        this.attachBoardEvents();
        this.addSubmitButton();
    }

    static renderBoardsList() {
        const boards = store.state.boards;

        if (!boards.length) {
            return `<p>У вас пока нет досок</p>`;
        }

        return `
      <ul class="modal-board-list">
        ${boards
            .map(
                (b) => `
          <li class="modal-board-item" data-id="${b.id}">
            ${b.title}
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

    addSubmitButton() {
        const footer = this.overlay.querySelector(".modal-footer");

        const btn = document.createElement("button");
        btn.className = "modal-submit";
        btn.textContent = "Добавить";

        btn.addEventListener("click", () => this.handleSubmit());

        footer.appendChild(btn);
    }

    handleSubmit() {
        if (!this.selectedBoardId) {
            alert("Выберите доску");
            return;
        }

        this.addPinToBoard(this.pinId, this.selectedBoardId);

        alert("Пин добавлен в доску!");

        this.close();
    }
}
