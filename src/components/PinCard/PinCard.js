
import { store } from '../../modules/state/store.js';
const app = document.getElementById('app');
let currentPage = 1;
let isLoading = false;
let hasMore = true;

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
      container.append(hashtag);
   });
   return container;
}

export class PinCard {
   constructor(pinData) {
      this.pin = pinData;
   }

   render() {
      const pin = createDomElement({ tagName: 'div', atributes: { className: 'pin-card' } });
      const imgWrapper = createDomElement({ tagName: 'div', atributes: { className: 'img-wrapper' } });
      const addBtn = createDomElement({ tagName: 'button', atributes: { className: 'add-btn' }, textContent: 'Добавить на доску' });
      const hideBtn = createSvgButton('hide-btn', `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
  <line x1="1" y1="1" x2="23" y2="23"></line>
</svg>`, 'Скрыть');
      const complainBtn = createSvgButton('complain-btn', `
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
  <line x1="4" y1="22" x2="4" y2="15"></line>
</svg>`, 'Пожаловаться');
      const imgPin = createDomElement({ tagName: 'img', atributes: { className: 'img-pin' } });
      imgPin.src = this.pin.imageUrl;
      imgPin.setAttribute("loading", "lazy");

      const hashtagsPin = createHashtags(this.pin.hashtags);

      const pinInfo = createDomElement({ tagName: 'div', atributes: { className: 'pin-info' } });
      const avatar = createDomElement({ tagName: 'img', atributes: { className: 'avatar-img' } });
      avatar.src = this.pin.author.avatar;

      const pinText = createDomElement({ tagName: 'div', atributes: { className: 'pin-text' } });
      const authorText = createDomElement({ tagName: 'p', atributes: { className: 'author-text' }, textContent: `${this.pin.author.name}` });
      const descriptionPin = createDomElement({ tagName: 'p', atributes: { className: 'description-text' }, textContent: `${this.pin.description}` });
      const moreBtn = createDomElement({ tagName: 'button', atributes: { className: 'more-btn' }, textContent: '...ещё' });

      if (this.pin.description.length <= 30) {
         moreBtn.style.display = 'none';
      }

      imgWrapper.append(imgPin, addBtn, hideBtn, complainBtn);
      pinText.append(authorText, descriptionPin);
      pinInfo.append(avatar, pinText, moreBtn);
      pin.append(imgWrapper, pinInfo, hashtagsPin);

      return pin;
   }
}








