
const app = document.getElementById('app');
const pin = document.createElement('div');
pin.classList.add('pin-card');
const imgPin = document.createElement('img');
imgPin.src = pinCard.imageUrl;
imgPin.classList.add('img-pin');
const hashtagsPin = document.createElement('div');
hashtagsPin.classList.add('hashtags-pin');
pinCard.hashtags.forEach(tag => {
   const hashtag = document.createElement('div');
   hashtag.classList.add('hashtag');
   hashtag.textContent = `#${tag}`;
   hashtagsPin.append(hashtag);
});
const pinInfo = document.createElement('div');
pinInfo.classList.add('pin-info');
const avatar = document.createElement('img');
avatar.src = pinCard.avatar;
avatar.classList.add('avatar-img');
const pinText = document.createElement('div');
pinText.classList.add('pin-text');
const authorText = document.createElement('p');
authorText.classList.add('author-text');
authorText.textContent = pinCard.authorName;
const descriptionPin = document.createElement('p');
descriptionPin.classList.add('description-text');
descriptionPin.textContent = pinCard.description;
const moreBtn = document.createElement('button');
moreBtn.classList.add('more-btn');
moreBtn.textContent = '...more';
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
