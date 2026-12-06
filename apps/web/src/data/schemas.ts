import { z } from 'zod';

export const ConfidenceSchema = z.enum([
  'official',
  'survey',
  'media',
  'derived',
  'contested',
]);
export type Confidence = z.infer<typeof ConfidenceSchema>;

export const UnitSchema = z.enum([
  'INR_CR',
  'PERCENT',
  'COUNT',
  'SCORE',
  'RATIO',
]);
export type Unit = z.infer<typeof UnitSchema>;

export const HarmDirectionSchema = z.enum(['worsening', 'plateau', 'easing']);
export type HarmDirection = z.infer<typeof HarmDirectionSchema>;

export const DeltaDirectionSchema = z.enum(['up', 'down', 'flat']);
export type DeltaDirection = z.infer<typeof DeltaDirectionSchema>;

export const SourceTypeSchema = z.enum([
  'parliamentary',
  'regulator',
  'judicial',
  'statutory_body',
  'civil_society',
  'global_index',
  'investigative_media',
  'survey',
]);

export const SourceSchema = z.object({
  id: z.string(),
  refNo: z.number().int().positive(),
  title: z.string(),
  publisher: z.string(),
  url: z.string().url(),
  type: SourceTypeSchema,
  accessed: z.string(),
});
export type Source = z.infer<typeof SourceSchema>;

export const MetricSchema = z.object({
  id: z.string(),
  label: z.string(),
  labelHi: z.string().optional(),
  value: z.number(),
  unit: UnitSchema,
  asOf: z.string(),
  sourceIds: z.array(z.string()).min(1),
  confidence: ConfidenceSchema,
  caveat: z.string().optional(),
  harmDirection: HarmDirectionSchema.optional(),
  deltaText: z.string().optional(),
  deltaDirection: DeltaDirectionSchema.optional(),
  domainIds: z.array(z.string()).min(1),
  relatedMetricIds: z.array(z.string()).optional(),
  definition: z.string().optional(),
  whatItDoesntTellYou: z.string().optional(),
});
export type Metric = z.infer<typeof MetricSchema>;

export const LeverSchema = z.enum([
  'executive',
  'statute',
  'federal_bargain',
  'judicial',
  'tech',
]);
export type Lever = z.infer<typeof LeverSchema>;

export const ActionabilitySchema = z.enum([
  'executive_now',
  'needs_statute',
  'needs_federal_bargain',
]);
export type Actionability = z.infer<typeof ActionabilitySchema>;

export const HorizonSchema = z.enum(['H1', 'H2', 'H3']);
export type Horizon = z.infer<typeof HorizonSchema>;

export const ReformSchema = z.object({
  id: z.string(),
  domainId: z.string(),
  title: z.string(),
  titleHi: z.string().optional(),
  summary: z.string(),
  lever: LeverSchema,
  actionability: ActionabilitySchema,
  horizon: HorizonSchema,
  costInrCr: z.number().optional(),
  upsideInrCr: z.number().optional(),
  kpiTarget: z.string().optional(),
});
export type Reform = z.infer<typeof ReformSchema>;

export const DomainSchema = z.object({
  id: z.string(),
  slug: z.string(),
  number: z.number().int().min(1).max(6),
  title: z.string(),
  titleHi: z.string(),
  tagline: z.string(),
  headlineMetricId: z.string(),
  summary: z.string(),
  keyRisks: z.array(z.string()),
  kpiBaseline: z.string(),
  kpi2031Target: z.string(),
  estimatedCostInrCr: z.number(),
  estimatedUpsideInrCr: z.number(),
});
export type Domain = z.infer<typeof DomainSchema>;

export const StateAcbSchema = z.object({
  stateCode: z.string(),
  stateName: z.string(),
  cases: z.number().int().nonnegative(),
  convictionRatePct: z.number().nullable(),
  trapPct: z.number().nullable(),
  daPct: z.number().nullable(),
  note: z.string().optional(),
  confidence: ConfidenceSchema,
  sourceIds: z.array(z.string()).min(1),
});
export type StateAcb = z.infer<typeof StateAcbSchema>;

export const FunnelStageSchema = z.object({
  stage: z.string(),
  label: z.string(),
  count: z.number().nonnegative(),
  pctOfTop: z.number().nonnegative(),
  note: z.string().optional(),
});
export type FunnelStage = z.infer<typeof FunnelStageSchema>;

export const FunnelDatasetSchema = z.object({
  id: z.string(),
  title: z.string(),
  titleHi: z.string(),
  subtitle: z.string(),
  sourceIds: z.array(z.string()).min(1),
  confidence: ConfidenceSchema,
  caveat: z.string(),
  stages: z.array(FunnelStageSchema).min(2),
});
export type FunnelDataset = z.infer<typeof FunnelDatasetSchema>;

export const CaveatSchema = z.object({
  id: z.string(),
  number: z.number().int().min(1).max(8),
  title: z.string(),
  titleHi: z.string(),
  body: z.string(),
  severity: z.enum(['high', 'medium']),
  metricIds: z.array(z.string()),
  sourceIds: z.array(z.string()),
});
export type Caveat = z.infer<typeof CaveatSchema>;

export const GlossaryTermSchema = z.object({
  id: z.string(),
  term: z.string(),
  termHi: z.string(),
  shortDef: z.string(),
  fullDef: z.string(),
  metricIds: z.array(z.string()).optional(),
  domainIds: z.array(z.string()).optional(),
});
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;

export const KpiTargetSchema = z.object({
  id: z.string(),
  domainId: z.string(),
  metricLabel: z.string(),
  baseline: z.string(),
  target2031: z.string(),
  horizon: HorizonSchema,
  actionability: ActionabilitySchema,
  sourceIds: z.array(z.string()),
});
export type KpiTarget = z.infer<typeof KpiTargetSchema>;
