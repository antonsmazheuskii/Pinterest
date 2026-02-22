const BASE_URL = 'https://699a3082377ac05ce28d6ef2.mockapi.io/pinterest-clone-api/';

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

/*
 Получить пины с пагинацией
 page - номер страницы
 limit - сколько пинов на странице
 */
export async function getPins(page = 1, limit = 20) {
  return request(`/pins?page=${page}&limit=${limit}`);
}

//Получить все доски
export async function getBoards() {
  return request('/boards');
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

// Отправить жалобу на пин
export async function reportPin(pinId, reason, comment = '') {
  console.log('Жалоба отправлена:', { pinId, reason, comment });

  return {
    success: true,
    message: 'Жалоба принята'
  };
}