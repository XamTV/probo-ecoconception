# 1. ACV simplifiée — méthode, unité fonctionnelle et périmètre

Premier volet du dossier d'éco-conception (critère C1). Ce document fixe **ce qu'on mesure** avant de mesurer quoi que ce soit : l'unité fonctionnelle, les frontières du système, les indicateurs. Les chiffres viennent au document suivant.

> **Statut.** Brouillon v0.3. Chaque hypothèse cite sa source dans le dépôt Probo. Celles marquées **[à mesurer]** n'ont aucune source et attendent le jeu d'essai ou le lot 4.

---

## 1.1 Méthode retenue

Une ACV simplifiée, au sens d'une ACV de type ISO 14040/14044 dont on restreint volontairement le périmètre et la précision des données, pour en tirer **un ordre de grandeur et une priorisation**, pas une valeur certifiable.

La structure suit le **référentiel méthodologique de l'ADEME pour l'évaluation environnementale des services numériques** (RCP « services numériques ») :

| Choix structurant | Ce que nous retenons                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Approche          | Attributionnelle, par **tiers** : terminal utilisateur, réseau, centre de données, service tiers |
| Phases du cycle   | **Fabrication** et **utilisation** des équipements. Fin de vie traitée qualitativement           |
| Indicateurs       | Multicritère, trois indicateurs (voir 1.5) — jamais le carbone seul                              |
| Allocation        | Au prorata du temps d'usage (terminal, réseau) et de la part de ressources occupées (serveur)    |
| Données           | Facteurs publics (base Empreinte de l'ADEME, NegaOctet, publications des fournisseurs)           |

**Pourquoi pas le carbone seul.** Sur le numérique, l'essentiel de l'impact sur les ressources abiotiques (métaux) vient de la fabrication des terminaux, alors que le carbone de l'usage dépend surtout du mix électrique. En France, où l'électricité est peu carbonée, un bilan carbone seul sous-estime systématiquement la fabrication et pousse à de mauvaises priorités.

---

## 1.2 Le service rendu

Probo reçoit une archive ZIP de candidatures, en extrait chaque document, le fait analyser à deux niveaux par un modèle de langage (nature du document, puis adéquation aux critères de la campagne), et présente au responsable d'admission un **classement explicable**, conservé 90 jours.

La fonction première n'est donc pas « afficher des pages », mais **transformer un dossier de candidature en un avis justifié** que l'humain consulte. C'est ce qui oriente le choix de l'unité fonctionnelle.

---

## 1.3 Unité fonctionnelle

> **Traiter une candidature de trois documents.**

L'intitulé reste court, et c'est le tableau qui le précise : « traiter » couvre l'import, l'analyse de chaque document aux deux niveaux, la consultation du classement justifié par un responsable d'admission, et la conservation 90 jours avant la purge. Il suit les quatre questions de l'ADEME :

| Question               | Réponse                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------ |
| **Quoi ?**             | Importer, analyser aux deux niveaux, puis consulter le classement justifié           |
| **Combien ?**          | Une candidature de 3 documents — le scénario de référence du dossier (voir 1.4)      |
| **Combien de temps ?** | Le temps du traitement, plus 90 jours de conservation (exigence RGPD du produit)     |
| **Quelle qualité ?**   | Chaque score porte sa justification ; un document atypique n'entre dans aucun calcul |

### Pourquoi la candidature, et pas une autre unité

Trois candidates ont été comparées.

| Unité candidate               | Avantage                                  | Pourquoi elle n'est pas retenue                                                                                                             |
| ----------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Un document analysé**       | La plus fine, proche de l'appel au modèle | Ce n'est pas ce que l'utilisateur obtient : personne ne décide sur un CV isolé. Elle masque la consultation et le regroupement              |
| **Une campagne**              | Celle qui parle à l'établissement         | Sa taille varie de 1 à 3 entre deux écoles (1 200 à 3 500 documents) : deux campagnes ne sont pas comparables, ni deux versions du logiciel |
| **Une candidature** (retenue) | L'objet sur lequel l'humain décide        | —                                                                                                                                           |

La candidature est **l'unité de décision** du métier : c'est elle qu'on classe, qu'on ouvre, qu'on conteste. Elle reste stable quand la campagne grossit, ce qui permet de comparer avant et après une optimisation.

La campagne n'est pas perdue : elle sert de **facteur d'échelle** pour le budget environnemental (volet 3). La campagne de référence est celle que le dossier de Probo met en scène depuis ses maquettes : **412 candidatures, 1 248 documents**. Le haut de la fourchette du persona (700 candidatures, 3 500 documents) sert d'analyse de sensibilité.

---

## 1.4 Flux de référence et frontières du système

### Ce que contient le flux de référence d'une UF

Chaque valeur est tirée du dépôt Probo, à la révision `v0.1-baseline`. Quand le dépôt donne une fourchette, la valeur centrale est retenue et l'autre borne part en analyse de sensibilité (document 02).

**Volumes**

| Paramètre                   | Valeur retenue       | Sensibilité      | Source dans Probo                                                                                                  |
| --------------------------- | -------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------ |
| Documents par candidature   | **3** (1 248 ÷ 412)  | 5                | Scénario de référence des maquettes `Main`, `Reconciliation`, `ImportTermine` ; fourchette 3 à 5 du persona Claire |
| Candidatures par campagne   | **412**              | 700              | Mêmes maquettes ; cahier des charges, exigence de volumétrie                                                       |
| Part de documents atypiques | **3 %** (37 ÷ 1 248) | 4,3 % (21 ÷ 487) | Maquette `ImportTermine` (lot terminé) ; maquette `AnalyseEnCours` (lot en cours)                                  |

**Poids des fichiers**

| Paramètre                  | Valeur retenue                                        | Sensibilité | Source dans Probo                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Poids moyen d'un document  | **1 Mo**                                              | 0,1 Mo      | Journal, 11/11/2026 (tranche Q-04) : hypothèse posée pour dimensionner les plafonds, majorante par construction. La maquette `ImportTermine` affiche 118 Mo pour 1 248 documents, soit 0,1 Mo |
| Archive importée           | Supprimée dès la fin de l'extraction, succès ou échec | —           | `apps/api/src/imports/import.processor.ts`, bloc `finally`                                                                                                                                    |
| Conservation des documents | **90 jours**                                          | —           | Cahier des charges, exigence de conservation                                                                                                                                                  |

Les deux valeurs de poids diffèrent d'un facteur dix, et le dossier de Probo assume la plus haute parce qu'elle sert à protéger le disque. Pour l'ACV, la retenir revient à **majorer** le stockage et le réseau : si ces postes restent marginaux à 1 Mo, ils le sont à plus forte raison à 0,1 Mo.

**Analyse par le modèle**

| Paramètre                       | Valeur retenue                                                             | Sensibilité                          | Source dans Probo                                                                                                                |
| ------------------------------- | -------------------------------------------------------------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Modèle du niveau 1              | `mistral-small-latest`                                                     | —                                    | `.env.example`, `MISTRAL_LEVEL_1_MODEL`                                                                                          |
| Modèle du niveau 2              | `mistral-large-latest`                                                     | —                                    | `.env.example`, `MISTRAL_LEVEL_2_MODEL`                                                                                          |
| Part de documents illisibles    | **1 %** (un tiers des atypiques) **[à mesurer]**                           | 3 %                                  | Les maquettes ne ventilent pas les trois motifs d'atypie                                                                         |
| Appels de niveau 1 par UF       | **2,97** (un par document lisible)                                         | 5,94, avec un appel d'identité dédié | RG-03 : un document illisible n'est soumis à aucun appel. Q-01, encore ouverte : l'extraction d'identité peut doubler les appels |
| Appels de niveau 2 par UF       | **2,91** (les 97 % de documents non atypiques)                             | 2,87                                 | RG-04 : le niveau 2 ne s'exécute que sur un document validé au niveau 1                                                          |
| Sortie d'un appel de niveau 1   | Une justification de 600 caractères au plus                                | —                                    | `packages/shared/src/analysis.ts`, `Level1Result`                                                                                |
| Sortie d'un appel de niveau 2   | Trois justifications de 600 caractères au plus                             | —                                    | `packages/shared/src/analysis.ts`, `Level2Result`                                                                                |
| Entrée d'un appel de niveau 2   | Texte du document, plus un profil de référence de 4 000 caractères au plus | —                                    | `packages/shared/src/campaign.ts`, `REFERENCE_TEXT_MAX_LENGTH`                                                                   |
| Longueur du texte d'un document | **2 pages** de 3 000 caractères **[à mesurer]**                            | 6 pages                              | Hypothèse : un CV ou une lettre. La maquette `DetailCandidature` affiche 24 pages pour 4 documents                               |

**Consultation et hébergement**

| Paramètre                       | Valeur retenue                                               | Sensibilité | Source dans Probo                                                                                                 |
| ------------------------------- | ------------------------------------------------------------ | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| Consultations d'une candidature | **2** : son détail, puis l'un de ses documents               | 4           | Parcours des maquettes : `Main` → `DetailCandidature` → `DetailDocument`. **[à mesurer]** : aucune donnée d'usage |
| Pages du classement             | 8 candidatures par page, soit 50 pages pour les 396 classées | —           | Maquette `Main`, « 1–8 sur 396 candidatures »                                                                     |
| Hébergement                     | Un VPS à Paris, volume disque de 50 Go au moins              | —           | `docs/conception/diagramme-deploiement.puml`, cible du lot 7                                                      |
| Appels simultanés au modèle     | 4                                                            | —           | `.env.example`, `MISTRAL_MAX_CONCURRENCY`                                                                         |

### Ce qui est dans le périmètre

| Tiers                    | Composants                                                             |
| ------------------------ | ---------------------------------------------------------------------- |
| **Terminal utilisateur** | Poste du responsable d'admission (portable), navigateur, front Angular |
| **Réseau**               | Transfert de l'archive à l'import, échanges API, chargement du front   |
| **Centre de données**    | VPS (API NestJS, workers BullMQ), PostgreSQL, Redis, stockage disque   |
| **Service tiers**        | Inférence Mistral : niveau 1 et niveau 2, par appel                    |

### Ce qui est exclu, et pourquoi

| Exclu                                        | Raison                                                                                                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| L'envoi des candidatures par les candidats   | Il a lieu avant Probo, par la plateforme de l'école ; Probo n'y change rien                                        |
| L'**entraînement** du modèle Mistral         | Non attribuable de façon fiable à un client ; mentionné en limite, avec l'ordre de grandeur publié par Mistral     |
| Le développement (postes, CI GitHub Actions) | Hors service rendu. Signalé en limite : la CI tourne à chaque poussée et pourrait faire l'objet d'une optimisation |
| La fin de vie détaillée des équipements      | Données trop incertaines ; traitée qualitativement (durée de vie des terminaux)                                    |

---

## 1.5 Indicateurs

Trois indicateurs, choisis parce que ce sont **ceux que Mistral publie pour ses propres modèles** : le service tiers, qui sera probablement le poste dominant, peut alors être chiffré dans les mêmes unités que le reste.

| Indicateur                                 | Unité    | Pourquoi                                                                |
| ------------------------------------------ | -------- | ----------------------------------------------------------------------- |
| Changement climatique (GWP)                | g CO₂e   | L'indicateur attendu, comparable entre sources                          |
| Épuisement des ressources abiotiques (ADP) | mg Sb eq | Capte la fabrication des terminaux et des GPU                           |
| Consommation d'eau                         | mL       | Significative pour l'inférence (refroidissement des centres de données) |

**La donnée Mistral porte précisément sur le modèle du niveau 2.** L'ACV publiée par Mistral en juillet 2025, réalisée avec Carbone 4 et l'ADEME, chiffre l'inférence marginale de **Mistral Large 2** : 1,14 g CO₂e, 45 mL d'eau et 0,16 mg Sb eq pour une réponse de 400 jetons, terminaux exclus. Son entraînement y est chiffré à 20,4 kt CO₂e et 281 000 m³ d'eau, ce qui donne l'ordre de grandeur annoncé en limite. Le niveau 1, servi par un modèle plus petit, sera estimé à partir de ce point (document 02).

Source : Mistral AI, _Our contribution to a global environmental standard for AI_, 22/07/2025 — <https://mistral.ai/news/our-contribution-to-a-global-environmental-standard-for-ai>.

---

## 1.6 Les deux lectures des résultats

L'énoncé demande les impacts « par phase / UF / composant ». Le mot _phase_ recouvre deux découpages, et le dossier présentera les deux :

- **Phases du cycle de vie** : fabrication contre utilisation des équipements.
- **Étapes du parcours** : import → extraction → analyse niveau 1 → analyse niveau 2 → consultation → conservation.

Le second découpage est celui qui guide l'action : il dit **quelle étape du produit** optimiser.

---

## Limites déjà connues

- **Le lot 4 n'est pas implémenté** : l'analyse par le modèle est évaluée sur l'architecture prévue, avec des volumes de jetons estimés, pas mesurés. Les optimisations et mesures avant/après portent sur ce qui tourne aujourd'hui (front, import).
- **Mistral est une boîte noire** : son impact par appel vient de sa propre publication, pas d'une mesure indépendante.
- **Pas de production** : la plateforme cible est un VPS prévu, pas encore provisionné. Le centre de données est modélisé à partir de sa fiche technique.
