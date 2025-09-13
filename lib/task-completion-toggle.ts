```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { MongoClient, ObjectId } from 'mongodb';
import { Logger } from 'some-logger-library'; // Assume a logger library is used

const MONGO_URI = process.env.MONGO_URI || 'your-mongo-uri';
const DB_NAME = 'TaskMaster3';
const COLLECTION_NAME = 'tasks';

let cachedClient: MongoClient | null = null;

async function connectToDatabase() {
  if (cachedClient) {
    return cachedClient;
  }
  try {
    const client = await MongoClient.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    cachedClient = client;
    return client;
  } catch (error) {
    Logger.error('Database connection failed', error);
    throw new Error('Database connection failed');
  }
}

async function toggleTaskCompletion(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  const { id } = req.body;

  if (!id || typeof id !== 'string') {
    Logger.warn('Invalid input: Task ID is required and must be a string');
    return res.status(400).json({ error: 'Task ID is required and must be a string' });
  }

  try {
    const client = await connectToDatabase();
    const db = client.db(DB_NAME);
    const collection = db.collection(COLLECTION_NAME);

    const task = await collection.findOne({ _id: new ObjectId(id) });

    if (!task) {
      Logger.warn(`Task not found with ID: ${id}`);
      return res.status(404).json({ error: 'Task not found' });
    }

    const updatedTask = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { completed: !task.completed } },
      { returnDocument: 'after' }
    );

    Logger.info(`Task completion status toggled for ID: ${id}`);
    return res.status(200).json(updatedTask.value);
  } catch (error) {
    Logger.error('Error toggling task completion', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}

export default toggleTaskCompletion;
```