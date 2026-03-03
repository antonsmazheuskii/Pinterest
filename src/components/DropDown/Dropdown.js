export default class Dropdown {
   constructor({ root, items = [], selectedId = null, onSelect = () => { } }) {
      this.root = root;
      this.items = items;
      this.selectedId = selectedId;
      this.onSelect = onSelect;
      this.isOpen = false;

      this.render();
      this.attachEvents();
   }

   render() {
      this.root.innerHTML = '';
      this.root.classList.add("dropdown");

      this.button = document.createElement('button');
      this.button.className = "dropdown__button";
      this.button.innerHTML = `
            <span class="dropdown__label">${this.getSelectedTitle()}</span>
            <span class="dropdown__arrow">▼</span>
        `;

      this.list = document.createElement('ul');
      this.list.className = "dropdown__list";
      this.list.style.display = 'none';

      this.renderList();

      this.root.appendChild(this.button);
      this.root.appendChild(this.list);
   }

   renderList() {
      this.list.innerHTML = '';

      if (this.items.length === 0) {
         const emptyItem = document.createElement('li');
         emptyItem.className = "dropdown__item empty";
         emptyItem.textContent = "Нет досок";
         this.list.appendChild(emptyItem);
      } else {
         this.items.forEach(item => {
            const li = document.createElement('li');
            li.className = "dropdown__item";
            li.dataset.id = item.id;
            li.textContent = item.title;
            this.list.appendChild(li);
         });
      }
   }

   getSelectedTitle() {
      const found = this.items.find(i => i.id === this.selectedId);
      return found ? found.title : "Выбрать доску";
   }

   attachEvents() {
      this.button.addEventListener("click", (e) => {
         e.stopPropagation();
         this.isOpen = !this.isOpen;
         this.list.style.display = this.isOpen ? 'block' : 'none';
      });

      this.list.addEventListener("click", (e) => {
         const li = e.target.closest(".dropdown__item");
         if (!li || li.classList.contains('empty')) return;

         const id = li.dataset.id;
         const selectedItem = this.items.find(i => i.id === id);

         if (selectedItem) {
            this.selectedId = id;
            this.button.querySelector('.dropdown__label').textContent = selectedItem.title;
            this.onSelect(id);
            this.isOpen = false;
            this.list.style.display = 'none';
         }
      });

      document.addEventListener("click", (e) => {
         if (!this.root.contains(e.target)) {
            this.isOpen = false;
            this.list.style.display = 'none';
         }
      });
   }

   updateItems(items) {
      this.items = items;
      this.renderList();
   }

   updateSelected(id) {
      this.selectedId = id;
      const found = this.items.find(i => i.id === id);
      if (found) {
         const label = this.button?.querySelector('.dropdown__label');
         if (label) label.textContent = found.title;
      }
   }

}