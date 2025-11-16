const express = require('express');

module.exports = (io) => {
  const router = express.Router();

  router.post('/trello', (req, res) => {
    console.log('Webhook received:', req.body);
    res.status(200).send('OK');

    const event = req.body;

    if (event.action) {
      const normalizedEvent = normalizeTrelloEvent(event);
      if (normalizedEvent) {
        io.to(normalizedEvent.boardId).emit('trello-update', normalizedEvent);
        console.log('Broadcasted event:', normalizedEvent.type);
      }
    }
  });

  return router;
};

function normalizeTrelloEvent(event) {
  const { type, data } = event.action;
  
  switch (type) {
    case 'createCard':
      return {
        type: 'CARD_CREATED',
        card: data.card,
        listId: data.list.id,
        boardId: data.board.id
      };
      
    case 'updateCard':
      return {
        type: 'CARD_UPDATED',
        card: data.card,
        old: data.old,
        listId: data.list?.id,
        boardId: data.board.id
      };
      
    case 'deleteCard':
      return {
        type: 'CARD_DELETED',
        card: data.card,
        listId: data.list?.id,
        boardId: data.board.id
      };
      
    case 'createList':
      return {
        type: 'LIST_CREATED',
        list: data.list,
        boardId: data.board.id
      };

    case 'deleteList':
      return {
        type: 'LIST_DELETED',
        list: data.list,
        boardId: data.board.id
      };

    default:
      return null;
  }
}