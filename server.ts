import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// API Routes
app.post('/api/generate-class-details', async (req, res) => {
  res.json({
     name: "New Class (Manual)",
     description: "Please update class details manually.",
     duration: 15
  });
});

// Serve frontend
if (process.env.NODE_ENV === 'production') {
  // In production, Vite builds to dist/client
  app.use(express.static(path.join(__dirname, 'client')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
  });

  app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running in production mode on port ${port}`);
  });
} else {
  // In development, use Vite middleware
  const startDevServer = async () => {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);

    app.listen(port, "0.0.0.0", () => {
      console.log(`Dev server is running on port ${port}`);
    });
  };

  startDevServer();
}
