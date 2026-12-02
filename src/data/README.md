# Contenu statique historique

Ces fichiers ont été la source de vérité du site jusqu'à la mise en place de
l'espace d'administration. Le site public ne les lit plus : il interroge
MongoDB via `src/lib/content/`.

Ils subsistent pour une seule raison : **servir de source au script de
migration**. `npm run seed` les importe pour remplir la base la première fois
(versions française et anglaise).

Une fois la base peuplée et vérifiée, le contenu se modifie dans
`/admin` — modifier ces fichiers n'a plus aucun effet sur le site.
Ils peuvent être supprimés lorsque la migration est définitivement acquise ;
`npm run seed` cesse alors de fonctionner, ce qui est sans conséquence.

Les barils `index.ts` ont été retirés pour éviter toute confusion avec
`src/lib/content/` : le script de migration importe `./fr` et `./en`
directement.
