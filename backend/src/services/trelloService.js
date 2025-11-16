const axios = require('axios');

const TRELLO_BASE_URL = 'https://api.trello.com/1';
const API_KEY = process.env.TRELLO_API_KEY;
const API_TOKEN = process.env.TRELLO_API_TOKEN;

class TrelloService {
  constructor() {
    this.baseParams = {
      key: API_KEY,
      token: API_TOKEN
    };
  }

  async makeRequest(method, endpoint, data = null) {
    try {
      const url = `${TRELLO_BASE_URL}${endpoint}`;
      const params = { ...this.baseParams, ...(data || {}) };

      const config = {
        method,
        url,
        params
      };

      const response = await axios(config);
      return response.data;
    } catch (error) {
      const details = error.response?.data || error.message;
      throw new Error(`Trello API error: ${JSON.stringify(details)}`);
    }
  }

  async createBoard(name, defaultLists = true) {
    return this.makeRequest('post', '/boards', {
      name,
      defaultLists
    });
  }

  async createCard(listId, name, desc = '') {
    return this.makeRequest('post', '/cards', {
      idList: listId,
      name,
      desc
    });
  }

  async updateCard(cardId, updates) {
    return this.makeRequest('put', `/cards/${cardId}`, updates);
  }

  async deleteCard(cardId) {
    return this.makeRequest('put', `/cards/${cardId}`, {
      closed: true
    });
  }

  async getBoards() {
    return this.makeRequest('get', '/members/me/boards');
  }

  async getLists(boardId) {
    return this.makeRequest('get', `/boards/${boardId}/lists`);
  }

  async getCards(listId) {
    return this.makeRequest('get', `/lists/${listId}/cards`);
  }

  async createList(boardId, name) {
    return this.makeRequest('post', '/lists', {
      name,
      idBoard: boardId
    });
  }

  async deleteList(listId) {
    return this.makeRequest('put', `/lists/${listId}`, {
      closed: true
    });
  }

  async createWebhook(callbackURL, idModel) {
    return this.makeRequest('post', '/webhooks', {
      callbackURL,
      idModel,
      description: 'Trello Real-time Webhook'
    });
  }

  async deleteWebhook(webhookId) {
    return this.makeRequest('delete', `/webhooks/${webhookId}`);
  }
}

module.exports = new TrelloService();