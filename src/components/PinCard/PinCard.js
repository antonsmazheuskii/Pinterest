import AddToBoardModal from '../AddToBoardModal/AddToBoardModal.js';
import { addPinToBoard, removePinFromBoard, getPins, getBoards } from '../../modules/api/api.js';
import { store } from '../../modules/state/store.js';
import ReportModal from "../ReportModal/ReportModal.js";
import Storage from '../../modules/storage/storage.js';

function createDomElement(parameters) {
   const { tagName, atributes = {}, textContent = '' } = parameters;
   const element = document.createElement(tagName);
   if (atributes.className) {
      element.className = atributes.className;
   }
   if (textContent) {
      element.textContent = textContent;
   }
   return element;
}

function createSvgButton(className, svgContent, title) {
   const btn = createDomElement({ tagName: 'button', atributes: { className } });
   btn.innerHTML = svgContent;
   if (title) btn.title = title;
   return btn;
}

function createHashtags(hashtags) {
   const container = createDomElement({ tagName: 'div', atributes: { className: 'hashtags-pin' } });
   hashtags.forEach(tag => {
      const hashtag = createDomElement({ tagName: 'div', atributes: { className: 'hashtag' }, textContent: `#${tag}` });

      hashtag.addEventListener('click', (e) => {
         e.stopPropagation();
         store.addTag(tag);
      });

      container.append(hashtag);
   });
   return container;
}

export class PinCard {
   constructor(pinData) {
      this.pin = pinData;
   }

   isInCurrentBoard() {
      const currentBoardId = store.state.currentBoardId;
      if (!currentBoardId) return false;

      return this.pin.boardIds && this.pin.boardIds.includes(currentBoardId);
   }

   render() {
      const pin = createDomElement({ tagName: 'div', atributes: { className: 'pin-card' } });
      const imgWrapper = createDomElement({ tagName: 'div', atributes: { className: 'img-wrapper' } });

      const addBtn = createDomElement({
         tagName: 'button',
         atributes: { className: 'add-btn' },
         textContent: 'Добавить на доску'
      });

      const removeIconSvg = `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
  <line x1="8" y1="8" x2="16" y2="16"></line>
  <line x1="16" y1="8" x2="8" y2="16"></line>
</svg>`;

      // Кнопка удаления с доски с аналогичными стилями, но отдельным классом
      const removeFromBoardBtn = createSvgButton('remove-board-btn', removeIconSvg, 'Убрать с доски');
      removeFromBoardBtn.style.display = this.isInCurrentBoard() ? 'inline-block' : 'none';

      const isHidden = store.state.hiddenPinIds.includes(this.pin.id);

      const hideBtn = createSvgButton('hide-btn', isHidden ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
  <circle cx="12" cy="12" r="3"></circle>
</svg>`: ` 
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
  <line x1="1" y1="1" x2="23" y2="23"></line>
</svg>`, isHidden ? 'Показать' : 'Скрыть');

      const complainBtn = createSvgButton('complain-btn', `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
  <line x1="4" y1="22" x2="4" y2="15"></line>
</svg>`, 'Пожаловаться');

      if (this.isInCurrentBoard()) {
         addBtn.style.display = 'none';
      } else {
         removeFromBoardBtn.style.display = 'none';
      }

      const imgPin = createDomElement({ tagName: 'img', atributes: { className: 'img-pin' } });
      imgPin.src = this.pin.imageUrl;
      imgPin.alt = this.pin.description;
      imgPin.setAttribute("loading", "lazy");

      const hashtagsPin = createHashtags(this.pin.hashtags);

      const pinInfo = createDomElement({ tagName: 'div', atributes: { className: 'pin-info' } });
      const avatar = createDomElement({ tagName: 'img', atributes: { className: 'avatar-img' } });
      avatar.src = this.pin.author.avatar;
      avatar.alt = this.pin.author.name;

      const pinText = createDomElement({ tagName: 'div', atributes: { className: 'pin-text' } });
      const authorText = createDomElement({ tagName: 'p', atributes: { className: 'author-text' }, textContent: this.pin.author.name });
      const descriptionPin = createDomElement({ tagName: 'p', atributes: { className: 'description-text' }, textContent: this.pin.description });
      const moreBtn = createDomElement({ tagName: 'button', atributes: { className: 'more-btn' }, textContent: '...ещё' });

      if (this.pin.description.length <= 30) {
         moreBtn.style.display = 'none';
      }

      // ========== ОБРАБОТЧИКИ ==========

      addBtn.addEventListener('click', (e) => {
         e.stopPropagation();
         e.preventDefault();

         addBtn.style.backgroundColor = '#4CAF50';
         addBtn.textContent = '⏳ Добавление...';

         const modal = new AddToBoardModal({
            pinId: this.pin.id,
            onSuccess: (pinId, boardId) => {
               addBtn.style.backgroundColor = '#4CAF50';
               addBtn.textContent = 'Добавлено';

               if (boardId === store.state.currentBoardId) {
                  setTimeout(() => {
                     addBtn.style.display = 'none';
                  }, 1000);
               } else {
                  setTimeout(() => {
                     addBtn.style.backgroundColor = '#e60023';
                     addBtn.textContent = 'Добавить на доску';
                  }, 2000);
               }
            }
         });

         modal.onClose = () => {
            if (addBtn.style.backgroundColor !== '#4CAF50') {
               addBtn.style.backgroundColor = '#e60023';
               addBtn.textContent = 'Добавить на доску';
            }
         };
      });

      removeFromBoardBtn.addEventListener('click', async (e) => {
         e.stopPropagation();
         e.preventDefault();

         const currentBoardId = store.state.currentBoardId;
         if (!currentBoardId) {
            return;
         }

         removeFromBoardBtn.disabled = true;
         removeFromBoardBtn.innerHTML = '⏳';

         try {
            await removePinFromBoard(this.pin.id, currentBoardId);

            const [updatedPins, updatedBoards] = await Promise.all([
               getPins(1, 100),
               getBoards()
            ]);

            const updatedPin = updatedPins.find(p => p.id === this.pin.id);
            const currentPins = store.state.allPins;
            const updatedPinsList = updatedPin
               ? currentPins.map(p => (p.id === this.pin.id ? updatedPin : p))
               : currentPins.filter(p => p.id !== this.pin.id);

            store.setState({
               allPins: updatedPinsList,
               boards: updatedBoards
            });

         } catch (error) {
            console.error('Ошибка удаления пина с доски:', error);
         } finally {
            removeFromBoardBtn.disabled = false;
            removeFromBoardBtn.innerHTML = removeIconSvg;
         }
      });

      hideBtn.addEventListener('click', (e) => {
         e.stopPropagation();
         e.preventDefault();

         const isHidden = store.state.hiddenPinIds.includes(this.pin.id);

         let updatedHidden;
         if (isHidden) {
            // убираем из скрытых
            updatedHidden = store.state.hiddenPinIds.filter(id => id !== this.pin.id);
         } else {
            // добавляем в скрытые
            updatedHidden = [...store.state.hiddenPinIds, this.pin.id];
         }


         store.setState({ hiddenPinIds: updatedHidden });
         Storage.saveHiddenPins(updatedHidden);
      });

      complainBtn.addEventListener('click', (e) => {
         e.stopPropagation();
         e.preventDefault();
         new ReportModal({ pin: this.pin });
      });

      moreBtn.addEventListener('click', (e) => {
         e.stopPropagation();
         e.preventDefault();

         descriptionPin.classList.toggle('expanded');
         moreBtn.textContent = descriptionPin.classList.contains('expanded') ? 'скрыть' : '...ещё';
      });


      imgWrapper.append(imgPin, addBtn, hideBtn, removeFromBoardBtn, complainBtn);
      pinText.append(authorText, descriptionPin);
      pinInfo.append(avatar, pinText, moreBtn);
      pin.append(imgWrapper, pinInfo, hashtagsPin);

      return pin;
   }
}
