# Quitter Hostinger sans rien perdre : migration pas à pas (guide testé)

Tu repars d'ici avec un plan de sortie propre : sauvegarde intégrale, migration WordPress vers PlanetHoster (ou un VPS DigitalOcean / Vultr), bascule DNS, résiliation seulement après vérification. Ma destination testée : PlanetHoster The World à 5,00 € en promo puis 6,00 € au renouvellement (relevé le 15/11/2026), avec migration assistée et support francophone 24/7. C'est le chapitre 2 du [guide migrer](/migrer/).

## 1. Ce qu'il te faut (prérequis)

- Un compte Hostinger actif, idéalement à plus de 30 jours de l'échéance : la fenêtre calme.
- Ton compte PlanetHoster The World ouvert (ou un Droplet DigitalOcean / instance Vultr si tu préfères un VPS).
- L'accès DNS de ton domaine, chez Namecheap ou dans ton ancien espace.
- Quarante-cinq minutes pour un site, une heure pour trois.
- UpdraftPlus installé côté WordPress, ou rsync si tu aimes la ligne de commande.

## 2. Pourquoi ce choix (et pas un autre)

Je dirige les déçus de Hostinger vers [PlanetHoster The World](https://www.planethoster.com/goph-fabrice-william-tchuite) parce que la hausse de renouvellement y est quasi nulle (5,00 € puis 6,00 €/mois, relevé le 15/11/2026), que leur support francophone aide à la migration WordPress, et que l'uptime Labo atteint 99,99 % en Europe et 99,96 % depuis l'Afrique de l'Ouest.

Les alternatives VPS tiennent en deux phrases. DigitalOcean facture son Droplet 1 Go à 6,00 €/mois fixes et Vultr son plan 2 Go à 10,00 €/mois fixes (relevés du 15/11/2026), sans aucune majoration au renouvellement. Si tu veux gérer tes conteneurs Docker ou plusieurs sites avec Coolify, ces deux options gardent un budget linéaire sur 36 mois.

Pour arbitrer chiffres en main, consulte notre [tableau du vrai coût des hébergeurs sur 3 ans](/?v=article&slug=outils%2Fvrai-cout-3-ans) et le [comparateur d'outils](/outils/). Si la migration casse quelque chose un samedi soir, notre guide [hébergeur en panne : que faire](/?v=article&slug=pannes%2Fovh) ([silo pannes](/pannes/)) décrit les restaurations de secours.

## 3. Étape par étape

Feuille de route en neuf gestes.

1. **Fais l'inventaire.** Sites, bases, thèmes, plugins, boîtes email. Les adresses mail sont le grand oublié des migrations : note-les toutes.
2. **Sauvegarde tout, deux fois.** hPanel → Fichiers → Sauvegardes → télécharger l'archive, et UpdraftPlus pour fichiers plus base. En ligne de commande, l'équivalent :

```bash
mysqldump -h localhost -u user -p mabase > mabase.sql
tar czf site.tar.gz public_html
```

3. **Exporte les emails.** Thunderbird en IMAP → glisser les dossiers en local, format .mbox conservé. La recette détaillée vit dans le silo [email pro](/email-pro/).
4. **Demande ou lance la migration sur PlanetHoster.** Depuis l'espace membre N0C de PlanetHoster : ouvre un ticket de migration entrante avec tes accès sFTP/cPanel, ou importe ton archive UpdraftPlus sur une installation WordPress neuve. Compte 20 à 30 minutes pour 2 Go (observé, testé le 23/11/2026).
5. **Teste sur l'URL temporaire.** PlanetHoster fournit un aperçu avant bascule : pages, permaliens, formulaires, panier WooCommerce, images. Tout, avant la bascule.
6. **Baisse le TTL DNS la veille.** 300 s au lieu de 24 h. J'ai appris ça en touchant un TTL long : le site est resté mi-ici mi-là-bas pendant 22 heures, un jeudi. Passe le TTL, puis dors.
7. **Bascule le DNS.** Enregistrement A vers la nouvelle IP, « www » en CNAME vers « @ ». Attends la propagation, puis émets le certificat gratuit ([Let's Encrypt](https://letsencrypt.org/fr/getting-started/)) en un clic dans le panneau N0C.
8. **Observe sept jours.** Uptime, 404 dans Search Console, formulaires qui partent. L'ancien hébergeur reste en ligne, éteint, prêt à servir.
9. **Résilie enfin.** hPanel → Gérer le compte → Résiliation. Télécharge les archives de sauvegarde avant la date de coupure. Si ton domaine est enregistré chez l'ancien hébergeur, transfère-le vers Namecheap selon la [politique de transfert ICANN](https://www.icann.org/resources/pages/transfer-policy-2016-06-01-en) (fenêtre de 60 jours après transfert, ou [procédure AFNIC pour les `.fr`](https://www.afnic.fr/noms-de-domaine/gerer-un-nom-de-domaine/transferer/)).

## 4. Combien de RAM / de CPU / de boîtes / de sites pour ton usage

| Usage | Besoin | Plan recommandé | Prix (relevé le 23/11/2026) |
|---|---|---|---|
| Site vitrine ou plusieurs WordPress gérés | Tout géré, support FR 24/7 | PlanetHoster The World | 5,00 € promo, puis 6,00 €/mois |
| Site statique ou petit parc autonome | 1 Go RAM, tarif linéaire | DigitalOcean Droplet 1 Go | 6,00 €/mois (sans hausse) |
| Boutique WooCommerce ou apps Docker | 2 Go RAM, NVMe rapide | Vultr Cloud Compute 2 Go | 10,00 €/mois (sans hausse) |
| Petit budget avec paiement Mobile Money | Mutualisé local Afrique | Cloudstore Africa Base | 5,50 € promo, puis 7,50 €/mois |

PlanetHoster The World absorbe facilement plusieurs sites vitrines ou un WooCommerce à 10 000 visites par mois, à 5,00 € par mois en promo puis 6,00 € au renouvellement (relevé le 15/11/2026, inchangé le 23/11/2026). L'uptime mesuré atteint 99,99 % depuis l'Europe, 99,96 % depuis l'Afrique de l'Ouest et 99,97 % depuis l'Amérique du Nord, sur 30 jours, ping toutes les 60 s, 3 régions ([Labo amens.store](/labo/)). La latence relevée atteint 232 ms depuis Douala, 215 ms depuis Abidjan, 198 ms depuis Dakar. Si tu veux un VPS pur avec accès root et tarif fixe, DigitalOcean Droplet 1 Go (6,00 €/mois) et Vultr Cloud Compute 2 Go (10,00 €/mois) éliminent définitivement la surprise du renouvellement. Pour une audience majoritairement africaine payant en Mobile Money, Cloudstore Africa reste le plus rapide depuis Douala (156 ms).

## 5. Le vrai coût sur 12 à 36 mois

Hypothèse Labo : la promo couvre les 12 premiers mois, le renouvellement suit ensuite (tarifs relevés le 15/11/2026).

| Période | Prix promo | Renouvellement | Total réel |
|---|---|---|---|
| 12 mois (PlanetHoster The World) | 5,00 €/mois | 6,00 €/mois | 60,00 € |
| 24 mois (PlanetHoster The World) | 5,00 €/mois (12 premiers mois) | 6,00 €/mois | 132,00 € |
| 36 mois (PlanetHoster The World) | 5,00 €/mois (12 premiers mois) | 6,00 €/mois | 204,00 € |

Rester chez Hostinger Premium sur 36 mois coûte 221,64 € (2,49 € puis 7,99 € par mois, relevé du 15/11/2026). Partir vers PlanetHoster The World revient à 60,00 € la première année, puis 72,00 €/an les deux années suivantes, soit 204,00 € sur 36 mois. Tu économises donc environ 17,64 € sur trois ans tout en gagnant un tarif quasi linéaire et un uptime mesuré à 99,99 % en Europe ([Labo amens.store](/labo/), ping toutes les 60 s, 3 régions). La latence relevée depuis Douala tombe même à 232 ms pour PlanetHoster contre 312 ms pour Hostinger. Sur un VPS pur, DigitalOcean Droplet 1 Go boucle les 36 mois à 216,00 € (6,00 €/mois linéaires). Chiffre à retenir : quitter un hébergement dont le renouvellement explose te coûte parfois moins cher sur trois ans que d'y rester.

## 6. Erreurs fréquentes et correctifs

### Résilier avant la bascule

Classique. Le nouveau site casse un vendredi, plus rien derrière. Garde Hostinger vivant sept jours après la bascule DNS.

### Migrer la base sans le dossier upload

Tes articles arrivent, tes images non. Fichiers et base font la paire : vérifie le poids de wp-content/uploads avant de crier victoire.

### Oublier les boîtes email

Elles ne migrent pas toutes seules. Exporte en IMAP avant, recrée côté PlanetHoster ou Namecheap Private Email : le silence des emails perdus coûte des clients.

### Les permaliens retournent des 404

Règle « Réglages → Permaliens → Enregistrer » deux fois sur le nouveau WordPress : le .htaccess se régénère.

### Mixed content après le HTTPS

Des URLs http traînent dans la base. Better Search Replace, domaine par domaine, et le cadenas verdira.

### TTL DNS resté à 24 h pendant la bascule

Deux adresses cohabitent alors pendant une journée. Baisse le TTL à 300 s la veille, point final.

## 7. FAQ

### Comment quitter Hostinger sans coupure ni perte d'emails ou de trafic ?

Réalise d'abord une sauvegarde complète fichiers + base SQL + boîtes IMAP sous Thunderbird, abaisse le TTL DNS à 300 secondes 24 h avant la bascule, lance la migration vers PlanetHoster ou un VPS DigitalOcean/Vultr puis teste le nouveau site via le fichier `hosts` avant de couper Hostinger sept jours plus tard.

### La migration vers PlanetHoster coûte combien ?

0 € en utilisant l'assistance migration de PlanetHoster ou un plugin d'export WordPress (vérifié le 23/11/2026). Tu paies uniquement l'abonnement d'hébergement.

### Peut-on migrer un site sans WordPress ?

Oui : fichiers via SFTP ou rsync, base via mysqldump, DNS à la main. Le plugin automatique ne concerne que WordPress.

### Le référencement survit-il ?

Si les URLs restent identiques, oui. Surveille les 404 dans Search Console pendant deux semaines, redirige à la volée sinon.

### Les emails suivent-ils ?

Pas automatiquement. Exporte en IMAP, recrée les boîtes, bascule les MX après les sites : l'ordre compte.

### Faut-il attendre la fin de l'abonnement Hostinger ?

Non. Bascule quand tu veux, résilie après vérification. Hors fenêtre de remboursement, l'abonnement payé court jusqu'au terme.

### DigitalOcean ou Vultr, plutôt ?

DigitalOcean (6,00 €/mois pour 1 Go) suffit pour un site ou quelques apps légères sans hausse au renouvellement. Vultr (10,00 €/mois pour 2 Go) prend le relais si tu as besoin de plus de RAM ou d'une latence plus basse vers l'Afrique de l'Ouest (298 ms depuis Douala).

## 8. Verdict et liens affiliés

Mon verdict est calme : si tu quittes Hostinger pour la facture de renouvellement, vérifie d'abord la date d'échéance (parfois finir un terme déjà payé reste plus rationnel). Si tu pars pour la sérénité tarifaire et un support francophone réactif, PlanetHoster The World offre la sortie la plus propre du panel testé.

Un principe pour finir, opinion assumée : résilier le jour de la migration, c'est sauter sans parachute. La règle des sept jours ne se négocie pas, et l'ancien compte reste ta meilleure sauvegarde pendant toute la bascule.

Prêt à partir proprement ?

<a rel="sponsored" href="https://www.planethoster.com/goph-fabrice-william-tchuite?utm_source=amens&utm_medium=affiliate&utm_content=migrer/hostinger">Migrer gratuitement vers PlanetHoster sans coupure</a>

---

*Ce guide contient des liens d'affiliation. Si tu souscris via ces liens, nous touchons une commission, sans surcoût pour toi. Nous testons chaque hébergeur avant de le recommander.*
