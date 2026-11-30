# Civic Twin — des discours parlementaires à l'intelligence démocratique

**Groupe 29 · Hi!ckathon #7 · AI & Democracy**  
28–29 novembre 2026

Eric Kambiré · Eric Xu · Vittoria Hu · Serge Duriez · Xiao Zhou

> **L'Oréal Best Business Award — Hi!ckathon #7**
> Le Groupe 29 a été sélectionné parmi les 12 finalistes sur 400 participants, a fait partie des six équipes finalistes récompensées et a reçu le **Best Business Award**, remis par **L'Oréal**.

![Démarche scientifique du projet](public/assets/diagrams/research_pipeline.svg)

Notre point de départ était assez simple : peut-on estimer la valence et l'activation émotionnelle d'un discours politique à partir d'indices linguistiques et contextuels fiables ? La difficulté s'est révélée moins algorithmique que statistique. Un discours de douze mots au Sénat ne présente pas les mêmes caractéristiques qu'une intervention de plusieurs minutes à la Chambre des communes. Une formule de procédure peut contenir un mot fortement chargé sans que le locuteur exprime cette émotion. Et un même discours, mesuré dans sa langue originale ou en anglais, ne produit pas toujours les mêmes signaux rhétoriques.

Nous avons donc commencé par comprendre comment les variables étaient construites, ce qu'elles mesuraient réellement et ce qui pouvait biaiser nos estimations. Cette démarche nous a conduits des premières baselines lexicales aux modèles multi-vues et aux architectures contextuelles HACE, puis à un estimateur d'arousal calibré chambre par chambre. Nous avons conservé les résultats négatifs : certains modèles ont mieux appris la structure des données, sans pour autant mieux discriminer les expressions affectives. Les protocoles sans labels, les calibrations utilisant des labels fournis et les scores officiels sont distingués explicitement.

Ce README retrace nos expériences dans l'ordre logique de la recherche. Les graphiques proviennent des exports des analyses ; les schémas d'architecture ont été redessinés à partir du code. Les résultats officiels, les benchmarks externes et les mesures de reconstruction sont séparés tout au long du document.

**Repères.** 1 242 708 discours dans le corpus principal ; 214 variables numériques effectivement disponibles ; quatre institutions ; deux cibles continues. Meilleurs CCC historiques communiqués par l'équipe : **0,40 en valence et 0,31 en arousal**, obtenus sur des candidats différents, et non sur une soumission conjointe vérifiée.

## Sommaire

- [1. Formulation du problème](#1-formulation-du-problème)
- [2. Audit du corpus](#2-audit-du-corpus)
- [3. Comparabilité linguistique et institutionnelle](#3-comparabilité-linguistique-et-institutionnelle)
- [4. Fiabilité de la mesure lexicale](#4-fiabilité-de-la-mesure-lexicale)
- [5. Géométrie sémantique et résidualisation](#5-géométrie-sémantique-et-résidualisation)
- [6. Comprendre la composition du discours](#6-comprendre-la-composition-du-discours)
- [7. Des baselines aux expériences de fusion](#7-des-baselines-aux-expériences-de-fusion)
- [8. Expériences multi-vues](#8-expériences-multi-vues)
- [9. HACE](#9-hace)
- [10. HACE-Deep](#10-hace-deep)
- [11. Résultats et validation](#11-résultats-et-validation)
- [12. Innovation : Civic Twin](#12-innovation--civic-twin)
- [13. Reproductibilité et limites](#13-reproductibilité-et-limites)
- [Atlas de toutes les figures](public/assets/GALLERY.md)

## 1. Formulation du problème

Le challenge porte sur l'émotionalité de discours parlementaires. Pour chaque texte, nous devons produire deux estimations dans l'intervalle [0, 1] : la **valence** (polarité affective, du désagréable à l'agréable) et l'**arousal** (niveau d'activation). Ces grandeurs ne sont pas équivalentes. Une condamnation virulente et un éloge enthousiaste peuvent tous deux correspondre à une forte activation. Une expression négative peut au contraire être formulée sur un ton très calme.

L'accès aux cibles n'a pas été uniforme au cours du projet. Les premières explorations n'utilisaient pas de labels officiels et la présence d'une moyenne NRC VAD ne constituait pas un label de compétition. Des expériences ultérieures ont toutefois utilisé des labels fournis : le rapport Arousal sélectionne des variables et leurs signes sur les cibles disponibles, et la méthode Valence utilise 505 labels pour la calibration. La conformité exacte de ces usages aux règles autorisées doit être confirmée avant toute revendication. Dans tous les cas, les mesures fournies restent des observations imparfaites, susceptibles de contenir du bruit et des effets de domaine.

### Pourquoi le CCC change la manière de travailler

La métrique officielle est le coefficient de concordance de Lin :

$$\rho_c(y,\hat y)=\frac{2\operatorname{Cov}(y,\hat y)}{\sigma_y^2+\sigma_{\hat y}^2+(\mu_y-\mu_{\hat y})^2}=r\,C_b.$$

Le facteur $C_b$ pénalise les différences de moyenne et de dispersion. Un modèle peut bien ordonner les discours mais produire une amplitude trop faible, et obtenir un mauvais CCC. À l'inverse, rendre la distribution plus large ne suffit pas à améliorer la corrélation avec une cible inconnue.

Nous avons donc suivi la corrélation, la concordance, les moments et les distributions, selon la nature du jeu de référence. Une AUC sur des exemples linguistiques ne peut pas être substituée au CCC officiel. Les branches non annotées n'utilisent pas les cibles cachées ; les estimateurs ultérieurs utilisant des labels fournis sont signalés comme tels. Une calibration sans labels reste une hypothèse de moments, pas une identification de la distribution réelle.

## 2. Audit du corpus

Avant d'entraîner un modèle, nous avons vérifié le schéma des données, les tailles, la présence des features, les valeurs non finies et les distributions de train et test. Le corpus principal est équilibré en nombre de discours par institution, ce qui ne signifie pas qu'il soit homogène.

| Institution | Développement | Test | Longueur médiane (mots) |
|---|---:|---:|---:|
| Assemblée nationale | 217 474 | 93 203 | 15 |
| Sénat | 217 474 | 93 203 | 12 |
| UK House of Commons | 217 474 | 93 203 | 69 |
| US Congress | 217 474 | 93 203 | 37 |
| Total | 869 896 | 372 812 | — |

![Cartographie du corpus](public/assets/figures/01_EDA/01_corpus_map.png)

*Figure 1 — Composition et couverture du corpus. [Rapport EDA](evidence/Group29_EDA_Report/report.json).*

Le dictionnaire annonçait 342 variables. Nous n'en avons retrouvé que 214 dans les fichiers principaux : les familles E et I (128 composantes de réduction TF-IDF mots/caractères) étaient absentes. Ce constat a été important pour la conception des modèles : il fallait construire les représentations textuelles nécessaires au lieu de supposer qu'elles existaient déjà.

| Famille disponible | Nombre |
|---|---:|
| Surface et longueur | 29 |
| NRC VAD | 32 |
| GloVe fourni sous forme de mesures numériques | 50 |
| Rhétorique native | 37 |
| Rhétorique anglaise | 38 |
| Contexte lexical | 28 |
| Total | 214 |

L'audit EDA ne signalait ni valeurs manquantes ni infinies dans les variables numériques contrôlées. Cela ne veut pas dire que les mesures sont toutes informatives : une valeur de repli, une feature presque toujours nulle et une variable calculée à partir de trois mots sont autant de formes de manque d'information qui ne produisent pas de `NaN`.

![Décalage des distributions train-test](public/assets/figures/01_EDA/03_feature_shift.png)

*Figure 2 — Contrôle des distributions des mesures entre train et test. Une stabilité marginale ne garantit pas une stabilité conditionnelle. [Table des shifts](evidence/Group29_EDA_Report/feature_shift.csv).*

## 3. Comparabilité linguistique et institutionnelle

### 3.1. Le problème de la longueur

La première différence visible était la longueur des interventions. Les corpus français contiennent beaucoup d'interventions courtes ; les distributions britanniques et américaines sont différentes. Si l'on compare naïvement des nombres de mots expressifs ou de connecteurs, on risque d'apprendre la longueur et l'institution plutôt que l'affect.

![Distributions des longueurs par parlement](public/assets/figures/02_Full_Corpus_Review/01_length_distribution.png)

*Figure 3 — Distribution des longueurs. [Statistiques](evidence/group29_review_bundle/03_length_by_source.csv).*

Nous avons ensuite étudié les ponctuations à longueur comparable. Dans la classe de 16 à 30 mots, la proportion de discours avec exclamation atteint 9,54 % à l'Assemblée nationale et 12,79 % au Sénat, contre 0,12 % aux Communes et 0,00 % au Congrès (valeurs arrondies). Ce contraste subsiste après stratification sur la longueur. Il serait donc hasardeux d'interpréter le point d'exclamation comme un thermomètre universel de l'arousal.

![Ponctuation à longueur comparable](public/assets/figures/02_Full_Corpus_Review/02_punctuation_by_length.png)

*Figure 4 — Fréquences de ponctuation par classe de longueur et institution. [Table](evidence/group29_review_bundle/03_punctuation_by_length.csv).*

**Décision.** Conserver des descripteurs structurels pour contextualiser les mesures, sans confondre leur fréquence brute avec une intensité émotionnelle. Contrôler les effets de source et de longueur avant de comparer des discours. Une différence résiduelle n'établit pas, à elle seule, la cause de la différence.

### 3.2. Texte natif et traduction

Nous avons ensuite comparé les indicateurs rhétoriques calculés dans la langue originale et en anglais. Une mesure utile pour cela est l'indice de Jaccard sur les ensembles de discours où une catégorie est détectée :

$$J(A,B)=\frac{|A\cap B|}{|A\cup B|}.$$

![Accord natif et anglais](public/assets/figures/02_Full_Corpus_Review/04_jaccard.png)

| Institution | Jaccard du cadrage positif |
|---|---:|
| Assemblée nationale | 0,073 |
| Sénat | 0,068 |
| UK Commons | 0,698 |
| US Congress | 0,777 |

*Figure 5 — Accord de présence des catégories rhétoriques. Les divergences peuvent refléter à la fois traduction et différences de définition/extraction. [Table des états](evidence/group29_review_bundle/04_native_en_states.csv).*

La faible intersection des deux indicateurs en français nous a poussés à regarder également les variations de longueur après traduction. Les deux représentations ne peuvent pas être supposées interchangeables. Nous avons privilégié le texte natif pour les traitements contextuels, tout en gardant des mesures anglaises disponibles comme information complémentaire selon l'expérience.

![Distorsion de longueur après traduction](public/assets/figures/02_Full_Corpus_Review/09_translation_ratio.png)

*Figure 6 — Comparaison des longueurs entre versions natives et anglaises. L'anglais constitue une autre vue de mesure, pas une vérité de référence.*

## 4. Fiabilité de la mesure lexicale

La baseline naturelle consiste à utiliser les moyennes NRC VAD fournies. Mais une moyenne lexicale ne possède pas le même pouvoir informatif lorsqu'elle repose sur deux mots reconnus ou sur cent mots. Le nombre de hits et la couverture lexicale sont donc devenus centraux.

![Nombre de mots reconnus](public/assets/figures/02_Full_Corpus_Review/05_nrc_hit_distributions.png)

*Figure 7 — Support des mesures NRC. Les discours courts sont particulièrement exposés à une estimation peu soutenue.*

### 4.1. Estimer le bruit lié au support

Dans les strates de nombre de hits, nous avons comparé la variance entre discours à un proxy de variance d'échantillonnage, $s_i^2/n_i$, où $s_i^2$ est la dispersion lexicale interne. Pour deux mots reconnus, le rapport bruit/variance observée atteint 92,8 % en valence et 105,5 % en arousal dans le rapport d'exploration.

![Bruit lexical et variance entre discours](public/assets/figures/02_Full_Corpus_Review/06_nrc_variance_noise.png)

*Figure 8 — Diagnostic de bruit. [Table source](evidence/group29_review_bundle/05_variance_noise.csv). Le ratio peut dépasser un : ce n'est ni une variance négative ni une preuve que le texte ne contient aucune émotion. Les hypothèses d'indépendance des mots sont approximatives.*

Cette observation explique notre intérêt pour la pondération par la fiabilité. Une valeur de 0,5 associée à zéro hit est un repli de l'extracteur, pas une annotation neutre. Dans les modèles ultérieurs, nous avons utilisé une pondération simple $q(n)=n/(n+8)$ comme facteur de support, ainsi qu'une estimation par axe, source et tranche de hits :

$$R_{a,s,b}=\operatorname{clip}\left(1-\frac{\mathbb E[s_i^2/n_i\mid a,s,b]}{\operatorname{Var}(m_i\mid a,s,b)},0,1\right).$$

![Fiabilité estimée par source](public/assets/figures/02_Full_Corpus_Review/07_reliability_by_source.png)

*Figure 9 — Fiabilité empirique par support et institution. Ce proxy sert à pondérer les mesures ; il n'est pas un intervalle de confiance de la cible officielle.*

### 4.2. Ne pas perdre la distribution

Une moyenne peut masquer l'ambivalence : une succession de passages fortement positifs et négatifs peut produire la même moyenne qu'un discours uniformément modéré. Nous avons donc examiné les quantiles, les fractions au-dessus et en dessous de seuils, la dispersion et les changements adjacents. Pour l'arousal, les queues haute et basse doivent être traitées dans leur direction propre ; prendre seulement une valeur absolue de la valence confond deux construits distincts.

![Forme des distributions NRC](public/assets/figures/02_Full_Corpus_Review/08_nrc_shape.png)

*Figure 10 — Diagnostic de forme des mesures. La dispersion est informative, mais dépend aussi du nombre de mots et de leur couverture.*

## 5. Géométrie sémantique et résidualisation

Les 50 dimensions GloVe fournies dans le jeu de données constituent une représentation sémantique déjà calculée par les organisateurs. Nous les avons étudiées comme variables numériques disponibles ; aucun encodeur GloVe externe n'a été importé dans les expériences sans annotation.

### 5.1. Que représentent les directions principales ?

Nous avons commencé par une ACP. Dans le protocole historique, les deux premières composantes expliquent 42,3 % de la variance ; les dix premières, 75,0 %. La variance expliquée n'est pas un indice de qualité émotionnelle. L'observation des projections et des associations par source montre pourquoi.

![Variance expliquée par les composantes](public/assets/figures/02_Full_Corpus_Review/11_glove_scree.png)

![Géométrie de l'espace sémantique](public/assets/figures/02_Full_Corpus_Review/12b_glove_pca_density_full.png)

*Figures 11–12 — ACP et densités. [Variance par composante](evidence/group29_review_bundle/07_glove_pca_variance.csv). Les composantes peuvent capter le thème, la langue, le registre et des conventions institutionnelles.*

### 5.2. Retirer les effets structurels : jusqu'où ?

Nous avons estimé les effets associés à la structure des discours, puis à leur source, afin de travailler également avec une représentation résiduelle. Le principe est $x_i^{\mathrm{res}}=x_i-\widehat{\mathbb E}[x_i\mid z_i]$, où $z_i$ désigne les variables de nuisance retenues. La transformation est ajustée sur la partie construction et appliquée à la validation.

| Protocole | Représentation | Balanced accuracy source |
|---|---|---:|
| Historique (6 000 discours) | Originale | 0,727 |
| Historique | Structure + source retirées | 0,252 |
| Corpus complet | Originale | 0,665 |
| Corpus complet | Structure retirée | 0,583 |
| Corpus complet | Structure + source retirées | 0,250 |

![Compromis résidualisation et signal](public/assets/figures/02_Full_Corpus_Review/16_residualization_tradeoff.png)

*Figure 13 — [Résultats détaillés](evidence/group29_review_bundle/07_residualization_tradeoff.csv). Le hasard équilibré est à 0,25 pour quatre sources. Ce test mesure la prédictibilité institutionnelle sous le probe choisi, pas l'absence de toute information de source.*

La résidualisation retire aussi une partie du signal corrélé aux moyennes NRC. Nous n'avons donc pas supposé que tout effet institutionnel devait être effacé : certaines différences peuvent être substantives. Il fallait comparer le signal commun et le signal privé plutôt que choisir par principe entre les deux.

### 5.3. Construire des directions d'approbation et de désapprobation

Pour donner un sens aux axes sémantiques, nous avons construit des ensembles de référence à partir d'expressions linguistiques. Une direction contrastive peut être définie comme la différence des moyennes de deux groupes, puis normalisée. Nous avons vérifié la cohérence des directions entre parlements et leur discrimination sur des références non utilisées pour l'ajustement.

![Accord des directions sémantiques](public/assets/figures/02_Full_Corpus_Review/18_approval_cosine.png)

| Représentation / lecture | AUC macro approbation |
|---|---:|
| NRC | 0,772 |
| Direction commune brute | 0,802 |
| Direction commune résidualisée (ajustement complet) | 0,827 |

![Discrimination après résidualisation](public/assets/figures/02_Full_Corpus_Review/20_residual_approval.png)

*Figures 14–15 — [Références brutes](evidence/group29_review_bundle/08_approval_auc_raw.csv) et [résidualisées](evidence/group29_review_bundle/08_approval_auc_residual.csv). Les labels de ce test sont des ancres linguistiques, pas des annotations officielles. La classe positive est beaucoup plus représentée que la négative dans certaines sources.*

L'expérience suggérait que l'on pouvait conserver une information commune après retrait de certains effets structurels. Elle ne permettait pas de conclure que cette direction était l'axe de valence du challenge.

### 5.4. Le cas plus difficile de l'arousal

Nous avons tenté de construire des directions d'activation positive et négative séparément. Leur accord et leur transfert inter-institutionnel étaient beaucoup moins simples. Le run de reconstruction du corpus complet compte 38 070 références restantes, dont 36 722 expressions de procédure classées `low_fit` ; il ne valide aucun nouvel axe d'activation. Une autre exploration a mesuré un angle de 96,67° entre deux directions d'activation, résultat descriptif propre à sa construction et non une contrainte physique à imposer au modèle.

![Support des références d'activation](public/assets/figures/02_Full_Corpus_Review/21_activation_counts.png)

![Accord entre directions d'activation](public/assets/figures/07_Individually_Shared_Plots/36_activation_direction_agreement.png)

*Figures 16–17 — Le déséquilibre des références rend les conclusions fragiles. [Comptages](evidence/group29_review_bundle/09_activation_counts.csv).*

## 6. Comprendre la composition du discours

Nous avons poursuivi l'analyse du texte natif au-delà de la moyenne lexicale. L'idée était de regarder comment les indices émotionnels s'organisent dans un discours, au lieu de considérer chaque intervention comme un sac de mots homogène.

### 6.1. Négation et contraste

Un mot positif n'exprime pas nécessairement une opinion positive lorsqu'il est sous la portée d'une négation. Des formulations telles que « ce n'est pas satisfaisant » ou « not a good solution » illustrent ce problème. Dans le run complet, les taux d'activation de l'indicateur de négation diffèrent selon les sources (0,310 AN, 0,339 Sénat, 0,521 UK, 0,316 US). Nous avons étudié la portée lexicale de ces marqueurs et la composition locale autour des connecteurs de contraste.

![Négation et contraste](public/assets/figures/02_Full_Corpus_Review/10_negation_contrast.png)

![Structure locale des contrastes](public/assets/figures/07_Individually_Shared_Plots/58_contrast_structure_and_connector_positions.png)

*Figures 18–19 — Dans une exploration de 24 000 discours, 6 559 connecteurs de contraste et 6 209 fenêtres locales exploitables ont été rapportés. Une fenêtre de tokens n'est pas nécessairement une proposition grammaticale. Le contexte peut aussi être cité, ironique ou rapporté.*

### 6.2. Dynamique, ambivalence et changement local

Nous avons regardé la dispersion des mesures locales, les transitions entre régions adjacentes du discours, la présence simultanée de signaux opposés et les corrélations conditionnelles à la longueur. Ces diagnostics motivent la conservation d'informations temporelles au niveau token/segment.

![Dynamique locale des mesures](public/assets/figures/07_Individually_Shared_Plots/48_local_emotion_dynamics.png)

![Associations après contrôle de longueur](public/assets/figures/07_Individually_Shared_Plots/49_feature_correlations_and_length_control.png)

*Figures 20–21 — Associations descriptives de l'exploration. Elles ne constituent pas une validation indépendante des scores émotionnels locaux.*

### 6.3. Régimes discursifs et surprise linguistique

Un discours de procédure, un exposé technique, une prise de position et une interpellation ne doivent pas être traités comme des manifestations identiques de l'émotion. Nous avons exploré les gabarits récurrents, la diversité des mots, l'entropie et la surprise via des modèles de langue simples construits sur le corpus, ainsi que des explorations thématiques. La surprise d'un token dans un contexte est liée à $-\log p(w_t\mid w_{<t})$ ; elle n'est pas, en elle-même, une mesure d'arousal. Une rareté lexicale ou un nom propre peut produire une surprise élevée sans émotion.

![Régimes discursifs et longueur](public/assets/figures/07_Individually_Shared_Plots/51_discourse_regime_by_length.png)

![Surprise et longueur](public/assets/figures/07_Individually_Shared_Plots/53_discourse_surprise_by_length.png)

![Information résiduelle des régimes](public/assets/figures/07_Individually_Shared_Plots/55_unique_information_of_discourse_regime.png)

*Figures 22–24 — Diagnostics exploratoires. Les scores de surprise et de régime sont conservés comme candidats/contextes, non comme substituts des cibles.*

### 6.4. Réactions de l'auditoire : un effet de mesure dans le temps

Enfin, les indications d'applaudissements, de rires ou de protestations peuvent sembler des signaux utiles. L'extracteur exploratoire en a détecté dans 3 427 discours de développement, dont 3 373 à l'Assemblée nationale. Une forte concentration institutionnelle nous a conduits à vérifier la fréquence par année.

![Réactions de l'auditoire selon l'institution et la longueur](public/assets/figures/07_Individually_Shared_Plots/56_audience_reactions_by_parliament_and_length.png)

![Évolution annuelle des réactions détectées](public/assets/figures/07_Individually_Shared_Plots/57_audience_reactions_by_year.png)

*Figures 25–26 — À l'Assemblée, les taux rapportés passent de 5,9802 % en 2012 à 2,7613 % en 2013 puis 0,2236 % en 2014. Une discontinuité de cette ampleur nous impose d'examiner la transcription, la couverture et l'extracteur avant toute interprétation politique. Nous ne disposons pas ici de la preuve de sa cause.*

## 7. Des baselines aux expériences de fusion

### 7.1. Baseline NRC

Le premier candidat utilise les moyennes lexicales comme estimation directe. Les scores historiques communiqués étaient 0,27 (V) et 0,13 (A). La baseline est utile comme référence : elle met en évidence ce que le modèle gagne ou perd en introduisant de nouvelles informations. Les analyses précédentes expliquent pourquoi nous ne l'avons pas considérée comme une vérité de terrain.

### 7.2. Benchmark indépendant : vérifier le transfert plutôt que le supposer

Nous avons aussi exploré une voie distincte utilisant des données externes annotées et des modèles entraînés de zéro. Le benchmark v2 documente 9 868 exemples EmoBank, 1 013 textes du domaine parlementaire canadien et 1 800 lignes de bridge. Une première étape était de vérifier que les features que nous reconstruisions étaient compatibles avec celles du challenge. Treize features passent le filtre de compatibilité rapporté.

![Compatibilité entre les espaces de features](public/assets/figures/03_Independent_Benchmark/01_feature_bridge.png)

![Benchmark externe](public/assets/figures/03_Independent_Benchmark/02_benchmark_ccc.png)

| Sur le test EmoBank (980 textes) | V CCC | A CCC |
|---|---:|---:|
| Blend bridge calibré | 0,547 | 0,283 |

*Figures 27–28 — [Résultats externes](evidence/Group29_02_v2_Report/selected_test.csv). Les différences de langue, de corpus et de protocole d'annotation empêchent une transposition directe. Le gate de transfert est négatif et l'export de ce benchmark était désactivé.*

### 7.3. Expériences CPU avec références silver

Une autre branche a utilisé 304 évaluations continues silver d'origine LLM, des modèles tabulaires (Ridge, ExtraTrees, histogram boosting), du texte haché et, pour certains candidats, des données externes. Le rapport CPU a choisi `extra_num` pour V et un mélange fixe pour A. En validation groupée sur les 304 références, `extra_num` donne un CCC V de 0,660, contre 0,169 pour NRC brut. Ce gain mesure l'accord avec la grille silver, pas avec les annotateurs officiels.

![Comparaison des candidats CPU](public/assets/figures/04_CPU_Experiments/04_model_comparison.png)

![Performances selon la source](public/assets/figures/04_CPU_Experiments/06_source_performance.png)

*Figures 29–30 — [Métriques silver](evidence/Group29_03_CPU_Report/silver_metrics.csv). Le lot est petit, stratifié et déjà utilisé pour sélectionner des modèles. Risque d'optimisme. Le run a produit des prédictions pour les 372 812 lignes de test, mais son score officiel n'est pas établi dans son rapport.*

Cette branche annotée est explicitement distincte de la branche sans annotations externes. Elle ne peut pas être utilisée pour affirmer que tout le projet est strictement non supervisé. Les conditions de participation doivent être vérifiées avant toute publication ou réutilisation des candidats annotés ; les annotations individuelles ne sont pas incluses dans ce dossier.

### 7.4. FullCorpus : revenir aux données non annotées

Nous avons ensuite privilégié un apprentissage sur le corpus complet sans annotations externes, en combinant mesures lexicales, texte, rhétorique et sémantique. Des références linguistiques servent à construire ou à évaluer certains readouts. Il s'agit donc d'un protocole non annoté au sens de l'absence de labels officiels/externes, avec supervision faible par règles, pas d'une absence totale de supervision.

Le rapport FullCorpus a sélectionné `Balanced_fusion` pour la valence et `Native_chunks` pour l'arousal. La première franchit son gate interne sur 20 strates. Le deuxième affiche une AUC élevée, mais échoue au gate, avec seulement trois strates admissibles et un faible support d'exemples de forte activation. Le score élevé ne suffisait pas à justifier le remplacement d'un meilleur candidat historique.

![Comparaison sur les ancres internes](public/assets/figures/05_Final_Model_Report/proxy_comparison.png)

![Fiabilité des prédictions de test](public/assets/figures/05_Final_Model_Report/test_reliability.png)

*Figures 31–32 — [Sélection](evidence/Group29_FINAL_Report/proxy_model_selection.csv), [bootstrap](evidence/Group29_FINAL_Report/proxy_bootstrap.csv) et [support des ancres](evidence/Group29_FINAL_Report/anchor_support_audit.csv). Le bootstrap V indique un delta d'AUC de 0,0903, IC 95 % [0,0778 ; 0,1033] contre NRC, pour ce protocole interne uniquement.*

Le rapport enregistre un export de 372 812 lignes et une durée d'inférence de 522,5 s. L'équipe a communiqué un résultat de 0,40 en valence, mais seulement 0,17 en arousal. C'est une raison supplémentaire de ne pas confondre le proxy d'arousal et la cible réelle.

## 8. Expériences multi-vues

### 8.1. Pourquoi la CCA ?

Les informations lexicales, sémantiques, rhétoriques et contextuelles sont partiellement redondantes. Nous avons cherché à isoler ce qu'elles mesurent en commun sans perdre l'information spécifique à chaque vue. Pour deux vues centrées $X$ et $Y$, la CCA maximise la corrélation de deux projections :

$$\max_{u,v}\frac{u^\top\Sigma_{XY}v}{\sqrt{(u^\top\Sigma_{XX}u)(v^\top\Sigma_{YY}v)}}.$$

La rCCA régularise les matrices de covariance. La GCCA étend cette idée à plusieurs vues, en recherchant une représentation commune $G$ :

$$\min_{G,\{W_k\}}\sum_k\|G-X_kW_k\|_F^2,\qquad G^\top G=I.$$

L'expérience Deep GCCA remplace les projections linéaires par des réseaux et apprend un alignement non linéaire. Nous avons comparé ces trois approches sur 869 896 discours, avec 678 830 lignes de fit et 191 066 held-out, cinq vues, une régularisation de 0,1 et huit dimensions latentes. Le Deep GCCA a été entraîné pendant huit epochs CPU.

![Corrélations partagées entre vues](public/assets/figures/06_CCA_GCCA_DeepGCCA/shared_correlation.png)

![Apprentissage Deep GCCA](public/assets/figures/06_CCA_GCCA_DeepGCCA/deep_gcca_learning_curve.png)

*Figures 33–34 — Alignement et apprentissage. [Rapport CCA](evidence/Group29_CCA_Report/cca_report.json). Les vues lexicale et contextuelle partagent une partie de leur extraction, donc leur accord n'est pas une preuve de confirmation indépendante.*

### 8.2. L'expérience qui a remis en cause l'objectif d'alignement

| Méthode | AUC macro V (ancres) | AUC macro A (ancres) | Balanced accuracy source |
|---|---:|---:|---:|
| NRC | 0,7950 | 0,6022 | — |
| rCCA | 0,8721 | 0,7565 | 0,2838 |
| GCCA | 0,8507 | 0,7484 | 0,2592 |
| Deep GCCA | 0,6466 | 0,5332 | 0,5004 |

![Comparaison multi-vues](public/assets/figures/06_CCA_GCCA_DeepGCCA/model_comparison.png)

*Figure 35 — [AUC macro](evidence/Group29_CCA_Report/proxy_macro_auc.csv) et [probe source](evidence/Group29_CCA_Report/source_predictability.csv). Aucune ligne de ce tableau n'est un CCC officiel.*

Deep GCCA améliore fortement l'accord latent de plusieurs composantes, mais perd la discrimination des ancres affectives. En parallèle, le probe parvient de nouveau à distinguer les institutions bien au-delà du hasard équilibré. Le réseau a donc appris une structure partagée qui n'est pas nécessairement celle que nous recherchions. C'est un exemple de mauvaise spécification d'objectif : optimiser l'accord des vues ne garantit pas l'alignement avec le construit émotionnel.

Nous avons conservé les projections linéaires et privées parmi les candidats des architectures suivantes, plutôt que de faire du consensus profond une condition nécessaire à la prédiction. La comparaison CCA n'a pas produit de soumission officielle ; aucune amélioration de leaderboard ne peut lui être attribuée.

## 9. HACE

**Hierarchical Affective Context Experts.** L'architecture a été développée pour répondre à trois problèmes identifiés : bruit lexical variable, perte d'information lors de la fusion multi-vues et manque de contexte local. Elle apprend à reconstruire des mesures observables ; elle n'apprend pas directement les labels cachés.

![Architecture HACE](public/assets/diagrams/hace.svg)

### 9.1. Trois familles de candidats

- **Statistique** : standardisation conditionnelle source × longueur ; Ridge, ACP 32 composantes, rCCA par paire, GCCA MAXVAR à huit dimensions et projections privées. Les trois vues principales disjointes sont NRC/contexte, GloVe et rhétorique native filtrée. Les features NRC et contexte sont masquées pour les readouts de reconstruction.
- **Variationnelle** : Masked VAE. Le vecteur d'entrée est concaténé à l'indicateur de masque ; encodeur 128 → 64, têtes moyenne/log-variance de dimension 24, décodeur 24 → 64 → features. Le réseau reconstruit les mesures à partir d'une observation partielle et non par simple recopie de l'entrée.
- **Contextuelle** : embeddings de tokens hachés, moyenne à l'intérieur de segments de 32 tokens (au plus huit segments échantillonnés), GRU bidirectionnelle entre segments, quatre experts à portes souples, pooling pondéré par longueur, maximum, dispersion et agrégation multi-échelle. Les candidats de régression de texte sparse complètent cette branche. HACE ne modélise pas explicitement l'ordre des tokens à l'intérieur de chaque segment ; c'est une limite de cette version.

Le VAE utilise la reparamétrisation $z=\mu+\exp(\tfrac12\log\sigma^2)\odot\epsilon$ et une loss de reconstruction robuste avec terme KL. Le masque empêche le modèle de recopier directement la mesure qu'il doit reconstruire. En inférence déterministe, nous utilisons la moyenne latente.

### 9.2. Sélection et fusion

Nous avons séparé construction, sélection et audit par groupe de texte normalisé (répartition nominale 80/10/10). La sélection se fait axe par axe, avec des mesures de reconstruction sur les discours ayant un support lexical suffisant. Une fusion dépendante de la fiabilité combine la mesure observée $m_a$ avec une reconstruction $\tilde m_a$ :

$$\hat s_a=w_a m_a+(1-w_a)\tilde m_a.$$

Le poids est construit à partir du nombre de hits et du diagnostic de bruit par strate. Les corrections de négation, de procédure et de queues de distribution sont des heuristiques explicites. Le code impose les bornes et applique une calibration de moments. Ces choix peuvent améliorer la robustesse mais ils ne sont pas des paramètres identifiés de la cible officielle.

### 9.3. État d'exécution

Le [test HACE](evidence/Group29_HACE_Test.txt) documente une exécution CPU sur 2 000 lignes réelles de développement et 400 lignes distinctes d'inférence, avec une epoch par phase. Le rechargement du checkpoint donne des prédictions identiques et le CSV respecte les contraintes. Le run complet par défaut (869 896 / 372 812) n'est pas documenté par ce test. Les résultats communiqués ensuite pour HACE sont **0,45 en valence** et **0,14 en arousal** ; ils restent distincts de l'estimateur d'arousal chambre par chambre.

## 10. HACE-Deep

L'étape suivante visait à corriger deux limites de HACE : l'échantillonnage des segments et l'absence de modélisation de l'ordre des tokens à l'intérieur des segments. Nous avons conçu HACE-Deep comme un modèle hiérarchique contextuel à contraintes distributionnelles.

![Architecture HACE-Deep](public/assets/diagrams/hace_deep.svg)

### 10.1. Apprentissage du contexte sur le corpus

Le modèle apprend son vocabulaire et ses embeddings sur le corpus lui-même. Dans la configuration par défaut, le vocabulaire contient 32 768 entrées, la largeur est de 64 et les séquences ont 48 tokens. Tous les segments contigus sont conservés. Des convolutions dilatées (1, 2, 4) précèdent une GRU bidirectionnelle locale. Les états de segment sont contextualisés par leurs voisins et la moyenne du document.

Le pré-entraînement interne utilise la prédiction de tokens masqués avec des classes négatives échantillonnées. Les paramètres ne proviennent pas d'un modèle externe pré-entraîné. Deux réseaux distincts sont ensuite initialisés à partir de cet encodeur et optimisés pour V et A séparément.

### 10.2. Du score local aux contraintes documentaires

Pour chaque axe, sept mesures agrégées observées servent de contraintes : moyenne, écart-type, quantiles 10 et 90, fractions de valeurs en dessous de 0,40 et au-dessus de 0,60, et variation absolue adjacente. La tête locale émet des scores latents par token ; la tête documentaire estime les agrégats. Les variations aux frontières des segments sont également prises en compte. Les scores locaux ne sont pas des annotations par token validées.

La loss de cette phase est :

$$\mathcal L_a=\mathcal L_{\text{global}}+0,6\mathcal L_{\text{distribution}}+0,12\mathcal L_{\text{CCC}}.$$

La reconstruction est pondérée par le support lexical et le terme CCC porte sur les moyennes observables, non sur le score caché. Les discours avec un seul mot reconnu ne permettent pas d'estimer toutes les mesures de dispersion/transition. Une loss de token masqué continue à régulariser l'encodeur pendant l'apprentissage par axe. Nous contrôlons aussi la prédictibilité de la source, sans présenter le modèle comme invariant avant mesure.

### 10.3. Tests effectivement réalisés

Le [rapport d'exécution HACE-Deep](evidence/Group29_HACE_DEEP_Test.txt) indique neuf cellules exécutées sur CPU, 2 000 lignes de développement et 400 lignes distinctes de test technique, 159 525 tokens d'apprentissage répartis en 6 073 segments et 34 427 tokens de test répartis en 1 295 segments. L'inférence indépendante donne un écart absolu maximal de 0,0. Le test utilise une petite configuration (32 tokens, largeur 24, vocabulaire 4 096, une epoch par phase), pas la configuration finale. Le probe institutionnel est sous-puissant sur ce lot. Les résultats du run complet et le CCC officiel restent à documenter.

## 11. Résultats et validation

### 11.1. Historique communiqué du leaderboard

| Candidat / étape | Valence CCC | Arousal CCC | Statut |
|---|---:|---:|---|
| NRC baseline | 0,27 | 0,13 | Historique communiqué |
| Candidat antérieur | 0,35 | 0,31 | Historique communiqué ; fichier à confirmer |
| Semantic Adaptive | 0,23 | 0,17 | Historique communiqué |
| FullCorpus | 0,40 | 0,17 | Historique communiqué |
| HACE | **0,45** | **0,14** | Résultats communiqués par l'équipe |
| Estimateur chambre par chambre | — | **0,35** | Score Arousal officiel ; CCC interne 0,51, textes uniques 0,46 à K=30 |
| HACE-Deep | — | — | Score officiel non confirmé ; audit proxy interne uniquement |

Les valeurs HACE 0,45/0,14 et l'arousal 0,35 proviennent de soumissions distinctes : elles ne constituent pas un résultat combiné vérifié. L'estimateur d'arousal sélectionne 30 variables signées par chambre à partir de labels fournis ; cet usage doit être confronté aux règles de la compétition. Le rapport mentionne 12 émotions tandis que sa figure de coefficients en affiche 11 : aucun vecteur complet exact n'est revendiqué avant réconciliation. Voir le [rapport Arousal](public/research/arousal-report.pdf), l'[article scientifique](public/research/civic-twin-scientific-paper.pdf) et le [White Book](public/research/civic-twin-white-book.pdf).

### 11.2. Ne pas mélanger les expériences

| Validation | Grandeur évaluée | Ce qu'elle ne démontre pas |
|---|---|---|
| Benchmark externe | CCC contre annotations externes | Transfert vers la cible officielle |
| Silver OOF | CCC contre évaluations LLM | Validité humaine ni performance officielle |
| Ancres linguistiques | AUC, support, bootstrap | Qualité de calibration de la cible continue |
| Reconstruction | CCC contre mesures NRC observées | CCC contre labels cachés |
| Probe institutionnel | Balanced accuracy source | Indépendance statistique complète |
| Smoke test | Intégrité pipeline et reproductibilité | Qualité prédictive à grande échelle |

### 11.3. Ce que nous avons contrôlé

| Risque | Contrôle / décision |
|---|---|
| Confondre absence de hit et neutralité | Support et fiabilité explicites |
| Utiliser les effets de source comme raccourci | Stratification, résidualisation et probe |
| Apprendre la longueur au lieu de l'affect | Analyses conditionnelles, pooling pondéré |
| Mélanger texte natif et traduit | Audit d'accord, vues séparées |
| Fuite entre groupes de textes | Groupement par texte normalisé ; near-duplicates restent un risque |
| Recopie de la cible auxiliaire | Masquage des mesures NRC/contexte pour les readouts concernés |
| Surinterpréter un excellent proxy | Gate, support par strate, échec arousal explicite |
| Forcer V et A à évoluer ensemble | Objectifs et sélection distincts |
| Confondre accord multi-vues et affect | Comparaison CCA, maintien de l'information privée |
| Calibration optimiste | Moments déclarés comme hypothèses ; validation uniquement sur les références accessibles |
| Erreurs d'inférence par blocs | ID, ordre, unicité, finitude, bornes, cohérence des checkpoints |

## 12. Innovation : Civic Twin

La question sociétale est née de l'exploration. Si des comparaisons naïves de mesures émotionnelles peuvent induire en erreur, il faut proposer une manière de consulter le débat politique qui donne accès au contexte et aux éléments de preuve plutôt qu'à un simple classement de sentiments.

Civic Twin est conçu comme une interface reliant une préoccupation à des débats documentés, aux propositions concurrentes et aux réponses politiques vérifiables. L'innovation n'est pas une nouvelle cible de prédiction officielle : elle utilise le corpus et les analyses comme un premier socle de données.

![Concept Civic Twin](public/assets/diagrams/civic_twin.svg)

Prenons l'exemple du prix de l'énergie. Un citoyen souhaite savoir si ses préoccupations sont présentes dans le débat. Une institution veut examiner les écarts possibles entre préoccupations mesurées et attention parlementaire. Une entreprise doit comprendre les évolutions réglementaires pertinentes pour son activité. Ces trois usages ne doivent pas produire trois versions contradictoires des faits. Ils utilisent la même provenance documentaire et des explications adaptées à chaque besoin.

Les modules envisagés sont la recherche de réponses civiques, la comparaison d'arguments et de points communs, l'identification d'angles morts potentiels, le suivi des politiques et un atlas de diffusion entre pays. Un écart d'attention ne peut être mesuré correctement qu'avec des sources représentatives de préoccupations publiques ; une mesure de diffusion des politiques requiert des documents législatifs et des références explicites. Les discours seuls ne suffisent pas. Le jumeau démocratique et la prévision de réponses restent des perspectives de développement et de validation, pas des résultats établis par nos modèles de valence/arousal.

Notre principe est de personnaliser l'explication, pas les faits. L'accès public pourrait soutenir la compréhension civique ; des licences institutionnelles et professionnelles financeraient des fonctions d'analyse avancées. Cela ne justifie ni profilage politique individuel ni persuasion personnalisée.

## 13. Reproductibilité et limites

Les fichiers actuellement joints à ce README contiennent les figures expérimentales récupérées, leur manifest et des schémas d'architecture. Les liens vers les rapports agrégés identifient les chemins attendus des bundles de preuve ; tous ces rapports ne sont pas présents dans ce dépôt. Le dépôt ne contient ni le corpus original, ni des poids entraînés, ni les annotations silver ligne par ligne. Les figures originales sont identifiables via le [manifest](public/assets/figure_manifest.csv). Les figures raster citées sont conservées en PNG pour GitHub et pour le lecteur web ; les autres formats restent dans les archives expérimentales.

### Code de recherche à conserver dans le dépôt

| Notebook / script | Rôle |
|---|---|
| `Group29_01_Emotionality_EDA.ipynb` | Audit initial du corpus et des features |
| `Group29_02_Independent_Benchmark_v2.ipynb` | Benchmark indépendant avec annotations externes |
| `Group29_03_CPU_Competition_v4.ipynb` | Candidats CPU, branche silver/externe |
| `Group29_04_Unsupervised_Feature_Lab_v2.ipynb` | Exploration des représentations et features |
| `Group29_FINAL_FullCorpus.ipynb` | Modèle non annoté à supervision faible, export complet |
| `Group29_FINAL_with_CCA.ipynb` / `Group29_CCA_4cells.ipynb` | Diagnostics multi-vues |
| `Group29_HACE_FINAL.ipynb` / `Group29_HACE_Inference.py` | HACE et inférence indépendante |
| `Group29_HACE_DEEP.ipynb` / `Group29_HACE_DEEP_Inference.py` | HACE-Deep et inférence indépendante |

Les chemins ci-dessus identifient des noms d'artefacts connus, pas des liens vers des fichiers supposés présents dans ce dépôt. Le README est préparé pour être intégré à côté du code existant. Pour reproduire un résultat, utiliser les chemins de données et paramètres du notebook correspondant, conserver le checkpoint de la version, et enregistrer le split, la seed, le matériel et les résultats de l'évaluation. Les résultats externes et silver sont à isoler de la branche sans annotation externe.

### Audit minimal d'un export

```python
import numpy as np
import pandas as pd

# template = modèle officiel de soumission ; pred = prédictions de cette version
cols = ["valence_chunks_weighted_mean", "arousal_chunks_weighted_mean"]
assert len(pred) == len(template)
assert pred["id"].is_unique
assert pred["id"].equals(template["id"])
assert list(pred.columns) == list(template.columns)
values = pred[cols].to_numpy(dtype=float)
assert np.isfinite(values).all()
assert ((values >= 0) & (values <= 1)).all()
```

Cet extrait illustre les invariants, indépendamment des détails d'implémentation des scripts. La reproductibilité du score officiel exige de conserver le fichier soumis, le hash du CSV, le code exact et le checkpoint associé. Le rapport FullCorpus fournit le hash de son export, mais ne contient pas lui-même son score officiel.

### Conclusion de l'expérience

La principale leçon est que la qualité du signal compte autant que la sophistication du modèle. Une représentation fortement alignée entre plusieurs vues peut apprendre des conventions institutionnelles ; une mesure lexicale peut paraître précise alors qu'elle est calculée sur deux mots ; une AUC élevée peut reposer sur quelques ancres mal réparties. L'arousal reste notre problème le plus difficile. Les architectures hiérarchiques ont été développées pour aller au-delà de ces limites, mais leur intérêt pour le challenge doit encore être établi par un run complet et une évaluation officielle.

[Consulter l'ensemble des figures](public/assets/GALLERY.md) · [Provenance des graphiques](public/assets/figure_manifest.csv) · [Rapports agrégés](evidence/)
