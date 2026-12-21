import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load server/.env first, then repo-root .env (existing process.env values take precedence)
const candidateEnvPaths = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../../../.env'),
];

for (const envPath of candidateEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

export function logEnvStatus(): void {
  const adminEmailLoaded = Boolean((process.env.ADMIN_EMAIL || '').trim());
  const adminPasswordLoaded = Boolean((process.env.ADMIN_PASSWORD || '').trim());
  const jwtSecretLoaded = Boolean((process.env.JWT_SECRET || '').trim());

  console.log('[DevKalash Env Check]', {
    ADMIN_EMAIL: adminEmailLoaded,
    ADMIN_PASSWORD: adminPasswordLoaded,
    JWT_SECRET: jwtSecretLoaded,
  });

  if (!adminPasswordLoaded) {
    console.warn(
      '[DevKalash Env Warning] ADMIN_PASSWORD is not set. Owner admin login will stay disabled until ADMIN_PASSWORD is configured.'
    );
  }
}
