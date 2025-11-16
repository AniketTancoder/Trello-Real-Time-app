import React, { useState } from 'react';
import { Droppable } from 'react-beautiful-dnd';
import Card from './Card';
import '../styles/List.css';

const List = ({ list, onCreateCard, onUpdateCard, onDeleteCard, onDeleteList }) => {
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const handleAddCard = async () => {
    if (newCardTitle.trim()) {
      await onCreateCard(list.id, newCardTitle);
      setNewCardTitle('');
      setIsAddingCard(false);
    }
  };

  const handleCancelAdd = () => {
    setNewCardTitle('');
    setIsAddingCard(false);
  };

  return (
    <div className="list">
      <div className="list-header">
            <h3>{list.name}</h3>
            <div className="list-header-actions">
              <span className="card-count">{list.cards?.length || 0} cards</span>
              <button
                className="delete-list-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  if (window.confirm(`Are you sure you want to delete the list "${list.name}"?`)) {
                    onDeleteList && onDeleteList(list.id);
                  }
                }}
                title="Delete list"
              >
                ×
              </button>
            </div>
          </div>

          <Droppable droppableId={list.id} type="card" isDropDisabled={false}>
            {(provided, snapshot) => (
              <div
                className={`cards-container ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                ref={provided.innerRef}
                {...provided.droppableProps}
              >
                {list.cards?.map((card, cardIndex) => (
                  <Card
                    key={card.id}
                    card={card}
                    index={cardIndex}
                    onUpdate={onUpdateCard}
                    onDelete={onDeleteCard}
                  />
                ))}
                {provided.placeholder}

                {isAddingCard && (
                  <div className="add-card-form">
                    <textarea
                      value={newCardTitle}
                      onChange={(e) => setNewCardTitle(e.target.value)}
                      placeholder="Enter a title for this card..."
                      autoFocus
                      rows={3}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleAddCard();
                        }
                        if (e.key === 'Escape') {
                          handleCancelAdd();
                        }
                      }}
                    />
                    <div className="add-card-actions">
                      <button onClick={handleAddCard} className="btn-primary">
                        Add Card
                      </button>
                      <button
                        onClick={handleCancelAdd}
                        className="btn-cancel"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Droppable>

          {!isAddingCard && (
            <button
              onClick={() => setIsAddingCard(true)}
              className="add-card-btn"
            >
              + Add a card
            </button>
          )}
      </div>
  );
};

export default List;