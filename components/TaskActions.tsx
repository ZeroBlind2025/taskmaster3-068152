```tsx
import React from 'react';
import axios from 'axios';
import { useRouter } from 'next/router';

interface TaskActionsProps {
  taskId: string;
  completed: boolean;
}

const TaskActions: React.FC<TaskActionsProps> = ({ taskId, completed }) => {
  const router = useRouter();

  const toggleComplete = async () => {
    try {
      await axios.patch(`/api/tasks/${taskId}`, { completed: !completed });
      router.reload();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const deleteTask = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`/api/tasks/${taskId}`);
        router.push('/');
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  return (
    <div className="flex space-x-4 mt-4">
      <button
        onClick={toggleComplete}
        className={`px-4 py-2 rounded text-white ${
          completed ? 'bg-green-500 hover:bg-green-600' : 'bg-blue-500 hover:bg-blue-600'
        }`}
        aria-label={completed ? 'Mark as Incomplete' : 'Mark as Complete'}
      >
        {completed ? 'Mark as Incomplete' : 'Mark as Complete'}
      </button>
      <button
        onClick={deleteTask}
        className="px-4 py-2 rounded bg-red-500 hover:bg-red-600 text-white"
        aria-label="Delete Task"
      >
        Delete
      </button>
    </div>
  );
};

export default TaskActions;
```