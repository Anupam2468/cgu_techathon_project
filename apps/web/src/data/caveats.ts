import { z } from 'zod';
import { CaveatSchema, type Caveat } from './schemas';

const rawCaveats: Caveat[] = [
  {
    id: 'cav_detection_vs_incidence',
    number: 1,
    title: 'Detection vs. Incidence Paradox',
    titleHi: 'पहचान बनाम वास्तविक घटना विरोधाभास',
    body: 'Sharp increases in GST fake ITC cases (+228% from FY24 to FY26) and CVC complaint receipts (70,584) reflect expanded AI/data-analytics sweeps and reporting channels, not necessarily an equivalent surge in underlying fraud incidence.',
    severity: 'high',
    metricIds: ['gst_itc_fy26', 'gst_itc_cases_fy26', 'cvc_2025'],
    sourceIds: ['dggi_gst_fy26', 'cbi_cvc_annual_2025'],
  },
  {
    id: 'cav_dbt_counterfactual',
    number: 2,
    title: 'Contested DBT Savings Attribution',
    titleHi: 'डीबीटी बचत का विवादित आकलन',
    body: 'Reported cumulative DBT savings (₹3.48 lakh cr to ₹5.14 lakh cr) rely on departmental counterfactual baselines for removed duplicate/ghost beneficiaries; independent audits note overlap with legitimate exclusions and pre-existing digitisation.',
    severity: 'high',
    metricIds: ['dbt_savings', 'dbt_moved'],
    sourceIds: ['dbt_bharat_2025'],
  },
  {
    id: 'cav_ed_denominator',
    number: 3,
    title: 'ED/PMLA Multi-Year Funnel Denominator Gap',
    titleHi: 'ईडी/पीएमएलए फ़नल अवधि अंतराल',
    body: 'Comparing 56 PMLA convictions against 8,851 registered ECIRs or 2/193 politician convictions conflates multi-year judicial timelines (5–10 years to trial completion) with active investigations where prosecution complaints are still sub judice.',
    severity: 'high',
    metricIds: ['ed_ecirs', 'ed_convictions', 'ed_politician_convictions'],
    sourceIds: ['ed_parliament_2025'],
  },
  {
    id: 'cav_acb_trap_bias',
    number: 4,
    title: 'State ACB Trap Bias & Non-Comparable Denominators',
    titleHi: 'राज्य एसीबी ट्रैप पूर्वाग्रह और असमान आधार',
    body: '69.0% of State ACB registrations (2,796 of 4,053) are complainant-initiated trap cases targeting frontline staff rather than systemic procurement or DA networks. Wide conviction gaps (Maharashtra 7.1% vs Uttarakhand 85.7%) reflect differing charge-sheet standards.',
    severity: 'medium',
    metricIds: ['state_acb_cases', 'state_acb_trap_pct', 'state_acb_mh_conv'],
    sourceIds: ['ncrb_acb_2023'],
  },
  {
    id: 'cav_bank_fraud_legacy',
    number: 5,
    title: 'Bank Fraud Legacy Reclassification Effect',
    titleHi: 'बैंक धोखाधड़ी में पुराने मामलों का पुनर्वर्गीकरण',
    body: 'FY26 bank fraud value (₹48,021 cr) is heavily driven by ₹30,199 cr in legacy NPAs freshly classified or re-examined under Supreme Court due-process mandates; ex-legacy current frauds rose more modestly from ₹14,467 cr (FY25) to ₹17,822 cr (FY26).',
    severity: 'high',
    metricIds: ['bank_fraud_fy26', 'bank_fraud_legacy_fy26', 'bank_fraud_ex_legacy_fy26'],
    sourceIds: ['rbi_mulehunter_2025'],
  },
  {
    id: 'cav_ncrp_fir_gap',
    number: 6,
    title: 'NCRP Complaint-to-FIR Dark Figure (1.97%)',
    titleHi: 'एनसीआरपी शिकायत और एफआईआर के बीच भारी अंतर',
    body: 'Of 28.15 lakh NCRP cyber financial complaints in 2025 (₹22,495 cr lost), only 55,484 (1.97%) converted into formal FIRs—leaving ~98% outside traditional criminal prosecution records.',
    severity: 'high',
    metricIds: ['cyber_losses_2025', 'ncrp_complaints_2025', 'ncrp_firs_2025'],
    sourceIds: ['i4c_cyber_2025'],
  },
  {
    id: 'cav_perception_lag',
    number: 7,
    title: 'Perception & Recall Survey Lag',
    titleHi: 'धारणा और सर्वेक्षण डेटा की समय-सीमा',
    body: 'CPI (39/100) and WGI (-0.30) aggregate expert assessments that lag rapid digital rail rollouts, while LocalCircles/GCB household surveys rely on 12-month self-reported bribe recall across self-selected urban/semi-urban respondents.',
    severity: 'medium',
    metricIds: ['cpi_2025', 'wgi_control_corruption', 'bribery_land', 'gcb_bribery'],
    sourceIds: ['ti_cpi_2025', 'wb_wgi_2024', 'localcircles_gcb_2025'],
  },
  {
    id: 'cav_judicial_forensic_compounding',
    number: 8,
    title: 'Judicial & Forensic Vacancy Compounding',
    titleHi: 'न्यायिक और फोरेंसिक रिक्तियों का संचयी प्रभाव',
    body: 'Low conviction throughput in CBI (7,229 pending trials, 409 >20 yrs) and ACB courts stems jointly from 26.3% HC / 18.7% district judge vacancies, ~50% forensic lab staff shortages, and delayed prosecution sanctions—not investigative quality alone.',
    severity: 'medium',
    metricIds: ['court_backlog', 'vacancies_hc', 'vacancies_forensic', 'cbi_pending_trials'],
    sourceIds: ['njdg_law_2025', 'cbi_cvc_annual_2025'],
  },
];

export const CAVEATS: Caveat[] = z.array(CaveatSchema).parse(rawCaveats);

export const CAVEATS_BY_ID: Record<string, Caveat> = Object.fromEntries(
  CAVEATS.map((c) => [c.id, c])
);
