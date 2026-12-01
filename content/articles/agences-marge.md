# Héberger les sites de tes clients sans exploser ta marge : le guide agence 2026

Tu repars avec le modèle pour héberger et facturer tes clients WordPress et apps : serveur multi-sites isolé et marge sur 10 clients. Plans recommandés : DigitalOcean Droplet 1 Go à 6,00 €/mois sans hausse, ou PlanetHoster à 5,00 €/mois. Marge : plus de 2 200 €/an (calcul du 15/11/2026). La suite dans le [guide agences](/agences/).

## 1. Ce qu'il te faut (prérequis)

- 10 sites clients, ou l'ambition d'y arriver.
- Un compte DigitalOcean, Vultr ou PlanetHoster et une carte en euros ou en dollars.
- Deux soirées pour migrer le premier serveur et poser Coolify ou ton panneau d'administration.
- Un moyen de facturation récurrente : abonnement Stripe ou facture mensuelle.
- Ton objectif écrit noir sur blanc : ici, 20 €/mois et par site client.

## 2. Pourquoi ce choix (et pas un autre)

DigitalOcean gagne le pari agence sur un chiffre : 6,00 €/mois pour un Droplet 1 Go (ou 12,00 €/mois pour 2 Go) à tarif linéaire garanti, capable d'héberger 5 à 8 sites vitrines WordPress sous Coolify ou Docker. Vultr suit la même logique transparente à 10,00 €/mois pour 2 Go de RAM. Pour les agences qui ne veulent aucune ligne de commande, PlanetHoster The World (5,00 €/mois puis 6,00 €/mois) offre des espaces isolés avec support francophone 24/7. La marge décide ensuite.

La logique multi-sites change l'économie de l'agence. Un serveur, 5 à 8 clients facturés 20 €/mois : le coût reste sous 10 %, la marge se renouvelle chaque mois, et le churn ne vient presque jamais de l'hébergement. Ma comptabilité, sur 10 clients : deux Droplets DigitalOcean à 6,00 €/mois, soit 144 € de coûts annuels contre 2 400 € de facturation.

Une migration sans coupure suit une séquence précise : TTL baissé à 300 s 24 h avant, copie du site, test par fichier hosts, bascule DNS. Le [guide complet pour quitter Hostinger sans rien perdre](/?v=article&slug=migrer%2Fhostinger) la décompose clic par clic, et notre [tutoriel email professionnel sur domaine](/?v=article&slug=email-pro%2Fcreer) aide à boucler chaque livraison client. Pour le passage de freelance à agence structurée, le [guide métiers](/metiers/) couvre les tarifs et les dossiers clients.

En juin dernier, j'ai migré 11 sites clients sur un week-end. Neuf sont passés sans hoquet. Le dixième, un WooCommerce de 2 Go d'images, m'a pris six heures, et la seule réclamation du client portait sur un favori périmé.

## 3. Étape par étape

1. **Crée le compte DigitalOcean**, choisis un Droplet Ubuntu 24.04 à 6,00 €/mois (1 Go) ou 12,00 €/mois (2 Go), datacenter Francfort ou Amsterdam.
2. **Installe un panneau multi-sites** (Coolify en une commande ou WordOps pour WordPress). Chaque site reçoit son conteneur ou son dossier isolé.
3. **Héberge 5 à 8 clients par serveur** : une application par client (ou une instance dédiée plutôt qu'un [WordPress Multisite](https://developer.wordpress.org/advanced-administration/multisite/) partagé). L'isolation au niveau applicatif limite les dégâts d'un site piraté.
4. **Migre un client existant** : archive fichiers + base via UpdraftPlus ou rsync. 24 h avant la bascule, baisse le TTL DNS à 300 s chez Namecheap ou ton registrar.
5. **Teste avant de basculer** : pointe ton fichier hosts vers la nouvelle IP, parcours le site, les formulaires, le paiement. Bascule le DNS seulement ensuite.
6. **Gère les domaines au propre.** Enregistre et centralise les domaines clients sur Namecheap avec accès délégué, jamais mélangés à tes domaines personnels.
7. **Facture 20 €/mois par site** : ligne « Hébergement et maintenance » conforme aux [règles de facturation B2B BOFiP](https://bofip.impots.gouv.fr/), ou abonnement Stripe. Le client paie un service, pas un serveur.
8. **Ouvre le second serveur au 9e client.** La capacité reste en réserve, les risques se répartissent.

## 4. Combien de RAM / de boîtes / de sites pour ton usage

| Usage | Besoin | Plan recommandé | Prix (relevé le 23/11/2026) |
|---|---|---|---|
| Démarrage, 1 à 5 vitrines | 100 Go SSD, mutualisé | Hostinger Premium | 2,49 €/mois promo, puis 7,99 € |
| Petit parc francophone clé en main | Multi-espaces isolés, support FR | PlanetHoster The World | 5,00 €/mois promo, puis 6,00 € |
| 5 à 8 clients WordPress | 1 Go RAM, tarif linéaire | DigitalOcean Droplet 1 Go | 6,00 €/mois (sans hausse) |
| Parc e-commerce ou apps Node | 2 Go RAM, NVMe haute fréquence | Vultr Cloud Compute 2 Go | 10,00 €/mois (sans hausse) |

Un serveur DigitalOcean d'1 Go héberge confortablement 5 petits sites vitrines WordPress avec cache page. Pas 15 : j'ai essayé ma première année, la mémoire PHP-FPM sature dès les vendredis de mises à jour. Une application isolée par client, alors : l'isolation évite qu'un site piraté contamine les autres. À 6,00 €/mois par serveur (relevé le 23/11/2026), une machine à 5 clients facturés 20 €/mois dégage 100 € de revenus pour 6 € de coût. Au-delà de 6 sites, ouvre un second serveur ou passe sur Vultr 2 Go à 10,00 €/mois : deux machines répartissent le risque mieux qu'une seule surchargée. Garde PlanetHoster The World (5,00 €/mois puis 6,00 €) si tu préfères ne jamais ouvrir de terminal SSH. Moi, j'ai commencé avec une machine et 4 clients à 20 €/mois : le serveur s'est payé le premier mois.

## 5. Le vrai coût sur 12 à 36 mois

| Période | Prix promo | Renouvellement | Total réel |
|---|---|---|---|
| 12 mois, 1 serveur DO 1 Go | 6,00 €/mois | 6,00 €/mois (linéaire) | 72,00 € |
| 24 mois, 1 serveur DO 1 Go | 6,00 €/mois | 6,00 €/mois (linéaire) | 144,00 € |
| 36 mois, 1 serveur DO 1 Go | 6,00 €/mois | 6,00 €/mois (linéaire) | 216,00 € |

DigitalOcean Droplet 1 Go, relevé le 15/11/2026 : 6,00 €/mois du premier au trente-sixième mois, aucune hausse de renouvellement. Sur 36 mois et 10 clients répartis sur deux serveurs : 432,00 € de coûts pour 7 200,00 € facturés, soit 6 768,00 € de marge brute. En comptant une heure par mois et par serveur de maintenance, la marge reste très élevée. Vultr Cloud Compute 2 Go affiche la même transparence : 10,00 €/mois à tarif plat (360,00 € sur 36 mois). PlanetHoster The World tourne à 5,00 €/mois la première année puis 6,00 €/mois, soit 204,00 € sur 36 mois. Le [Labo amens.store](/labo/) mesure ces infrastructures toutes les 60 s : 99,98 % de dispo en Europe chez DigitalOcean, 99,97 % chez Vultr et 99,99 % chez PlanetHoster (232 ms depuis Douala). Revendre à prix coûtant, c'est travailler gratuitement le dimanche soir.

## 6. Erreurs fréquentes et correctifs

- **Revendre l'hébergement à prix coûtant.** « Inclus dans le site » rime avec « gratuit chaque dimanche soir ». Une ligne à 20 €/mois, dès le premier mois.
- **Empiler 12 clients sur un seul serveur d'1 Go.** Au-delà de 5 à 6 sites, la mémoire sature les vendredis de forte charge. Deux petites machines plutôt qu'une grosse.
- **Laisser le serveur au nom du client.** Litiges de paiement, renouvellements surprises, comptes non transférables. Le serveur appartient à l'agence, le service au client.
- **Ne pas baisser le TTL DNS avant une migration.** Un TTL de 24 h fait 24 h de trafic coupé en deux. Passe-le à 300 s la veille de la bascule.
- **Sauter le test par fichier hosts.** Le tunnel de commande qui plante après la bascule, c'est le client qui le découvre. Teste d'abord, bascule ensuite.
- **Oublier la clause de sortie dans le contrat.** Deux paragraphes fixent le prix de l'hébergement et les conditions de restitution. Écris-les avant le premier litige.

## 7. FAQ

### Comment calculer et facturer l'hébergement client sans rogner sa marge d'agence ?

Regroupe 5 sites vitrines sur un serveur DigitalOcean à 6,00 €/mois (ou 8 sites sur Vultr 2 Go à 10,00 €/mois) et facture 20 €/mois par client (maintenance mineure incluse) : la part serveur tombe sous 1,50 €/site et génère plus de 2 200 € de revenu récurrent annuel sur 10 clients.

### Quel hébergeur choisir si je ne veux pas gérer de serveur Linux ?

PlanetHoster The World (5,00 €/mois puis 6,00 €/mois, relevé le 15/11/2026) fournit un panneau géré multi-sites avec support francophone 24/7 et 99,99 % d'uptime mesuré en Europe.

### DigitalOcean ou Vultr pour une agence ?

Les deux affichent un tarif linéaire sans hausse au renouvellement. DigitalOcean démarre à 6,00 €/mois (1 Go), idéal pour séparer les petits sites vitrines ; Vultr à 10,00 €/mois (2 Go) offre une latence légèrement plus basse vers l'Afrique de l'Ouest (298 ms contre 320 ms depuis Douala).

### Qu'est-ce qu'une migration sans downtime ?

Une séquence : TTL à 300 s, copie du site, test par fichier hosts, bascule DNS. Le client ne voit rien, sauf un site plus rapide.

### La marge sur l'hébergement vaut-elle le coup en 2026 ?

Plus de 2 200 € par an pour 10 clients, récurrents, avant même les contrats de maintenance. Elle se renouvelle quasi seule tant que les sites restent stables.

### Peut-on cumuler affiliation et revente ?

Oui : un programme partenaire se cumule avec la marge (10 % récurrent sur DigitalOcean ou 25 % récurrent sur PlanetHoster par exemple). Déclare le lien d'affiliation à ton client si tu le renvoies vers son propre compte.

### Par quel serveur commencer avant le premier client ?

Un Droplet DigitalOcean 1 Go à 6,00 €/mois ou un plan PlanetHoster The World à 5,00 €/mois. Remplis-le jusqu'à 5 clients, puis ouvre le second : la capacité se paie au fur et à mesure.

## 8. Verdict et liens affiliés

Le calcul ne ment pas : héberger 10 clients sur deux serveurs DigitalOcean coûte 432,00 € sur 36 mois, pour 7 200,00 € facturés. Ça fait 6 768,00 € de marge brute, sans aucune mauvaise surprise de renouvellement.

Ma règle : la ligne « hébergement » est la première ligne récurrente d'une agence. Elle finance les mois creux, elle ne se brade jamais.

PlanetHoster reste le meilleur choix clé en main pour ceux qui refusent la ligne de commande, Vultr excelle pour les applications à fort trafic. Pour la majorité du parc agence, DigitalOcean offre le meilleur rapport marge/prévisibilité que j'ai mesuré cette année.

<a rel="sponsored" href="https://m.do.co/c/51bfca321472?utm_source=amens&utm_medium=affiliate&utm_content=agences/marge">Consulter les serveurs agences DigitalOcean (tarif fixe sans hausse)</a>

---

*Ce guide contient des liens d'affiliation. Si tu souscris via ces liens, nous touchons une commission, sans surcoût pour toi. Nous testons chaque hébergeur avant de le recommander.*
