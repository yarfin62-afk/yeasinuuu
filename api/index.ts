import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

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

export default app;
