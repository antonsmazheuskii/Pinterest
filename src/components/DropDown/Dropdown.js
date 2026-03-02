
export default class Dropdown {
    constructor({
                    root,
                    items = [],
                    selectedId = null,
                    onSelect = () => {}
                }) {
        this.root = root;
        this.items = items;
        this.selectedId = selectedId;
        this.onSelect = onSelect;

        this.isOpen = false;

        this.render();
        this.attachEvents();
    }

    render() {
        this.root.classList.add("dropdown");

        this.root.innerHTML = `
      <button class="dropdown__button">
        <span class="dropdown__label">${this.getSelectedTitle()}</span>
        <span class="dropdown__arrow">▼</span>
      </button>

      <ul class="dropdown__list ${this.isOpen ? "open" : ""}">
        ${this.items
            .map(
                item => `
              <li class="dropdown__item" data-id="${item.id}">
                ${item.title}
              </li>
            `
            )
            .join("")}
      </ul>
    `;
    }

    getSelectedTitle() {
        const found = this.items.find(i => i.id === this.selectedId);
        return found ? found.title : "Выбрать…";
    }

    attachEvents() {
        const button = this.root.querySelector(".dropdown__button");
        const list = this.root.querySelector(".dropdown__list");

        button.addEventListener("click", () => {
            this.isOpen = !this.isOpen;
            list.classList.toggle("open", this.isOpen);
        });

        list.addEventListener("click", (e) => {
            const li = e.target.closest(".dropdown__item");
            if (!li) return;

            const id = li.dataset.id;
            this.handleItemClick(id);
        });

        document.addEventListener("click", (e) => {
            if (!this.root.contains(e.target)) {
                this.close();
            }
        });
    }

    handleItemClick(id) {
        this.selectedId = id;
        this.onSelect(id);
        this.close();
        this.render();
    }

    close() {
        this.isOpen = false;
        const list = this.root.querySelector(".dropdown__list");
        if (list) list.classList.remove("open");
    }

    updateItems(items) {
        this.items = items;
        this.render();
    }

    updateSelected(id) {
        this.selectedId = id;
        this.render();
    }
}
