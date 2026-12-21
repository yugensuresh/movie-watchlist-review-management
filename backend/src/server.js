import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;
const { app, store } = createApp();

await store.ensureFileExists();

app.listen(PORT, () => {
  console.log(`Flames backend server listening on http://localhost:${PORT}`);
});
