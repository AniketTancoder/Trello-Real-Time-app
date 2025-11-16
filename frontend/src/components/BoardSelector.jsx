import React, { useState } from 'react';
import '../styles/BoardSelector.css';

const BoardSelector = ({ boards, selectedBoard, onSelectBoard, onCreateBoard }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');

  const handleCreateBoard = async () => {
    if (newBoardName.trim()) {
      await onCreateBoard(newBoardName);
      setNewBoardName('');
      setIsCreating(false);
    }
  };

  const handleCancelCreate = () => {
    setNewBoardName('');
    setIsCreating(false);
  };

  return (
    <div className="board-selector">
      <div className="selector-group">
        <label htmlFor="board-select">Select Board:</label>
        <select
          id="board-select"
          value={selectedBoard?.id || ''}
          onChange={(e) => {
            const board = boards.find(b => b.id === e.target.value);
            onSelectBoard(board);
          }}
          className="board-dropdown"
        >
          <option value="">Choose a board...</option>
          {boards.map(board => (
            <option key={board.id} value={board.id}>
              {board.name} {board.closed && '(Archived)'}
            </option>
          ))}
        </select>
      </div>

      <div className="create-board-section">
        {isCreating ? (
          <div className="create-board-form">
            <input
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="Enter board name"
              className="board-name-input"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreateBoard();
                }
                if (e.key === 'Escape') {
                  handleCancelCreate();
                }
              }}
            />
            <div className="create-board-actions">
              <button onClick={handleCreateBoard} className="btn-primary">
                Create
              </button>
              <button 
                onClick={handleCancelCreate}
                className="btn-cancel"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="create-board-btn"
          >
               Create New Board
          </button>
        )}
      </div>
    </div>
  );
};

export default BoardSelector;