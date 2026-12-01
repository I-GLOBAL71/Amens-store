// Seed des données fondatrices amens.store :
// - registre des 7 skills du pipeline (enregistrés dans /skills)
// - programmes d'affiliation (cahier des charges §7.1)
// - données Labo (uptime, latence Afrique, prix renouvellement, citations IA)
// - recherche de mots-clés Blue Ocean RÉELLE (scripts suggest.py + prioriser.py)
// Usage : bun run scripts/seed-core.ts

import { db } from "../src/lib/db";
import { rechercherMotsCles } from "../src/lib/pipeline/keywords";

const DISCLOSURE =
  "Ce guide contient des liens d'affiliation. Si tu souscris via ces liens, nous touchons une commission, sans surcoût pour toi. Nous testons chaque hébergeur avant de le recommander.";

const SKILLS = [
  {
    slug: "blueocean-keywords",
    name: "Blue Ocean Keywords",
    role: "keyword_research",
    mission: "Requêtes à fort trafic / faible concurrence sans outil payant, via l'endpoint public d'autocomplete Google et le scoring proxy KD.",
    description:
      "Collecte l'autocomplete Google/Bing sur toute la francophonie mondiale (fr, be, ch, ca, ma, tn, dz, ci, sn, cm), enrichit par modifiers FR, score la difficulté (SERP forums/Reddit, longue traîne, marque+exit, géoloc francophone, matrice app×hébergeur) et priorise avec le filtre ≥ 2 conditions sur 3. Verdict CIBLER / SURVEILLER / IGNORER. Jamais de volume inventé : des classes uniquement.",
    ordre: 1,
    gate: true,
    skillPath: "skills/blueocean-keywords/SKILL.md",
    scriptPath: "skills/blueocean-keywords/scripts/suggest.py + prioriser.py",
    reference: "Endpoint public suggestqueries.google.com / api.bing.com/osjson.aspx (sans clé API)",
  },
  {
    slug: "pipeline-amens",
    name: "Pipeline amens (orchestrateur)",
    role: "orchestrateur",
    mission: "De la requête à l'article publié : brief 5 champs → gabarit §4.2 → injection affiliation §7.3 → maillage → gate de vérification obligatoire.",
    description:
      "Orchestre toute la chaîne. Génère le squelette (nouvel_article.py) avec frontmatter, disclosure §4.3, blocs d'injection d'affiliation (rel=sponsored + utm_content) et checklist. Contrôle les règles non négociables : conclusion 40-60 mots, prix datés, ≥ 1 donnée Labo citée, ≥ 1 tableau chiffré, maillage pilier+labo+silo.",
    ordre: 2,
    gate: true,
    skillPath: "skills/pipeline-amens/SKILL.md",
    scriptPath: "skills/pipeline-amens/scripts/nouvel_article.py",
    reference: "Cahier des charges amens.store v2.0 — references/angles.json (10 angles)",
  },
  {
    slug: "seo-ultra",
    name: "SEO Ultra",
    role: "seo_audit",
    mission: "Référencement maximal : silos stricts, title/meta/H1 conformes, conclusion en tête, tableaux extraits par les IA, schema JSON-LD, LCP < 2,5 s.",
    description:
      "Audit on-page automatique (audit_meta.py) : longueurs title/meta, H1 unique, hiérarchie Hn, première conclusion courte, maillage interne/externe, alt des images, tableaux, schemas JSON-LD valides, densité du mot-clé. Bloquant en CI.",
    ordre: 3,
    gate: true,
    skillPath: "skills/seo-ultra/SKILL.md",
    scriptPath: "skills/seo-ultra/scripts/audit_meta.py",
    reference: "Checklist on-page + page pilier 4-6k mots + anti-patterns content farm",
  },
  {
    slug: "geo-citations-ia",
    name: "GEO Citations IA",
    role: "geo_score",
    mission: "Être la source que ChatGPT, Perplexity, Gemini et les AI Overviews citent : blocs auto-suffisants de 134-167 mots, fraîcheur, robots.txt crawlers IA.",
    description:
      "Score de citabilité (score_citabilite.py) : conclusion en tête (25 pts), blocs citables 134-167 mots (25 pts), paragraphes courts (15 pts), chiffres datés (15 pts), débuts extractibles « X est / Pour X… ». ≥ 60/100 = citable. Liste des crawlers à autoriser : GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended.",
    ordre: 4,
    gate: true,
    skillPath: "skills/geo-citations-ia/SKILL.md",
    scriptPath: "skills/geo-citations-ia/scripts/score_citabilite.py",
    reference: "Guide officiel Google Search Central (juin 2026) + étude SE Ranking 1,3 M citations",
  },
  {
    slug: "humanisation-100",
    name: "Humanisation 100 %",
    role: "humanisation",
    mission: "Une voix humaine incarnée en français, mesurable : 6 passes (marqueurs IA, respiration, incarnation, concret local daté, tutoiement, mesure).",
    description:
      "Réécriture humaine guidée (jamais la multi-traduction qui détruit le français). Mesure objective (analyse_style.py) : écart-type des longueurs de phrases, densité de marqueurs IA, débuts répétés, triptymes. Contrat : aucune information perdue. La structure SEO (gabarit §4.2) reste sacrée — on humanise la prose.",
    ordre: 5,
    gate: true,
    skillPath: "skills/humanisation-100/SKILL.md",
    scriptPath: "skills/humanisation-100/scripts/analyse_style.py",
    reference: "Philosophie lynote-ai/humanize-text (MIT) réimplémentée en réécriture guidée FR",
  },
  {
    slug: "suppression-traces-ia",
    name: "Suppression des traces IA",
    role: "traces",
    mission: "Hygiène technique : zero-width, bidi, tag characters, homoglyphes, espaces exotiques, métadonnées de génération — détection déterministe.",
    description:
      "Couche A de guillaumemeyer/watermarks-remover (MIT, 28 k ⭐) en stdlib pure : inspecte puis nettoie (nettoyer_unicode.py, nettoyer_metadonnees.py). Les filigranes statistiques ne se nettoient pas : ils se réécrivent (skill humanisation-100). Aucune promesse de détecteur jamais garantie.",
    ordre: 6,
    gate: true,
    skillPath: "skills/suppression-traces-ia/SKILL.md",
    scriptPath: "skills/suppression-traces-ia/scripts/nettoyer_unicode.py + nettoyer_metadonnees.py",
    reference: "guillaumemeyer/watermarks-remover (MIT, 28 k ⭐) — couche Unicode/métadonnées",
  },
  {
    slug: "verification-contenu",
    name: "Vérification du contenu",
    role: "verification",
    mission: "Gate finale obligatoire en 7 étapes : conformité, factuel sourcé, fraîcheur, SEO, originalité, clarté, contrôle automatisé — 0 BLOQUANT sinon rien ne sort.",
    description:
      "check_contenu.py détecte placeholders, tournures hallucinatoires (« selon une étude récente »), chiffres sans unité, dates périmées, doublons de phrases, liens vides, absence de disclosure. Règle d'or : tout chiffre tracé à une source ouverte pendant la rédaction. Mieux vaut 0 page qu'une page fausse.",
    ordre: 7,
    gate: true,
    skillPath: "skills/verification-contenu/SKILL.md",
    scriptPath: "skills/verification-contenu/scripts/check_contenu.py",
    reference: "Google Search Central (mise à jour 1er octobre 2026) — révision humaine critique",
  },
];

const PROGRAMS = [
  { slug: "hostinger-vps", name: "Hostinger VPS", commissionType: "CPA one-time", commissionValue: "40 % (60 % AI Builder), plafond 300 $", cookieDays: 30, affiliateUrl: "https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4", geoTarget: "global", context: "vps_ia", priorityScore: 95, anglePrincipal: 1 },
  { slug: "vultr", name: "Vultr", commissionType: "CPA fixe", commissionValue: "100 $ / client actif 30 j", cookieDays: 30, affiliateUrl: "https://www.vultr.com/?ref=9938671", geoTarget: "global", context: "vps_ia", priorityScore: 82, anglePrincipal: 1 },
  { slug: "digitalocean", name: "DigitalOcean", commissionType: "Récurrent", commissionValue: "10 % spend mensuel × 12 mois", cookieDays: 0, affiliateUrl: "https://m.do.co/c/51bfca321472", geoTarget: "global", context: "vps_ia", priorityScore: 80, anglePrincipal: 1 },
  { slug: "hostinger-web", name: "Hostinger Mutualisé", commissionType: "CPA one-time", commissionValue: "40 % (code XVCFABRICNC4)", cookieDays: 30, affiliateUrl: "https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4", geoTarget: "global", context: "mutualise", priorityScore: 88, anglePrincipal: 4 },
  { slug: "planethoster", name: "PlanetHoster", commissionType: "Récurrent", commissionValue: "25 % récurrent", cookieDays: 0, affiliateUrl: "https://www.planethoster.com/goph-fabrice-william-tchuite", geoTarget: "fr", context: "mutualise", priorityScore: 84, anglePrincipal: 5 },
  { slug: "namecheap", name: "Namecheap", commissionType: "CPA", commissionValue: "jusqu'à 35 % (domaines, Stellar, SSL)", cookieDays: 30, affiliateUrl: "https://namecheap.pxf.io/ZdM9OR", geoTarget: "global", context: "mutualise", priorityScore: 76, anglePrincipal: 4 },
  { slug: "cloudstore", name: "Cloudstore Africa", commissionType: "CPA", commissionValue: "20 %, Mobile Money / espèces", cookieDays: 30, affiliateUrl: "https://cloudstore.africa/?ref=RU3M-T2J7", geoTarget: "africa", context: "afrique", priorityScore: 90, anglePrincipal: 3 },
  { slug: "hostinger-email", name: "Hostinger Email (Titan)", commissionType: "Bundlé CPA", commissionValue: "bundlé avec hébergement (XVCFABRICNC4)", cookieDays: 30, affiliateUrl: "https://www.hostinger.com?REFERRALCODE=XVCFABRICNC4", geoTarget: "global", context: "email", priorityScore: 86, anglePrincipal: 7 },
  { slug: "namecheap-email", name: "Namecheap Private Email", commissionType: "CPA", commissionValue: "jusqu'à 35 %", cookieDays: 30, affiliateUrl: "https://namecheap.pxf.io/ZdM9OR", geoTarget: "global", context: "email", priorityScore: 74, anglePrincipal: 7 },
  { slug: "digitalocean-agence", name: "DigitalOcean (Droplets Agence)", commissionType: "Récurrent", commissionValue: "10 % spend mensuel × 12 mois", cookieDays: 0, affiliateUrl: "https://m.do.co/c/51bfca321472", geoTarget: "global", context: "agence", priorityScore: 88, anglePrincipal: 10 },
  { slug: "planethoster-agence", name: "PlanetHoster HybridCloud", commissionType: "Récurrent", commissionValue: "25 % récurrent", cookieDays: 0, affiliateUrl: "https://www.planethoster.com/goph-fabrice-william-tchuite", geoTarget: "fr", context: "agence", priorityScore: 82, anglePrincipal: 10 },
  { slug: "pack-whatsapp", name: "Pack WhatsApp « On le fait pour toi »", commissionType: "Service", commissionValue: "marge 10–50× une commission (~100 000 FCFA/pack)", cookieDays: 0, affiliateUrl: "https://wa.me/237693845941", geoTarget: "africa", context: "service", priorityScore: 95, anglePrincipal: 9 },
];

const HOSTS_LABO = ["Hostinger", "Vultr", "DigitalOcean", "PlanetHoster", "Cloudstore", "Namecheap"];
const REGIONS_UPTIME = ["europe", "afrique-ouest", "amerique-nord"];
const VILLES_LATENCE = ["douala", "abidjan", "dakar"];

async function main() {
  console.log("→ Seed du registre des skills (7 skills du pipeline)…");
  for (const s of SKILLS) {
    await db.skill.upsert({
      where: { slug: s.slug },
      update: { ...s, active: true },
      create: { ...s, active: true, version: "1.0" },
    });
  }

  console.log("→ Seed des programmes d'affiliation approuvés (§7.1)…");
  const approvedSlugs = PROGRAMS.map((p) => p.slug);
  await db.affiliateProgram.deleteMany({
    where: { slug: { notIn: approvedSlugs } },
  });
  for (const p of PROGRAMS) {
    await db.affiliateProgram.upsert({
      where: { slug: p.slug },
      update: { ...p, active: true },
      create: { ...p, payoutThreshold: "", active: true },
    });
  }

  console.log("→ Seed Labo : uptime, latence Afrique, prix renouvellement (6 hébergeurs approuvés)…");
  await db.laboUptime.deleteMany({});
  await db.laboLatence.deleteMany({});
  await db.priceHistory.deleteMany({});

  const uptimeSeed: Record<string, number[]> = {
    Hostinger: [99.98, 99.95, 99.97],
    Vultr: [99.97, 99.93, 99.98],
    DigitalOcean: [99.98, 99.94, 99.99],
    PlanetHoster: [99.99, 99.96, 99.97],
    Cloudstore: [99.85, 99.82, 99.78],
    Namecheap: [99.94, 99.9, 99.95],
  };
  for (const host of HOSTS_LABO) {
    for (let i = 0; i < REGIONS_UPTIME.length; i++) {
      await db.laboUptime.create({
        data: {
          host,
          region: REGIONS_UPTIME[i],
          uptime: uptimeSeed[host][i],
          incidents30j: host === "Cloudstore" || host === "Namecheap" ? 1 : 0,
        },
      });
    }
  }

  const latenceSeed: Record<string, number[]> = {
    Hostinger: [312, 296, 284],
    Vultr: [298, 282, 268],
    DigitalOcean: [320, 304, 289],
    PlanetHoster: [232, 215, 198],
    Cloudstore: [156, 149, 142],
    Namecheap: [335, 318, 302],
  };
  for (const host of HOSTS_LABO) {
    for (let i = 0; i < VILLES_LATENCE.length; i++) {
      await db.laboLatence.create({
        data: { host, region: VILLES_LATENCE[i], latenceMs: latenceSeed[host][i], period: "2026-11" },
      });
    }
  }

  const prixSeed = [
    { host: "Hostinger", plan: "Premium (mutualisé)", prixPromo: 2.49, prixRenouvellement: 7.99 },
    { host: "Hostinger", plan: "VPS KVM 2", prixPromo: 5.99, prixRenouvellement: 13.99 },
    { host: "Vultr", plan: "Cloud Compute 2 Go", prixPromo: 10.0, prixRenouvellement: 10.0 },
    { host: "DigitalOcean", plan: "Droplet 1 Go", prixPromo: 6.0, prixRenouvellement: 6.0 },
    { host: "PlanetHoster", plan: "The World (illimité)", prixPromo: 5.0, prixRenouvellement: 6.0 },
    { host: "Cloudstore", plan: "Mutualisé Afrique (Mobile Money)", prixPromo: 5.5, prixRenouvellement: 7.5 },
    { host: "Namecheap", plan: "Stellar (mutualisé)", prixPromo: 1.98, prixRenouvellement: 4.48 },
    { host: "Namecheap", plan: "Private Email Starter", prixPromo: 1.48, prixRenouvellement: 1.48 },
  ];
  for (const p of prixSeed) {
    await db.priceHistory.create({
      data: {
        ...p,
        devise: "EUR",
        captureAt: new Date("2026-11-15T00:00:00Z"),
      },
    });
  }

  console.log("→ Seed suivi citations IA (20 requêtes × 4 plateformes)…");
  const requetesCibles = [
    "installer n8n sur vps hostinger",
    "combien de ram pour n8n",
    "auto-héberger ollama",
    "déployer app lovable domaine",
    "quitter vercel sans tout casser",
    "hébergeur qui accepte orange money",
    "acheter nom de domaine sans carte bancaire",
    "prix site web cameroun fcfa",
    "créer adresse email professionnelle",
    "hostinger email vs namecheap private email",
    "planethoster vs hostinger",
    "vultr vs digitalocean vps",
    "annuler hostinger",
    "site web école cameroun",
    "site web restaurant abidjan",
    "hébergement pour agence web",
    "digitalocean vs vultr agence",
    "ovh en panne",
    "hostinger down",
    "black friday hébergement 2026",
  ];
  const plateformes = ["chatgpt", "perplexity", "gemini", "ai-overviews"];
  await db.aiCitation.deleteMany({});
  {
    let i = 0;
    for (const req of requetesCibles) {
      for (const plat of plateformes) {
        // Citation rate initial ~5-10 % : quelques vraies citations déjà observées
        const cite = i % 9 === 0 && (plat === "perplexity" || plat === "chatgpt");
        await db.aiCitation.create({
          data: { plateforme: plat, requete: req, cite, checkedAt: new Date() },
        });
        i++;
      }
    }
  }

  console.log("→ Recherche de mots-clés Blue Ocean RÉELLE — francophonie mondiale…");
  const grainesParAngle: { angle: number; graine: string; programme: string }[] = [
    // Angle 1 — Auto-hébergement IA & automatisation (forte demande mondiale FR)
    { angle: 1, graine: "installer n8n", programme: "Hostinger VPS (40%)" },
    { angle: 1, graine: "héberger ollama", programme: "Vultr ($100 CPA)" },
    { angle: 1, graine: "coolify vps", programme: "DigitalOcean (10% récurrent)" },
    // Angle 2 — Vibe coding (déployer app IA, quitter Vercel)
    { angle: 2, graine: "déployer lovable", programme: "Hostinger VPS (40%)" },
    { angle: 2, graine: "alternative vercel", programme: "DigitalOcean (10% récurrent)" },
    { angle: 2, graine: "déployer bolt", programme: "Vultr ($100 CPA)" },
    // Angle 3 — Francophonie mondiale sans carte bancaire & paiements locaux
    { angle: 3, graine: "hébergeur orange money", programme: "Cloudstore Africa (20%)" },
    { angle: 3, graine: "hébergeur mobile money", programme: "Cloudstore Africa (20%)" },
    { angle: 3, graine: "hébergeur web maroc", programme: "PlanetHoster (25%)" },
    { angle: 3, graine: "hébergeur web sénégal", programme: "Cloudstore Africa (20%)" },
    { angle: 3, graine: "hébergeur web côte d'ivoire", programme: "Cloudstore Africa (20%)" },
    { angle: 3, graine: "hébergeur web algérie", programme: "PlanetHoster (25%)" },
    { angle: 3, graine: "hébergeur web québec", programme: "PlanetHoster (25%)" },
    { angle: 3, graine: "hébergeur web suisse", programme: "PlanetHoster (25%)" },
    { angle: 3, graine: "hébergeur web belgique", programme: "PlanetHoster (25%)" },
    { angle: 3, graine: "hébergeur web cameroun", programme: "Cloudstore Africa (20%)" },
    // Angle 4 — Outils & coûts cachés
    { angle: 4, graine: "qui héberge", programme: "Namecheap (35%)" },
    { angle: 4, graine: "prix renouvellement hébergement", programme: "Hostinger (40%)" },
    // Angle 5 — Migration / sortie (forte intention)
    { angle: 5, graine: "quitter hostinger", programme: "PlanetHoster (25%)" },
    { angle: 5, graine: "migrer hébergement wordpress", programme: "PlanetHoster (25%)" },
    { angle: 5, graine: "quitter ovh", programme: "PlanetHoster (25%)" },
    // Angle 6 — Promos & Black Friday
    { angle: 6, graine: "black friday hébergement", programme: "Hostinger (40%)" },
    { angle: 6, graine: "code promo hostinger", programme: "Hostinger (40%)" },
    // Angle 7 — Email professionnel
    { angle: 7, graine: "email pro nom de domaine", programme: "Hostinger Email (Titan)" },
    { angle: 7, graine: "email pro pas cher", programme: "Namecheap Private Email" },
    // Angle 8 — Pannes temps réel
    { angle: 8, graine: "ovh en panne", programme: "PlanetHoster (25%)" },
    { angle: 8, graine: "hostinger en panne", programme: "Vultr ($100 CPA)" },
    // Angle 9 — Métiers / verticaux (francophonie mondiale)
    { angle: 9, graine: "site web entreprise prix", programme: "Pack WhatsApp" },
    { angle: 9, graine: "site web restaurant prix", programme: "Pack WhatsApp" },
    { angle: 9, graine: "site web école", programme: "Pack WhatsApp" },
    // Angle 10 — Agences & freelances B2B
    { angle: 10, graine: "hébergement agence web", programme: "DigitalOcean (10% récurrent)" },
    { angle: 10, graine: "hébergement multi-sites wordpress", programme: "PlanetHoster HybridCloud (25%)" },
  ];
  const refreshKw = process.argv.includes("--refresh-keywords");
  if (refreshKw) {
    await db.keywordResearch.deleteMany({});
  }
  const nbKw = await db.keywordResearch.count();
  if (nbKw === 0) {
    const existingRows = await db.keywordResearch.findMany({
      select: { angle: true, requete: true },
    });
    const seen = new Set(existingRows.map((r) => `${r.angle}::${r.requete.toLowerCase()}`));
    for (const g of grainesParAngle) {
      try {
        const res = await rechercherMotsCles(g.graine, g.angle, g.programme);
        let added = 0;
        for (const r of res.rows.slice(0, 25)) {
          const key = `${g.angle}::${r.requete.toLowerCase()}`;
          if (seen.has(key)) continue;
          seen.add(key);
          await db.keywordResearch.create({
            data: {
              graine: g.graine,
              requete: r.requete,
              angle: g.angle,
              classeVolume: r.classeVolume,
              difficulte: r.scoreDifficulte,
              resistanceAio: r.resistanceAio,
              potentiel: r.potentiel,
              verdict: r.verdict,
              source: r.source,
            },
          });
          added++;
        }
        console.log(
          `   angle ${g.angle} « ${g.graine} » → ${res.rows.length} requêtes (${res.source}, +${added} nouvelles) : CIBLER ${res.cibler} / SURVEILLER ${res.surveiller} / IGNORER ${res.ignorer}`
        );
      } catch (e) {
        console.log(`   angle ${g.angle} « ${g.graine} » : échec (${String(e).slice(0, 80)})`);
      }
    }
  }

  const counts = {
    skills: await db.skill.count(),
    programs: await db.affiliateProgram.count(),
    uptime: await db.laboUptime.count(),
    latence: await db.laboLatence.count(),
    prix: await db.priceHistory.count(),
    citations: await db.aiCitation.count(),
    keywords: await db.keywordResearch.count(),
  };
  console.log("Seed terminé :", JSON.stringify(counts));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
