# 2. ACV simplifiée — inventaire, résultats et priorisation

Suite du document 01 (critère C1). Il chiffre l'impact d'une unité fonctionnelle, dit d'où il vient, et en tire l'ordre des chantiers.

> **Statut.** Brouillon v0.2. Les résultats sont produits par [`acv/calcul.mjs`](acv/calcul.mjs) et recopiés depuis [`acv/resultats.md`](acv/resultats.md). Changer une hypothèse, c'est changer une ligne du script et relancer `node exercice/acv/calcul.mjs`.
>
> **Ce qui change depuis la v0.1.** Les jetons d'**entrée** sont comptés, et les documents illisibles ne sont plus soumis au niveau 1. Le total double, et c'est désormais ce qu'on **envoie** au modèle, plus que ce qu'il répond, qui domine.

---

## 2.1 Facteurs d'impact retenus

| Composant                | Facteur                                                                    | Source                                                                                      |
| ------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Mistral Large (niveau 2) | 1,14 g CO₂e · 0,16 mg Sb eq · 45 mL pour 400 jetons de sortie              | Mistral AI avec Carbone 4 et l'ADEME, 22/07/2025                                            |
| Mistral Small (niveau 1) | Le facteur Large × 24/123                                                  | Hypothèse : impact proportionnel au nombre de paramètres                                    |
| Jeton d'entrée           | ⅓ d'un jeton de sortie (Large), ¼ (Small)                                  | Rapport des prix de Mistral, pris comme indicateur du coût de calcul (grille du 15/12/2026) |
| Poste du responsable     | 181 kg CO₂e à la fabrication, 4 ans de vie dont 30 % d'usage, 75 W         | API Boavizta v1, archétype `laptop-pro`                                                     |
| Serveur                  | 7,7 kg CO₂e de fabrication et 15,2 kg d'usage par an ; 1,07 g Sb eq par an | API Boavizta v1, instance Scaleway `DEV1-L` (4 vCPU, 8 Go), en France, à 30 % de charge     |
| Électricité française    | 98 g CO₂e/kWh                                                              | API Boavizta v1, `usage_location` FRA                                                       |
| Réseau fixe              | 0,05 kWh par Go transféré                                                  | Arcep, enquête annuelle pour un numérique soutenable, édition 2024                          |

**Ce qu'on envoie au modèle, par appel.** Au niveau 1 : une consigne (300 jetons, hypothèse) et le texte du document. Au niveau 2 : une consigne (400 jetons), le texte du document, et le profil de référence de la campagne, compté à son plafond de 4 000 caractères (`campaign.ts`). Le texte d'un document est posé à 2 pages de 3 000 caractères, soit 1 500 jetons. Au niveau 2, l'entrée pèse ainsi les **deux tiers** de l'appel.

**Pourquoi le prix comme indicateur.** Aucune publication ne chiffre l'impact d'un jeton d'entrée. Le prix n'est pas une mesure physique, mais il reflète ce que le fournisseur dépense en calcul pour lire un jeton plutôt qu'en écrire un, ce qui est l'ordre de grandeur cherché. C'est une hypothèse, et elle est dite.

**Le serveur est dédié.** Son impact annuel est divisé par le nombre d'UF qu'il sert dans l'année. Probo ne dit nulle part combien d'établissements il vise : la base pose **20 établissements à une campagne de 412 candidatures**, soit 8 240 UF par an.

---

## 2.2 Résultats par UF

**Total : 17,2 g CO₂e, 2,0 mg Sb eq au moins, 521 mL d'eau au moins.** Pour la campagne de référence de 412 candidatures : 7,1 kg CO₂e et 215 L d'eau.

### Par tiers

| Tiers             | g CO₂e | part | mg Sb eq | part | mL d'eau |
| ----------------- | -----: | ---: | -------: | ---: | -------: |
| Service tiers     |  13,20 | 77 % |    1,853 | 93 % |    521,2 |
| Centre de données |   2,78 | 16 % |    0,130 |  7 % |     n.d. |
| Terminal          |   1,23 |  7 % |     n.d. |    — |     n.d. |
| Réseau            |   0,02 |  0 % |    0,000 |  0 % |     n.d. |

### Par étape du parcours

| Étape            | g CO₂e | part | mg Sb eq | part | mL d'eau |
| ---------------- | -----: | ---: | -------: | ---: | -------: |
| Analyse niveau 2 |  12,16 | 71 % |    1,707 | 86 % |    480,2 |
| Hébergement      |   2,78 | 16 % |    0,130 |  7 % |     n.d. |
| Consultation     |   1,23 |  7 % |     n.d. |    — |     n.d. |
| Analyse niveau 1 |   1,04 |  6 % |    0,146 |  7 % |     41,1 |
| Import (réseau)  |   0,02 |  0 % |    0,000 |  0 % |     n.d. |

### Par phase du cycle de vie

| Phase                            | g CO₂e | part |
| -------------------------------- | -----: | ---: |
| Inférence Mistral, non séparable |  13,20 | 77 % |
| Usage (électricité)              |   2,23 | 13 % |
| Fabrication                      |   1,80 | 10 % |

La publication de Mistral donne un impact par réponse sans séparer la fabrication des GPU de leur électricité : les trois quarts du total ne se rangent donc dans aucune des deux phases.

_n.d. : aucun facteur sourcé — ce n'est pas un zéro. Les parts en Sb eq et en eau se calculent sur ce qui est chiffré, et surestiment donc le service tiers._

---

## 2.3 Trois constats

**1. Le niveau 2 fait 71 % du carbone, et ce qu'on lui envoie en fait les deux tiers.** Chaque appel relit la consigne et le profil de référence de la campagne — les mêmes pour les 1 248 documents — avant le document lui-même. Le niveau 1, servi par un modèle cinq fois plus petit, pèse douze fois moins.

**2. Le serveur pèse un sixième — et les quatre cinquièmes s'il est peu partagé.** Un VPS allumé toute l'année coûte la même chose qu'il serve un établissement ou vingt. Or les campagnes du persona Claire ont lieu **de février à mai** : le serveur attend huit mois sur douze.

**3. Le réseau, le poids des fichiers et les illisibles sont négligeables.** Diviser le poids des documents par dix, ou supposer que tous les atypiques sont illisibles, ne change pas le total au dixième de gramme près.

---

## 2.4 Sensibilité

| Scénario                                 | g CO₂e par UF |      écart |
| ---------------------------------------- | ------------: | ---------: |
| Base                                     |         17,23 |          — |
| **Pilote : un seul établissement**       |     **70,03** | **+306 %** |
| Six pages par document au lieu de deux   |         26,76 |      +55 % |
| Cinq documents par candidature           |         26,04 |      +51 % |
| Consultation de 6 minutes au lieu de 3   |         18,46 |       +7 % |
| Q-01 tranchée en appel d'identité dédié  |         18,27 |       +6 % |
| Tous les atypiques sont illisibles (3 %) |         17,21 |        0 % |
| Documents de 0,1 Mo au lieu de 1 Mo      |         17,22 |        0 % |
| _Méthode v0.1 : jetons d'entrée ignorés_ |        _8,47_ |    _−51 %_ |

**Lecture.** Une seule hypothèse change l'ordre des postes : le nombre d'UF servies par an. À un établissement, l'hébergement passe de 16 % à 79 % du total, et devient le premier chantier. La deuxième plus influente est la **longueur des documents** : elle n'est pas connue, et elle ne le sera qu'avec le jeu d'essai de Probo. La dernière ligne montre ce que coûtait l'oubli des entrées : la moitié du total.

---

## 2.5 Priorisation

Les leviers sont chiffrés par le même script, toutes choses égales par ailleurs.

| Rang | Levier                                                                              | Gain par UF                          | Effort | Mesurable aujourd'hui ?                                               |
| ---: | ----------------------------------------------------------------------------------- | ------------------------------------ | ------ | --------------------------------------------------------------------- |
|    1 | **Mettre en cache la partie commune des prompts** : consigne et profil de référence | −21 %                                | Faible | Non : le lot 4 n'appelle pas encore Mistral                           |
|    2 | **Raccourcir les justifications** du niveau 2, de 600 à 300 caractères              | −12 %                                | Faible | Non, même raison. La colonne `level2_tokens` du MPD le permettra      |
|    3 | **Hébergement à la mesure de la saison** : serveur arrêté ou réduit hors campagne   | −7 % en base, −35 % en pilote        | Moyen  | Non : la production n'existe pas (lot 7)                              |
|    4 | **Temps passé à consulter** : écrans plus rapides et plus directs                   | −4 % si le temps est divisé par deux | Moyen  | **Oui** : le front tourne, EcoIndex et Lighthouse s'y appliquent      |
|    — | Leviers 1 et 2, avec le niveau 1 réduit à la première page                          | −34 %                                | —      | —                                                                     |
|    — | Niveau 1 sur la première page seulement                                             | −2 %                                 | —      | Écarté : gain faible, et un type de document se lit parfois plus loin |
|    — | Poids des fichiers, réseau                                                          | 0 %                                  | —      | Écarté : le calcul montre qu'il ne pèse rien                          |

**Détail des gains.** Levier 1 : la consigne et le profil sont identiques pour tous les documents d'une campagne, et Mistral facture une entrée lue en cache au dixième d'une entrée ordinaire ; le même indicateur tarifaire donne le gain. Levier 3 : arrêter le serveur huit mois sur douze retire les deux tiers de son électricité, sans toucher à sa fabrication, comptée en entier par prudence. Levier 4 : le poste terminal (1,23 g) est proportionnel au temps passé.

**Le levier 2 touche à la qualité de l'UF.** L'UF exige que chaque score porte sa justification. Une justification de 300 caractères en reste une — deux phrases — mais ce choix se discute avec le persona Claire, pas seulement avec le calcul.

**La tension à assumer devant le jury.** Les trois premiers leviers sont les plus lourds, et ce sont ceux qu'on ne peut pas encore mesurer : ils dépendent de code qui n'existe pas. Le quatrième est le seul que les outils de l'exercice — EcoIndex, Lighthouse, GreenIT-Analysis — savent mesurer sur l'application telle qu'elle tourne. Le choix des optimisations (volet 5) en découle : en implémenter au moins une sur les leviers 1 ou 2, vérifiée par un indicateur indirect, et les autres sur le levier 4, mesurées avant et après.

---

## 2.6 Limites

| Limite                                                    | Effet sur le résultat                                                                                                                                                                 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jeton d'entrée chiffré par le rapport des prix            | Indicateur économique, pas physique. Et si les 400 jetons de Mistral incluaient déjà une consigne moyenne, l'entrée serait en partie comptée deux fois : le total serait alors majoré |
| Longueur des documents et des consignes : hypothèses      | Deuxième hypothèse la plus influente ; se mesure au lot 4                                                                                                                             |
| L'alias `mistral-large-latest` suit la dernière version   | La grille du 15/12/2026 sert Large 3, alors que la donnée d'impact porte sur Large 2. Épingler la version est aussi une bonne pratique                                                |
| Facteur Small déduit du Large par le nombre de paramètres | Ordre de grandeur, pas une mesure                                                                                                                                                     |
| Part des illisibles : aucune ventilation des motifs       | Hypothèse d'un tiers des atypiques ; sans effet mesurable sur le total                                                                                                                |
| Métaux à la fabrication du poste : aucun facteur ouvert   | Le terminal pèse sans doute bien plus que 0 en Sb eq : c'est classiquement le premier poste sur cet indicateur                                                                        |
| Eau : seul Mistral la publie                              | Le total en eau est une borne basse                                                                                                                                                   |
| Réseau compté en énergie seule                            | Omet la fabrication des équipements de réseau                                                                                                                                         |
| Nombre d'établissements servis : aucune source            | Hypothèse la plus influente du modèle                                                                                                                                                 |
| Entraînement exclu                                        | 20,4 kt CO₂e pour Large 2 selon Mistral, non attribuable à un client                                                                                                                  |
