import { z } from 'zod';
import { FunnelDatasetSchema, type FunnelDataset } from './schemas';

const rawFunnels: FunnelDataset[] = [
  {
    id: 'ed_pmla',
    title: 'ED PMLA Enforcement Funnel (ECIRs to Convictions)',
    titleHi: 'ईडी पीएमएलए प्रवर्तन फ़नल (ईसीआईआर से दोषसिद्धि तक)',
    subtitle: '8,851 registered ECIRs compress to 56 total convictions (0.63%), and 2 convictions out of 193 politician cases.',
    sourceIds: ['ed_parliament_2025'],
    confidence: 'official',
    caveat: 'Multi-year judicial timelines mean many of the 2,396 prosecution complaints remain at trial stage rather than acquitted.',
    stages: [
      { stage: 'ecirs', label: 'ECIRs Registered', count: 8851, pctOfTop: 100 },
      { stage: 'prosecution_complaints', label: 'Prosecution Complaints Filed', count: 2396, pctOfTop: 27.07 },
      { stage: 'trials_commenced', label: 'Trials / Charges Framed', count: 466, pctOfTop: 5.27 },
      { stage: 'trials_concluded', label: 'Trials Concluded', count: 60, pctOfTop: 0.68 },
      { stage: 'convictions', label: 'Convictions Secured', count: 56, pctOfTop: 0.63, note: 'Politicians: 2 convicted of 193 cases (1.04%)' },
    ],
  },
  {
    id: 'lokpal',
    title: 'Lokpal Complaint-to-Prosecution Sanction Funnel',
    titleHi: 'लोकपाल शिकायत से अभियोजन स्वीकृति फ़नल',
    subtitle: '17,523 complaints yielded 7,040 formal disposals/scrutinies, 40 inquiries, and 7 prosecution sanctions (0.04%).',
    sourceIds: ['lokpal_annual_2025'],
    confidence: 'official',
    caveat: 'High early-stage dismissal reflects strict jurisdiction/formality screening under the Lokpal Act.',
    stages: [
      { stage: 'complaints', label: 'Complaints Received', count: 17523, pctOfTop: 100 },
      { stage: 'scrutinised', label: 'Scrutinised / Disposed at Threshold', count: 7040, pctOfTop: 40.18 },
      { stage: 'inquiries', label: 'Preliminary Inquiries / Investigations', count: 40, pctOfTop: 0.23 },
      { stage: 'sanctions', label: 'Prosecution Sanctions Granted', count: 7, pctOfTop: 0.04 },
    ],
  },
  {
    id: 'ncrp_cyber',
    title: 'NCRP Cyber Financial Fraud Complaint-to-FIR Funnel (2025)',
    titleHi: 'एनसीआरपी साइबर धोखाधड़ी शिकायत-से-एफआईआर फ़नल (2025)',
    subtitle: '28.15 lakh citizen complaints (₹22,495 cr lost) converted to 55,484 FIRs (1.97%).',
    sourceIds: ['i4c_cyber_2025'],
    confidence: 'official',
    caveat: 'Many complaints are routed to administrative lien-freezes without formal criminal FIR registration.',
    stages: [
      { stage: 'complaints', label: 'NCRP Complaints (2025)', count: 2815000, pctOfTop: 100 },
      { stage: 'firs', label: 'Formal FIRs Registered', count: 55484, pctOfTop: 1.97 },
    ],
  },
];

export const FUNNELS: FunnelDataset[] = z.array(FunnelDatasetSchema).parse(rawFunnels);

export const FUNNELS_BY_ID: Record<string, FunnelDataset> = Object.fromEntries(
  FUNNELS.map((f) => [f.id, f])
);

export const CVC_DEPARTMENT_BREAKDOWN = {
  totalComplaints2025: 70584,
  topDepartments: [
    { department: 'Public Sector Banks (PSBs)', count: 9933 },
    { department: 'Ministry of Railways', count: 9381 },
    { department: 'Ministry of Housing & Urban Affairs (MoHUA)', count: 6531 },
    { department: 'Delhi Municipal / ULBs', count: 4834 },
    { department: 'Ministry of Coal', count: 4118 },
  ],
  sourceIds: ['cbi_cvc_annual_2025'],
};

export const GST_ITC_TREND = [
  { fy: 'FY24', valueCr: 36373, cases: 9190 },
  { fy: 'FY25', valueCr: 58773, cases: 15283 },
  { fy: 'FY26', valueCr: 74782, cases: 30162 },
];

export const BANK_FRAUD_COMPARISON = [
  { fy: 'FY25', legacyCr: 18336, exLegacyCr: 14467, totalCr: 32803 },
  { fy: 'FY26', legacyCr: 30199, exLegacyCr: 17822, totalCr: 48021 },
];
