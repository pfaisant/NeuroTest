# NeuroRepère

Questionnaire parental d’orientation pour les enfants de 6 à 12 ans. Il organise les observations dans sept domaines (communication sociale, attention, langage et écrit, mathématiques, coordination, sensorialité et profil cognitif) et distingue les signaux observés de leur retentissement quotidien.

NeuroRepère ne pose pas de diagnostic et ne calcule pas de probabilité de trouble. Les questions sont originales : elles ne reproduisent pas un questionnaire clinique protégé. Une validation clinique et psychométrique serait nécessaire avant toute revendication de performance diagnostique.

## Développement

```sh
npm install
npm run dev
npm run build
npm run lint
```

La production est servie par Cloudflare Workers Static Assets. Après un build validé :

```sh
npx wrangler deploy
```

Les réponses et la progression sont enregistrées uniquement dans le stockage local du navigateur sous la clé `neuro-repere-draft-v1`. Aucun nom, compte ou envoi serveur n’est utilisé dans cette version.

## Références de cadrage

- Haute Autorité de santé — repérage et orientation des enfants à risque de troubles du neurodéveloppement
- Haute Autorité de santé — troubles spécifiques du langage et des apprentissages
- Haute Autorité de santé — TDAH chez l’enfant et l’adolescent
- Ministères sociaux — livret de repérage des TND chez l’enfant de 7 à 12 ans
- Éducation nationale — scolarisation des élèves à haut potentiel

Les liens complets et la portée méthodologique sont présentés dans la page « Méthode & sources » du site.
