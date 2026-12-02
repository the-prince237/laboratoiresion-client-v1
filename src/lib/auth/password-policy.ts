/**
 * Règles de mot de passe, sans dépendance au hachage.
 *
 * Isolé de `password.ts` (qui charge bcrypt) afin que les formulaires côté
 * client puissent afficher la règle sans embarquer la bibliothèque de hachage.
 */

export const MIN_PASSWORD_LENGTH = 10;

/** Renvoie le premier problème rencontré, ou `null` si le mot de passe convient. */
export function describePasswordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  if (!/[a-zA-Z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Le mot de passe doit contenir au moins un chiffre.';
  }
  return null;
}
