const express = require('express');
const router = express.Router();
const trelloController = require('../controllers/trelloController');

router.post('/boards', trelloController.createBoard);
router.post('/tasks', trelloController.createTask);
router.put('/tasks/:cardId', trelloController.updateTask);
router.delete('/tasks/:cardId', trelloController.deleteTask);
router.get('/boards', trelloController.getBoards);
router.get('/boards/:boardId/lists', trelloController.getLists);
router.get('/lists/:listId/cards', trelloController.getCards);
router.post('/lists', trelloController.createList);
router.delete('/lists/:listId', trelloController.deleteList);

module.exports = router;