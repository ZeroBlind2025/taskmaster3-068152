```tsx
import React from 'react';
import { GetServerSideProps } from 'next';
import { useRouter } from 'next/router';
import { MongoClient, ObjectId } from 'mongodb';
import dayjs from 'dayjs';

interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  completed: boolean;
}

interface TaskDetailProps {
  task: Task | null;
}

const TaskDetail: React.FC<TaskDetailProps> = ({ task }) => {
  const router = useRouter();

  if (!task) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-red-500">Task not found.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">{task.title}</h1>
      <p className="mb-2 text-gray-700">{task.description || 'No description available.'}</p>
      <p className="mb-2 text-gray-500">
        Due Date: {task.dueDate ? dayjs(task.dueDate).format('MMMM D, YYYY') : 'No due date'}
      </p>
      <p className={`mb-4 ${task.completed ? 'text-green-500' : 'text-red-500'}`}>
        Status: {task.completed ? 'Completed' : 'Pending'}
      </p>
      <button
        onClick={() => router.back()}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        Go Back
      </button>
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { id } = context.params as { id: string };

  let task: Task | null = null;

  try {
    const client = await MongoClient.connect(process.env.MONGODB_URI || '', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const db = client.db();
    const tasksCollection = db.collection('tasks');

    const taskData = await tasksCollection.findOne({ _id: new ObjectId(id) });

    if (taskData) {
      task = {
        id: taskData._id.toString(),
        title: taskData.title,
        description: taskData.description || '',
        dueDate: taskData.dueDate ? new Date(taskData.dueDate) : undefined,
        completed: taskData.completed,
      };
    }

    client.close();
  } catch (error) {
    console.error('Failed to fetch task:', error);
  }

  return {
    props: {
      task,
    },
  };
};

export default TaskDetail;
```