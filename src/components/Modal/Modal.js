

export default class Modal {
    constructor({ title = "", content = "", onClose = () => {} }) {
        this.title = title;
        this.content = content;
        this.onClose = onClose;

        this.render();
        this.attachEvents();
    }

    render() {
        this.overlay = document.createElement("div");
        this.overlay.className = "modal-overlay";

        this.overlay.innerHTML = `
      <div class="modal-window">
        <div class="modal-header">
          <h2 class="modal-title">${this.title}</h2>
          <button class="modal-close">&times;</button>
        </div>

        <div class="modal-body">
          ${this.content}
        </div>

        <div class="modal-footer">
          <button class="modal-cancel">Отмена</button>
        </div>
      </div>
    `;

        document.body.appendChild(this.overlay);
    }

    attachEvents() {

        this.overlay.querySelector(".modal-close").addEventListener("click", () => this.close());

        this.overlay.querySelector(".modal-cancel").addEventListener("click", () => this.close());

        this.overlay.addEventListener("click", (e) => {
            if (e.target === this.overlay) this.close();
        });

        document.addEventListener("keydown", this._escHandler = (e) => {
            if (e.key === "Escape") this.close();
        });
    }

    close() {
        this.overlay.remove();
        document.removeEventListener("keydown", this._escHandler);
        this.onClose();
    }
}
