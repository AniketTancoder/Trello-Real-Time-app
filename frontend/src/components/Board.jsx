import React, { useState } from 'react';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import List from './List';
import '../styles/Board.css';

const Board = ({ lists, onCreateCard, onUpdateCard, onDeleteCard, onCreateList, onDeleteList }) => {
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddList = async () => {
    const trimmedName = newListName.trim();

    if (!trimmedName) {
      return;
    }

    if (trimmedName.length > 50) {
      alert('List name must be 50 characters or less');
      return;
    }

    const existingList = lists.find(list =>
      list.name.toLowerCase() === trimmedName.toLowerCase()
    );

    if (existingList) {
      alert('A list with this name already exists');
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreateList(trimmedName);
      setNewListName('');
      setIsAddingList(false);
    } catch (error) {
      console.error('Error creating list:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelAdd = () => {
    setNewListName('');
    setIsAddingList(false);
  };
  return (
    <div className="board">
      <Droppable droppableId="board" direction="horizontal" type="list">
        {(provided) => (
          <div
            className="lists-container"
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {lists.map((list, index) => (
              <Draggable key={list.id} draggableId={list.id} index={index}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <List
                      list={list}
                      index={index}
                      onCreateCard={onCreateCard}
                      onUpdateCard={onUpdateCard}
                      onDeleteCard={onDeleteCard}
                      onDeleteList={onDeleteList}
                    />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
            <div className="add-list-container">
              {isAddingList ? (
                <div className="add-list-form">
                  <input
                    type="text"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    placeholder="Enter list title..."
                    autoFocus
                    maxLength={50}
                    disabled={isSubmitting}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !isSubmitting) {
                        handleAddList();
                      }
                      if (e.key === 'Escape') {
                        handleCancelAdd();
                      }
                    }}
                  />
                  <div className="add-list-actions">
                    <button
                      onClick={handleAddList}
                      className="btn-primary"
                      disabled={isSubmitting || !newListName.trim()}
                    >
                      {isSubmitting ? 'Creating...' : 'Add List'}
                    </button>
                    <button
                      onClick={handleCancelAdd}
                      className="btn-cancel"
                      disabled={isSubmitting}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ) : (
                <button className="add-list-btn" onClick={() => setIsAddingList(true)}>
                  + Add another list
                </button>
              )}
            </div>
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default Board;