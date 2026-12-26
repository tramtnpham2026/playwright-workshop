// Loads the workspace .env once (local values for the names in .env.example).
// A variable that is already set (CI) wins: process.loadEnvFile never overwrites.
import { existsSync } from 'node:fs';
import path from 'node:path';

const envFile = path.resolve(__dirname, '../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);
