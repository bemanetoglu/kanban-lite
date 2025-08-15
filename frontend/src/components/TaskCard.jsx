import React, { useState, useEffect } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { tasksApi } from '../services/api';

const TaskCard = ({ task, index, onTaskUpdate, onTaskDelete, onTaskEdit }) => {
  const [todos, setTodos] = useState([]);
  const [showTodos, setShowTodos] = useState(false);
  const [newTodoText, setNewTodoText] = useState('');

  useEffect(() => {
    if (showTodos) {
      fetchTodos();
    }
  }, [showTodos, task.id]);

  const fetchTodos = async () => {
    try {
      const response = await tasksApi.getTodos(task.id);
      setTodos(response.data.todos);
    } catch (error) {
      console.error('Error fetching todos:', error);
    }
  };

  const handleEdit = () => {
    onTaskEdit(task);
  };

  const handleDelete = async () => {
    if (window.confirm('Bu görevi silmek istediğinizden emin misiniz?')) {
      try {
        await tasksApi.delete(task.id);
        onTaskDelete(task.id);
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!newTodoText.trim()) return;

    try {
      await tasksApi.addTodo(task.id, { text: newTodoText });
      setNewTodoText('');
      fetchTodos();
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  };

  const handleToggleTodo = async (todoId, isCompleted) => {
    try {
      await tasksApi.updateTodo(todoId, { isCompleted: !isCompleted });
      fetchTodos();
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDeleteTodo = async (todoId) => {
    try {
      await tasksApi.deleteTodo(todoId);
      fetchTodos();
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  return (
    <Draggable draggableId={task.id.toString()} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
        >
          {showEditForm ? (
            <form onSubmit={handleEdit} className="task-form">
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                required
              />
              <textarea
                value={editData.description}
                onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                placeholder="Açıklama (isteğe bağlı)"
                rows="3"
              />
              <div className="task-form-actions">
                <button type="submit" className="btn btn-primary btn-sm">
                  Kaydet
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowEditForm(false)}
                >
                  İptal
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="task-header">
                <div className="task-title">{task.title}</div>
                {task.priority && (
                  <span className={`priority-badge priority-${task.priority}`}>
                    {task.priority.toUpperCase()}
                  </span>
                )}
              </div>
              
              {task.description && (
                <div className="task-description">{task.description}</div>
              )}
              
              <div className="task-meta">
                {task.assigneeName && (
                  <div className="task-assignee">
                    👤 {task.assigneeName}
                  </div>
                )}
                {task.dueDate && (
                  <div className="task-due-date">
                    📅 {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                )}
              </div>
              
              <div className="task-actions">
                <button 
                  className="btn btn-primary btn-sm"
                  onClick={handleEdit}
                >
                  Düzenle
                </button>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowTodos(!showTodos)}
                >
                  {showTodos ? 'Alt Görevleri Gizle' : 'Alt Görevler'}
                </button>
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={handleDelete}
                >
                  Sil
                </button>
              </div>

              {showTodos && (
                <div className="task-todos">
                  <form onSubmit={handleAddTodo} style={{ marginBottom: '0.5rem' }}>
                    <input
                      type="text"
                      value={newTodoText}
                      onChange={(e) => setNewTodoText(e.target.value)}
                      placeholder="Yeni alt görev ekle..."
                      style={{ 
                        width: '100%', 
                        padding: '0.25rem', 
                        fontSize: '0.9rem',
                        marginBottom: '0.25rem'
                      }}
                    />
                    <button type="submit" className="btn btn-primary btn-sm">
                      Ekle
                    </button>
                  </form>
                  
                  {todos.map((todo) => (
                    <div key={todo.id} className="todo-item">
                      <input
                        type="checkbox"
                        checked={todo.isCompleted}
                        onChange={() => handleToggleTodo(todo.id, todo.isCompleted)}
                      />
                      <span className={todo.isCompleted ? 'todo-completed' : ''}>
                        {todo.text}
                      </span>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteTodo(todo.id)}
                        style={{ marginLeft: 'auto', padding: '0.1rem 0.3rem' }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
