import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { tasksApi } from '../services/api';

const Column = ({ title, status, tasks, projectId, onTasksUpdate, onTaskEdit }) => {
  const [showAddForm, setShowAddForm] = useState(false);

  const columnTasks = tasks.filter(task => task.status === status);

  const handleAddTask = () => {
    onTaskEdit(null); // Open modal for new task
  };

  const handleTaskDelete = (taskId) => {
    onTasksUpdate();
  };

  return (
    <div className="kanban-column">
      <div className="column-header">
        <span className="column-title">{title}</span>
        <span className="task-count">{columnTasks.length}</span>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="tasks-list"
            style={{
              backgroundColor: snapshot.isDraggingOver ? '#f8f9fa' : 'transparent',
              minHeight: '200px'
            }}
          >
            {columnTasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onTaskUpdate={onTasksUpdate}
                onTaskDelete={handleTaskDelete}
                onTaskEdit={onTaskEdit}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      <button 
        className="add-task-btn"
        onClick={handleAddTask}
      >
        + Görev Ekle
      </button>
    </div>
  );
};

export default Column;
