/**
 * Crée le premier compte d'administration, ou un compte supplémentaire.
 *
 *   npm run create-admin
 *   npm run create-admin -- --email prenom.nom@laboratoiresion.org --name "Prénom Nom" --role admin
 *
 * Le mot de passe est demandé en saisie masquée s'il n'est pas fourni, pour
 * qu'il ne reste pas dans l'historique du terminal.
 */

import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { loadEnv } from './load-env';

loadEnv();

function readArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const index = process.argv.findIndex((arg) => arg === `--${name}` || arg.startsWith(prefix));
  if (index === -1) return undefined;
  const arg = process.argv[index];
  if (arg.startsWith(prefix)) return arg.slice(prefix.length);
  return process.argv[index + 1];
}

/** Saisie sans écho, pour les mots de passe. */
async function askHidden(question: string): Promise<string> {
  stdout.write(question);

  return new Promise((resolve, reject) => {
    const wasRaw = stdin.isRaw ?? false;
    if (!stdin.isTTY) {
      reject(new Error('Terminal non interactif : passez --password.'));
      return;
    }

    let value = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    const finish = (result?: string, error?: Error) => {
      stdin.setRawMode(wasRaw);
      stdin.pause();
      stdin.removeListener('data', onData);
      stdout.write('\n');
      if (error) reject(error);
      else resolve(result ?? '');
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === '\r' || char === '\n') return finish(value);
        if (char === '\u0003') return finish(undefined, new Error('Annulé.'));
        if (char === '\u007f' || char === '\b') {
          value = value.slice(0, -1);
          continue;
        }
        value += char;
      }
    };

    stdin.on('data', onData);
  });
}

async function main(): Promise<void> {
  if (!process.env.MONGODB_URI) {
    console.error(
      "\n✖ MONGODB_URI n'est pas défini. Copiez .env.example vers .env.local et renseignez-le.\n",
    );
    process.exit(1);
  }

  const { closeMongo } = await import('@/lib/db/client');
  const { ensureIndexes } = await import('@/lib/db/indexes');
  const { countUsers, createUser } = await import('@/lib/auth/users');
  const { describePasswordProblem } = await import('@/lib/auth/password');

  try {
    await ensureIndexes();

    const existing = await countUsers();
    console.log(
      `\n▶ Création d'un compte d'administration (${existing} compte${
        existing > 1 ? 's' : ''
      } déjà en base)\n`,
    );

    const rl = createInterface({ input: stdin, output: stdout });

    let email = readArg('email');
    let name = readArg('name');
    let role = readArg('role');

    try {
      if (!email) email = await rl.question('Adresse e-mail : ');
      if (!name) name = await rl.question('Nom complet : ');
      if (!role) {
        const answer = await rl.question(
          'Rôle [admin / editor] (admin par défaut) : ',
        );
        role = answer.trim() || 'admin';
      }
    } finally {
      rl.close();
    }

    if (role !== 'admin' && role !== 'editor') {
      console.error(`\n✖ Rôle inconnu : « ${role} ». Attendu : admin ou editor.\n`);
      process.exit(1);
    }

    let password = readArg('password');
    if (!password) {
      password = await askHidden('Mot de passe : ');
      const confirmation = await askHidden('Confirmation : ');
      if (password !== confirmation) {
        console.error('\n✖ Les deux saisies diffèrent.\n');
        process.exit(1);
      }
    }

    const problem = describePasswordProblem(password);
    if (problem) {
      console.error(`\n✖ ${problem}\n`);
      process.exit(1);
    }

    const user = await createUser({ email, name, password, role });

    console.log(
      `\n✔ Compte créé : ${user.email} (${
        user.role === 'admin' ? 'administrateur' : 'éditeur'
      }).\n  Connexion sur /admin/login\n`,
    );
  } finally {
    await closeMongo();
  }
}

main().catch((error) => {
  console.error('\n✖', error instanceof Error ? error.message : error, '\n');
  process.exitCode = 1;
});
