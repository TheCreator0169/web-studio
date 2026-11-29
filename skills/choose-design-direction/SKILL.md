---
name: choose-design-direction
description: Choisir une direction de design (références de marques, ambiance, profil de motion) adaptée au type de projet avant de coder, à partir du catalogue awesome-design-md. À utiliser quand l'utilisateur démarre un site, une landing page ou une app sans DESIGN.md, hésite sur le style, ou demande "quel style pour mon projet ?". Mène ensuite vers apply-design-md.
---

# Choisir une direction de design

But : passer de « je ne sais pas quel style » à **une direction décidée** (1 à 2 références + profil de motion), en 5 minutes, avant d'écrire du code.

## 1. Cadrer (poser seulement ce qui manque)

- Type de produit et public (développeurs, grand public, finance, créatifs…).
- Ton voulu : sérieux, chaleureux, premium, ludique, technique.
- Densité : beaucoup d'information (dashboard) ou peu (landing).
- Clair, sombre ou les deux.
- Contraintes : marque existante, accessibilité, performance.

Si l'utilisateur a déjà répondu à certains points, ne pas les redemander.

## 2. Proposer 2 à 3 directions

Source : https://github.com/voltagent/awesome-design-md (catalogue lu au niveau du README ; vérifier qu'une marque existe encore avant de la proposer).

| Type de projet | Références à explorer | Profil motion |
|---|---|---|
| SaaS, outil développeur | Linear, Vercel, Raycast, Supabase, Cursor | Sobre |
| IA / LLM | Claude, Mistral AI, Ollama, Runway, ElevenLabs | Sobre ou Expressif |
| Fintech / crypto | Stripe, Wise, Revolut, Mercury, Coinbase | Sobre |
| Productivité | Notion, Cal.com, Mintlify, Intercom | Sobre |
| Créatif / design | Framer, Figma, Webflow, Miro, Clay | Expressif |
| E-commerce / marque | Airbnb, Nike, Shopify, Starbucks | Expressif léger |
| Média / éditorial | The Verge, WIRED, Al Jazeera, Spotify | Expressif léger |
| Luxe / automobile | Ferrari, BMW, Tesla, Bugatti, Lamborghini | Expressif |
| Rétro / jeu | Nintendo.com, Dell (1996), PlayStation | selon la période |

Pour chaque direction proposée, donner en 3 lignes : l'ambiance, la palette en une phrase (rôle de l'accent), le profil de motion, et **un risque** (par exemple « sombre : soigner les contrastes »).

## 3. Trancher

- Recommander **une** direction, avec la raison liée au projet.
- Si le mélange est utile : « couleurs de A, typographie de B, motion de C » ; jamais plus de 2 sources pour éviter une identité incohérente.
- Écrire le choix en un bloc de 5 lignes : références, ambiance, accent, profil motion, interdits.

## 4. Enchaîner

1. Récupérer le `DESIGN.md` de la référence (ou en écrire un nouveau) via `apply-design-md`.
2. Ajouter la section Motion via `motion-design`.
3. Ne copier ni logos, ni noms, ni textes de la marque : on s'inspire du système visuel, pas de l'identité.

## Garde-fous

- Pas de direction sans lien avec le public : le style sert le produit.
- Pas de « moderne et épuré » sans valeur chiffrée derrière ; renvoyer à des couleurs, tailles et durées dans le DESIGN.md.
- Si l'utilisateur n'a pas d'avis, proposer la direction la plus sobre : elle vieillit mieux.
