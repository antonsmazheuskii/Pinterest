//Базовый URL для всех запросов к MockAPI
const BASE_URL = 'https://699a3082377ac05ce28d6ef2.mockapi.io/pinterest-clone-api/';

//Универсальная функция для выполнения HTTP-запросов
//endpoint - конечная точка API (например '/pins')
//options - опции fetch (method, headers, body и т.д.)

async function request(endpoint, options = {}) {
   try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
         headers: {
            'Content-Type': 'application/json',
         },
         ...options
      });

      if (!response.ok) {
         throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
   } catch (error) {
      console.error('API Error:', error);
      throw error;
   }
}

//Получить пины с пагинацией: page - номер страницы, limit - сколько пинов на странице
//Получить первые 20 пинов: const pins = await getPins(1, 20);
//Получить следующие 20 пинов: const nextPins = await getPins(2, 20);
export async function getPins(page = 1, limit = 20) {
   return request(`/pins?page=${page}&limit=${limit}`);
}

//Получить один пин по ID
export async function getPinById(pinId) {
   return request(`/pins/${pinId}`);
}

//Создать новый пин
export async function createPin(pinData) {
   return request('/pins', {
      method: 'POST',
      body: JSON.stringify(pinData)
   });
}

//Получить все доски
export async function getBoards() {
   return request('/boards');
}

//Получить одну доску по ID
export async function getBoardById(boardId) {
   return request(`/boards/${boardId}`);
}

//Создать новую доску
export async function createBoard(boardName) {
   const newBoard = {
      name: boardName,
      pinIds: []
   };

   return request('/boards', {
      method: 'POST',
      body: JSON.stringify(newBoard)
   });
}

//Добавить пин в доску
// Добавить пин в доску (обновляет и доску, и пин)
export async function addPinToBoard(pinId, boardId) {
   try {
      const board = await request(`/boards/${boardId}`);
      console.log('Текущая доска:', board);

      const pin = await request(`/pins/${pinId}`);
      console.log('Текущий пин:', pin);

      let updatedBoard = board;
      if (!board.pinIds.includes(pinId)) {
         board.pinIds.push(pinId);
         updatedBoard = await request(`/boards/${boardId}`, {
            method: 'PUT',
            body: JSON.stringify(board)
         });
      }

      let updatedPin = pin;
      const currentBoardIds = pin.boardIds || [];
      if (!currentBoardIds.includes(boardId)) {
         pin.boardIds = [...currentBoardIds, boardId];
         updatedPin = await request(`/pins/${pinId}`, {
            method: 'PUT',
            body: JSON.stringify(pin)
         });
      }

      return { board: updatedBoard, pin: updatedPin };

   } catch (error) {
      console.error('Ошибка добавления пина в доску:', error);
      throw error;
   }
}

//Удалить пин из доски
export async function removePinFromBoard(pinId, boardId) {
   try {
      const board = await request(`/boards/${boardId}`);
      const pin = await request(`/pins/${pinId}`);

      let updatedBoard = board;
      if (Array.isArray(board.pinIds)) {
         const newPinIds = board.pinIds.filter(id => id !== pinId);
         if (newPinIds.length !== board.pinIds.length) {
            board.pinIds = newPinIds;
            updatedBoard = await request(`/boards/${boardId}`, {
               method: 'PUT',
               body: JSON.stringify(board)
            });
         }
      }

      let updatedPin = pin;
      if (Array.isArray(pin.boardIds)) {
         const newBoardIds = pin.boardIds.filter(id => id !== boardId);
         if (newBoardIds.length !== pin.boardIds.length) {
            pin.boardIds = newBoardIds;
            updatedPin = await request(`/pins/${pinId}`, {
               method: 'PUT',
               body: JSON.stringify(pin)
            });
         }
      }

      return { board: updatedBoard, pin: updatedPin };
   } catch (error) {
      console.error('Ошибка удаления пина из доски:', error);
      throw error;
   }
}

// Отправить жалобу на пин
export async function reportPin(pinId, reason, comment = '') {
   return {
      success: true,
      message: 'Жалоба принята'
   };
}

//Проверить, работает ли API
export async function healthCheck() {
   try {
      await request('/pins?page=1&limit=1');
      return true;
   } catch {
      return false;
   }
}

// Обновить пин
export async function updatePin(pinId, updatedData) {
   return request(`/pins/${pinId}`, {
      method: 'PUT',
      body: JSON.stringify(updatedData)
   });
}

//Получить пины из конкретной доски
export async function getPinsByBoard(boardId) {
   const board = await getBoardById(boardId);
   const allPins = await getPins(1, 100);
   return allPins.filter(pin => board.pinIds.includes(pin.id));
}