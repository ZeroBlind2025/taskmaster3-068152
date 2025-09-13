```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { MongoClient, Db } from 'mongodb';
import { z } from 'zod';

// Define Task schema using Zod for input validation
const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  dueDate: z.date().optional(),
  completed: z.boolean(),
});

// MongoDB connection URI and database name
const MONGODB_URI = process.env.MONGODB_URI || 'your-mongodb-uri';
const DB_NAME = 'TaskMaster3';

// Connect to MongoDB
let cachedDb: Db | null = null;
async function connectToDatabase(): Promise<Db> {
  if (cachedDb) {
    return cachedDb;
  }
  const client = await MongoClient.connect(MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  cachedDb = client.db(DB_NAME);
  return cachedDb;
}

// Sort tasks based on due date and completion status
async function sortTasks(req: NextApiRequest, res: NextApiResponse) {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
    }

    const db = await connectToDatabase();
    const tasksCollection = db.collection('tasks');

    // Fetch and sort tasks
    const tasks = await tasksCollection
      .find({})
      .toArray();

    // Validate tasks using Zod
    const validatedTasks = tasks.map(task => TaskSchema.parse(task));

    // Sort tasks: completed first, then by due date
    const sortedTasks = validatedTasks.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.dueDate && b.dueDate) {
        return a.dueDate.getTime() - b.dueDate.getTime();
      }
      return 0;
    });

    res.status(200).json(sortedTasks);
  } catch (error) {
    console.error('Error sorting tasks:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}

export default sortTasks;
```