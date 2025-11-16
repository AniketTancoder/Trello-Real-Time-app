import React, { useState } from 'react';
import { Draggable } from 'react-beautiful-dnd';
import '../styles/Card.css';

const Card = ({ card, index, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(card.name);
  const [description, setDescription] = useState(card.desc);

  const handleSave = async () => {
    if (title.trim()) {
      await onUpdate(card.id, { name: title, desc: description });
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setTitle(card.name);
    setDescription(card.desc);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      onDelete(card.id);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave();
    }
    if (e.key === 'Escape') {
      handleCancel();
    }
  };

  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          className={`card ${snapshot.isDragging ? 'dragging' : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
        >
          {isEditing ? (
            <div className="card-edit" onKeyDown={handleKeyDown}>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="card-title-input"
                placeholder="Enter card title..."
                autoFocus
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add description (optional)..."
                className="card-desc-input"
                rows={3}
              />
              <div className="card-edit-actions">
                <button onClick={handleSave} className="btn-primary">
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="btn-cancel"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-delete"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <div
              className="card-content"
              onClick={() => setIsEditing(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsEditing(true);
                }
              }}
              tabIndex={0}
              role="button"
            >
              <h4>{card.name}</h4>
              {card.desc && <p className="card-description">{card.desc}</p>}
              <div className="card-footer">
                <span className="card-id">#{index + 1}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default Card;