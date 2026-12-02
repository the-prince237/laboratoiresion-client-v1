# Espace d'administration du contenu

Tout le contenu éditorial du site est désormais stocké dans MongoDB et se gère
depuis `/admin`. Les fichiers de `src/data/` ne sont plus lus par le site : ils
ne servent plus qu'à la migration initiale.

## 1. Configuration

Copiez le modèle puis renseignez les trois variables :

```bash
cp .env.example .env.local
```

| Variable | Rôle |
| --- | --- |
| `MONGODB_URI` | Chaîne de connexion Atlas (`Connect` → `Drivers`). Autorisez l'IP du serveur dans **Atlas → Network Access**. |
| `MONGODB_DB` | Nom de la base. Créée automatiquement au premier enregistrement. Défaut : `laboratoiresion`. |
| `ADMIN_SESSION_SECRET` | Clé de signature des cookies de session, 32 caractères minimum. |

Générez le secret de session :

```bash
openssl rand -base64 32
```

Changer `ADMIN_SESSION_SECRET` invalide toutes les sessions en cours.

## 2. Mise en route

Créez les index :

```bash
npm run db:setup
```

Importez le contenu existant du site (français et anglais) :

```bash
npm run seed
```

Le script est **idempotent** : il n'insère que ce qui manque et laisse intact
tout document déjà présent. Il peut donc être relancé sans risque de perdre des
modifications faites dans l'administration.

Pour inspecter ce qui serait écrit, sans toucher à la base :

```bash
npm run seed -- --print
```

Pour réécrire depuis les fichiers statiques — **cela écrase les modifications
faites dans `/admin`** :

```bash
npm run seed -- --force
```

Créez enfin le premier compte :

```bash
npm run create-admin
```

Le mot de passe est demandé en saisie masquée. Il doit faire au moins 10
caractères et contenir une lettre et un chiffre. Connexion sur `/admin/login`.

## 3. Ce que l'on gère depuis `/admin`

| Écran | Contenu | Pages publiques concernées |
| --- | --- | --- |
| **Blog & articles** | Sections et articles PDF : titre, résumé, image, PDF, nombre de pages, temps de lecture | `/blogs`, `/blogs/<section>`, `/blogs/<section>/<article>`, menu du site |
| **Examens** | Catégories, colonnes et lignes du catalogue, avec import/export CSV | `/exams`, `/exams/<catégorie>` |
| **Services** | Bandeau, carrousel, cartes d'examens mis en avant, FAQ | `/services/<service>`, carrousel de `/exams` |
| **Recherche** | Unités de recherche | `/research`, `/research/<unité>` |
| **Agences & contacts** | Agences par ville, téléphones, e-mail, réseaux sociaux | `/our-agencies`, section contacts et pied de page de toutes les pages |
| **Médias** | PDF et images téléversés | partout où un média est référencé |
| **Utilisateurs** | Comptes d'administration | — |

### Deux langues, un seul document

Chaque texte éditorial se saisit en français **et** en anglais, côte à côte dans
le même formulaire. Le français est la langue de référence : si l'anglais est
laissé vide, le site affiche le français à sa place.

Certaines valeurs ne se traduisent pas (codes d'examens, prix). Dans l'éditeur
d'examens, une colonne marquée « commun » n'a qu'un seul champ et sa valeur est
identique dans les deux langues.

### Mise en gras dans les titres de services

Les bandeaux de services acceptent un balisage léger : `Analyses **Biologiques**`
affiche « Biologiques » en gras. C'est la transposition du `<b>` qui figurait
auparavant dans le code.

### Sections de blog dynamiques

Une section peut soit porter ses propres articles, soit reprendre
automatiquement les N articles les plus récents d'une autre section. C'est ce
second mode qui restitue « Actualités Médicales », qui reprenait les six
derniers articles de « Quoi de neuf SION ».

## 4. Rôles

| Rôle | Peut |
| --- | --- |
| `editor` | gérer tout le contenu et les médias |
| `admin` | idem, plus la gestion des comptes |

Un compte désactivé perd l'accès immédiatement, sans attendre l'expiration de sa
session.

## 5. Fichiers (PDF et images)

Les fichiers téléversés sont stockés **dans MongoDB**, via GridFS, et servis par
`/api/files/<id>` — aucun service de stockage externe n'est nécessaire. Limite :
20 Mo par fichier ; formats acceptés : PDF, JPEG, PNG, WebP, GIF, AVIF, SVG.

Surveillez le quota du cluster Atlas : l'offre gratuite (M0) plafonne à 512 Mo,
tous documents confondus. Les PDF déjà présents dans `/public/documents`
continuent de fonctionner et n'occupent pas la base ; un champ de média accepte
indifféremment `/api/files/<id>`, `/documents/fichier.pdf` ou une URL `https://`.

## 6. Prise d'effet des modifications

Le site public met ses lectures en cache pendant 5 minutes. Chaque
enregistrement dans l'administration purge le cache de la rubrique concernée :
les changements sont donc visibles immédiatement, sans redéploiement.

## 7. Déploiement

Les trois variables doivent être présentes sur le serveur. `docker-compose.yml`
les lit dans un fichier `.env` placé à côté de lui :

```bash
# sur le serveur, dans /home/github/laboratoiresion/
cat > .env <<'VARS'
MONGODB_URI="mongodb+srv://…"
MONGODB_DB="laboratoiresion"
ADMIN_SESSION_SECRET="…"
VARS
```

`npm run build` aboutit même sans base joignable : les lectures de contenu
renvoient alors des listes vides au lieu d'échouer, ce qui évite de casser la
construction de l'image Docker en intégration continue. Les pages se
remplissent dès que la base répond.

Les scripts `seed`, `db:setup` et `create-admin` s'exécutent depuis un clone du
dépôt (ils ne sont pas inclus dans l'image de production).

## 8. Diagnostic

| Symptôme | Cause probable |
| --- | --- |
| « Base de données injoignable » sur le tableau de bord | `MONGODB_URI` absent ou IP non autorisée dans Atlas |
| Renvoi immédiat vers `/admin/login` | session expirée, compte désactivé, ou `ADMIN_SESSION_SECRET` modifié |
| « ADMIN_SESSION_SECRET est absent ou trop court » | secret manquant ou de moins de 32 caractères |
| Site public vide alors que l'administration montre du contenu | documents marqués « masqué » / « brouillon », ou cache de 5 minutes pas encore purgé |
| Pages publiques vides juste après le déploiement | base non encore peuplée : lancez `npm run seed` |
