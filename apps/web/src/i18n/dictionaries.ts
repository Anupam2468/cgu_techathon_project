export type Locale = 'en' | 'hi';

export interface Dictionary {
  appName: string;
  appSubtitle: string;
  nav: {
    groupDiagnose: string;
    groupPrescribe: string;
    groupTools: string;
    pulse: string;
    diagnosis: string;
    anatomy: string;
    arenas: string;
    velocity: string;
    accountability: string;
    blueprint: string;
    roadmap: string;
    states: string;
    evidence: string;
    dev: string;
  };
  mobileTabs: {
    pulse: string;
    diagnose: string;
    prescribe: string;
    states: string;
    tools: string;
    evidence: string;
  };
  topBar: {
    searchPlaceholder: string;
    briefMode: string;
    analystMode: string;
    lightMode: string;
    darkMode: string;
    evidenceDrawer: string;
    collapseRail: string;
    expandRail: string;
  };
  ledger: {
    copyCitation: string;
    copied: string;
    closeDrawer: string;
    askAtlas: string;
    evidenceTab: string;
    askPlaceholder: string;
    askSubmit: string;
    viewAsTable: string;
    viewAsChart: string;
    copyAsImage: string;
    downloadSvg: string;
    methodNote: string;
    definition: string;
    whatItDoesntTellYou: string;
    sources: string;
    relatedCaveats: string;
    noMetricSelected: string;
  };
  confidence: {
    official: string;
    survey: string;
    media: string;
    derived: string;
    contested: string;
  };
  actionability: {
    executive_now: string;
    needs_statute: string;
    needs_federal_bargain: string;
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    appName: 'India Integrity Atlas',
    appSubtitle: 'Civic Ledger · Anti-Corruption Evidence & Reform Blueprint',
    nav: {
      groupDiagnose: 'ACT I · DIAGNOSE',
      groupPrescribe: 'ACT II · PRESCRIBE',
      groupTools: 'TOOLS & EVIDENCE',
      pulse: 'National Pulse',
      diagnosis: 'Diagnosis Overview',
      anatomy: 'Anatomy of Leakage',
      arenas: 'High-Risk Arenas',
      velocity: 'Fraud & Enforcement Velocity',
      accountability: 'Accountability Funnels',
      blueprint: '6-Domain Blueprint',
      roadmap: 'H1–H3 Roadmap & Costing',
      states: 'State ACB Atlas',
      evidence: 'Sources & 8 Caveats',
      dev: 'Component Showcase',
    },
    mobileTabs: {
      pulse: 'Pulse',
      diagnose: 'Diagnose',
      prescribe: 'Prescribe',
      states: 'States',
    tools: 'Tools',
      evidence: 'Evidence',
    },
    topBar: {
      searchPlaceholder: 'Search metrics, domains, reforms…',
      briefMode: 'Brief',
      analystMode: 'Analyst',
      lightMode: 'Light',
      darkMode: 'Dark',
      evidenceDrawer: 'Evidence',
      collapseRail: 'Collapse sidebar',
      expandRail: 'Expand sidebar',
    },
    ledger: {
      copyCitation: 'Copy citation',
      copied: 'Copied',
      closeDrawer: 'Close evidence drawer',
      askAtlas: 'Ask the Atlas',
      evidenceTab: 'Citation & Caveats',
      askPlaceholder: 'Ask about any figure, funnel, or reform (e.g., Why is ED PMLA conviction 0.63%?)',
      askSubmit: 'Analyze',
      viewAsTable: 'View as table',
      viewAsChart: 'View as chart',
      copyAsImage: 'Copy PNG',
      downloadSvg: 'Export SVG',
      methodNote: 'Methodological Note',
      definition: 'Definition',
      whatItDoesntTellYou: "What This Figure Doesn't Tell You",
      sources: 'Primary Sources',
      relatedCaveats: 'Linked Caveats',
      noMetricSelected: 'Select any FactChip or chart metric to inspect its primary source, confidence tier, and caveats.',
    },
    confidence: {
      official: 'Official Record',
      survey: 'Survey / Index',
      media: 'Investigative / Media',
      derived: 'Derived / Computed',
      contested: 'Contested Estimate',
    },
    actionability: {
      executive_now: 'Executive Order Now',
      needs_statute: 'Needs Statute',
      needs_federal_bargain: 'Needs Federal Bargain',
    },
  },
  hi: {
    appName: 'भारत सत्यनिष्ठा एटलस',
    appSubtitle: 'सिविक लेजर · भ्रष्टाचार-रोधी साक्ष्य और सुधार खाका',
    nav: {
      groupDiagnose: 'भाग I · निदान (DIAGNOSE)',
      groupPrescribe: 'भाग II · सुधार खाका (PRESCRIBE)',
      groupTools: 'उपकरण और साक्ष्य',
      pulse: 'राष्ट्रीय स्थिति',
      diagnosis: 'निदान अवलोकन',
      anatomy: 'रिसाव की संरचना',
      arenas: 'उच्च-जोखिम क्षेत्र',
      velocity: 'धोखाधड़ी और प्रवर्तन गति',
      accountability: 'जवाबदेही फ़नल',
      blueprint: '6-आयामी सुधार खाका',
      roadmap: 'H1–H3 रोडमैप और लागत',
      states: 'राज्य एसीबी एटलस',
      evidence: 'स्रोत और 8 सावधानियाँ',
      dev: 'घटक प्रदर्शनी',
    },
    mobileTabs: {
      pulse: 'स्थिति',
      diagnose: 'निदान',
      prescribe: 'सुधार',
      states: 'राज्य',
    tools: 'राज्य',
      evidence: 'साक्ष्य',
    },
    topBar: {
      searchPlaceholder: 'आँकड़े, क्षेत्र या सुधार खोजें…',
      briefMode: 'संक्षिप्त',
      analystMode: 'विश्लेषक',
      lightMode: 'लाइट',
      darkMode: 'डार्क',
      evidenceDrawer: 'साक्ष्य',
      collapseRail: 'साइडबार छोटा करें',
      expandRail: 'साइडबार बड़ा करें',
    },
    ledger: {
      copyCitation: 'उद्धरण कॉपी करें',
      copied: 'कॉपी किया गया',
      closeDrawer: 'साक्ष्य पैनल बंद करें',
      askAtlas: 'एटलस से पूछें',
      evidenceTab: 'स्रोत और सावधानियाँ',
      askPlaceholder: 'किसी भी आँकड़े, फ़नल या सुधार के बारे में पूछें…',
      askSubmit: 'विश्लेषण करें',
      viewAsTable: 'तालिका देखें',
      viewAsChart: 'चार्ट देखें',
      copyAsImage: 'PNG कॉपी',
      downloadSvg: 'SVG डाउनलोड',
      methodNote: 'पद्धतिगत नोट',
      definition: 'परिभाषा',
      whatItDoesntTellYou: 'यह आँकड़ा क्या नहीं बताता',
      sources: 'प्राथमिक स्रोत',
      relatedCaveats: 'संबद्ध सावधानियाँ',
      noMetricSelected: 'स्रोत, विश्वसनीयता स्तर और सावधानियाँ देखने के लिए किसी भी FactChip पर क्लिक करें।',
    },
    confidence: {
      official: 'आधिकारिक रिकॉर्ड',
      survey: 'सर्वेक्षण / सूचकांक',
      media: 'खोजी / मीडिया',
      derived: 'व्युत्पन्न / गणना',
      contested: 'विवादित अनुमान',
    },
    actionability: {
      executive_now: 'तत्काल कार्यकारी आदेश',
      needs_statute: 'कानूनी संशोधन आवश्यक',
      needs_federal_bargain: 'केंद्र-राज्य सहमति आवश्यक',
    },
  },
};
