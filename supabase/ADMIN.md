# Page admin UDFN : mise en route

Adresse : **https://udfn-basketball.vercel.app/admin** (Vercel uniquement : sur Railway, `/admin` répond 404). Vercel protège cette adresse (Vercel Authentication) : il faut être connecté à ton compte Vercel, qui a accès au projet. Si le mot de passe de preview (`PREVIEW_PASSWORD`) est aussi défini sur Vercel, il sera demandé avant. La page n'est jamais indexée par Google.

Administrateur : **info@udfnbasketball.com**. Personne d'autre ne peut rien modifier, même avec un compte Supabase : la base refuse toute écriture qui ne vient pas de cette adresse, une fois l'e-mail confirmé (règles RLS et fonction `is_admin()`).

## Ce que l'admin peut faire

| Onglet | Contenu |
| --- | --- |
| Events | Créer, modifier ou supprimer un événement : titre, propriété, date, heure, lieu, entrée gratuite ou payante, texte du bouton, lien Ticket Tailor, résumé, affiche, image du programme, matchups. Un nouvel événement est toujours enregistré en **Brouillon**. Il ne devient public que lorsqu'on clique sur **Publish this event** puis qu'on confirme. **Unpublish** le remet en brouillon. |
| Games & videos | Les derniers matchs de l'accueil, les vidéos YouTube de chaque propriété, les trailers et les interviews. Il suffit de coller un lien YouTube. |
| Leaderboard | Ajouter un résultat (vainqueur, perdant, score, propriété). Le classement (victoires, défaites, % de victoires) se calcule tout seul. Gérer les joueurs : nom, portrait, vidéos, masquer un joueur du classement. |
| Partners | Logos, liens et ordre d'affichage sur la page About. |
| Messages | Les messages envoyés par le formulaire Contact, avec un bouton « Reply » qui ouvre l'e-mail de réponse. On peut les marquer comme traités ou les supprimer. |
| Site & texts | E-mail de contact, réseaux sociaux, liens Ticket Tailor, trailer mis en avant, puis les textes et photos de chaque propriété (photo d'accueil et photo de la page Events, avec le point de cadrage). |

Les modifications apparaissent sur le site en une minute environ. Les images envoyées depuis l'admin sont stockées dans Supabase Storage, dans le dossier `media`.

## À faire une seule fois (dans cet ordre)

### 1. Créer les tables
Supabase > projet `higffaclrrhqugttiwmd` > **SQL Editor** > New query :
1. Colle tout le contenu de `supabase/schema.sql` puis clique sur **Run**. Le fichier peut être relancé sans risque.
2. Colle tout le contenu de `supabase/seed.sql` puis clique sur **Run**. Cela recopie le contenu actuel du site. **Ne le relance pas ensuite** : il écraserait ce que tu as modifié depuis l'admin.

### 2. Créer le compte administrateur (c'est toi qui choisis le mot de passe)
Supabase > **Authentication** > **Users** > **Add user** > **Create new user** :
- Email : `info@udfnbasketball.com`
- Password : choisis-le toi-même (12 caractères minimum), et garde-le dans ton gestionnaire de mots de passe.
- Coche **Auto Confirm User**.

Autre possibilité : ouvre https://udfn-basketball.vercel.app/admin et clique sur « Forgotten or first password? Email me a link ». Un lien arrive dans la boîte info@udfnbasketball.com pour choisir le mot de passe. Pour que ce lien fonctionne, fais d'abord l'étape 3.

### 3. Réglages d'authentification
Supabase > **Authentication** :
- **Sign In / Providers** > Email : garde Email activé et **désactive « Allow new users to sign up »**. Personne ne pourra créer de compte. Même si quelqu'un y arrivait, il ne pourrait rien modifier.
- **URL Configuration** : Site URL = `https://udfn-basketball.vercel.app`. Dans **Redirect URLs**, ajoute `https://udfn-basketball.vercel.app/admin`.

### 4. Variables sur l'hébergement
Vercel > projet udfn-basketball > Settings > **Environment Variables** (Production et Preview). Ajoute les mêmes sur Railway (service `udfn-site` > Variables) pour que le site public lise aussi Supabase et que le formulaire Contact arrive dans l'onglet Messages :
- `NEXT_PUBLIC_SUPABASE_URL` = `https://higffaclrrhqugttiwmd.supabase.co`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = la clé `sb_publishable_…`
- Facultatif, côté serveur uniquement : `SUPABASE_SECRET_KEY` = la clé secrète. Elle sert seulement à afficher les brouillons sur la preview protégée. **Ne la mets jamais** dans une variable `NEXT_PUBLIC_…` ni dans le dépôt GitHub.

Ensuite, redéploie (Vercel > Deployments > le dernier > Redeploy) : les variables `NEXT_PUBLIC_` sont intégrées au moment du build.

### 5. Vérifier
Ouvre https://udfn-basketball.vercel.app/admin, connecte-toi avec info@udfnbasketball.com, puis modifie un petit texte dans « Site & texts ». Il doit apparaître sur le site en une minute environ. Pour tester le formulaire Contact, envoie un message : il doit arriver dans l'onglet Messages.

## Sécurité, en bref
- Le navigateur ne connaît que la clé publique (publishable). Chaque écriture est vérifiée par la base de données (RLS) : seule l'adresse inscrite dans la table `admins`, avec un e-mail confirmé, peut écrire.
- Pour ajouter un autre administrateur plus tard, lance dans le SQL Editor : `insert into public.admins (email) values ('autre@exemple.com');`, puis ajoute aussi cette adresse dans `lib/supabaseBrowser.ts` (ADMIN_EMAILS).
- La règle des brouillons ne change pas : rien n'est publié automatiquement.

## Recevoir les messages Contact par e-mail (Resend, à faire avec le nom de domaine)
Les messages du formulaire sont déjà enregistrés dans Supabase (onglet Messages de l'admin). L'e-mail de copie est prêt dans le code (`app/api/contact/route.ts`) et reste inactif tant que la clé n'est pas posée :
1. Crée un compte sur resend.com, puis Domains > Add domain > `udfnbasketball.com`. Ajoute chez le registrar les enregistrements DNS affichés (SPF, DKIM) et attends le statut « Verified ».
2. API Keys > Create API key (droit « Sending access »).
3. Sur Vercel et Railway, ajoute les variables serveur (jamais en `NEXT_PUBLIC_`) : `RESEND_API_KEY` = la clé, `CONTACT_FROM` = par exemple `UDFN Website <website@udfnbasketball.com>`, et si besoin `CONTACT_TO` (par défaut info@udfnbasketball.com).
4. Redéploie, puis envoie un message test : il arrive dans Messages et par e-mail, avec « Répondre » vers l'adresse du visiteur.
