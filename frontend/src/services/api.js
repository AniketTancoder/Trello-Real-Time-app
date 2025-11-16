import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with error handling
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    throw error;
  }
);

export const trelloAPI = {
  // Boards
  getBoards: async () => {
    const response = await api.get('/boards');
    return response.data;
  },

  createBoard: async (name, defaultLists = true) => {
    const response = await api.post('/boards', {
      name,
      defaultLists
    });
    return response.data;
  },

  // Lists
  getLists: async (boardId) => {
    const response = await api.get(`/boards/${boardId}/lists`);
    return response.data;
  },

  // Lists
  createList: async (boardId, name) => {
    const response = await api.post('/lists', {
      boardId,
      name
    });
    return response.data;
  },

  deleteList: async (listId) => {
    const response = await api.delete(`/lists/${listId}`);
    return response.data;
  },

  // Cards
  getCards: async (listId) => {
    const response = await api.get(`/lists/${listId}/cards`);
    return response.data;
  },

  createCard: async (boardId, listId, name, desc = '') => {
    const response = await api.post('/tasks', {
      boardId,
      listId,
      name,
      desc
    });
    return response.data;
  },

  updateCard: async (cardId, updates) => {
    const response = await api.put(`/tasks/${cardId}`, updates);
    return response.data;
  },

  deleteCard: async (cardId) => {
    const response = await api.delete(`/tasks/${cardId}`);
    return response.data;
  }
};