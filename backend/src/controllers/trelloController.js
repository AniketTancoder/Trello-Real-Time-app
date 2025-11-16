const trelloService = require('../services/trelloService');

const createBoard = async (req, res) => {
  try {
    const { name, defaultLists = true } = req.body;
    const board = await trelloService.createBoard(name, defaultLists);
    res.json(board);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { boardId, listId, name, desc } = req.body;
    const card = await trelloService.createCard(listId, name, desc);
    res.json(card);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { cardId } = req.params;
    const { name, desc, idList } = req.body;
    const card = await trelloService.updateCard(cardId, { name, desc, idList });
    res.json(card);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { cardId } = req.params;
    await trelloService.deleteCard(cardId);
    res.json({ message: 'Card deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getBoards = async (req, res) => {
  try {
    const boards = await trelloService.getBoards();
    res.json(boards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getLists = async (req, res) => {
  try {
    const { boardId } = req.params;
    const lists = await trelloService.getLists(boardId);
    res.json(lists);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getCards = async (req, res) => {
  try {
    const { listId } = req.params;
    const cards = await trelloService.getCards(listId);
    res.json(cards);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createList = async (req, res) => {
  try {
    const { boardId, name } = req.body;
    const list = await trelloService.createList(boardId, name);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteList = async (req, res) => {
  try {
    const { listId } = req.params;
    await trelloService.deleteList(listId);
    res.json({ message: 'List deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createBoard,
  createTask,
  updateTask,
  deleteTask,
  getBoards,
  getLists,
  getCards,
  createList,
  deleteList
};