import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/auth';
import contentRoutes from './routes/content';
import coursesRoutes from './routes/courses';
import mentorsRoutes from './routes/mentors';
import testimonialsRoutes from './routes/testimonials';
import settingsRoutes from './routes/settings';
import uploadRoutes from './routes/upload';
import leadsRoutes from './routes/leads';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, '../../public/uploads')));

// Routes
app.use('/api/admin', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/mentors', mentorsRoutes);
app.use('/api/testimonials', testimonialsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/leads', leadsRoutes);

app.get('/api/health', (req: any, res: any) => {
  res.json({ status: 'ok', message: 'IT Park API is running' });
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

export default app;
