"""Structured Integrity Atlas evidence index for the SatyaSetu AI Analyst.

Contains verified metrics, 6 blueprint domains, and 8 mandatory analytical caveats
grounded in the India corruption & DPI integrity reports.
"""

from __future__ import annotations

from typing import Any

METRICS: dict[str, dict[str, Any]] = {
    "cpi_2025": {
        "id": "cpi_2025",
        "label": "Transparency International CPI 2025 (India)",
        "value": "39 / 100",
        "numeric_value": 39,
        "unit": "SCORE",
        "as_of": "Feb 2026 (CPI 2025 release)",
        "details": (
            "India scored 39/100 (Rank 91/182), below the global average of 42 and its 2018 peak of 41. "
            "World Bank WGI Control of Corruption stands at -0.30."
        ),
        "domain_ids": [1, 3, 4, 5],
        "caveat_ids": [1],
        "source": "Transparency International CPI 2025 (Feb 2026); World Bank WGI",
    },
    "gst_itc_fy26": {
        "id": "gst_itc_fy26",
        "label": "Fake GST Input Tax Credit (ITC) Detected (FY26)",
        "value": "₹74,782 cr across 30,162 cases",
        "numeric_value": 74782,
        "unit": "INR_CR",
        "as_of": "FY 2025-26",
        "details": (
            "Fake GST ITC detections climbed from ₹36,373 cr (9,190 cases, FY24) and "
            "₹58,773 cr (15,283 cases, FY25) to ₹74,782 cr (30,162 cases, FY26) — "
            "+228% in cases and +106% in value over two years."
        ),
        "domain_ids": [1, 2],
        "caveat_ids": [2],
        "source": "Ministry of Finance Rajya Sabha Reply (FY26 GST ITC data)",
    },
    "ed_pmla": {
        "id": "ed_pmla",
        "label": "Enforcement Directorate (ED) PMLA Enforcement Funnel",
        "value": "0.68% trial completion (60 / 8,851 ECIRs)",
        "numeric_value": 0.68,
        "unit": "PERCENT",
        "as_of": "2025-26 disclosures",
        "details": (
            "Funnel attrition: 8,851 ECIRs -> 2,396 prosecution complaints -> 466 charges framed -> "
            "60 trials completed (0.68%) -> 56 convictions. Only 2 of 193 politician cases ended in conviction."
        ),
        "domain_ids": [4],
        "caveat_ids": [4, 5],
        "source": "Parliamentary disclosures & ED PMLA status data",
    },
    "lokpal": {
        "id": "lokpal",
        "label": "Lokpal Complaint-to-Sanction Funnel",
        "value": "0.04% prosecution sanction (7 / 17,523)",
        "numeric_value": 0.04,
        "unit": "PERCENT",
        "as_of": "2025-26 disclosures",
        "details": (
            "Out of 17,523 complaints received, 7,040 were disposed/screened, 40 proceeded to "
            "inquiry/investigation, and only 7 received prosecution sanction (0.04%)."
        ),
        "domain_ids": [4, 5],
        "caveat_ids": [4],
        "source": "Lokpal of India Annual / Parliamentary disclosures",
    },
    "court_backlog": {
        "id": "court_backlog",
        "label": "National Court Case Backlog & Judicial Capacity",
        "value": "5.93 cr pending cases (15.1 judges/million)",
        "numeric_value": 5.93,
        "unit": "COUNT",
        "as_of": "2025-26",
        "details": (
            "5.93 crore cases pending nationally with 15.1 judges per million population (benchmark: 50/M). "
            "Vacancies: High Courts 26.3%, District Courts 18.7%, Forensic labs ~50%, CBI 14.9%."
        ),
        "domain_ids": [4],
        "caveat_ids": [4, 5],
        "source": "NJDG, Department of Justice & Law Commission benchmarks",
    },
    "ftsc_150_5yr_blueprint": {
        "id": "ftsc_150_5yr_blueprint",
        "label": "150 Fast-Track Special Courts (FTSCs) 5-Year Blueprint",
        "value": "₹668.5 cr over 5 years (₹0.891 cr/court-yr)",
        "numeric_value": 668.5,
        "unit": "INR_CR",
        "as_of": "2026-31 Blueprint",
        "details": (
            "Funding 150 dedicated anti-corruption FTSCs at the Cabinet unit benchmark of ₹0.891 cr per "
            "court-year costs ₹668.5 cr over 5 years — just 0.89% of a single year's FY26 fake GST ITC (₹74,782 cr)."
        ),
        "domain_ids": [4],
        "caveat_ids": [8],
        "source": "Union Cabinet FTSC Costing & SatyaSetu 2026-31 Blueprint",
    },
    "dbt_moved": {
        "id": "dbt_moved",
        "label": "Direct Benefit Transfer (DBT) Cumulative Volume & Savings",
        "value": "₹54.45L cr moved (₹3.48–5.14L cr contested savings)",
        "numeric_value": 5445000,
        "unit": "INR_CR",
        "as_of": "2025-26",
        "details": (
            "India moved ₹54.45 lakh crore via DBT alongside ₹314L cr annual UPI and ₹20L cr cumulative GeM GMV "
            "(₹68,000 cr/yr estimated GeM savings at 13.6% per IIT Delhi). DBT savings estimates are contested."
        ),
        "domain_ids": [1, 2, 3],
        "caveat_ids": [3],
        "source": "DBT Bharat Mission; IIT Delhi GeM study; NPCI",
    },
    "cyber_losses_2025": {
        "id": "cyber_losses_2025",
        "label": "Cyber Fraud Losses & NCRP Conversion (2025)",
        "value": "₹22,495 cr lost (1.97% FIR rate)",
        "numeric_value": 22495,
        "unit": "INR_CR",
        "as_of": "2025",
        "details": (
            "Citizens reported ₹22,495 cr lost across 28.15 lakh NCRP complaints, yielding 55,484 FIRs (1.97%). "
            "26.5 lakh mule accounts flagged; RBI MuleHunter achieves 85%+ detection accuracy."
        ),
        "domain_ids": [2],
        "caveat_ids": [2],
        "source": "I4C / NCRP & RBI MuleHunter disclosures",
    },
    "bribery_land": {
        "id": "bribery_land",
        "label": "Household Bribery in Land & Inheritance Services",
        "value": "73% land-office bribery; 58% inheritance bribery",
        "numeric_value": 73,
        "unit": "PERCENT",
        "as_of": "2026",
        "details": (
            "73% of surveyed households faced bribes at land offices and 58% during inheritance/mutation "
            "(up from 52% in 2022). While 99.8% RoRs are computerised, only 17/36 states/UTs have auto-mutation."
        ),
        "domain_ids": [3],
        "caveat_ids": [6],
        "source": "LocalCircles / Moneylife (2026); DoLR DILRMP 3.0",
    },
    "state_acb": {
        "id": "state_acb",
        "label": "State Anti-Corruption Bureau (ACB) Case Mix & Conviction",
        "value": "4,053 cases (69.0% traps; Odisha 65% conv / 80% DA)",
        "numeric_value": 4053,
        "unit": "COUNT",
        "as_of": "NCRB / State Vigilance",
        "details": (
            "4,053 state ACB cases: 69.0% traps (2,796), 14.3% misconduct (579), 10.3% DA (418), 6.4% other. "
            "Maharashtra leads volume (721 cases, 7.1% conv); Odisha Vigilance achieves 65.0% overall and 80% DA conviction."
        ),
        "domain_ids": [4],
        "caveat_ids": [5],
        "source": "NCRB Crime in India & Odisha Vigilance 4M disclosures",
    },
    "electoral_trusts_fy25": {
        "id": "electoral_trusts_fy25",
        "label": "Electoral Trust Contributions (FY25)",
        "value": "₹3,826 cr (+214% YoY; ~82% to ruling party)",
        "numeric_value": 3826,
        "unit": "INR_CR",
        "as_of": "FY 2024-25",
        "details": (
            "Following the ₹16,518 cr Electoral Bonds era, Electoral Trust donations jumped 214% from "
            "₹1,218.36 cr (FY24) to ₹3,826 cr (FY25). 46% of Lok Sabha MPs (251/543) and 47% of ministers (302/643) carry criminal cases."
        ),
        "domain_ids": [5],
        "caveat_ids": [1],
        "source": "ECI filings & ADR 2024-25 analyses",
    },
    "infra_overruns": {
        "id": "infra_overruns",
        "label": "Infrastructure Cost Overruns & Bridge Collapses",
        "value": "₹3,28,452 cr overruns; 170 bridge collapses (202 deaths)",
        "numeric_value": 328452,
        "unit": "INR_CR",
        "as_of": "2025-26",
        "details": (
            "Central project cost overruns total ₹3,28,452 cr alongside 170 recorded bridge collapses (202 deaths). "
            "PM-JAY unpaid dues reached ₹1.21L cr (2,003 hospitals de-empanelled); MGNREGA flagged ₹1,676.83 cr (14.5% recovered)."
        ),
        "domain_ids": [2, 6],
        "caveat_ids": [6],
        "source": "MoSPI Infrastructure Monitoring; CAG & media compilations",
    },
    "bank_fraud_fy26": {
        "id": "bank_fraud_fy26",
        "label": "Scheduled Commercial Bank Fraud Reported (FY26)",
        "value": "₹48,021 cr (₹30,199 cr legacy + ₹17,822 cr ex-legacy)",
        "numeric_value": 48021,
        "unit": "INR_CR",
        "as_of": "FY 2025-26",
        "details": (
            "FY26 reported bank fraud rose to ₹48,021 cr from FY25 (₹18,336 cr legacy + ₹14,467 cr ex-legacy) "
            "largely due to post-Supreme Court natural-justice reclassification of legacy NPAs."
        ),
        "domain_ids": [2, 4],
        "caveat_ids": [7],
        "source": "RBI Annual Report / Financial Stability disclosures",
    },
    "rti_transparency": {
        "id": "rti_transparency",
        "label": "RTI Appeal Backlog & Whistleblower Vulnerability",
        "value": "3,85,716 pending RTI appeals; 107 activists killed",
        "numeric_value": 385716,
        "unit": "COUNT",
        "as_of": "Oct 2026",
        "details": (
            "Information commissions hold 3,85,716 pending appeals/complaints; 107 RTI activists have been killed "
            "while the Whistle Blowers Protection Act 2014 remains unnotified."
        ),
        "domain_ids": [5],
        "caveat_ids": [6],
        "source": "SNS RTI Report Card (Oct 2026) & CHRI",
    },
}

DOMAINS: dict[int, dict[str, Any]] = {
    1: {
        "id": 1,
        "name": "Pre-Portal Procurement & Beneficial Ownership",
        "summary": (
            "Stops off-portal bid-rigging cartels (such as the CCI-sanctioned HP India & 16 resellers case) "
            "before awards are signed using a BRIAS-India collusion graph over GeM/OCDS v1.1.5, MCA21 V3, and GSTN."
        ),
        "key_reforms": [
            "Deploy BRIAS-India GNN pre-award collusion radar on GeM & state e-procurement portals",
            "Mandate OCDS v1.1.5 open contracting + MCA21 V3 beneficial ownership disclosure",
            "Automated CCI antitrust alert escalation for scores >85",
        ],
        "target_impact": "Protects ₹68,000 cr/yr IIT Delhi-verified GeM savings and targets ₹74,782 cr fake GST ITC rings.",
        "metric_ids": ["gst_itc_fy26", "dbt_moved", "cpi_2025"],
    },
    2: {
        "id": 2,
        "name": "Zero-Trust Welfare, Tax & Health Rails",
        "summary": (
            "Hardens live DPI portals against insider credential abuse and overnight batch overrides (e.g., 6,239 "
            "ghost PM-JAY claims in UP) with CERT-In CISG-2025-02 hardware MFA and velocity locks."
        ),
        "key_reforms": [
            "Enforce CERT-In CISG-2025-02 hardware MFA and dual-key sign-off for admin overrides",
            "Deploy night-batch velocity locks and Isolation Forest anomaly blocks on PM-JAY / GSTN",
            "Integrate RBI MuleHunter (85%+ accuracy) with NCRP to stem ₹22,495 cr cyber losses",
        ],
        "target_impact": "Cuts ghost claims, fake ITC pass-throughs, and improves the 1.97% NCRP FIR conversion rate.",
        "metric_ids": ["gst_itc_fy26", "cyber_losses_2025", "bank_fraud_fy26"],
    },
    3: {
        "id": 3,
        "name": "Citizen-Facing Land & Service Delivery",
        "summary": (
            "Closes analog seams in land registration and municipal services where 73% of families face land-office "
            "bribes and 58% face inheritance bribes despite 99.8% RoR computerisation."
        ),
        "key_reforms": [
            "Roll out Estonia-style DigiLocker 'Mera Data Tracker' logging every official view/edit of citizen records",
            "Mandate DILRMP 3.0 ULPIN + automated mutation across the remaining 19 states/UTs",
            "Enforce RTPS 2.0 SLA timers with automated deemed approvals",
        ],
        "target_impact": "Directly targets 73% land bribery and 58% inheritance bribery for 1.4B citizens.",
        "metric_ids": ["bribery_land", "dbt_moved", "cpi_2025"],
    },
    4: {
        "id": 4,
        "name": "Enforcement Funnel & Specialised Courts",
        "summary": (
            "Unclogs the broken prosecution pipeline (0.68% ED PMLA trial completion, 0.04% Lokpal sanction, "
            "5.93 cr court backlog) through dedicated Fast-Track Special Courts and vacancy elimination."
        ),
        "key_reforms": [
            "Establish 150 dedicated anti-corruption FTSCs (₹668.5 cr / 5 yrs; ₹0.891 cr per court-year)",
            "Fill 26.3% HC, 18.7% District Court, ~50% forensic lab, and 14.9% CBI vacancies",
            "Scale Odisha Vigilance '4M' model (65.0% overall & 80% DA conviction) beyond trap-heavy ACB mixes",
        ],
        "target_impact": "Shifts enforcement from 0.68% trial completion to swift deterrence at 0.89% of annual fake GST ITC.",
        "metric_ids": ["ed_pmla", "lokpal", "court_backlog", "ftsc_150_5yr_blueprint", "state_acb"],
    },
    5: {
        "id": 5,
        "name": "Whistleblower Protection, RTI & Political Finance",
        "summary": (
            "Protects tipsters and transparency advocates (107 RTI killings, 3,85,716 RTI backlog) while shedding "
            "light on opaque political finance (₹3,826 cr electoral trusts, +214% YoY)."
        ),
        "key_reforms": [
            "Operationalise Crypto-Proxy UIDAI whistleblower escrow (unlockable only by High Court order)",
            "Notify rules for the Whistle Blowers Protection Act 2014 and fill Information Commission vacancies",
            "Mandate real-time machine-readable disclosure of electoral trusts and beneficial donors",
        ],
        "target_impact": "Safeguards whistleblowers and strengthens democratic accountability.",
        "metric_ids": ["rti_transparency", "electoral_trusts_fy25", "lokpal", "cpi_2025"],
    },
    6: {
        "id": 6,
        "name": "Sub-National & Infrastructure Integrity",
        "summary": (
            "Links fiscal transfers to municipal & public-works audit compliance to curb ₹3,28,452 cr infrastructure "
            "cost overruns and 170 bridge collapses (202 deaths)."
        ),
        "key_reforms": [
            "Condition 16th Finance Commission ULB grants (₹3.56L cr) on OCDS publishing & RTPS SLA compliance",
            "Embed geo-tagged milestone verification and continuous CAG-style telemetry on public works",
            "Publish CVC / state ACB action-taken dashboards across PSBs, Railways, and ULBs",
        ],
        "target_impact": "Part of the ₹45,043 cr 5-year institutional package targeting ₹2.9L cr+/yr fiscal upside and CPI ≥55 by 2031.",
        "metric_ids": ["infra_overruns", "cpi_2025"],
    },
}

CAVEATS: list[dict[str, Any]] = [
    {
        "id": 1,
        "title": "Perception vs. Direct Incidence Gap",
        "summary": (
            "Transparency International's CPI (39/100, rank 91/182) and World Bank WGI (-0.30) measure expert "
            "and business perceptions rather than direct household bribery counts; global rank shifts also depend "
            "on peer countries' scores."
        ),
        "applies_to": ["cpi_2025"],
    },
    {
        "id": 2,
        "title": "Detection Volume vs. Underlying Prevalence",
        "summary": (
            "Higher FY26 fake GST ITC detections (₹74,782 cr, +228% cases) and 28.15L NCRP complaints (1.97% FIR "
            "rate) partly reflect expanded AI/analytics detection and reporting channels, not solely worsening fraud."
        ),
        "applies_to": ["gst_itc_fy26", "cyber_losses_2025"],
    },
    {
        "id": 3,
        "title": "Contested DBT Savings Counterfactual",
        "summary": (
            "Reported cumulative DBT savings (₹3.48–5.14L cr on ₹54.45L cr moved) rely on pre-DBT counterfactual "
            "baselines that independent economists contest for conflating price/eligibility changes with leakage."
        ),
        "applies_to": ["dbt_moved"],
    },
    {
        "id": 4,
        "title": "Multi-Year Funnel & Screening Denominators",
        "summary": (
            "ED PMLA trial completion (0.68%: 60/8,851) and Lokpal sanction rates (0.04%: 7/17,523) include "
            "ongoing multi-year investigations and jurisdictionally screened-out filings in the denominator."
        ),
        "applies_to": ["ed_pmla", "lokpal", "court_backlog"],
    },
    {
        "id": 5,
        "title": "Concluded-Trial Selection & Trap Bias",
        "summary": (
            "High concluded-trial conviction figures (CBI 71.71%, Odisha 65.0%) exclude 7,229 pending trials "
            "(409 >20 yrs) and reflect trap-heavy ACB dockets (69.0% traps vs. complex disproportionate-assets cases)."
        ),
        "applies_to": ["state_acb", "ed_pmla", "court_backlog"],
    },
    {
        "id": 6,
        "title": "Survey Sampling & Media-Compiled Event Counts",
        "summary": (
            "Citizen surveys like LocalCircles (73% land / 58% inheritance bribery) carry urban digital-user "
            "sampling skew, while media-compiled counts (170 bridge collapses, 107 RTI killings) may miss "
            "unreported rural incidents."
        ),
        "applies_to": ["bribery_land", "infra_overruns", "rti_transparency"],
    },
    {
        "id": 7,
        "title": "Legacy NPA Reclassification in Bank Fraud",
        "summary": (
            "FY26 reported bank fraud (₹48,021 cr) includes ₹30,199 cr of legacy accounts reclassified after "
            "Supreme Court natural-justice orders alongside ₹17,822 cr ex-legacy fraud; raw totals must be split."
        ),
        "applies_to": ["bank_fraud_fy26"],
    },
    {
        "id": 8,
        "title": "Modelled 2031 Targets vs. Cabinet Unit Costs",
        "summary": (
            "While the 150 FTSC unit cost (₹0.891 cr/court-yr; ₹668.5 cr over 5 yrs) derives from Cabinet norms, "
            "the 2031 CPI ≥55 target (+16 pts) and ₹2.9L cr+/yr fiscal upside (10x+ ROI on ₹45,043 cr) are "
            "modelled projections contingent on execution."
        ),
        "applies_to": ["ftsc_150_5yr_blueprint", "cpi_2025"],
    },
]


def lookup_metric(metric_id: str) -> dict[str, Any]:
    """Look up a verified SatyaSetu Integrity Atlas metric by its canonical ID.

    Args:
        metric_id: Canonical identifier such as 'cpi_2025', 'gst_itc_fy26', 'ed_pmla',
            'lokpal', 'court_backlog', or 'ftsc_150_5yr_blueprint'.

    Returns:
        A dictionary containing the metric's verified value, details, source, and
        applicable caveat IDs, or an error payload listing available metric IDs.
    """
    key = metric_id.strip().lower()
    if key in METRICS:
        metric = dict(METRICS[key])
        metric["caveats"] = [c for c in CAVEATS if c["id"] in metric.get("caveat_ids", [])]
        return metric
    return {
        "error": f"Unknown metric_id '{metric_id}'.",
        "available_metric_ids": sorted(METRICS.keys()),
    }


def lookup_domain(domain_id: int) -> dict[str, Any]:
    """Look up one of the 6 SatyaSetu Blueprint Domains by its integer ID (1-6).

    Args:
        domain_id: Integer domain number from 1 to 6.

    Returns:
        A dictionary describing the domain's problem scope, key reforms, expected
        impact, and linked canonical metrics.
    """
    if domain_id in DOMAINS:
        domain = dict(DOMAINS[domain_id])
        domain["metrics"] = [METRICS[m] for m in domain.get("metric_ids", []) if m in METRICS]
        return domain
    return {
        "error": f"Unknown domain_id '{domain_id}'. Valid domain IDs are 1 through 6.",
        "available_domains": {k: v["name"] for k, v in DOMAINS.items()},
    }


def list_caveats(topic: str = "") -> list[dict[str, Any]]:
    """List the 8 mandatory analytical caveats from the India corruption reports.

    Args:
        topic: Optional keyword filter (e.g., 'cpi', 'gst', 'ed', 'bank', 'ftsc').
            When empty, returns all 8 caveats.

    Returns:
        A list of caveat dictionaries with id, title, summary, and applies_to metric IDs.
    """
    needle = topic.strip().lower()
    if not needle:
        return [dict(c) for c in CAVEATS]
    matched = [
        dict(c)
        for c in CAVEATS
        if needle in c["title"].lower()
        or needle in c["summary"].lower()
        or any(needle in m.lower() for m in c["applies_to"])
    ]
    return matched if matched else [dict(c) for c in CAVEATS]


def find_relevant_evidence(
    question: str,
    metric_id: str | None = None,
    domain_id: int | None = None,
) -> dict[str, Any]:
    """Match a user question and optional IDs against canonical metrics, domains, and caveats."""
    matched_metric_ids: list[str] = []
    matched_domain_ids: list[int] = []

    if metric_id and metric_id.strip().lower() in METRICS:
        matched_metric_ids.append(metric_id.strip().lower())

    if domain_id is not None and domain_id in DOMAINS:
        matched_domain_ids.append(domain_id)
        for mid in DOMAINS[domain_id]["metric_ids"]:
            if mid not in matched_metric_ids:
                matched_metric_ids.append(mid)

    q_lower = question.lower()
    keyword_map: dict[str, list[str]] = {
        "cpi_2025": ["cpi", "perception", "rank", "91", "39", "wgi", "transparency"],
        "gst_itc_fy26": ["gst", "itc", "tax", "74,782", "74782", "fake", "invoice"],
        "ed_pmla": ["ed", "pmla", "0.68", "ecir", "enforcement directorate", "politician"],
        "lokpal": ["lokpal", "0.04", "sanction", "17,523", "ombudsman"],
        "court_backlog": ["court", "backlog", "5.93", "judge", "vacanc", "forensic", "cbi"],
        "ftsc_150_5yr_blueprint": ["ftsc", "fast-track", "fast track", "150", "668.5", "0.891"],
        "dbt_moved": ["dbt", "54.45", "gem", "68,000", "upi", "3.48"],
        "cyber_losses_2025": ["cyber", "ncrp", "22,495", "mule", "1.97"],
        "bribery_land": ["land", "inheritance", "73%", "58%", "mutation", "dilrmp", "ror"],
        "state_acb": ["acb", "trap", "odisha", "vigilance", "maharashtra", "4,053"],
        "electoral_trusts_fy25": ["electoral", "bond", "trust", "3,826", "criminal mp", "minister"],
        "infra_overruns": ["infra", "bridge", "overrun", "3,28,452", "pm-jay", "mgnrega"],
        "bank_fraud_fy26": ["bank", "48,021", "legacy", "npa", "rbi"],
        "rti_transparency": ["rti", "whistleblower", "3,85,716", "107"],
    }
    for mid, keywords in keyword_map.items():
        if any(kw in q_lower for kw in keywords) and mid not in matched_metric_ids:
            matched_metric_ids.append(mid)

    domain_keywords: dict[int, list[str]] = {
        1: ["procurement", "gem", "brias", "cartel", "tender", "ocds", "gst"],
        2: ["zero-trust", "mfa", "override", "pm-jay", "cyber", "mule", "gstn"],
        3: ["land", "mutation", "digilocker", "mera data", "rtps", "inheritance"],
        4: ["ed", "lokpal", "court", "ftsc", "backlog", "acb", "cbi", "conviction"],
        5: ["whistleblower", "rti", "electoral", "political", "escrow"],
        6: ["infra", "bridge", "ulb", "16th", "finance commission", "cag", "overrun"],
    }
    for did, keywords in domain_keywords.items():
        if any(kw in q_lower for kw in keywords) and did not in matched_domain_ids:
            matched_domain_ids.append(did)

    if not matched_metric_ids:
        matched_metric_ids = ["cpi_2025", "gst_itc_fy26", "ed_pmla", "court_backlog"]
    if not matched_domain_ids:
        for mid in matched_metric_ids:
            for did in METRICS[mid]["domain_ids"]:
                if did not in matched_domain_ids:
                    matched_domain_ids.append(did)

    metrics = [METRICS[mid] for mid in matched_metric_ids[:6]]
    domains = [DOMAINS[did] for did in matched_domain_ids[:4]]

    caveat_ids: list[int] = []
    for m in metrics:
        for cid in m.get("caveat_ids", []):
            if cid not in caveat_ids:
                caveat_ids.append(cid)
    if not caveat_ids:
        caveat_ids = [1, 8]
    caveats = [c for c in CAVEATS if c["id"] in caveat_ids]

    return {
        "metrics": metrics,
        "domains": domains,
        "caveats": caveats,
        "matched_metric_ids": [m["id"] for m in metrics],
        "matched_domain_ids": [d["id"] for d in domains],
    }


def synthesize_deterministic_answer(question: str, evidence: dict[str, Any]) -> str:
    """Build a deterministic, tool-grounded citation answer when Ollama is unavailable."""
    metrics = evidence["metrics"]
    domains = evidence["domains"]
    caveats = evidence["caveats"]

    lines: list[str] = [
        f"Evidence Brief for: \"{question.strip()}\"",
        "",
        "Verified Report Figures:",
    ]
    for m in metrics:
        lines.append(f"- {m['label']} [{m['id']}]: {m['value']} ({m['as_of']}). {m['details']} [Source: {m['source']}]")

    if domains:
        lines.append("")
        lines.append("Applicable Blueprint Domains:")
        for d in domains:
            reforms = "; ".join(d["key_reforms"][:2])
            lines.append(f"- Domain {d['id']} ({d['name']}): {d['summary']} Key levers: {reforms}.")

    if caveats:
        lines.append("")
        lines.append("Mandatory Analytical Caveats:")
        for c in caveats:
            lines.append(f"- Caveat #{c['id']} ({c['title']}): {c['summary']}")

    return "\n".join(lines)
