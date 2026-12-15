# 1. ACV simplifiée — méthode, unité fonctionnelle et périmètre

Premier volet du dossier d'éco-conception (critère C1). Ce document fixe **ce qu'on mesure** avant de mesurer quoi que ce soit : l'unité fonctionnelle, les frontières du système, les indicateurs. Les chiffres viennent au document suivant.

> **Statut.** Brouillon v0.1. Les hypothèses marquées **[à valider]** attendent une confirmation de l'auteur ou une mesure.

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

> **Traiter une candidature de quatre documents — l'importer, analyser chacun de ses documents aux deux niveaux, et permettre à un responsable d'admission d'en consulter le classement justifié — puis la conserver 90 jours avant sa purge.**

Formulée selon les quatre questions de l'ADEME :

| Question               | Réponse                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------ |
| **Quoi ?**             | Produire l'avis justifié d'une candidature (classification + scoring + consultation) |
| **Combien ?**          | Une candidature de 4 documents **[à valider : moyenne de la fourchette 3 à 5]**      |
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

La campagne n'est pas perdue : elle sert de **facteur d'échelle** pour le budget environnemental (volet 3), à raison de 550 candidatures par campagne médiane **[à valider : milieu de la fourchette 400 à 700]**.

---

## 1.4 Flux de référence et frontières du système

### Ce que contient le flux de référence d'une UF

| Élément                         | Hypothèse                                                                                                      | Source                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Documents par candidature       | 4                                                                                                              | Cahier des charges, volumétrie                                             |
| Taille moyenne d'un document    | 400 Ko **[à valider sur le jeu d'essai]**                                                                      | Hypothèse : CV et lettres PDF, quelques scans                              |
| Appels de niveau 1              | 4 (un par document)                                                                                            | Architecture                                                               |
| Appels de niveau 2              | 3,6 (les documents non atypiques) **[à valider : 10 % d'atypiques]**                                           | Hypothèse                                                                  |
| Consultations de la candidature | 2 ouvertures du détail par un responsable **[à valider]**                                                      | Hypothèse, parcours des personas                                           |
| Conservation                    | 90 jours pour les documents extraits ; l'archive ZIP est supprimée dès la fin de l'extraction, succès ou échec | Exigence RGPD ; `apps/api/src/imports/import.processor.ts`, bloc `finally` |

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
