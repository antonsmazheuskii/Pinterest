import { store } from './modules/state/store.js';
import { getPins, getBoards } from './modules/api/api.js';
import storage from './modules/storage/storage.js';
import { HomePage } from './pages/Home.js';
import { Header } from './components/Header/Header.js';

async function initApp() {
  // Восстанавливаем данные из localStorage
  const hiddenPins = storage.getHiddenPins();
  const currentBoardId = storage.getCurrentBoard();

  store.setState({
    hiddenPinIds: hiddenPins,
    currentBoardId
  });

  // Загружаем данные с сервера
  try {
    store.setState({ isLoading: true });

    const [pins, boards] = await Promise.all([
      getPins(1, 20),
      getBoards()
    ]);

    store.setPinsFromServer(pins, pins.length === 20);
    store.setState({ boards });

    // Сохраняем доски в localStorage
    storage.saveBoards(boards);

  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
  }

  const headerContainer = document.getElementById('header-container');
  if (headerContainer) {
    const header = new Header();
    headerContainer.appendChild(header.element);
  }

  const pinsContainer = document.getElementById('pins-container');
  if (pinsContainer) {
    new HomePage(pinsContainer);
  }
}

document.addEventListener('DOMContentLoaded', initApp);