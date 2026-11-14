// Lädt .env.local bzw. .env für CLI-Skripte (Next.js lädt sie selbst).
import fs from 'node:fs'
for (const file of ['.env.local', '.env']) {
  if (fs.existsSync(file)) process.loadEnvFile(file)
}
