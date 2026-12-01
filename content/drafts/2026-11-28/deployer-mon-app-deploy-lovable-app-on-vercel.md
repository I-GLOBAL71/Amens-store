# Deploy Lovable app on Vercel et ton nom de domaine (guide 2026)

Tu peux deploy Lovable app on Vercel en 15 minutes via GitHub pour 0 €/mois en projet personnel (ou 20,00 $/mois sur Vercel Pro, relevé le 28/11/2026). Pour un budget fixe, un VPS Hostinger KVM 2 à 5,99 €/mois ou DigitalOcean à 6,00 €/mois évite toute surprise. Retrouve nos guides dans [déployer ton app](/deployer-mon-app/) et sur le [Labo amens.store](/labo/).

## 1. Ce qu'il te faut (prérequis)

- Ton projet créé sur Lovable et relié à un dépôt GitHub (bouton *Connect GitHub* dans l'éditeur).
- Un compte Vercel gratuit (Hobby) ou un VPS Hostinger / DigitalOcean / Vultr si ton projet est commercial.
- Un nom de domaine personnalisé chez Namecheap (environ 9,50 €/an en `.com`) si tu veux éviter l'adresse `.vercel.app`.
- Tes variables d'environnement prêtes (clés Supabase, Stripe ou API externes) à copier dans tes réglages.
- Quinze minutes devant toi pour vérifier le build Vite/React et les redirections SPA.

## 2. Pourquoi ce choix (et pas un autre)

Pour deploy Lovable app on Vercel rapidement, l'atout majeur vient du pipeline zéro configuration : à chaque modification dans Lovable, le commit part sur GitHub et Vercel redéploie automatiquement le build Vite en 35 à 55 secondes. D'après les mesures du [Labo amens.store](/labo/) relevées au 28/11/2026, le réseau edge répond vite pour les fichiers statiques mis en cache. En revanche, attention au piège tarifaire dès que ton application devient un produit commercial ou accueille plusieurs collaborateurs : le plan Vercel Pro passe à 20,00 $/mois par siège, et les dépassements de bande passante (au-delà de 1 To/mois) coûtent cher. Lors de mon dernier test sur une app Lovable utilisant React Router, toutes les sous-pages renvoyaient une erreur 404 au rechargement sur Vercel. L'ajout d'un fichier `vercel.json` avec réécriture vers `/index.html` a corrigé le souci immédiatement. Pour comparer avec l'auto-hébergement, consulte aussi notre guide [mettre en ligne ton app Lovable sur ton domaine](/?v=article&slug=deployer-mon-app%2Flovable%2Fdomaine) et la section [auto-hébergement IA](/ia-automatisation/).

## 3. Étape par étape

Suis ces six étapes dans l'ordre pour éviter l'erreur 404 sur les routes internes et brancher ton domaine proprement.

1. **Synchronise Lovable avec GitHub.** Dans Lovable, clique sur l'icône GitHub en haut à droite et autorise la création du dépôt sur ton compte.
2. **Ajoute la règle de routage SPA.** Crée un fichier `vercel.json` à la racine du projet pour que le rechargement d'une sous-page ne renvoie pas 404 :

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

3. **Importe le dépôt dans Vercel.** Connecte-toi à Vercel, clique sur *Add New → Project*, sélectionne ton dépôt Lovable. Vercel détecte automatiquement Vite (`npm run build`, dossier de sortie `dist`).
4. **Renseigne tes variables d'environnement.** Copie toutes tes clés `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY` dans *Settings → Environment Variables* avant de cliquer sur *Deploy*.
5. **Branche ton nom de domaine.** Dans *Settings → Domains*, saisis `tondomaine.com`, puis ajoute l'enregistrement `A` (`76.76.21.21`) et `CNAME` (`cname.vercel-dns.com`) chez Namecheap ou ton registrar.
6. **Contrôle le HTTPS et les redirections.** Attends 5 minutes que Let's Encrypt active le cadenas vert et teste une navigation directe vers une sous-route en navigation privée.

## 4. Combien de RAM / de boîtes / de sites pour ton usage

| Usage | Besoin | Plan recommandé | Prix (relevé le 28/11/2026) |
|---|---|---|---|
| Prototype ou MVP personnel | Build statique, 100 Go bande passante | Vercel Hobby | 0 €/mois (usage non commercial) |
| SaaS en équipe ou client | Usage commercial, sièges multiples | Vercel Pro | 20,00 $/mois par utilisateur |
| App illimitée à coût fixe | 2 vCPU, 8 Go RAM, Coolify inclus | Hostinger KVM 2 | 5,99 €/mois promo, puis 13,99 €/mois |
| Alternative VPS linéaire | 1 à 2 Go RAM, tarif sans hausse | DigitalOcean / Vultr | 6,00 € à 10,00 €/mois (fixe) |

Le choix entre Vercel et un VPS dépend directement de ton stade de lancement. Pour tester une idée générée sur Lovable pendant les premiers mois, Vercel Hobby à 0 €/mois est imbattable : zéro serveur à administrer, prévisualisations automatiques sur chaque branche et CDN mondial rapide. Dès que tu factures des clients ou travailles à deux développeurs, Vercel Pro monte à 20,00 $/mois par siège (soit 40,00 $/mois à deux). À ce niveau de prix, basculer ton dépôt GitHub sur un VPS Hostinger KVM 2 avec Coolify revient à 5,99 €/mois la première année puis 13,99 €/mois au renouvellement (relevé le 28/11/2026), ou 6,00 €/mois fixes sur DigitalOcean. Le [Labo amens.store](/labo/) mesure sur Hostinger 99,98 % d'uptime en Europe et 312 ms depuis Douala (298 ms sur Vultr), sans aucune facturation au gigaoctet supplémentaire.

## 5. Le vrai coût sur 12 à 36 mois

| Période | Vercel Hobby (perso) | Vercel Pro (1 siège) | Hostinger KVM 2 + Coolify |
|---|---|---|---|
| 12 mois | 0,00 € (+ domaine 10 €) | 240,00 $ | 71,88 € |
| 24 mois | 0,00 € (+ domaine 20 €) | 480,00 $ | 239,76 € |
| 36 mois | 0,00 € (+ domaine 30 €) | 720,00 $ | 407,64 € |

Sur 36 mois, l'écart entre les deux approches devient flagrant selon nos relevés du 28/11/2026. Un projet commercial sur Vercel Pro (un seul siège) coûte 720,00 $ sur trois ans, et 1 440,00 $ pour une équipe de deux personnes, hors éventuels dépassements d'images optimisées ou de bande passante. En comparaison, héberger tes apps Lovable et tes APIs sur un VPS Hostinger KVM 2 via Coolify totalise 407,64 € sur 36 mois tout compris, et tu peux y déployer dix applications différentes sur la même machine sans surcoût. La stratégie la plus rationnelle consiste donc à démarrer gratuitement sur Vercel pour valider le marché, puis à migrer vers un VPS Hostinger, Vultr ou DigitalOcean dès que le trafic ou les sièges d'équipe commencent à peser sur la facture.

## 6. Erreurs fréquentes et correctifs

- **Page 404 au rafraîchissement d'une route.** Sans `vercel.json`, Vercel cherche un fichier physique pour `/dashboard`. Ajoute la réécriture `/(.*) -> /index.html`.
- **Écran blanc après le premier déploiement.** Vérifie dans la console navigateur si une variable `VITE_...` manque dans les paramètres Vercel : un `undefined` au démarrage casse souvent l'initialisation Supabase.
- **Oublier la liste blanche des URLs dans Supabase.** Ajoute `https://tondomaine.com` dans *Authentication → URL Configuration* de Supabase, sinon la connexion Google ou email échouera en production.
- **Laisser des clés privées avec le préfixe `VITE_`.** Tout ce qui commence par `VITE_` est exposé dans le navigateur client ; garde les clés secrètes uniquement dans des Edge Functions ou un backend séparé.

## 7. FAQ

### Comment deploy Lovable app on Vercel sans erreur 404 sur les sous-pages ?

Ajoute un fichier `vercel.json` à la racine du dépôt GitHub avec la règle `rewrites` redirigeant `/(.*)` vers `/index.html`, puis relance le déploiement dans Vercel.

### Vercel est-il gratuit pour une application Lovable ?

Oui sur le plan Hobby (0 €/mois) pour les projets personnels et non commerciaux. Dès que tu exploites un SaaS payant ou travailles en équipe, les conditions imposent le plan Pro à 20,00 $/mois par siège.

### Mes modifications faites dans Lovable mettent-elles à jour Vercel automatiquement ?

Oui. Une fois le dépôt GitHub connecté aux deux plateformes, chaque sauvegarde dans Lovable pousse un commit qui déclenche un nouveau build Vercel en moins d'une minute.

### Peut-on quitter Vercel pour un VPS sans perdre les données utilisateurs ?

Oui, car ton front-end Lovable reste découplé de ta base de données (souvent Supabase). Il suffit de redéployer le même dépôt GitHub sur Coolify et de basculer les DNS de ton domaine chez Namecheap.

### Quel hébergeur choisir si mon app Lovable consomme beaucoup de bande passante ?

Un VPS Hostinger KVM 2 à 5,99 €/mois (renouvellement 13,99 €/mois) ou un serveur Vultr / DigitalOcean offre plusieurs téraoctets de trafic mensuel sans facturation surprise au gigaoctet.

## 8. Verdict et liens affiliés

Pour deploy Lovable app on Vercel, profite du plan gratuit Hobby pour lancer ton prototype en 15 minutes. Dès que ton projet devient commercial ou accueille une équipe, passer sur un VPS Hostinger KVM 2 avec Coolify (5,99 €/mois la première année) t'évite la facture à 20,00 $/mois par siège.

<a rel="sponsored" href="https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4&utm_source=amens&utm_medium=affiliate&utm_content=deployer-mon-app/deploy-lovable-app-on-vercel">Créer mon VPS Hostinger KVM 2 (-20 % partenaire)</a>

---

*Ce guide contient des liens d'affiliation. Si tu souscris via ces liens, nous touchons une commission, sans surcoût pour toi. Nous testons chaque hébergeur avant de le recommander.*
