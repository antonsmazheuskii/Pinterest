import { getPins } from "../../modules/api/api";

const app = document.getElementById('app');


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


function renderPin(pinCard) {
   const pin = createDomElement({ tagName: 'div', atributes: { className: 'pin-card' } });
   const imgPin = createDomElement({ tagName: 'img', atributes: { className: 'img-pin' } });
   imgPin.src = pinCard.imageUrl;

   const hashtagsPin = createDomElement({ tagName: 'div', atributes: { className: 'hashtags-pin' } });
   pinCard.hashtags.forEach(tag => {
      const hashtag = createDomElement({ tagName: 'div', atributes: { className: 'hashtag' }, textContent: `#${tag}` });
      hashtagsPin.append(hashtag);
   });

   const pinInfo = createDomElement({ tagName: 'div', atributes: { className: 'pin-info' } });
   const avatar = createDomElement({ tagName: 'img', atributes: { className: 'avatar-img' } });
   avatar.src = pinCard.author.avatar;

   const pinText = createDomElement({ tagName: 'div', atributes: { className: 'pin-text' } });
   const authorText = createDomElement({ tagName: 'p', atributes: { className: 'author-text' }, textContent: `${pinCard.author.name}` });
   const descriptionPin = createDomElement({ tagName: 'p', atributes: { className: 'description-text' }, textContent: `${pinCard.description}` });
   const moreBtn = createDomElement({ tagName: 'button', atributes: { className: 'more-btn' }, textContent: '...more' });
   if (pinCard.description.length < 31) {
      moreBtn.style.display = 'none';
   }
   pinText.append(authorText, descriptionPin,);
   pinInfo.append(avatar, pinText, moreBtn);
   pin.append(imgPin, pinInfo, hashtagsPin);
   app.append(pin);

   moreBtn.addEventListener('click', () => {
      descriptionPin.classList.toggle('expanded');

      if (descriptionPin.classList.contains('expanded')) {
         moreBtn.textContent = 'hide';
      } else {
         moreBtn.textContent = '...more';
      }
   });
}

function renderPins(pins) {
   pins.forEach(pinCard => {
      renderPin(pinCard);
   })
}

async function loadPins() {
   const pins = await getPins(1, 10);
   renderPins(pins);

}

loadPins();

