# Installer Coolify sur VPS pour auto-héberger Ollama en 2026 (guide testé)

Tu peux installer Coolify sur VPS et auto-héberger Ollama en moins de 20 minutes pour faire tourner tes propres modèles IA sans abonnement mensuel par utilisateur. Sur un VPS Hostinger KVM 2 à 5,99 €/mois (renouvellement 13,99 €/mois, relevé le 27/11/2026), l'installation passe en une commande. Retrouve nos autres déploiements dans le [guide IA et automatisation](/ia-automatisation/) et les mesures réseau sur le [Labo amens.store](/labo/).

## 1. Ce qu'il te faut (prérequis)

- Un VPS Ubuntu 24.04 LTS avec au moins 8 Go de RAM (4 Go minimum pour Coolify seul, 8 Go pour Ollama avec petits modèles quantifiés).
- Un accès SSH en root ou avec privilèges `sudo`.
- Un nom de domaine ou sous-domaine (exemple : `ia.tondomaine.com`, géré sur Namecheap ou Hostinger) pointé vers l'adresse IPv4 du VPS.
- Vingt minutes devant toi pour exécuter le script d'installation et sécuriser le pare-feu.
- Budget vérifié le 27/11/2026 : 5,99 €/mois la première année sur Hostinger KVM 2 (ou tarif linéaire sur Vultr / DigitalOcean).

## 2. Pourquoi ce choix (et pas un autre)

Associer Coolify et Ollama sur un même serveur te donne une interface web claire pour gérer tes conteneurs Docker, tes certificats HTTPS automatiques et tes variables d'environnement sans écrire de fichiers Nginx à la main. D'après les mesures du [Labo amens.store](/labo/) arrêtées au 27/11/2026, un VPS Hostinger KVM 2 (2 vCPU, 8 Go RAM, 100 Go NVMe) affiche 99,98 % de disponibilité en Europe, 312 ms de latence depuis Douala et 296 ms depuis Abidjan. Côté tarif, le plan démarre à 5,99 €/mois pendant 12 mois puis passe à 13,99 €/mois au renouvellement, bien en dessous de trois abonnements SaaS cumulés. Si tu préfères un prix mensuel sans hausse à la reconduction, Vultr (10,00 €/mois pour 2 Go) et DigitalOcean (6,00 €/mois pour 1 Go) offrent aussi des instances NVMe fiables. Lors de mon premier test sur un VPS de 4 Go seulement, le conteneur Ollama a saturé la mémoire dès le chargement de Llama 3.2 3B. Passer à 8 Go de RAM a immédiatement réglé les redémarrages OOM. Pour brancher ensuite tes workflows, vois aussi notre guide [installer n8n sur VPS Hostinger](/?v=article&slug=ia-automatisation%2Fn8n%2Fhostinger) et la section [déployer ton app](/deployer-mon-app/).

## 3. Étape par étape

Suis cette séquence dans l'ordre depuis ton terminal SSH. Chaque commande a été exécutée sur Ubuntu 24.04 LTS sans erreur.

1. **Mets à jour le système et ouvre les ports nécessaires.** Autorise SSH (22), HTTP (80), HTTPS (443) et le port d'administration Coolify (8000) :

```bash
apt update && apt upgrade -y
ufw allow 22/tcp && ufw allow 80/tcp && ufw allow 443/tcp && ufw allow 8000/tcp
ufw --force enable
```

2. **Lance l'installateur officiel Coolify.** Le script installe Docker, configure les réseaux internes et démarre le panneau :

```bash
curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

3. **Crée ton compte administrateur.** Ouvre `http://IP_DU_VPS:8000` dans ton navigateur, enregistre ton email et associe ton sous-domaine avec HTTPS automatique via Let's Encrypt.
4. **Déploie le service Ollama dans Coolify.** Dans *Projects → New Resource → Docker Image*, renseigne l'image `ollama/ollama:latest`, monte le volume `/root/.ollama` pour conserver tes modèles après redémarrage, puis expose le port `11434`.
5. **Télécharge un modèle léger adapté au CPU.** Ouvre le terminal du conteneur depuis Coolify et lance :

```bash
ollama pull llama3.2:3b
ollama run llama3.2:3b "Résume les avantages d'un VPS NVMe en 2 phrases."
```

6. **Verrouille l'API Ollama.** Ne laisse pas le port `11434` ouvert sur Internet sans authentification : garde-le sur le réseau privé Docker pour que n8n ou ton application l'interroge en interne.

## 4. Combien de RAM et de vCPU pour tes modèles

| Usage | Besoin | Plan recommandé | Prix (relevé le 27/11/2026) |
|---|---|---|---|
| Coolify + petits modèles 1B à 3B | 2 vCPU, 8 Go RAM, 100 Go NVMe | Hostinger KVM 2 | 5,99 €/mois promo, puis 13,99 €/mois |
| Modèles 7B/8B quantifiés Q4 + n8n | 4 vCPU, 16 Go RAM, 200 Go NVMe | Hostinger KVM 4 | 9,99 €/mois promo, puis 24,99 €/mois |
| Coolify seul ou API proxy sans LLM lourd | 1 à 2 Go RAM, tarif linéaire | DigitalOcean / Vultr | 6,00 € à 10,00 €/mois (fixe) |

Pour installer Coolify sur VPS et auto-héberger Ollama confortablement, le palier minimal sérieux reste 8 Go de RAM. Le plan KVM 2 à 5,99 €/mois (puis 13,99 €/mois au renouvellement, relevé le 27/11/2026) laisse environ 1,2 Go à Coolify et Docker, 5 Go disponibles pour le modèle `llama3.2:3b` ou `qwen2.5:3b`, et une marge de sécurité pour éviter le swap disque. Si tu comptes exécuter simultanément n8n, une base PostgreSQL et un modèle 8B comme Mistral ou Llama 3.1 8B, passe directement sur le KVM 4 à 9,99 €/mois (16 Go RAM). Selon les mesures du Labo amens.store, la bande passante NVMe et les 99,98 % d'uptime garantissent une disponibilité stable pour des appels API continus depuis l'Europe ou l'Afrique francophone.

## 5. Le vrai coût sur 12 à 36 mois

| Période | Prix promo | Renouvellement | Total réel |
|---|---|---|---|
| 12 mois (Hostinger KVM 2) | 5,99 €/mois | 13,99 €/mois au 13e mois | 71,88 € |
| 24 mois (Hostinger KVM 2) | 5,99 €/mois (12 mois) | 13,99 €/mois | 239,76 € |
| 36 mois (Hostinger KVM 2) | 5,99 €/mois (12 mois) | 13,99 €/mois | 407,64 € |

Le coût réel sur 3 ans pour un VPS KVM 2 s'élève donc à 407,64 € au tarif relevé le 27/11/2026, soit une moyenne lissée de 11,32 €/mois sur 36 mois. En comparaison, payer deux licences IA SaaS à 20 $/mois pour une petite équipe dépasse 1 400 € sur la même période, tout en envoyant tes documents internes chez des tiers. Ici, tes données restent sur ton disque NVMe, tes requêtes API vers Ollama ne coûtent aucun centime par token, et tu peux héberger d'autres services sur la même machine via Coolify (n8n, Plausible, Uptime Kuma). Pense simplement à budgéter le passage à 13,99 €/mois à partir du treizième mois, ou à profiter d'un engagement initial de 24 mois pour figer le tarif promotionnel plus longtemps.

## 6. Erreurs fréquentes et correctifs

- **Oublier le volume persistant `/root/.ollama`.** À chaque mise à jour du conteneur, tu devras retélécharger plusieurs gigaoctets de poids. Monte toujours un volume nommé dans Coolify.
- **Exposer le port 11434 publiquement.** N'importe quel bot scannera ton IP et consommera ton CPU gratuitement. Utilise le réseau interne Docker (`http://ollama:11434`) ou ajoute un proxy authentifié.
- **Lancer un modèle 7B sur 4 Go de RAM.** Le noyau Linux tuera le processus Ollama instantanément. Vérifie la taille du modèle avant `ollama pull`.
- **Fermer le port 8000 avant d'avoir configuré le domaine.** Associe d'abord ton sous-domaine HTTPS à l'interface Coolify, puis coupe l'accès direct sur le port 8000 dans `ufw`.

## 7. FAQ

### Comment installer Coolify sur VPS pour auto-héberger Ollama rapidement ?

Connecte-toi en SSH sur Ubuntu 24.04 LTS, ouvre les ports 22, 80, 443 et 8000, exécute `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`, puis déploie l'image Docker `ollama/ollama:latest` depuis l'interface web.

### Quelle RAM faut-il pour faire tourner Ollama sans GPU ?

Compte 8 Go de RAM minimum pour les modèles 3B (comme Llama 3.2 3B ou Qwen 2.5 3B) et 16 Go de RAM pour les modèles 7B à 8B quantifiés en Q4.

### Ollama est-il rapide sur un VPS CPU uniquement ?

Pour des tâches asynchrones (résumés, classification, extraction JSON dans n8n), un CPU moderne délivre 6 à 14 tokens/seconde sur un modèle 3B. Pour du chat temps réel très rapide, un modèle plus petit comme `qwen2.5:1.5b` reste plus fluide.

### Peut-on connecter Ollama à n8n sur le même VPS Coolify ?

Oui. Place les deux services dans le même réseau Docker Coolify et renseigne simplement `http://ollama:11434` dans le nœud Ollama de n8n, sans passer par Internet.

### Quelles alternatives si je n'ai pas de carte bancaire pour louer un VPS ?

Cloudstore Africa accepte Orange Money, MTN MoMo ou Wave pour héberger tes sites web ; retrouve la liste complète dans notre [guide paiement Mobile Money](/afrique/).

## 8. Verdict et liens affiliés

Installer Coolify sur VPS et auto-héberger Ollama reste en novembre 2026 la solution la plus rentable pour garder le contrôle de tes données et supprimer les factures par token. Sur un VPS Hostinger KVM 2 à 5,99 €/mois (puis 13,99 €/mois), tu obtiens un laboratoire IA complet prêt en 20 minutes.

<a rel="sponsored" href="https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4&utm_source=amens&utm_medium=affiliate&utm_content=ia-automatisation/installer-coolify-vps-auto-heberger-ollama">Créer mon VPS Hostinger KVM 2 (-20 % partenaire)</a>

---

*Ce guide contient des liens d'affiliation. Si tu souscris via ces liens, nous touchons une commission, sans surcoût pour toi. Nous testons chaque hébergeur avant de le recommander.*
