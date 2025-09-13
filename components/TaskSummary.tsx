```tsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completed: boolean;
}

const TaskSummary: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await axios.get<Task[]>('/api/tasks');
        setTasks(response.data);
      } catch (err) {
        setError('Failed to load tasks');
      }
    };

    fetchTasks();
  }, []);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;

  return (
    <div className="p-6 bg-white shadow-md rounded-lg max-w-md mx-auto mt-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Task Summary</h2>
      {error ? (
        <div className="text-red-500" role="alert">
          {error}
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Total Tasks:</span>
            <span className="font-semibold">{totalTasks}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Completed Tasks:</span>
            <span className="font-semibold">{completedTasks}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Pending Tasks:</span>
            <span className="font-semibold">{pendingTasks}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskSummary;
```