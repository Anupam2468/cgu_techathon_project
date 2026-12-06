"""Generate the SatyaSetu Anti-Corruption Techkathon presentation from the official template.

Clones Anti-Corruption Template Techkathon.pptx 1-to-1 so all slide masters,
navy/gold palette, Playfair Display + Inter typography, icons, borders, and
all 3 official logos (CGU Odisha, NSS, CSE Society) are preserved identically.
"""

from __future__ import annotations

import os
import zipfile
from pathlib import Path
from typing import Iterable, Optional, Sequence, Tuple

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

REPO_DIR = Path(__file__).resolve().parent
DEFAULT_TEMPLATE = Path(
    r"C:\Users\anupa\.gemini\antigravity\brain\3722b09d-dd4e-4666-90ab-3ab1c9499308\.user_uploaded\media_1796559102794_87c40c97.pptx"
)
OUTPUT_PPTX = REPO_DIR / "SatyaSetu_AntiCorruption_Techkathon.pptx"
LOGOS_DIR = REPO_DIR / "assets" / "logos"

# Run specification: (text, font_name, font_size_pt, hex_color, bold)
RunSpec = Tuple[str, str, float, str, bool]
# Paragraph specification: (runs, space_after_pt, alignment)
ParaSpec = Tuple[Sequence[RunSpec], Optional[float], Optional[PP_ALIGN]]


def extract_template_logos(template_path: Path, out_dir: Path) -> None:
    """Extract the 3 official logos (plus cover hex backdrop) from the template zip."""
    out_dir.mkdir(parents=True, exist_ok=True)
    mapping = {
        "ppt/media/image1.png": "nss_logo.png",
        "ppt/media/image2.png": "cse_hex_backdrop.png",
        "ppt/media/image3.png": "cse_society_logo.png",
        "ppt/media/image4.png": "cgu_odisha_logo.png",
    }
    with zipfile.ZipFile(template_path, "r") as zf:
        for src_name, dst_name in mapping.items():
            if src_name in zf.namelist():
                (out_dir / dst_name).write_bytes(zf.read(src_name))


def assert_shape_text(shape, expected_substr: str, label: str) -> None:
    """Verify shape carries the expected template placeholder before mutating."""
    actual = shape.text_frame.text if shape.has_text_frame else ""
    if expected_substr not in actual:
        raise AssertionError(
            f"Shape mismatch for {label}: expected {expected_substr!r} in {actual!r}"
        )


def set_text(
    shape,
    paragraphs: Sequence[ParaSpec],
    *,
    expected: Optional[str] = None,
    label: str = "",
    left: Optional[float] = None,
    top: Optional[float] = None,
    width: Optional[float] = None,
    height: Optional[float] = None,
    word_wrap: bool = True,
    vertical_anchor: Optional[MSO_ANCHOR] = None,
) -> None:
    """Replace text inside a shape while explicitly setting font, color, size, and bounds."""
    if expected is not None:
        assert_shape_text(shape, expected, label or shape.name)

    if left is not None:
        shape.left = Inches(left)
    if top is not None:
        shape.top = Inches(top)
    if width is not None:
        shape.width = Inches(width)
    if height is not None:
        shape.height = Inches(height)

    tf = shape.text_frame
    tf.word_wrap = word_wrap
    if vertical_anchor is not None:
        tf.vertical_anchor = vertical_anchor

    # Remove extra paragraphs beyond the first, then clear the first paragraph
    while len(tf.paragraphs) > 1:
        p_el = tf.paragraphs[-1]._p
        p_el.getparent().remove(p_el)

    for idx, (runs, space_after_pt, align) in enumerate(paragraphs):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        if idx == 0:
            for r in list(p.runs):
                r._r.getparent().remove(r._r)
        if align is not None:
            p.alignment = align
        if space_after_pt is not None:
            p.space_after = Pt(space_after_pt)

        for text, font_name, font_size_pt, hex_color, bold in runs:
            run = p.add_run()
            run.text = text
            run.font.name = font_name
            run.font.size = Pt(font_size_pt)
            run.font.bold = bold
            run.font.color.rgb = RGBColor.from_string(hex_color.lstrip("#"))


def simple_para(
    text: str,
    font_name: str,
    size_pt: float,
    hex_color: str = "000000",
    bold: bool = False,
    space_after_pt: Optional[float] = None,
    align: Optional[PP_ALIGN] = PP_ALIGN.LEFT,
) -> ParaSpec:
    """Convenience builder for a single-run paragraph."""
    return ([(text, font_name, size_pt, hex_color, bold)], space_after_pt, align)


def set_notes(slide, notes_text: str) -> None:
    """Attach presenter speaker notes to a slide."""
    notes_slide = slide.notes_slide
    notes_slide.notes_text_frame.text = notes_text.strip()


def build_presentation(template_path: Path, output_path: Path) -> None:
    """Populate all 10 slides of the Techkathon template for SatyaSetu (Team CivicShield)."""
    prs = Presentation(str(template_path))
    assert len(prs.slides) == 10, f"Expected 10 slides, found {len(prs.slides)}"

    # -------------------------------------------------------------------------
    # SLIDE 1: Cover
    # -------------------------------------------------------------------------
    s1 = prs.slides[0]
    set_text(
        s1.shapes[6],
        [simple_para("SatyaSetu", "Playfair Display Bold", 90.0, "FFFFFF", True)],
        expected="[Project Name]",
        label="Slide 1 Project Name",
        width=11.50,
    )
    set_text(
        s1.shapes[7],
        [
            simple_para(
                "AI-powered Zero-Trust Integrity Layer exposing pre-portal procurement cartels, "
                "blocking insider overrides, and turning 1.4B citizens into real-time DPI auditors.",
                "Inter",
                27.0,
                "D2D0CE",
                False,
            )
        ],
        expected="[One-line pitch",
        label="Slide 1 Pitch",
        top=5.20,
        width=15.50,
        height=1.40,
    )
    set_text(
        s1.shapes[9],
        [simple_para("CivicShield", "Inter Bold", 24.0, "FFFFFF", True)],
        expected="[Team Name]",
        label="Slide 1 Team Name",
        width=2.80,
    )
    set_text(
        s1.shapes[11],
        [simple_para("Hardening India's DPI", "Inter Bold", 22.0, "FFFFFF", True)],
        expected="[ID or Title]",
        label="Slide 1 Problem Statement",
        width=4.40,
    )
    s1.shapes[12].left = Inches(8.80)
    set_text(
        s1.shapes[13],
        [simple_para("06 December 2026", "Inter Bold", 22.0, "FFFFFF", True)],
        expected="[DD Month 2026]",
        label="Slide 1 Date",
        left=8.80,
        width=4.20,
    )
    set_notes(
        s1,
        "Good evening judges. We are Team CivicShield from C. V. Raman Global University, Odisha. "
        "Our solution, SatyaSetu, is an AI-powered Zero-Trust Integrity Layer built directly on India's "
        "Digital Public Infrastructure to stop pre-portal procurement cartels, block insider overrides, "
        "and turn 1.4 billion citizens into real-time auditors.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 2: 01 · Team Members
    # -------------------------------------------------------------------------
    s2 = prs.slides[1]
    set_text(
        s2.shapes[3],
        [
            simple_para(
                "Team CivicShield · C. V. Raman Global University (CGU), Odisha · Combining AI graph "
                "analytics, zero-trust security, and public-policy design to seal India's DPI corruption gaps.",
                "Inter",
                25.0,
                "000000",
                False,
            )
        ],
        expected="[Team name",
        label="Slide 2 Team Intro",
        top=3.15,
        width=17.85,
        height=1.30,
    )

    members = [
        (6, 7, 8, "AB", "AM", "Anupam Kumar Mandal", "2501020654", "Team Lead · AI & Graph Analytics"),
        (11, 12, 13, "CD", "RG", "Rounak Prasad Gupta", "2501020268", "Backend & Zero-Trust Security"),
        (16, 17, 18, "EF", "RK", "Rishika Kumari", "2501020258", "Policy Research & Civic UX"),
        (21, 22, 23, "GH", "VL", "Vivek Lekhak", "2501020385", "Cryptography, OCDS & Cloud"),
    ]
    for grp_idx, name_idx, role_idx, old_init, new_init, full_name, reg_no, role in members:
        badge_tb = s2.shapes[grp_idx].shapes[1]
        set_text(
            badge_tb,
            [simple_para(new_init, "Playfair Display Bold", 33.0, "0B1F3A", True, align=PP_ALIGN.CENTER)],
            expected=old_init,
            label=f"Slide 2 Badge {new_init}",
            vertical_anchor=MSO_ANCHOR.MIDDLE,
        )
        set_text(
            s2.shapes[name_idx],
            [simple_para(full_name, "Playfair Display Bold", 23.0, "000000", True)],
            expected="[Full Name]",
            label=f"Slide 2 Name {full_name}",
            top=6.78,
            width=3.35,
            height=0.72,
        )
        set_text(
            s2.shapes[role_idx],
            [
                simple_para(f"Reg. No. {reg_no}", "Inter Bold", 16.5, "395784", True, space_after_pt=3.0),
                simple_para(role, "Inter", 16.0, "000000", False),
            ],
            expected="[Role",
            label=f"Slide 2 Role {full_name}",
            top=7.55,
            width=3.35,
            height=0.80,
        )

    set_text(
        s2.shapes[24],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 2 Footer",
    )
    set_notes(
        s2,
        "Meet Team CivicShield from CGU Odisha: Anupam Kumar Mandal (2501020654) leading AI & Graph "
        "Analytics; Rounak Prasad Gupta (2501020268) architecting Backend & Zero-Trust Security; "
        "Rishika Kumari (2501020258) driving Policy Research & Civic UX; and Vivek Lekhak (2501020385) "
        "handling Cryptography, OCDS open-data feeds, and Cloud infrastructure.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 3: 02 · Problem Statement
    # -------------------------------------------------------------------------
    s3 = prs.slides[2]
    set_text(
        s3.shapes[3],
        [
            simple_para(
                "Despite ₹54.45L Cr in DBT and ₹20L Cr on GeM, India's CPI stays stuck at 39/100 "
                "(Rank 91/182) as corruption migrates into pre-portal cartels, insider overrides, and analog seams.",
                "Inter",
                26.0,
                "000000",
                False,
            )
        ],
        expected="[Describe the corruption problem",
        label="Slide 3 Summary",
        top=3.15,
        width=17.85,
        height=1.30,
    )
    set_text(
        s3.shapes[6],
        [
            simple_para(
                "Pre-portal GeM bid cartels (HP India & 16 resellers), ₹74,782 Cr fake GST ITC rings (FY26), "
                "overnight PM-JAY claim overrides (6,239 UP claims), and land offices (19 states/UTs lack auto-mutation).",
                "Inter",
                18.0,
                "000000",
                False,
            )
        ],
        expected="[The sector or process",
        label="Slide 3 Where It Happens",
        top=5.68,
        width=4.85,
        height=1.72,
    )
    set_text(
        s3.shapes[9],
        [
            simple_para(
                "73% of families face land-office bribes (58% on inheritance); citizens lost ₹22,495 Cr to "
                "cyber fraud (1.97% FIR rate); ₹3.28L Cr infra overruns & 170 bridge collapses (202 deaths).",
                "Inter",
                18.0,
                "000000",
                False,
            )
        ],
        expected="[Citizens, businesses or communities",
        label="Slide 3 Who Is Affected",
        top=5.68,
        width=4.85,
        height=1.72,
    )
    set_text(
        s3.shapes[12],
        [
            simple_para(
                "Unlogged admin overrides, opaque beneficial ownership, an unnotified Whistle Blowers Act "
                "2014 (107 RTI activists killed), and broken enforcement (0.68% ED trial completion; 0.04% Lokpal sanction).",
                "Inter",
                18.0,
                "000000",
                False,
            )
        ],
        expected="[The gap that lets it continue",
        label="Slide 3 Why It Persists",
        top=5.68,
        width=4.85,
        height=1.72,
    )
    set_text(
        s3.shapes[13],
        [
            simple_para(
                "Sources: Transparency International CPI 2025 (Feb 2026); CCI HP India Orders (July 2026); "
                "Rajya Sabha FY26 GST Reply; LocalCircles/Moneylife (2026); ED, Lokpal & CHRI disclosures.",
                "Inter",
                15.0,
                "333333",
                False,
            )
        ],
        expected="[Source for any figure",
        label="Slide 3 Source",
        top=8.00,
        width=17.85,
        height=0.60,
    )
    set_text(
        s3.shapes[18],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 3 Footer",
    )
    set_notes(
        s3,
        "India has digitized welfare and procurement at unmatched scale, yet Transparency International's "
        "CPI 2025 places India at 39/100 (Rank 91/182). Why? Corrupt actors adapted around digital rails: "
        "HP India and 16 resellers rigged 29 GeM tenders off-portal before bids were even submitted; "
        "fraudsters pushed 6,239 ghost PM-JAY claims overnight in UP via shared logins; and 19 states/UTs "
        "still lack auto-mutation, leaving 73% of families facing bribes at land offices. Meanwhile, only "
        "0.68% of ED PMLA cases reach trial completion and 0.04% of Lokpal complaints receive sanction.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 4: 03 · Proposed Solution
    # -------------------------------------------------------------------------
    s4 = prs.slides[3]
    set_text(
        s4.shapes[3],
        [
            simple_para(
                "SatyaSetu is a Zero-Trust DPI Integrity & AI Oversight platform that helps auditors, "
                "agencies, and citizens prevent pre-portal cartels, insider overrides, and frontline bribery before funds leak.",
                "Playfair Display",
                28.0,
                "000000",
                False,
            )
        ],
        expected="[Project Name] is a",
        label="Slide 4 Lead",
        top=3.18,
        width=7.85,
        height=2.50,
    )
    set_text(
        s4.shapes[4],
        [
            simple_para(
                "Unlike reactive post-scam raids, SatyaSetu embeds ex-ante cartel detection, hardware-bound "
                "audit logs, and citizen-visible tracking directly into India Stack APIs.",
                "Inter",
                20.0,
                "000000",
                False,
            )
        ],
        expected="[One line on what makes it different",
        label="Slide 4 Differentiator",
        top=5.95,
        width=7.85,
        height=1.60,
    )
    set_text(
        s4.shapes[6],
        [simple_para("BRIAS-India Procurement Cartel Radar", "Playfair Display Bold", 27.0, "000000", True)],
        expected="[Core feature one]",
        label="Slide 4 Feature 1 Title",
        top=3.20,
        width=8.05,
        height=0.45,
    )
    set_text(
        s4.shapes[7],
        [
            simple_para(
                "Cross-links GeM/OCDS tenders with MCA21 V3 & GSTN graphs to auto-flag sister-firm "
                "cover bids, selective MAFs, and shared-director cartels pre-award.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[What it does and how it improves transparency",
        label="Slide 4 Feature 1 Desc",
        top=3.66,
        width=8.05,
        height=0.95,
    )
    set_text(
        s4.shapes[9],
        [simple_para("Zero-Trust Shield & Mera Data Tracker", "Playfair Display Bold", 27.0, "000000", True)],
        expected="[Core feature two]",
        label="Slide 4 Feature 2 Title",
        top=4.78,
        width=8.05,
        height=0.45,
    )
    set_text(
        s4.shapes[10],
        [
            simple_para(
                "Enforces CERT-In hardware MFA, blocks overnight batch overrides via velocity locks, "
                "and logs every official record edit directly inside DigiLocker.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[What it does and how it protects people",
        label="Slide 4 Feature 2 Desc",
        top=5.24,
        width=8.05,
        height=0.95,
    )
    set_text(
        s4.shapes[12],
        [simple_para("Crypto-Proxy Whistleblower & RTPS 2.0", "Playfair Display Bold", 27.0, "000000", True)],
        expected="[Core feature three]",
        label="Slide 4 Feature 3 Title",
        top=6.36,
        width=8.05,
        height=0.45,
    )
    set_text(
        s4.shapes[13],
        [
            simple_para(
                "Escrows UIDAI-verified tips cryptographically (hidden from local officers, unlockable "
                "only by High Court order) and triggers auto-deemed approvals on SLA breach.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[What it does and how it creates accountability",
        label="Slide 4 Feature 3 Desc",
        top=6.82,
        width=8.05,
        height=0.95,
    )
    set_text(
        s4.shapes[18],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 4 Footer",
    )
    set_notes(
        s4,
        "SatyaSetu addresses all three DPI bypass vectors through three integrated modules: "
        "(1) BRIAS-India, modeled on South Korea's KONEPS-BRIAS engine, flags pre-portal bid-rigging using "
        "MCA21 beneficial ownership and GSTN links before awards are signed; (2) Zero-Trust Shield enforces "
        "CERT-In hardware MFA with night-batch velocity locks and pairs it with Estonia-style 'Mera Data Tracker' "
        "inside DigiLocker; (3) Crypto-Proxy Whistleblower protects tipsters via encrypted UIDAI escrow while "
        "RTPS 2.0 automates deemed approvals upon SLA expiry.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 5: 04 · Technical Approach (strictly by shape index due to duplicate names)
    # -------------------------------------------------------------------------
    s5 = prs.slides[4]
    set_text(
        s5.shapes[5],
        [simple_para("GeM/OCDS tenders, MCA21 & GSTN graphs, portal access logs, encrypted citizen tips", "Inter Bold", 17.5, "000000", True)],
        expected="[Data, reports or tips",
        label="Slide 5 Input",
        top=4.05,
        width=2.76,
        height=1.65,
    )
    set_text(
        s5.shapes[9],
        [simple_para("Schema normalization, entity resolution, SHA-256 WORM ledger, UIDAI escrow vault", "Inter Bold", 17.5, "000000", True)],
        expected="[Cleaning, storing, verifying",
        label="Slide 5 Process",
        top=4.05,
        width=2.76,
        height=1.65,
    )
    set_text(
        s5.shapes[13],
        [simple_para("GNN cartel scoring (>85 BRIAS), temporal & night-override velocity locks", "Inter Bold", 17.0, "000000", True)],
        expected="[Rules, AI or analytics",
        label="Slide 5 Analyse",
        top=4.26,
        width=2.76,
        height=1.25,
    )
    set_text(
        s5.shapes[17],
        [simple_para("CCI antitrust alerts, DigiLocker Mera Data Tracker logs, auto-RTPS escalations", "Inter Bold", 17.5, "000000", True)],
        expected="[Alerts, dashboard, report",
        label="Slide 5 Output",
        top=4.05,
        width=2.76,
        height=1.65,
    )
    set_text(
        s5.shapes[20],
        [simple_para("Next.js + FastAPI · Neo4j Graph DB + PostgreSQL · PyTorch Geometric · WORM Ledger", "Inter Bold", 17.5, "000000", True)],
        expected="[Frontend",
        label="Slide 5 Tech Stack",
        top=6.90,
        width=4.90,
        height=1.20,
    )
    set_text(
        s5.shapes[23],
        [simple_para("GeM / OCDS v1.1.5 feeds, MCA21 V3, GSTN/ADVAIT, DILRMP ULPIN, ABDM NHCX, NCRP", "Inter Bold", 17.5, "000000", True)],
        expected="[Open data",
        label="Slide 5 Data Sources",
        top=6.90,
        width=4.90,
        height=1.20,
    )
    set_text(
        s5.shapes[26],
        [simple_para("CERT-In CISG-2025-02 hardware MFA, dual-key sign-off, High-Court-only UIDAI escrow", "Inter Bold", 17.5, "000000", True)],
        expected="[How you protect whistleblowers",
        label="Slide 5 Privacy & Security",
        top=6.90,
        width=4.90,
        height=1.20,
    )
    assert_shape_text(s5.shapes[33], "AI TOOLS USED", "Slide 5 AI Tools Label")
    s5.shapes[33].top = Inches(8.74)
    set_text(
        s5.shapes[34],
        [
            simple_para(
                "Gemini (policy RAG & audit briefs) · PyTorch GNN (collusion graphs) · "
                "Isolation Forest (override anomaly AI) · MuleHunter-compatible APIs",
                "Inter Bold",
                15.5,
                "000000",
                True,
            )
        ],
        expected="Mention the AI tools used",
        label="Slide 5 AI Tools Body",
        top=9.08,
        width=4.95,
        height=0.92,
    )
    set_text(
        s5.shapes[31],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 5 Footer",
    )
    set_notes(
        s5,
        "Our technical pipeline processes public procurement OCDS JSON feeds, MCA21 V3 corporate filings, "
        "and GSTN/ADVAIT metadata into a Neo4j entity-resolution graph. A PyTorch Graph Neural Network computes "
        "BRIAS-style collusion scores (>85 triggers CCI antitrust escalation), while an Isolation Forest model "
        "blocks off-hours batch claim overrides. Every official query or edit writes to an append-only SHA-256 "
        "WORM ledger mirrored directly to the citizen's DigiLocker 'Mera Data Tracker'.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 6: 05 · Feasibility & Viability
    # -------------------------------------------------------------------------
    s6 = prs.slides[5]
    set_text(
        s6.shapes[3],
        [
            simple_para(
                "Yes — built on live Indian APIs (GeM, MCA21 V3, DigiLocker, CERT-In standards) with "
                "asymmetric fiscal ROI where reform costs <1% of annual detected leakages.",
                "Inter",
                26.0,
                "000000",
                False,
            )
        ],
        expected="[Can it be built",
        label="Slide 6 Lead",
        top=3.16,
        width=17.85,
        height=0.95,
    )
    set_text(
        s6.shapes[6],
        [
            (
                [
                    ("Technical: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("Proven global models — Korea's BRIAS screens 300k tenders/day; Estonia's X-Road runs 2.2B logged exchanges/yr.", "Inter", 18.5, "000000", False),
                ],
                10.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Resources: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("4-member CGU team using open-source Neo4j, OCDS v1.1.5, and public sandbox APIs (GeM, DigiLocker, MCA21).", "Inter", 18.5, "000000", False),
                ],
                10.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Timeline: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("48-hr Techkathon MVP → 12-week state/ULB pilot (Odisha SUJOG/GeM) → 12-month Horizon-1 national API rollout.", "Inter", 18.5, "000000", False),
                ],
                0.0,
                PP_ALIGN.LEFT,
            ),
        ],
        expected="[Technical:",
        label="Slide 6 Feasibility",
        left=1.76,
        top=5.12,
        width=7.85,
        height=3.05,
    )
    set_text(
        s6.shapes[9],
        [
            (
                [
                    ("Adoption: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("Zero constitutional amendments; deployable via MeitY/CERT-In/GFR rules & 16th FC ₹3.56L Cr ULB grant incentives.", "Inter", 18.5, "000000", False),
                ],
                10.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Cost: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("DPI public-good model (~₹5–15 Cr/yr national ops) vs. ₹68,000 Cr/yr GeM savings & ₹74,782 Cr/yr fake GST ITC targeted.", "Inter", 18.5, "000000", False),
                ],
                10.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Legal & Ethical: ", "Inter Bold", 18.5, "0B1F3A", True),
                    ("DPDP-compliant (private citizen data shielded, public spend open); aligns with WBP Act 2014 & Competition Act 2023.", "Inter", 18.5, "000000", False),
                ],
                0.0,
                PP_ALIGN.LEFT,
            ),
        ],
        expected="[Adoption:",
        label="Slide 6 Viability",
        left=10.59,
        top=5.12,
        width=7.85,
        height=3.05,
    )
    set_text(
        s6.shapes[14],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 6 Footer",
    )
    set_notes(
        s6,
        "Feasibility is anchored in proven deployments: South Korea's BRIAS screens 300,000 KONEPS transactions "
        "daily, and Estonia's X-Road processes 2.2 billion citizen-logged exchanges annually. Crucially, "
        "Horizon-1 deployment requires zero constitutional amendments—it executes through existing CERT-In "
        "CISG-2025-02 rules, General Financial Rules, and 16th Finance Commission conditional ULB grants.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 7: 06 · Impact & Benefits
    # -------------------------------------------------------------------------
    s7 = prs.slides[6]
    set_text(
        s7.shapes[3],
        [
            simple_para(
                "Turning 1.4 billion citizens into real-time auditors while protecting tens of thousands "
                "of crores in public procurement and tax revenue.",
                "Inter",
                27.0,
                "000000",
                False,
            )
        ],
        expected="[Who benefits",
        label="Slide 7 Lead",
        top=3.15,
        width=17.85,
        height=1.25,
    )
    set_text(
        s7.shapes[6],
        [simple_para("1.4B", "Playfair Display Bold", 70.0, "D4AF37", True)],
        expected="[00%]",
        label="Slide 7 Citizens KPI",
        width=5.50,
    )
    set_text(
        s7.shapes[7],
        [
            simple_para(
                "Citizens empowered via DigiLocker 'Mera Data Tracker' & RTPS 2.0, targeting 73% "
                "land-office & 58% inheritance bribery.",
                "Inter",
                19.5,
                "000000",
                False,
            )
        ],
        expected="[What improves for ordinary people",
        label="Slide 7 Citizens Desc",
        top=7.00,
        width=5.55,
        height=1.35,
    )
    set_text(
        s7.shapes[10],
        [simple_para("₹68K Cr", "Playfair Display Bold", 70.0, "D4AF37", True)],
        expected="[0x]",
        label="Slide 7 Government KPI",
        width=5.50,
    )
    set_text(
        s7.shapes[11],
        [
            simple_para(
                "Annual GeM price savings protected (13.6% of ₹5L Cr GMV), plus AI graph defense on "
                "₹74,782 Cr/yr fake GST ITC.",
                "Inter",
                19.5,
                "000000",
                False,
            )
        ],
        expected="[What improves for officials",
        label="Slide 7 Government Desc",
        top=7.00,
        width=5.55,
        height=1.35,
    )
    set_text(
        s7.shapes[14],
        [simple_para("+16 pts", "Playfair Display Bold", 70.0, "D4AF37", True)],
        expected="[00k]",
        label="Slide 7 Society KPI",
        width=5.50,
    )
    set_text(
        s7.shapes[15],
        [
            simple_para(
                "Target CPI jump (39 → ≥55 by 2031, est.) backed by 10x+ ROI: ₹45,043 Cr 5-yr reform "
                "vs. ₹2.9L Cr+/yr targeted upside.",
                "Inter",
                19.5,
                "000000",
                False,
            )
        ],
        expected="[What improves for the wider public",
        label="Slide 7 Society Desc",
        top=7.00,
        width=5.55,
        height=1.35,
    )
    set_text(
        s7.shapes[16],
        [
            simple_para(
                "Sources: IIT Delhi GeM study (13.6% on ₹5L Cr GMV); Rajya Sabha FY26 GST reply; "
                "LocalCircles 2026; Blueprint 2026–31. Note: +16 CPI & 10x+ ROI are 5-year modeled targets.",
                "Inter",
                15.0,
                "333333",
                False,
            )
        ],
        expected="[Source or assumption",
        label="Slide 7 Footnote",
        top=8.65,
        width=17.85,
        height=0.70,
    )
    set_text(
        s7.shapes[21],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 7 Footer",
    )
    set_notes(
        s7,
        "Our impact spans three tiers: for 1.4 billion citizens, Mera Data Tracker and RTPS 2.0 directly "
        "attack the 73% land-office and 58% inheritance bribery burden. For Government, protecting GeM's "
        "13.6% IIT Delhi-verified savings protects ~₹68,000 crore per year while targeting ₹74,782 crore in "
        "annual fake GST ITC. For Society, coupling DPI hardening with the 5-year institutional package "
        "(₹45,043 crore) delivers over 10x ROI and targets lifting India's CPI from 39 to 55+ by 2031.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 8: 07 · Research & References
    # -------------------------------------------------------------------------
    s8 = prs.slides[7]
    set_text(
        s8.shapes[5],
        [
            (
                [
                    ("National Audits: ", "Inter Bold", 17.0, "0B1F3A", True),
                    ("CAG Bharatmala Report 19/2023, CVC Report 2025 (70,584 complaints), CCI HP India Orders (July 2026), ED/Lokpal/NCRB data.", "Inter", 17.0, "000000", False),
                ],
                8.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Global Models: ", "Inter Bold", 17.0, "0B1F3A", True),
                    ("Korea KONEPS+BRIAS (antitrust ML), Estonia X-Road Data Tracker, Brazil CGU municipal audits, Odisha Vigilance '4M' (65% conv.).", "Inter", 17.0, "000000", False),
                ],
                8.0,
                PP_ALIGN.LEFT,
            ),
            (
                [
                    ("Laws & Standards: ", "Inter Bold", 17.0, "0B1F3A", True),
                    ("CERT-In CISG-2025-02, Competition Amendment Act 2023, OCDS v1.1.5, DILRMP 3.0 / NAKSHA, Jan Vishwas 2026, MP RTPS.", "Inter", 17.0, "000000", False),
                ],
                0.0,
                PP_ALIGN.LEFT,
            ),
        ],
        expected="[A study, report or audit",
        label="Slide 8 What We Studied",
        left=1.76,
        top=4.05,
        width=7.85,
        height=2.85,
    )
    set_text(
        s8.shapes[8],
        [
            simple_para(
                "1. Transparency International (2026) — CPI 2025 (India: 39/100, Rank 91/182) & World Bank WGI (-0.30).",
                "Inter",
                16.5,
                "000000",
                False,
                space_after_pt=8.0,
            ),
            simple_para(
                "2. Competition Commission of India (July 2026) — HP India & Resellers GeM Bid-Rigging Orders (Khaitan & Co).",
                "Inter",
                16.5,
                "000000",
                False,
                space_after_pt=8.0,
            ),
            simple_para(
                "3. PIB / MoF / DoLR (2025–26) — GeM Decade Report, Rajya Sabha GST ITC Reply, DILRMP 3.0 & Cabinet FTSC Costing.",
                "Inter",
                16.5,
                "000000",
                False,
                space_after_pt=8.0,
            ),
            simple_para(
                "4. e-Estonia X-Road Data Tracker; OECD Korea BRIAS; CHRI Whistleblower & SNS RTI Report Card (Oct 2026).",
                "Inter",
                16.5,
                "000000",
                False,
                space_after_pt=0.0,
            ),
        ],
        expected="[Author, title, year, link]",
        label="Slide 8 References",
        left=10.59,
        top=4.05,
        width=7.85,
        height=2.85,
    )
    set_text(
        s8.shapes[13],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 8 Footer",
    )
    set_notes(
        s8,
        "Every design decision in SatyaSetu is grounded in primary Indian and international evidence: "
        "statutory CAG and CVC reports, CCI's July 2026 GeM cartel rulings, OECD's BRIAS benchmark from Korea, "
        "Estonia's X-Road Data Tracker, Odisha Vigilance's 4M conviction turnaround (65% overall, 80% DA), "
        "and CERT-In's July 2025 Cybersecurity Audit Guidelines (CISG-2025-02).",
    )

    # -------------------------------------------------------------------------
    # SLIDE 9: 08 · Conclusion
    # -------------------------------------------------------------------------
    s9 = prs.slides[8]
    set_text(
        s9.shapes[3],
        [
            simple_para(
                "India leads globally in digital rails, yet corruption persists where pre-portal cartels, "
                "insider overrides, and analog handoffs escape oversight. SatyaSetu embeds Zero-Trust cryptography "
                "and AI oversight directly into DPI.",
                "Inter",
                25.0,
                "000000",
                False,
            )
        ],
        expected="[Restate the problem",
        label="Slide 9 Summary",
        top=3.14,
        width=17.85,
        height=1.02,
    )
    set_text(
        s9.shapes[6],
        [
            simple_para(
                "SatyaSetu — a unified BRIAS collusion graph, hardware-MFA override blocker, "
                "DigiLocker 'Mera Data Tracker', and cryptographic whistleblower vault.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[The core of the solution",
        label="Slide 9 What We Built",
        top=5.12,
        width=4.85,
        height=1.65,
    )
    set_text(
        s9.shapes[9],
        [
            simple_para(
                "Shifts India from slow, reactive raids (0.68% ED trial completion) to ex-ante prevention "
                "where every tender, land edit, and welfare claim is verifiable.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[The difference it makes",
        label="Slide 9 What It Changes",
        top=5.12,
        width=4.85,
        height=1.65,
    )
    set_text(
        s9.shapes[12],
        [
            simple_para(
                "Seeking Techkathon mentorship & sandbox API access to pilot SatyaSetu with Odisha SUJOG, "
                "GeM OCDS feeds, and DigiLocker within 90 days.",
                "Inter",
                18.5,
                "000000",
                False,
            )
        ],
        expected="[What you will do next",
        label="Slide 9 Next Steps",
        top=5.12,
        width=4.85,
        height=1.65,
    )
    set_text(
        s9.shapes[17],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 9 Footer",
    )
    set_notes(
        s9,
        "In closing, breaking India's corruption ceiling depends less on writing punitive laws after scams "
        "happen and more on making corruption structurally impossible inside our digital infrastructure. "
        "SatyaSetu delivers that ex-ante defense today, and we are ready for a 90-day pilot with Odisha SUJOG, "
        "GeM OCDS feeds, and DigiLocker.",
    )

    # -------------------------------------------------------------------------
    # SLIDE 10: Thank You
    # -------------------------------------------------------------------------
    s10 = prs.slides[9]
    set_text(
        s10.shapes[2],
        [
            simple_para(
                "We welcome judges' feedback, civic-tech mentorship, and state/GeM sandbox pilot "
                "partnerships to deploy SatyaSetu across India's DPI.",
                "Inter",
                28.0,
                "000000",
                False,
            )
        ],
        expected="[A closing line",
        label="Slide 10 Closing",
        width=12.50,
        height=1.35,
    )
    s10.shapes[4].left = Inches(1.33)
    set_text(
        s10.shapes[5],
        [simple_para("team.civicshield@cgu-odisha.ac.in", "Inter Bold", 17.5, "000000", True)],
        expected="[name@example.com]",
        label="Slide 10 Email",
        left=1.33,
        width=4.80,
    )
    s10.shapes[6].left = Inches(6.45)
    set_text(
        s10.shapes[7],
        [simple_para("github.com/Anupam2468/cgu_techathon_project", "Inter Bold", 17.5, "000000", True)],
        expected="[github.com/team/project]",
        label="Slide 10 GitHub",
        left=6.45,
        width=6.20,
    )
    s10.shapes[8].left = Inches(13.00)
    set_text(
        s10.shapes[9],
        [simple_para("satyasetu-civicshield.demo (Prototype)", "Inter Bold", 17.5, "000000", True)],
        expected="[project.example.com]",
        label="Slide 10 Live Demo",
        left=13.00,
        width=5.50,
    )
    set_text(
        s10.shapes[14],
        [simple_para("Techkathon · CivicShield", "Inter", 18.0, "000000", False)],
        expected="Techkathon · [Team Name]",
        label="Slide 10 Footer",
    )
    set_notes(
        s10,
        "Thank you for your time and attention. We welcome your questions, feedback, and pilot partnership "
        "opportunities. All source materials and deck generation code are available in our GitHub repository.",
    )

    prs.save(str(output_path))


def main() -> None:
    template_path = Path(os.environ.get("TECHKATHON_TEMPLATE", str(DEFAULT_TEMPLATE)))
    if not template_path.exists():
        raise FileNotFoundError(f"Template PPTX not found: {template_path}")

    extract_template_logos(template_path, LOGOS_DIR)
    build_presentation(template_path, OUTPUT_PPTX)
    print(f"Generated {OUTPUT_PPTX} and extracted logos to {LOGOS_DIR}")


if __name__ == "__main__":
    main()
