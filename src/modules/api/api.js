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
export async function addPinToBoard(pinId, boardId) {
  const board = await request(`/boards/${boardId}`);

  if (!board.pinIds.includes(pinId)) {
    board.pinIds.push(pinId);

    return request(`/boards/${boardId}`, {
      method: 'PUT',
      body: JSON.stringify(board)
    });
  }

  return board;
}

//Удалить пин из доски
export async function removePinFromBoard(pinId, boardId) {
  const board = await request(`/boards/${boardId}`);

  board.pinIds = board.pinIds.filter(id => id !== pinId);

  return request(`/boards/${boardId}`, {
    method: 'PUT',
    body: JSON.stringify(board)
  });
}

// Отправить жалобу на пин
export async function reportPin(pinId, reason, comment = '') {
  console.log('Жалоба отправлена:', { pinId, reason, comment });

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

//Получить пины из конкретной доски
export async function getPinsByBoard(boardId) {
  const board = await getBoardById(boardId);
  const allPins = await getPins(1, 100);
  return allPins.filter(pin => board.pinIds.includes(pin.id));
}