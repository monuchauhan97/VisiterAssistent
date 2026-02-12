import express, { Application } from 'express';
import cors from 'cors';
import { config } from './config/env';
import { requestLogger } from './middleware/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import routes from './routes';

const app: Application = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Routes
app.use('/api', routes);

// Health check root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'API is running',
    version: '1.0.0',
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
