import { z } from 'zod';
import { GlossaryTermSchema, type GlossaryTerm } from './schemas';

const rawGlossary: GlossaryTerm[] = [
  {
    id: 'itc',
    term: 'Input Tax Credit (ITC)',
    termHi: 'इनपुट टैक्स क्रेडिट (आईटीसी)',
    shortDef: 'Tax credit claimed by a GST-registered business for GST paid on purchases.',
    fullDef:
      'Under GST, businesses offset output tax liability against GST paid on inputs. Fake ITC fraud creates shell firms that issue invoices without moving goods, draining ₹74,782 cr in FY26.',
    metricIds: ['gst_itc_fy26'],
    domainIds: ['d1'],
  },
  {
    id: 'ecir',
    term: 'ECIR (Enforcement Case Information Report)',
    termHi: 'ईसीआईआर (प्रवर्तन मामला सूचना रिपोर्ट)',
    shortDef: 'Internal case registration document filed by the Enforcement Directorate under PMLA.',
    fullDef:
      'Analogous to a police FIR for money-laundering investigations under PMLA. Between 8,851 ECIRs and 56 final convictions lies a multi-year prosecutorial funnel.',
    metricIds: ['ed_ecirs', 'ed_convictions'],
    domainIds: ['d2'],
  },
  {
    id: 'da_case',
    term: 'Disproportionate Assets (DA)',
    termHi: 'आय से अधिक संपत्ति (डीए)',
    shortDef: 'Assets held by a public servant exceeding known lawful sources of income.',
    fullDef:
      'Proactive financial-forensic investigation under the Prevention of Corruption Act. Only 10.3% of State ACB cases nationwide are DA cases (vs 80% in Odisha).',
    metricIds: ['state_acb_cases'],
    domainIds: ['d2'],
  },
  {
    id: 'trap_case',
    term: 'Trap Operation',
    termHi: 'ट्रैप ऑपरेशन (रंगे हाथ पकड़ना)',
    shortDef: 'Sting operation triggered by a citizen complaint catching a bribe-taker red-handed.',
    fullDef:
      'Comprises 69.0% (2,796 of 4,053) of State ACB registrations. Effective against petty street bribery but misses systemic procurement and policy-capture networks.',
    metricIds: ['state_acb_trap_pct'],
    domainIds: ['d2'],
  },
  {
    id: 'auto_mutation',
    term: 'Auto-Mutation (Land Records)',
    termHi: 'ऑटो-म्यूटेशन (स्वचालित नामांतरण)',
    shortDef: 'Automatic update of land ownership records immediately upon deed registration.',
    fullDef:
      'Eliminates discretionary tehsil/patwari sign-offs after property registration. Only 17 of 36 Indian states/UTs have enabled auto-mutation despite 99.8% RoR computerisation.',
    metricIds: ['ror_computerised', 'auto_mutation_states', 'bribery_land'],
    domainIds: ['d6'],
  },
  {
    id: 'ftsc',
    term: 'Fast Track Special Court (FTSC)',
    termHi: 'फास्ट ट्रैक विशेष न्यायालय (एफटीएससी)',
    shortDef: 'Dedicated special court funded under a Centrally Sponsored Scheme for rapid trials.',
    fullDef:
      'Department of Justice norms price one FTSC at ₹0.891 cr/year. Deploying 150 anti-corruption FTSCs for 5 years costs ₹668.5 cr—just 0.89% of FY26 fake GST ITC.',
    metricIds: ['ftsc_unit_cost', 'ftsc_150_5yr_blueprint'],
    domainIds: ['d3'],
  },
  {
    id: 'mule_account',
    term: 'Mule Bank Account',
    termHi: 'म्यूल बैंक खाता',
    shortDef: 'Bank account used to receive and rapidly layer proceeds of cyber fraud.',
    fullDef:
      'Often opened via rented KYC credentials; 26.5 lakh suspected mule accounts were flagged in 2025 alongside RBI MuleHunter.AI (85%+ pilot accuracy).',
    metricIds: ['mule_accounts', 'mulehunter_accuracy', 'cyber_losses_2025'],
    domainIds: ['d1'],
  },
  {
    id: 'electoral_trust',
    term: 'Electoral Trust',
    termHi: 'इलेक्टोरल ट्रस्ट',
    shortDef: 'Non-profit corporate vehicle pooling donations for distribution to political parties.',
    fullDef:
      'Regulated under CBDT rules. Following the 2024 Electoral Bonds verdict, inflows jumped +214% from ₹1,218.36 cr (FY24) to ₹3,826 cr (FY25), ~82% going to the ruling party.',
    metricIds: ['electoral_bonds', 'electoral_trusts_fy25'],
    domainIds: ['d4'],
  },
];

export const GLOSSARY: GlossaryTerm[] = z.array(GlossaryTermSchema).parse(rawGlossary);

export const GLOSSARY_BY_ID: Record<string, GlossaryTerm> = Object.fromEntries(
  GLOSSARY.map((g) => [g.id, g])
);
