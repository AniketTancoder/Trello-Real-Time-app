import React, { useState, useEffect } from 'react';
import { DragDropContext } from 'react-beautiful-dnd';
import Board from './components/Board';
import BoardSelector from './components/BoardSelector';
import { useSocket } from './hooks/useSocket';
import { trelloAPI } from './services/api';
import './styles/App.css';

function App() {
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastSync, setLastSync] = useState(null);

  const { socket } = useSocket(selectedBoard?.id);

  // URL state management
  const updateURL = (boardId) => {
    const url = new URL(window.location);
    if (boardId) {
      url.searchParams.set('board', boardId);
    } else {
      url.searchParams.delete('board');
    }
    window.history.replaceState({}, '', url);
  };

  const getBoardFromURL = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('board');
  };
  useEffect(() => {
    if (socket && typeof socket.on === 'function') {
      socket.on('trello-update', (event) => {
        console.log('Real-time update:', event);
        if (event.boardId === selectedBoard?.id) {
          if (event.type === 'LIST_CREATED') {
            setLists(prev => {
              if (!prev.find(l => l.id === event.list.id)) {
                return [...prev, { ...event.list, cards: [] }];
              }
              return prev;
            });
          } else if (event.type === 'LIST_DELETED') {
            setLists(prev => prev.filter(l => l.id !== event.list.id));
          } else if (event.type === 'CARD_CREATED') {
            setLists(prev => prev.map(list =>
              list.id === event.listId
                ? { ...list, cards: [...list.cards, event.card] }
                : list
            ));
          } else if (event.type === 'CARD_UPDATED') {
            setLists(prev => prev.map(list => ({
              ...list,
              cards: list.cards.map(card =>
                card.id === event.card.id ? event.card : card
              )
            })));
          } else if (event.type === 'CARD_DELETED') {
            setLists(prev => prev.map(list => ({
              ...list,
              cards: list.cards.filter(card => card.id !== event.card.id)
            })));
          } else {
            loadBoardData(selectedBoard.id);
          }
          setLastSync(new Date());
        }
      });

      return () => {
        socket.off('trello-update');
      };
    }
  }, [socket, selectedBoard]);

  useEffect(() => {
    loadBoards();
  }, []);

  useEffect(() => {
    if (selectedBoard) {
      loadBoardData(selectedBoard.id);

      // Auto-refresh fallback every 30 seconds
      const refreshInterval = setInterval(() => {
        if (selectedBoard && !loading) {
          loadBoardData(selectedBoard.id);
        }
      }, 30000);

      return () => clearInterval(refreshInterval);
    }
  }, [selectedBoard]);

  const loadBoards = async () => {
    try {
      setError(null);
      const boardsData = await trelloAPI.getBoards();
      const activeBoards = boardsData.filter(board => !board.closed);
      setBoards(activeBoards);

      // Check if there's a board ID in the URL
      const boardIdFromURL = getBoardFromURL();
      if (boardIdFromURL) {
        const boardFromURL = activeBoards.find(board => board.id === boardIdFromURL);
        if (boardFromURL) {
          setSelectedBoard(boardFromURL);
        }
      }
    } catch (error) {
      console.error('Error loading boards:', error);
      setError('Failed to load boards. Check your Trello credentials.');
    } finally {
      setLoading(false);
    }
  };

  const loadBoardData = async (boardId) => {
    try {
      setError(null);
      const listsData = await trelloAPI.getLists(boardId);
      const listsWithCards = await Promise.all(
        listsData.map(async (list) => {
          const cards = await trelloAPI.getCards(list.id);
          return { ...list, cards };
        })
      );
      setLists(listsWithCards);
      setLastSync(new Date());
    } catch (error) {
      console.error('Error loading board data:', error);
      setError('Failed to load board data.');
    }
  };

  const handleManualRefresh = async () => {
    if (selectedBoard) {
      setLoading(true);
      await loadBoardData(selectedBoard.id);
      setLoading(false);
    }
  };

  const handleCreateBoard = async (name) => {
    try {
      setError(null);
      const newBoard = await trelloAPI.createBoard(name, true);
      setBoards(prev => [...prev, newBoard]);
      setSelectedBoard(newBoard);
      updateURL(newBoard.id);
    } catch (error) {
      console.error('Error creating board:', error);
      setError('Failed to create board. Check your Trello permissions.');
    }
  };

  const handleCreateCard = async (listId, name, desc = '') => {
    try {
      setError(null);
      const newCard = await trelloAPI.createCard(selectedBoard.id, listId, name, desc);
      setLists(prev => prev.map(list =>
        list.id === listId
          ? { ...list, cards: [...list.cards, newCard] }
          : list
      ));
    } catch (error) {
      console.error('Error creating card:', error);
      setError('Failed to create card.');
    }
  };

  const handleUpdateCard = async (cardId, updates) => {
    try {
      setError(null);
      await trelloAPI.updateCard(cardId, updates);
    } catch (error) {
      console.error('Error updating card:', error);
      setError('Failed to update card.');
      if (selectedBoard) {
        loadBoardData(selectedBoard.id);
      }
    }
  };

  const handleDeleteCard = async (cardId) => {
    try {
      setError(null);
      await trelloAPI.deleteCard(cardId);
    } catch (error) {
      console.error('Error deleting card:', error);
      setError('Failed to delete card.');
      if (selectedBoard) {
        loadBoardData(selectedBoard.id);
      }
    }
  };

  const handleCreateList = async (name) => {
    try {
      setError(null);
      const newList = await trelloAPI.createList(selectedBoard.id, name);
      setLists(prev => [...prev, { ...newList, cards: [] }]);
    } catch (error) {
      console.error('Error creating list:', error);
      setError('Failed to create list.');
    }
  };

  const handleDeleteList = async (listId) => {
    try {
      setError(null);
      await trelloAPI.deleteList(listId);
      setLists(prev => prev.filter(list => list.id !== listId));
    } catch (error) {
      console.error('Error deleting list:', error);
      setError('Failed to delete list.');
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId, type } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    if (type === 'card') {
      const newLists = JSON.parse(JSON.stringify(lists));
      const sourceList = newLists.find(list => list.id === source.droppableId);
      const destList = newLists.find(list => list.id === destination.droppableId);
      const cardIndex = sourceList.cards.findIndex(card => card.id === draggableId);
      const [card] = sourceList.cards.splice(cardIndex, 1);

      destList.cards.splice(destination.index, 0, card);
      setLists(newLists);

      try {
        await trelloAPI.updateCard(draggableId, { idList: destination.droppableId });
      } catch (error) {
        console.error('Error moving card:', error);
        setError('Failed to move card.');
        if (selectedBoard) {
          loadBoardData(selectedBoard.id);
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your Trello boards...</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <div className="header-content">
            <h1>✨ Trello Clone</h1>
            <p>Real-time collaboration with WebSockets</p>
          </div>
          <div className="header-actions">
            {selectedBoard && (
              <button
                onClick={() => {
                  setSelectedBoard(null);
                  updateURL(null);
                }}
                className="btn-cancel"
                style={{ fontSize: 'var(--font-size-sm)' }}
              >
                🏠 Home
              </button>
            )}
            {selectedBoard && (
              <button
                onClick={handleManualRefresh}
                className="btn-primary"
                style={{ fontSize: 'var(--font-size-sm)' }}
                disabled={loading}
              >
                {loading ? '🔄' : '↻'} Refresh
              </button>
            )}
          </div>
        </div>
        <BoardSelector
          boards={boards}
          selectedBoard={selectedBoard}
          onSelectBoard={(board) => {
            setSelectedBoard(board);
            updateURL(board?.id || null);
          }}
          onCreateBoard={handleCreateBoard}
        />
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)} className="dismiss-btn">×</button>
          </div>
        )}

        {selectedBoard ? (
           <DragDropContext onDragEnd={onDragEnd}>
             <Board
               lists={lists}
               onCreateCard={handleCreateCard}
               onUpdateCard={handleUpdateCard}
               onDeleteCard={handleDeleteCard}
               onCreateList={handleCreateList}
               onDeleteList={handleDeleteList}
             />
           </DragDropContext>
         ) : (
          <div className="no-board">
            <div className="welcome-message">
              <h2>Welcome to Trello Clone! 🎉</h2>
              <p>Select an existing board or create a new one to get started.</p>
              <div className="features">
                <div className="feature">
                  <span>📡</span>
                  <h3>Real-time Sync</h3>
                  <p>Live updates across all devices</p>
                </div>
                <div className="feature">
                  <span>✋</span>
                  <h3>Drag & Drop</h3>
                  <p>Intuitive card management</p>
                </div>
                <div className="feature">
                  <span>⚡</span>
                  <h3>Instant Updates</h3>
                  <p>WebSocket-powered synchronization</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {socket && selectedBoard && (
        <div className={`connection-status connected`}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            <div>🔗 Real-time Connected</div>
            {lastSync && (
              <div style={{ fontSize: 'var(--font-size-xs)', opacity: 0.8, marginTop: '2px' }}>
                Last sync: {lastSync.toLocaleTimeString()}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;