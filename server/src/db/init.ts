import { initializeDb } from './index.js';

console.log('Initializing Noir database...');
await initializeDb();
console.log('Database initialization complete.');
