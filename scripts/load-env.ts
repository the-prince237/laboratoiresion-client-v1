import { existsSync } from 'node:fs';
import { config } from 'dotenv';

/**
 * Charge les variables d'environnement pour les scripts en ligne de commande.
 * Next.js le fait automatiquement pour l'application ; un script lancé par
 * `tsx` doit s'en charger lui-même. L'ordre reprend la convention Next :
 * `.env.local` d'abord, puis `.env` pour les valeurs manquantes.
 */
export function loadEnv(): void {
  for (const file of ['.env.local', '.env']) {
    if (existsSync(file)) config({ path: file, quiet: true });
  }
}
