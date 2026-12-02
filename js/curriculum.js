// Default CFA topic areas, exam weights and learning modules for Levels I-III.
// IDs are fixed so that two devices seeding defaults independently merge cleanly
// (Level I keeps its original un-prefixed IDs). Everything is editable in the app.
// Module lists follow the recent curriculum structure; check them against your
// own year's curriculum and adjust in the Topics view.

// [id, ticker, name, weight, modules, pathway?]
const LEVELS = {
  1: [
    ['ethics', 'ETH', 'Ethical & Professional Standards', '15–20%', [
      'Ethics and Trust in the Investment Profession',
      'Code of Ethics and Standards of Professional Conduct',
      'Guidance for Standards I–VII',
      'Introduction to the Global Investment Performance Standards (GIPS)',
      'Ethics Application',
    ]],
    ['quant', 'QM', 'Quantitative Methods', '6–9%', [
      'Rates and Returns',
      'Time Value of Money in Finance',
      'Statistical Measures of Asset Returns',
      'Probability Trees and Conditional Expectations',
      'Portfolio Mathematics',
      'Simulation Methods',
      'Estimation and Inference',
      'Hypothesis Testing',
      'Parametric and Non-Parametric Tests of Independence',
      'Simple Linear Regression',
      'Introduction to Big Data Techniques',
    ]],
    ['econ', 'ECON', 'Economics', '6–9%', [
      'Firms and Market Structures',
      'Understanding Business Cycles',
      'Fiscal Policy',
      'Monetary Policy',
      'Introduction to Geopolitics',
      'International Trade',
      'Capital Flows and the FX Market',
      'Exchange Rate Calculations',
    ]],
    ['fsa', 'FSA', 'Financial Statement Analysis', '11–14%', [
      'Introduction to Financial Statement Analysis',
      'Analyzing Income Statements',
      'Analyzing Balance Sheets',
      'Analyzing Statements of Cash Flows I',
      'Analyzing Statements of Cash Flows II',
      'Analysis of Inventories',
      'Analysis of Long-Term Assets',
      'Topics in Long-Term Liabilities and Equity',
      'Analysis of Income Taxes',
      'Financial Reporting Quality',
      'Financial Analysis Techniques',
      'Introduction to Financial Statement Modeling',
    ]],
    ['corp', 'CORP', 'Corporate Issuers', '6–9%', [
      'Organizational Forms, Corporate Issuer Features, and Ownership',
      'Investors and Other Stakeholders',
      'Corporate Governance: Conflicts, Mechanisms, Risks, and Benefits',
      'Working Capital and Liquidity',
      'Capital Investments and Capital Allocation',
      'Capital Structure',
      'Business Models',
    ]],
    ['equity', 'EQ', 'Equity Investments', '11–14%', [
      'Market Organization and Structure',
      'Security Market Indexes',
      'Market Efficiency',
      'Overview of Equity Securities',
      'Company Analysis: Past and Present',
      'Industry and Competitive Analysis',
      'Company Analysis: Forecasting',
      'Equity Valuation: Concepts and Basic Tools',
    ]],
    ['fi', 'FI', 'Fixed Income', '11–14%', [
      'Fixed-Income Instrument Features',
      'Fixed-Income Cash Flows and Types',
      'Fixed-Income Issuance and Trading',
      'Fixed-Income Markets for Corporate Issuers',
      'Fixed-Income Markets for Government Issuers',
      'Fixed-Income Bond Valuation: Prices and Yields',
      'Yield and Yield Spread Measures for Fixed-Rate Bonds',
      'Yield and Yield Spread Measures for Floating-Rate Instruments',
      'The Term Structure of Interest Rates: Spot, Par, and Forward Curves',
      'Interest Rate Risk and Return',
      'Yield-Based Bond Duration Measures and Properties',
      'Yield-Based Bond Convexity and Portfolio Properties',
      'Curve-Based and Empirical Fixed-Income Risk Measures',
      'Credit Risk',
      'Credit Analysis for Government Issuers',
      'Credit Analysis for Corporate Issuers',
      'Fixed-Income Securitization',
      'Asset-Backed Security (ABS) Instrument and Market Features',
      'Mortgage-Backed Security (MBS) Instrument and Market Features',
    ]],
    ['deriv', 'DER', 'Derivatives', '5–8%', [
      'Derivative Instrument and Derivative Market Features',
      'Forward Commitment and Contingent Claim Features and Instruments',
      'Derivative Benefits, Risks, and Issuer and Investor Uses',
      'Arbitrage, Replication, and the Cost of Carry in Pricing Derivatives',
      'Pricing and Valuation of Forward Contracts and for an Underlying with Varying Maturities',
      'Pricing and Valuation of Futures Contracts',
      'Pricing and Valuation of Interest Rate and Other Swaps',
      'Pricing and Valuation of Options',
      'Option Replication Using Put–Call Parity',
      'Valuing a Derivative Using a One-Period Binomial Model',
    ]],
    ['alts', 'ALT', 'Alternative Investments', '7–10%', [
      'Alternative Investment Features, Methods, and Structures',
      'Alternative Investment Performance and Returns',
      'Investments in Private Capital: Equity and Debt',
      'Real Estate and Infrastructure',
      'Natural Resources',
      'Hedge Funds',
      'Introduction to Digital Assets',
    ]],
    ['pm', 'PM', 'Portfolio Management', '8–12%', [
      'Portfolio Management: An Overview',
      'Portfolio Risk and Return: Part I',
      'Portfolio Risk and Return: Part II',
      'Basics of Portfolio Planning and Construction',
      'The Behavioral Biases of Individuals',
      'Introduction to Risk Management',
    ]],
  ],
  // Level II follows the 2027 curriculum. Each module is [name, module items,
  // practice questions] as listed in the CFA Institute learning platform, plus
  // a fixed id number where the module list changed, so ticks on modules that
  // kept their name carry over.
  2: [
    ['l2-ethics', 'ETH', 'Ethical and Professional Standards', '10–15%', [
      ['Code of Ethics and Standards of Professional Conduct', 4, 10, 1],
      ['Guidance for Standard I: Professionalism', 17, 20, 4],
      ['Guidance for Standard II: Integrity of Capital Markets', 8, 17, 5],
      ['Guidance for Standard III: Duties to Clients', 17, 34, 6],
      ['Guidance for Standard IV: Duties to Employers', 11, 18, 7],
      ['Guidance for Standard V: Investment Analysis, Recommendations, and Actions', 11, 17, 8],
      ['Guidance for Standard VI: Conflicts of Interest', 10, 11, 9],
      ['Guidance for Standard VII: Responsibilities as a CFA Institute Member or CFA Candidate', 7, 8, 10],
      ['Application of the Code and Standards: Level II', 9, 0, 3],
      ['Combined Ethics Practice Exercises', 1, 70, 11],
    ]],
    ['l2-quant', 'QM', 'Quantitative Methods', '5–10%', [
      ['Basics of Multiple Regression and Underlying Assumptions', 5, 15],
      ['Evaluating Regression Model Fit and Interpreting Model Results', 5, 26],
      ['Model Misspecification', 7, 17],
      ['Extensions of Multiple Regression', 4, 18],
      ['Time-Series Analysis', 18, 95],
      ['Machine Learning', 20, 31],
      ['Big Data Projects', 15, 46],
      ['Appendices A–E', 1, 0],
    ]],
    ['l2-econ', 'ECON', 'Economics', '5–10%', [
      ['Currency Exchange Rates: Understanding Equilibrium Value', 17, 88],
      ['Economic Growth', 17, 71],
    ]],
    ['l2-fsa', 'FSA', 'Financial Statement Analysis', '10–15%', [
      ['Intercorporate Investments', 13, 58],
      ['Employee Compensation: Post-Employment and Share-Based', 8, 39],
      ['Multinational Operations', 12, 87],
      ['Analysis of Financial Institutions', 8, 56],
      ['Evaluating Quality of Financial Reports', 21, 51],
      ['Integration of Financial Statement Analysis Techniques', 16, 28],
    ]],
    ['l2-corp', 'CORP', 'Corporate Finance', '5–10%', [
      ['Analysis of Dividends and Share Repurchases', 12, 69],
      ['Environmental, Social, and Governance (ESG) Considerations in Investment Analysis', 7, 28],
      ['Cost of Capital: Advanced Topics', 8, 27],
      ['Corporate Restructuring', 9, 31],
    ]],
    ['l2-equity', 'EQ', 'Equities', '10–15%', [
      ['Equity Valuation: Applications and Processes', 11, 31],
      ['Discounted Dividend Valuation', 12, 86],
      ['Free Cash Flow Valuation', 16, 91],
      ['Market-Based Valuation: Price and Enterprise Value Multiples', 15, 95],
      ['Residual Income Valuation', 8, 84],
      ['Private Company Valuation', 11, 50],
    ]],
    ['l2-fi', 'FI', 'Fixed Income', '10–15%', [
      ['The Term Structure and Interest Rate Dynamics', 11, 99],
      ['The Arbitrage-Free Valuation Framework', 10, 61],
      ['Valuation and Analysis of Bonds with Embedded Options', 13, 97],
      ['Credit Analysis Models', 10, 76],
      ['Credit Default Swaps', 8, 44],
    ]],
    ['l2-deriv', 'DER', 'Derivatives', '5–10%', [
      ['Pricing and Valuation of Forward Commitments', 9, 82],
      ['Valuation of Contingent Claims', 21, 99],
    ]],
    ['l2-alts', 'ALT', 'Alternative Investments', '5–10%', [
      ['Introduction to Commodities and Commodity Derivatives', 13, 66],
      ['Overview of Types of Real Estate Investment', 7, 21],
      ['Investments in Real Estate through Publicly Traded Securities', 7, 37],
      ['Hedge Fund Strategies', 18, 66],
    ]],
    ['l2-pm', 'PM', 'Portfolio Construction', '10–15%', [
      ['Economics and Investment Markets', 26, 67],
      ['Analysis of Active Portfolio Management', 11, 69],
      ['Exchange-Traded Funds: Mechanics and Applications', 7, 42],
      ['Using Multifactor Models', 11, 64],
      ['Measuring and Managing Market Risk', 14, 72],
      ['Backtesting and Simulation', 10, 37],
    ]],
  ],
  3: [
    ['l3-ethics', 'ETH', 'Ethical & Professional Standards', '10–15%', [
      'Code of Ethics and Standards of Professional Conduct',
      'Guidance for Standards I–VII',
      'Application of the Code and Standards: Level III',
    ]],
    ['l3-aa', 'AA', 'Asset Allocation', '15–20%', [
      'Capital Market Expectations, Part 1: Framework and Macro Considerations',
      'Capital Market Expectations, Part 2: Forecasting Asset Class Returns',
      'Overview of Asset Allocation',
      'Principles of Asset Allocation',
      'Asset Allocation with Real-World Constraints',
    ]],
    ['l3-pc', 'PC', 'Portfolio Construction', '15–20%', [
      'Overview of Equity Portfolio Management',
      'Passive Equity Investing',
      'Active Equity Investing: Strategies',
      'Active Equity Investing: Portfolio Construction',
      'Overview of Fixed-Income Portfolio Management',
      'Liability-Driven and Index-Based Strategies',
      'Yield Curve Strategies',
      'Fixed-Income Active Management: Credit Strategies',
    ]],
    ['l3-perf', 'PERF', 'Performance Measurement', '5–10%', [
      'Portfolio Performance Evaluation',
      'Investment Manager Selection',
      'Overview of the Global Investment Performance Standards',
    ]],
    ['l3-drm', 'DRM', 'Derivatives & Risk Management', '10–15%', [
      'Options Strategies',
      'Swaps, Forwards, and Futures Strategies',
      'Currency Management: An Introduction',
    ]],
    ['l3-path-pm', 'PATH', 'Pathway: Portfolio Management', '30–35%', [
      'Index-Based Equity Strategies',
      'Hedge Fund Strategies',
      'Asset Allocation to Alternative Investments',
      'Portfolio Risk Management',
      'Trading Costs and Electronic Markets',
      'Case Study in Portfolio Management: Institutional',
    ], 'pm'],
    ['l3-path-pw', 'PATH', 'Pathway: Private Wealth', '30–35%', [
      'The Private Wealth Management Industry',
      'Working with Clients',
      'Investment Planning',
      'Taxes and Private Wealth Management',
      'Estate Planning and Wealth Transfer',
      'Concentrated Single Asset Positions',
      'Risk Management for Individuals',
      'Case Study in Private Wealth Management',
    ], 'pw'],
    ['l3-path-pmk', 'PATH', 'Pathway: Private Markets', '30–35%', [
      'Private Investments and Structures',
      'General Partner and Investor Perspectives',
      'Private Equity',
      'Private Debt',
      'Private Special Situations',
      'Private Real Estate Investments',
      'Infrastructure',
      'Case Study in Private Markets',
    ], 'pmk'],
  ],
};

export const PATHWAYS = { pm: 'Portfolio Management', pw: 'Private Wealth', pmk: 'Private Markets' };

export function defaultTopics() {
  return Object.entries(LEVELS).flatMap(([level, topics]) =>
    topics.map(([id, ticker, name, weight, modules, pathway], i) => ({
      id, ticker, name, weight, level: Number(level), pathway: pathway || '', o: Number(level) * 100 + i, u: 0,
      items: modules.map((m, j) => ({ id: `${id}-${moduleNo(m, j)}`, name: Array.isArray(m) ? m[0] : m, o: j, done: false, doneAt: null, u: 0 })),
    })));
}

const moduleNo = (m, j) => (Array.isArray(m) && m[3]) || j + 1;

// Module items and practice questions per default module, by item id.
const META = new Map(Object.values(LEVELS).flat().flatMap(([id, , , , modules]) =>
  modules.filter(Array.isArray).map((m, j) => [`${id}-${moduleNo(m, j)}`, { parts: m[1], questions: m[2] }])));
export const moduleMeta = (itemId) => META.get(itemId) || null;

// The 2027 Level II update: topic names that changed, and modules that left
// the default list. Applied once per account (see migrateCurriculum in app.js).
export const L2_2027 = {
  renamed: {
    'l2-ethics': 'Ethical & Professional Standards',
    'l2-corp': 'Corporate Issuers',
    'l2-equity': 'Equity Valuation',
    'l2-pm': 'Portfolio Management',
  },
  retired: {
    'l2-ethics-2': 'Guidance for Standards I–VII',
    'l2-econ-3': 'Economics of Regulation',
  },
};

export const MILESTONES = [
  [10, 'DOUBLE DIGITS. $CFA LISTS ON THE EXCHANGE.'],
  [25, 'FIRST QUARTER-CENTURY. EARLY INVESTORS QUIETLY PLEASED.'],
  [50, 'HALF-CENTURY. ANALYSTS UPGRADE CANDIDATE TO BUY.'],
  [100, 'TRIPLE DIGITS. CANDIDATE JOINS THE 100 CLUB.'],
  [150, 'HALFWAY THERE. MARKETS RALLY ON STRONG FUNDAMENTALS.'],
  [200, '200 HOURS. SHORT SELLERS CAPITULATE.'],
  [250, '250 HOURS. FINAL STRETCH FULLY PRICED IN.'],
  [300, '300 HOURS. CFA INSTITUTE RECOMMENDATION MET.'],
  [301, '301. THE ONE EXTRA HOUR. ALL-TIME HIGH.'],
];

export const DEFAULT_SETTINGS = {
  u: 0,
  level: 1,
  pathway: 'pm',
  goalHours: 301,
  dailyGoalHours: 2,
  examDate: '',
  studyMin: 25,
  shortMin: 5,
  longMin: 15,
  longEvery: 4,
  graceSec: 6,
  presence: true,
  phoneCheck: true,
  wrapUp: true,
  wakeLock: true,
  breakCards: true,
  gateCount: 2,
  gateStrict: false,
  wrapFocus: true,
  wrapNotes: true,
  wrapModule: true,
  wrapQuestions: true,
  autoStartBreak: true,
  autoStartStudy: true,
  alerts: true,
  sound: true,
  celebrated: [],
  restWeekdays: [],
  restDates: [],
  scoreTarget: 70,
};

export function defaultDoc() {
  return { v: 1, updatedAt: 0, settings: { ...DEFAULT_SETTINGS }, topics: defaultTopics(), sessions: [], scores: [], cards: [] };
}
