import './styles/reset.css';
import './styles/variables.css';
import './styles/base.css';

import { store } from './modules/state/store.js';
import { getPins, getBoards } from './modules/api/api.js';
import { storage } from './modules/storage/storage.js'; // Dev2
import { HomePage } from './pages/Home.js'; // Dev1

async function initApp() {
   //Восстанавливаем данные из localStorage (Dev2)
   //const hiddenPins = storage.getHiddenPins();
   //const currentBoardId = storage.getCurrentBoard();

   //store.setState({ 
   //   hiddenPinIds: hiddenPins, 
   //   currentBoardId 
   // });

   //Загружаем данные с сервера
   try {
      store.setState({ isLoading: true });

      const [pins, boards] = await Promise.all([
         getPins(1, 20),
         getBoards()
      ]);

      store.setPinsFromServer(pins, pins.length === 20);
      store.setState({ boards });

      console.log('Данные загружены:', { pins: pins.length, boards: boards.length });
   } catch (error) {
      console.error('Ошибка загрузки данных:', error);
   }

   //Рендерим главную страницу
   const app = document.getElementById('app');
   new HomePage(app); // Dev1
}

document.addEventListener('DOMContentLoaded', initApp);