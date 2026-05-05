import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import urlRoutes from './routes/url.js';
import redirectRoute from './routes/redirect.js';

const app = express();
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/urls', urlRoutes);

// Redirect route (must be last — catches /:shortCode)
app.use('/', redirectRoute);

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err));
