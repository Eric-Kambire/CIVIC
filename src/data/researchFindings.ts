export type ResearchFigure = {
  src: string
  alt: string
  caption: string
}

export type ResearchInsight = {
  number: string
  shortTitle: string
  title: string
  metric: string
  finding: string
  changed: string
  matters: string
  figures: ResearchFigure[]
}

export const researchInsights: ResearchInsight[] = [
  {
    number: '01',
    shortTitle: 'Unequal units',
    title: 'The units of observation are not comparable by default',
    metric: '12–69 words',
    finding:
      'Median speech length ranges from 12 at the French Senate to 69 at UK Commons (Assembly: 15; US Congress: 37). Each institution has 217,474 development and 93,203 test rows. A row may be an interjection, a procedural formula, or a substantive intervention; equal row counts do not imply equivalent discourse.',
    changed:
      'Audit length and source strata, distinguish short formulas from substantive interventions, and group repeated normalized texts in validation.',
    matters:
      'Parliamentary attention can be sensitive to how speeches are segmented. Issue tracking needs a clear denominator and comparable strata.',
    figures: [
      {
        src: '/figures/insights/07_lengths.png',
        alt: 'Speech length distributions across the four parliamentary institutions',
        caption:
          'Group 29 full-corpus review, figure 01_length_distribution; scientific paper Table 1. Development corpus.',
      },
    ],
  },
  {
    number: '02',
    shortTitle: 'Punctuation context',
    title: 'The same punctuation does not mean the same thing everywhere',
    metric: '9.54% vs 0.12%',
    finding:
      'Share of speeches containing an exclamation in the 16–30-word stratum, French Assembly versus UK Commons. The French Senate reaches 12.79%; US Congress rounds to 0.00%. Holding speech length approximately constant did not remove the institutional difference.',
    changed:
      'Condition comparisons on institution and length; keep punctuation as a contextual feature rather than a universal emotional scale.',
    matters:
      'Civic Twin should compare issues within their institutional context and disclose differences in how parliamentary records are produced.',
    figures: [
      {
        src: '/figures/insights/01_punctuation.png',
        alt: 'Punctuation prevalence by institution and speech-length bin',
        caption:
          'Figure 1. Group 29 full-corpus review, figure 02_punctuation_by_length and table 03_punctuation_by_length. Development corpus; percentages rounded.',
      },
    ],
  },
  {
    number: '03',
    shortTitle: 'Translation shift',
    title: 'Translation changes what we measure',
    metric: '7.3% vs 77.7%',
    finding:
      'Jaccard agreement for positive framing between native and English indicators in the French Assembly and US Congress. Senate: 6.8%; UK Commons: 69.8%. Translation and differences in feature extraction are both plausible contributors; agreement is not translation accuracy.',
    changed:
      'Retain native text as the primary contextual evidence; treat translated features as a separate measurement view.',
    matters:
      'Citizens should be able to inspect original passages, and international policy comparisons must preserve the language and source of every claim.',
    figures: [
      {
        src: '/figures/insights/02_native_english_agreement.png',
        alt: 'Native-language and English-language rhetorical indicator agreement',
        caption:
          'Figure 2. Group 29 full-corpus review, figure 04_jaccard and table 04_native_en_states. Development corpus.',
      },
    ],
  },
  {
    number: '04',
    shortTitle: 'Lexical reliability',
    title: 'Lexical emotion scores become fragile when only two words are recognized',
    metric: '92.8% / 105.5%',
    finding:
      'Ratio of the estimated sampling-noise proxy to observed between-speech variance for the two-hit stratum: 92.8% for Valence and 105.5% for Arousal. The ratio may exceed 100% because the noise estimate is approximate; it is not a literal percentage of measurement error.',
    changed:
      'Use lexical coverage and hit counts as reliability indicators. A fallback score for an unmatched text is not evidence of neutrality.',
    matters:
      'Show evidence coverage and uncertainty rather than presenting every numerical emotional score as equally reliable.',
    figures: [
      {
        src: '/figures/insights/03_lexical_noise.png',
        alt: 'Estimated lexical sampling noise compared with observed variance',
        caption:
          'Figure 3. Group 29 full-corpus review, figure 06_nrc_variance_noise and table 05_variance_noise. Proxy assumes approximate independence of word observations.',
      },
    ],
  },
  {
    number: '05',
    shortTitle: 'Historical breaks',
    title: 'A sudden historical break may be a recording artefact',
    metric: '5.98% → 0.22%',
    finding:
      'Detected audience reactions in the French Assembly fell from 5.98% in 2012 to 0.22% in 2014 (2013: 2.76%). The exploratory extractor detected reactions in 3,427 development speeches, 3,373 of them from the Assembly. The cause of the discontinuity is not established.',
    changed:
      'Inspect changes in source coverage, extractors and recording conventions before interpreting temporal changes as political behavior.',
    matters:
      'Any issue-tracking timeline or democratic-gap alert needs source coverage and methodology checks. A spike or drop alone is not a political conclusion.',
    figures: [
      {
        src: '/figures/insights/04_audience_reactions.png',
        alt: 'Detected parliamentary audience reactions by year',
        caption:
          'Figure 4. Group 29 exploratory analysis and original audience-reaction plot. This is not an estimate of actual audience behavior.',
      },
    ],
  },
  {
    number: '06',
    shortTitle: 'Institution signal',
    title: 'Semantic embeddings learn the institution too',
    metric: '66.49% → 25.00%',
    finding:
      'Balanced accuracy of a linear institution probe before versus after structure/source residualization, on the reported full-corpus protocol. Chance for four balanced classes is 25%. Within-source NRC correlations remained substantial (Valence 0.647; Arousal 0.588). This does not prove that all institutional information is removed, or that the remaining signal is true emotion.',
    changed:
      'Compare raw, shared and private residual representations instead of indiscriminately removing all source information.',
    matters:
      'A cross-country comparison should not confuse institution-specific conventions with emotional differences.',
    figures: [
      {
        src: '/figures/insights/08_residualization.png',
        alt: 'Trade-off between source residualization and retained lexical signal',
        caption:
          'Group 29 full-corpus review, figure 16_residualization_tradeoff; scientific paper p. 1. Probe accuracy and lexical proxy correlations are not official CCC.',
      },
    ],
  },
  {
    number: '07',
    shortTitle: 'Alignment failure',
    title: 'More agreement between views can make the model worse',
    metric: '0.872 → 0.647',
    finding:
      'Valence linguistic-anchor AUC for rCCA versus Deep GCCA; Arousal AUC fell from 0.757 to 0.533. Deep GCCA shared agreement rose from 0.518 to 0.910, while source balanced accuracy rose from 0.259 to 0.500. Shared features are not necessarily the features the target needs.',
    changed:
      'Retain private representations, compare linear and nonlinear candidates, and avoid selecting a model solely by its alignment objective.',
    matters:
      'Document negative experiments and use separate metrics for representation quality, proxy validation and actual predictive performance.',
    figures: [
      {
        src: '/figures/insights/09_multiview.png',
        alt: 'Comparison of multiview CCA and GCCA model diagnostics',
        caption:
          'Group 29 CCA report, model_comparison; scientific paper p. 2, Table 3. Evaluation: 191,066 held-out rows. No official CCC was measured for these CCA-only candidates.',
      },
    ],
  },
  {
    number: '08',
    shortTitle: 'Arousal target',
    title: 'Predicting Arousal begins with understanding the target',
    metric: '0.35 official CCC',
    finding:
      'The chamber-specific statistical Arousal model reports internal held-out CCC 0.51 and unique-text CCC 0.46 at K=30. The supplied target is reported as almost exactly reconstructed from organizer emotion probabilities and NRC-VAD coefficients (R²=0.9999999), and correlates strongly with non-neutrality (r≈0.95). HACE obtained 0.14 Arousal CCC and 0.45 Valence CCC; these are separate submissions, not a verified combined result.',
    changed:
      'Treat Valence and Arousal independently and compare architectures on official results, not reconstruction metrics. Feature selection used labels, so competition-rule compliance must be confirmed.',
    matters:
      'Civic emotionality is a model-derived signal, not a direct measurement of people’s feelings or the importance of a public issue.',
    figures: [
      {
        src: '/figures/insights/05_arousal_distribution.png',
        alt: 'Distribution of the labelled Arousal target',
        caption:
          'Target distribution for 114,688 labelled speeches. Source: Arousal report, p. 2, Figure 2.',
      },
      {
        src: '/figures/insights/06_validation_gap.png',
        alt: 'Internal validation and official leaderboard CCC by selected feature count',
        caption:
          'Held-out validation and official leaderboard CCC. Only the K=30 submission’s leaderboard score is shown. Source: Arousal report, p. 5, Figure 5.',
      },
    ],
  },
  {
    number: '09',
    shortTitle: 'Importance ≠ intensity',
    title: 'Emotional intensity is not the same as societal importance',
    metric: '0.312 vs 0.536',
    finding:
      'Predicted relative Arousal for thematic versus other interventions in US Congress. Assembly: 0.375 vs 0.515; Senate: 0.387 vs 0.522; UK Commons: 0.452 vs 0.454. The comparison aggregates predictions on 372,812 test speeches; the precise reference and weighting still need reconciliation with the aggregation CSV.',
    changed:
      'Separate substantive themes from conversational and procedural regimes. Do not rank issue importance using predicted emotion; retain topic counts, denominators and source-specific baselines.',
    matters:
      'Civic Twin must track attention, public concern and verified policy action separately from rhetorical intensity. A low emotional score does not imply low public concern.',
    figures: [
      {
        src: '/figures/insights/10_theme_heatmap.png',
        alt: 'Predicted relative Arousal by chamber and policy theme',
        caption:
          'Arousal report p. 6, Figure 7, with chamber-level aggregates from p. 5. Predicted relative index, not observed emotions; keyword themes may overlap.',
      },
      {
        src: '/figures/insights/11_arousal_timeline.png',
        alt: 'Predicted relative Arousal over time by chamber',
        caption:
          'Arousal report p. 6, Figure 6; years with at least 300 speeches. Avoid causal conclusions or absolute comparisons across independently standardized chambers.',
      },
    ],
  },
]
