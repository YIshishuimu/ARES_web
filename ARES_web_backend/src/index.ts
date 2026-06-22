import app from './app';
import { config } from './config';

app.listen(config.port, () => {
  console.log(`[Server] ARES API running on http://localhost:${config.port}`);
  console.log(`[Server] Health check: http://localhost:${config.port}/health`);
});
