/**
 * Global exam database - India & worldwide exams
 * applyUrl: official registration/application link
 */
const EXAMS_DATA = [
  {
    id: "jee-main",
    name: "JEE Main",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Joint Entrance Examination for NITs, IIITs and CFTIs.",
    description:
      "National level engineering entrance exam conducted by NTA for admission to B.Tech/B.E. in NITs, IIITs and other centrally funded technical institutions.",
    eligibility:
      "Class 12 with Physics, Chemistry, Mathematics. Age: General 25, SC/ST/PwD 30.",
    deadline: "2025-01-15",
    examDate: "Jan–Apr 2025",
    applyUrl: "https://jeemain.nta.nic.in/",
    syllabus:
      "JEE (Main) syllabus covers Physics, Chemistry and Mathematics topics from Class 11 and 12; see the official PDF on the NTA site for the full topic-wise breakdown.",
    syllabusUrl: "https://jeemain.nta.nic.in/document/syllabus-2026/",
    featured: true,
  },
  {
    id: "neet-ug",
    name: "NEET UG",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "National Eligibility cum Entrance Test for MBBS/BDS.",
    description:
      "Single national level medical entrance exam for admission to MBBS, BDS, AYUSH and veterinary courses in India.",
    eligibility: "Class 12 with PCB, min 50% (40% for SC/ST/OBC). Age 17–25.",
    deadline: "2025-03-15",
    examDate: "May 2025",
    applyUrl: "https://neet.nta.nic.in/",
    syllabusUrl:
      "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf",
    featured: true,
  },
  {
    id: "cat",
    name: "CAT",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Common Admission Test for IIMs and top B-schools.",
    description:
      "Computer-based test for admission to MBA and other management programmes at IIMs and hundreds of B-schools.",
    eligibility:
      "Bachelor’s degree with 50% (45% for SC/ST/PwD). Final year can apply.",
    deadline: "2025-09-20",
    examDate: "Nov 2025",
    applyUrl: "https://iimcat.ac.in/",
    featured: true,
    syllabus:
      "CAT tests Verbal Ability & Reading Comprehension, Data Interpretation & Logical Reasoning, and Quantitative Ability. See the official registration guide for section-wise details and question types.",
    syllabusUrl:
      "https://cdn.digialm.com/per/g06/pub/32842/EForms/image/CAT2025/Registration_Guide.pdf",
  },
  {
    id: "upsc-cse",
    name: "UPSC Civil Services",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Civil Services Examination for IAS, IPS, IFS.",
    description:
      "Three-stage exam (Prelims, Mains, Interview) for recruitment to IAS, IPS, IFS and other central civil services.",
    eligibility:
      "Graduate (any stream). Age 21–32 (relaxation for reserved categories).",
    deadline: "2025-02-01",
    examDate: "Prelims May 2025",
    applyUrl: "https://upsconline.nic.in/",
    featured: true,
    syllabus:
      "UPSC CSE has three stages: Prelims (General Studies & CSAT), Mains (9 papers: General Studies I–IV, Essay, Indian Constitution & Governance, Ethics, Optional Subject, and English), and Interview. Topics span history, geography, polity, economy, science, current affairs, ethics and personality assessment.",
    syllabusUrl: "https://www.upsc.gov.in/exams/civil-services-examination",
  },
  {
    id: "clat",
    name: "CLAT",
    country: "India",
    countryCode: "IN",
    category: "Law",
    shortDesc: "Common Law Admission Test for NLUs.",
    description:
      "National level entrance for undergraduate and postgraduate law programmes at National Law Universities.",
    eligibility: "Class 12 for UG (no age limit). LLB for PG.",
    deadline: "2025-03-15",
    examDate: "May 2025",
    applyUrl: "https://consortiumofnlus.ac.in/",
    featured: false,
    syllabus:
      "CLAT covers English (comprehension, grammar, vocabulary), General Knowledge & Current Affairs, Legal Reasoning, Logical Reasoning, and Quantitative Techniques. For UG: 8 sections with 120 questions. For PG: 7 sections testing legal knowledge, reasoning and analytical skills.",
    syllabusUrl: "https://consortiumofnlus.ac.in/",
  },
  {
    id: "gate",
    name: "GATE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Graduate Aptitude Test for M.Tech/PhD and PSU jobs.",
    description:
      "All-India exam for admission to M.E./M.Tech/PhD and for PSU recruitment.",
    eligibility: "Bachelor’s in Engineering/Technology/Science/Architecture.",
    deadline: "2025-10-15",
    examDate: "Feb 2026",
    applyUrl: "https://gate.iitkgp.ac.in/",
    featured: false,
    syllabus:
      "GATE covers subject-specific topics based on 30 engineering disciplines (e.g., CSE, ECE, ME, CE, EE, etc.). Each paper tests Engineering Mathematics, General Aptitude, and subject-specific topics. Details vary by paper; consult official IIT GATE guidelines.",
    syllabusUrl: "https://gate.iitkgp.ac.in/",
  },
  {
    id: "sat",
    name: "SAT",
    country: "United States",
    countryCode: "US",
    category: "Undergraduate",
    shortDesc: "UG admissions, mostly USA/Canada.",
    description:
      "Scholastic Assessment Test for undergraduate admissions, primarily in the USA and Canada. Measures reading, writing and math. Widely used for college admissions.",
    eligibility: "High school students. No official age limit.",
    deadline: "Rolling",
    examDate: "Multiple dates",
    applyUrl: "https://satsuite.collegeboard.org/sat",
    featured: true,
    syllabus:
      "The SAT assesses Evidence-Based Reading and Writing and Mathematics. Sections include Reading, Writing & Language, and Math (no-calculator and calculator). Official digital test guidance and section breakdown are on College Board.",
    syllabusUrl: "https://satsuite.collegeboard.org/sat/whats-on-the-test",
  },
  {
    id: "act",
    name: "ACT",
    country: "United States",
    countryCode: "US",
    category: "Undergraduate",
    shortDesc: "Alternative to SAT for UG admissions (USA/Canada).",
    description:
      "American College Testing—standardized test used for undergraduate admissions in the USA and Canada. Accepted as an alternative to the SAT by most colleges.",
    eligibility: "High school students. No official age limit.",
    deadline: "Rolling",
    examDate: "Multiple dates",
    applyUrl: "https://www.act.org/",
    featured: true,
    syllabus:
      "The ACT tests English, Mathematics, Reading and Science reasoning; an optional Writing (essay) section is available. See ACT official test specifications for section details and timing.",
    syllabusUrl:
      "https://www.act.org/content/act/en/products-and-services/the-act/test-day.html",
  },
  {
    id: "gre",
    name: "GRE",
    country: "United States",
    countryCode: "US",
    category: "Postgraduate",
    shortDesc: "MS/PhD admissions worldwide.",
    description:
      "Graduate Record Examination for MS and PhD admissions worldwide. Used by graduate and business schools for master’s and doctoral programmes.",
    eligibility: "Bachelor’s degree or equivalent.",
    deadline: "Rolling",
    examDate: "Year-round",
    applyUrl: "https://www.ets.org/gre",
    featured: true,
    syllabus:
      "GRE General Test measures Verbal Reasoning, Quantitative Reasoning and Analytical Writing. Official section-level descriptions and example tasks are provided by ETS.",
    syllabusUrl: "https://www.ets.org/gre/revised_general/about/content/",
  },
  {
    id: "gmat",
    name: "GMAT",
    country: "United States",
    countryCode: "US",
    category: "MBA",
    shortDesc: "MBA & business programmes globally.",
    description:
      "Graduate Management Admission Test for MBA and other business programmes worldwide. Computer-adaptive test accepted by business schools globally.",
    eligibility: "Bachelor’s degree. Usually 3+ years work experience for MBA.",
    deadline: "Rolling",
    examDate: "Year-round",
    applyUrl: "https://www.mba.com/exams/gmat-exam",
    featured: false,
    syllabus:
      "GMAT sections: Analytical Writing, Integrated Reasoning, Quantitative (problem solving & data sufficiency), and Verbal (reading comprehension, critical reasoning, sentence correction). See official GMAT exam structure for details.",
    syllabusUrl: "https://www.mba.com/exams/gmat-exam/about/exam-structure",
  },
  {
    id: "mcat",
    name: "MCAT",
    country: "United States",
    countryCode: "US",
    category: "Medical",
    shortDesc: "Medical school admissions (USA/Canada).",
    description:
      "Medical College Admission Test required for admission to most medical schools in the USA and Canada. Tests natural, behavioral and social sciences and critical analysis.",
    eligibility:
      "Typically pre-med or equivalent; check individual medical schools.",
    deadline: "Rolling",
    examDate: "Multiple dates (Jan–Sept)",
    applyUrl: "https://students-residents.aamc.org/register-mcat-exam",
    featured: true,
    syllabus:
      "MCAT covers Biological & Biochemical Foundations, Chemical & Physical Foundations, Psychological/Social Foundations, and Critical Analysis & Reasoning Skills. See AAMC for the official content outline.",
    syllabusUrl: "https://www.aamc.org/students/applying-medical-school/mcat",
  },
  {
    id: "lsat",
    name: "LSAT",
    country: "United States",
    countryCode: "US",
    category: "Law",
    shortDesc: "Law school admissions (USA/Canada).",
    description:
      "Law School Admission Test used for admission to JD and other law programmes at law schools in the USA and Canada. Tests reading, analytical and logical reasoning.",
    eligibility: "Bachelor’s degree or in progress. No official age limit.",
    deadline: "Rolling",
    examDate: "Multiple dates",
    applyUrl: "https://www.lsac.org/lsat",
    featured: true,
    syllabus:
      "LSAT assesses Reading Comprehension, Analytical Reasoning (logic games), Logical Reasoning, and contains an optional writing sample. Official LSAC pages list section formats and sample items.",
    syllabusUrl: "https://www.lsac.org/lsat/about",
  },
  {
    id: "imat",
    name: "IMAT",
    country: "International",
    countryCode: "INT",
    category: "Medical",
    shortDesc: "Medicine in select countries (e.g., Italy).",
    description:
      "International Medical Admissions Test for entry into medicine programmes in select countries, including Italy. Used by several European medical schools for international students.",
    eligibility:
      "High school diploma or equivalent. Check participating universities.",
    deadline: "Varies (e.g. July for Italy)",
    examDate: "Sept (typically)",
    applyUrl: "https://www.imat.org/",
    featured: false,
    syllabus:
      "IMAT covers Biology, Chemistry, Physics, Mathematics, Logic & Reasoning, Reading Comprehension and General Knowledge. The exam assesses scientific knowledge from high school biology, chemistry and physics, plus critical thinking and problem-solving skills.",
    syllabusUrl: "https://www.imat.org/",
  },
  {
    id: "ukcat",
    name: "UCAT",
    country: "United Kingdom",
    countryCode: "GB",
    category: "Medical",
    shortDesc: "UK Clinical Aptitude Test for medical and dental schools.",
    description:
      "Computer-based test used by UK universities for medicine and dentistry admissions.",
    eligibility: "A-level or equivalent. Check university requirements.",
    deadline: "Sept (year before entry)",
    examDate: "July–Oct",
    applyUrl: "https://www.ucat.ac.uk/",
    featured: false,
    syllabus:
      "UCAT assesses Verbal Reasoning, Decision Making, Quantitative Reasoning, Abstract Reasoning, and Situational Judgement. The test measures cognitive abilities and professional attributes required for medical and dental practice.",
    syllabusUrl: "https://www.ucat.ac.uk/",
  },
  {
    id: "lnat",
    name: "LNAT",
    country: "United Kingdom",
    countryCode: "GB",
    category: "Law",
    shortDesc: "Law National Aptitude Test for UK law degrees.",
    description:
      "Test used by UK universities for undergraduate law programme admissions.",
    eligibility: "A-level or equivalent. Check each university.",
    deadline: "Jan (year of entry)",
    examDate: "Sept–Jan",
    applyUrl: "https://www.lnat.ac.uk/",
    featured: false,
    syllabus:
      "LNAT assesses verbal reasoning and comprehension (multiple-choice passages) and includes a written essay to evaluate argumentative writing. Practice sample papers and test-format details are on the official site.",
    syllabusUrl: "https://lnat.ac.uk/what-is-lnat/test-format/",
  },
  {
    id: "umat",
    name: "UCAT ANZ",
    country: "Australia",
    countryCode: "AU",
    category: "Medical",
    shortDesc: "University Clinical Aptitude Test for Aus/NZ medicine.",
    description:
      "Aptitude test for entry into medical, dental and clinical science programmes in Australia and New Zealand.",
    eligibility: "Year 12 or equivalent. University-specific.",
    deadline: "May",
    examDate: "July",
    applyUrl: "https://www.ucat.edu.au/",
    featured: false,
    syllabus:
      "UCAT ANZ assesses Verbal Reasoning, Decision Making, Quantitative Reasoning, Abstract Reasoning, and Situational Judgement. The test measures cognitive abilities and professional attributes needed for medical and dental practice in Australia and New Zealand.",
    syllabusUrl: "https://www.ucat.edu.au/",
  },
  {
    id: "testdaf",
    name: "TestDaF",
    country: "Germany",
    countryCode: "DE",
    category: "Language",
    shortDesc: "German language test for university admission.",
    description:
      "Standardized German language exam for academic admission in Germany.",
    eligibility: "Completed secondary education. B2–C1 level.",
    deadline: "Varies by test date",
    examDate: "Multiple dates",
    applyUrl: "https://www.testdaf.de/",
    featured: false,
    syllabus:
      "TestDaF assesses German language proficiency in Reading, Writing, Listening and Speaking at B2–C1 levels. The test covers academic German needed for university study, with tasks focused on understanding complex texts, academic writing, understanding lectures and participating in discussions.",
    syllabusUrl:
      "https://www.testdaf.de/testergebnisse/bewertungskriterien-und-skalen",
  },
  {
    id: "gaokao",
    name: "Gaokao",
    country: "China",
    countryCode: "CN",
    category: "Undergraduate",
    shortDesc: "National College Entrance Examination.",
    description:
      "National standardized exam for admission to higher education in China.",
    eligibility: "Senior high school graduate or equivalent.",
    deadline: "Regional",
    examDate: "June",
    applyUrl: "https://www.chsi.com.cn/",
    featured: false,
    syllabus:
      "Gaokao tests Chinese Language and Literature, Mathematics, English (or other foreign language), and elective subjects in Science (Physics, Chemistry, Biology) or Humanities (History, Geography, Political Studies). The exam assesses knowledge from high school curriculum and critical thinking skills. Format and subject options vary by province.",
    syllabusUrl: "https://www.chsi.com.cn/",
  },
  {
    id: "eju",
    name: "EJU",
    country: "Japan",
    countryCode: "JP",
    category: "Undergraduate",
    shortDesc: "Examination for Japanese University Admission.",
    description:
      "Test for international students seeking admission to Japanese universities.",
    eligibility: "Completed 12 years of schooling outside Japan.",
    deadline: "Feb / July",
    examDate: "June / Nov",
    applyUrl: "https://www.jasso.go.jp/en/study_j/eju/",
    featured: false,
    syllabus:
      "EJU assesses Japanese language proficiency and academic skills through three sections: Japanese Language (reading, writing, listening), Mathematics (algebra, geometry, statistics), and Science (Physics, Chemistry, Biology or a combination). The exam evaluates readiness for university-level study in Japan and is accepted by most Japanese universities for international student admission.",
    syllabusUrl: "https://www.jasso.go.jp/en/study_j/eju/",
  },
  {
    id: "ielts",
    name: "IELTS",
    country: "Global",
    countryCode: "",
    category: "English Language Proficiency (Global)",
    shortDesc:
      "International English language test for education, work and migration.",
    description:
      "Test of English language proficiency offered in Academic and General Training formats; accepted by universities, employers and immigration authorities worldwide.",
    eligibility: "No formal educational requirement; open to all test-takers.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ielts.org/",
    featured: false,
    syllabus:
      "IELTS has four modules: Listening, Reading, Writing and Speaking. Academic and General Training formats differ in Reading/Writing tasks; official format and sample tasks are on IELTS.org.",
    syllabusUrl: "https://www.ielts.org/about-the-test/format",
  },
  {
    id: "toefl-ibt",
    name: "TOEFL iBT",
    country: "Global",
    countryCode: "",
    category: "English Language Proficiency (Global)",
    shortDesc: "Internet-based Test of English as a Foreign Language.",
    description:
      "Standardized test measuring English-language proficiency in academic contexts; widely accepted by universities globally.",
    eligibility: "Open to all test-takers.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ets.org/toefl",
    featured: false,
    syllabus:
      "TOEFL iBT measures Reading, Listening, Speaking and Writing in academic contexts. ETS provides section breakdowns, task examples and timing guidance.",
    syllabusUrl: "https://www.ets.org/toefl/test-takers/ibt/about/content",
  },
  {
    id: "pte-academic",
    name: "PTE Academic",
    country: "Global",
    countryCode: "",
    category: "English Language Proficiency (Global)",
    shortDesc: "Computer-based English test for study and migration.",
    description:
      "Pearson Test of English Academic assesses reading, writing, listening and speaking; accepted by many universities and governments.",
    eligibility: "Open to all test-takers.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.pearsonpte.com/",
    featured: false,
    syllabus:
      "PTE Academic assesses Reading, Writing, Listening and Speaking using integrated, computer-scored tasks. Pearson provides test format and sample tasks on the official site.",
    syllabusUrl:
      "https://www.pearsonpte.com/the-test/score-and-results/test-format",
  },
  {
    id: "duolingo-english-test",
    name: "Duolingo English Test",
    country: "Global",
    countryCode: "",
    category: "English Language Proficiency (Global)",
    shortDesc:
      "Short, remotely proctored English proficiency test taken at home.",
    description:
      "Adaptive online English test combining automated scoring, video interview and writing sample; used for admissions by many universities.",
    eligibility: "Requires internet access and compatible device.",
    deadline: "",
    examDate: "",
    applyUrl: "https://englishtest.duolingo.com/",
    featured: false,
    syllabus:
      "Duolingo English Test is adaptive and includes an adaptive test, video interview and writing sample; official site details question types and scoring.",
    syllabusUrl: "https://englishtest.duolingo.com/what-to-expect",
  },
  {
    id: "cambridge-english-suite",
    name: "Cambridge English (suite)",
    country: "Global",
    countryCode: "",
    category: "English Language Proficiency (Global)",
    shortDesc: "Series of Cambridge English exams mapped to CEFR levels.",
    description:
      "Includes B1 Preliminary, B2 First, C1 Advanced and C2 Proficiency; widely used for education, work and migration.",
    eligibility: "Varies by specific Cambridge exam.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.cambridgeenglish.org/",
    featured: false,
    syllabus:
      "Cambridge English exams (B1–C2) have specific task types per level: Reading, Writing, Listening, Speaking and Use of English; refer to Cambridge English for level-specific syllabi and sample papers.",
    syllabusUrl: "https://www.cambridgeenglish.org/exams-and-tests/",
  },
  {
    id: "gre",
    name: "GRE",
    country: "Global",
    countryCode: "",
    category: "Postgraduate / Graduate",
    shortDesc: "Graduate Record Examination for graduate admissions.",
    description:
      "Measures verbal reasoning, quantitative reasoning and analytical writing for many graduate programmes worldwide.",
    eligibility: "Applicants to graduate programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ets.org/gre",
    featured: false,
    syllabus:
      "GRE General Test measures Verbal Reasoning, Quantitative Reasoning and Analytical Writing. Official section-level descriptions and example tasks are provided by ETS.",
    syllabusUrl: "https://www.ets.org/gre/revised_general/about/content/",
  },
  {
    id: "gmat",
    name: "GMAT",
    country: "Global",
    countryCode: "",
    category: "Postgraduate / Graduate",
    shortDesc: "Graduate Management Admission Test for business schools.",
    description:
      "Standardized test used for admission to MBA and other business programmes; assesses analytical writing, integrated reasoning, quantitative and verbal skills.",
    eligibility: "Applicants to business graduate programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.mba.com/exams/gmat",
    featured: false,
    syllabus:
      "GMAT sections: Analytical Writing, Integrated Reasoning, Quantitative (problem solving & data sufficiency), and Verbal (reading comprehension, critical reasoning, sentence correction). See official GMAT exam structure for details.",
    syllabusUrl: "https://www.mba.com/exams/gmat-exam/about/exam-structure",
  },
  {
    id: "cfa",
    name: "CFA",
    country: "Global",
    countryCode: "",
    category: "Business / Finance / Accounting",
    shortDesc: "Chartered Financial Analyst professional qualification.",
    description:
      "Multi-level professional credential for investment and financial professionals; administered by CFA Institute.",
    eligibility:
      "Typically requires a combination of education and professional experience; specific criteria apply.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.cfainstitute.org/",
    featured: false,
    syllabus:
      "CFA has three levels. Level I: Ethics and professional standards, quantitative methods, economics, financial reporting and analysis, corporate finance, equity investments, fixed income, derivatives, alternative investments, portfolio management. Level II: Same topics with greater depth and integration. Level III: Synthesis of knowledge with focus on portfolio management, wealth planning, and institutional portfolio management.",
    syllabusUrl: "https://www.cfainstitute.org/programs/cfa",
  },
  {
    id: "frm",
    name: "FRM",
    country: "Global",
    countryCode: "",
    category: "Business / Finance / Accounting",
    shortDesc: "Financial Risk Manager professional certification.",
    description:
      "Global certification for risk management professionals administered by GARP.",
    eligibility:
      "Professional experience in finance/risk management recommended.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.garp.org/frm",
    featured: false,
    syllabus:
      "FRM Part I: Foundations of Risk Management; Quantitative Analysis; Financial Markets and Products; Valuation and Risk Models.\nFRM Part II: Market Risk Measurement & Management; Credit Risk Measurement & Management; Operational Risk & Resilience; Liquidity & Treasury Risk; Risk Management and Investment Management; Current Issues in Financial Markets.",
    syllabusUrl: "https://www.garp.org/frm/program-exams",
  },
  {
    id: "ielts-ukvi",
    name: "IELTS UKVI",
    country: "UK / Global",
    countryCode: "GB",
    category: "English Language Proficiency (Global)",
    shortDesc:
      "IELTS Secure English language test for UK visas and immigration.",
    description:
      "UKVI-approved IELTS variant for visa and immigration applications to the United Kingdom; format similar to IELTS Academic/General but administered in approved test centres.",
    eligibility: "Depends on visa/immigration requirements.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ielts.org/for-test-takers/ielts-ukvi",
    featured: false,
    syllabus:
      "IELTS UKVI has four modules: Listening, Reading, Writing and Speaking. Academic and General Training formats differ in Reading/Writing tasks. Test is UKVI-approved for UK Visas and Immigration purposes and assesses English language proficiency for visa and immigration applications.",
    syllabusUrl: "https://www.ielts.org/for-test-takers/ielts-ukvi",
  },
  {
    id: "ucat-uk",
    name: "UCAT (UK)",
    name_alt: "UCAT",
    country: "UK",
    countryCode: "GB",
    category: "Medical / Health Sciences",
    shortDesc:
      "University Clinical Aptitude Test used for medicine/dentistry admissions in the UK.",
    description:
      "Aptitude test used by many UK medical and dental schools for selection (formerly UKCAT).",
    eligibility:
      "Applicants to participating undergraduate medical and dental programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ucat.ac.uk/",
    featured: false,
    syllabus:
      "UCAT (UK) assesses Verbal Reasoning, Decision Making, Quantitative Reasoning, Abstract Reasoning, and Situational Judgement. The test measures cognitive abilities and professional attributes required for medical and dental practice in the UK.",
    syllabusUrl: "https://www.ucat.ac.uk/",
  },
  {
    id: "lnat",
    name: "LNAT",
    country: "UK",
    countryCode: "GB",
    category: "Law",
    shortDesc:
      "National Admissions Test for Law (used by some UK universities).",
    description:
      "Admissions test assessing reading comprehension and verbal reasoning for applicants to law programmes at participating universities.",
    eligibility: "Applicants to participating UK law programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://lnat.ac.uk/",
    featured: false,
    syllabus:
      "LNAT assesses verbal reasoning and comprehension (multiple-choice passages) and includes a written essay to evaluate argumentative writing. Practice sample papers and test-format details are on the official site.",
    syllabusUrl: "https://lnat.ac.uk/what-is-lnat/test-format/",
  },
  {
    id: "mat-uk",
    name: "MAT",
    country: "UK",
    countryCode: "GB",
    category: "Oxford / Cambridge / UK-Specific",
    shortDesc: "Mathematics Admissions Test for some UK universities.",
    description:
      "Used by several universities for selection to undergraduate mathematics and related courses.",
    eligibility: "Applicants to participating mathematics courses.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.admissionstesting.org/for-test-takers/mat/",
    featured: false,
    syllabus:
      "MAT covers core mathematics topics including algebra, trigonometry, coordinate geometry, calculus, and proof. The test assesses mathematical knowledge and problem-solving skills needed for university-level mathematics study.",
    syllabusUrl: "https://www.admissionstesting.org/for-test-takers/mat/",
  },
  {
    id: "step",
    name: "STEP",
    country: "UK",
    countryCode: "GB",
    category: "Oxford / Cambridge / UK-Specific",
    shortDesc:
      "Sixth Term Examination Paper — advanced mathematics admissions test.",
    description:
      "Rigorous mathematics exam used primarily by the University of Cambridge and other UK universities for mathematics-related admissions.",
    eligibility: "Applicants to participating mathematics courses.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.admissionstesting.org/for-test-takers/step/",
    featured: false,
  },
  {
    id: "tsa",
    name: "TSA",
    country: "UK",
    countryCode: "GB",
    category: "Oxford / Cambridge / UK-Specific",
    shortDesc: "Thinking Skills Assessment used for some UK admissions.",
    description:
      "Test assessing problem solving and critical thinking used for admissions to selected university courses (including some Oxford/Cambridge courses).",
    eligibility:
      "Applicants to participating UK universities/colleges; check specific course requirements.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.admissionstesting.org/for-test-takers/tsa/",
    featured: false,
  },
  {
    id: "plab",
    name: "PLAB",
    country: "UK",
    countryCode: "GB",
    category: "Medical / Health Sciences",
    shortDesc:
      "Professional and Linguistic Assessments Board test for international medical graduates.",
    description:
      "Exam sequence (Part 1 and Part 2) for international medical graduates seeking to register and practise medicine in the UK.",
    eligibility:
      "International medical graduates seeking UK registration; medical degree required.",
    deadline: "",
    examDate: "",
    applyUrl:
      "https://www.gmc-uk.org/registration-and-licensing/join-the-register/plab",
    featured: false,
    syllabus:
      "PLAB Part 1: multiple-choice/extended-matching questions covering common clinical topics and basic medical sciences. PLAB Part 2: practical objective structured clinical examination (OSCE) assessing clinical and communication skills. See official PLAB guides for full topic lists.",
    syllabusUrl:
      "https://www.gmc-uk.org/registration-and-licensing/join-the-register/plab/a-guide-to-the-plab-test",
  },
  {
    id: "sat",
    name: "SAT",
    country: "USA / Global",
    countryCode: "US",
    category: "Undergraduate Admission",
    shortDesc:
      "Standardized college admissions test used primarily in the United States.",
    description:
      "Assesses evidence-based reading and writing, and mathematics; widely used by US and some international universities for undergraduate admissions.",
    eligibility: "High school students applying to undergraduate programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://satsuite.collegeboard.org/",
    featured: false,
  },
  {
    id: "act",
    name: "ACT",
    country: "USA / Global",
    countryCode: "US",
    category: "Undergraduate Admission",
    shortDesc: "College admissions test alternative to the SAT.",
    description:
      "Tests English, math, reading, and science reasoning; accepted by US colleges for undergraduate admissions.",
    eligibility:
      "High school students and applicants to undergraduate programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.act.org/",
    featured: false,
  },
  {
    id: "ap-advanced-placement",
    name: "AP (Advanced Placement)",
    country: "USA / Global",
    countryCode: "US",
    category: "Undergraduate Admission",
    shortDesc: "College-level subject exams for high school students.",
    description:
      "Advanced Placement exams allow students to earn college credit or advanced placement at many universities based on exam performance.",
    eligibility: "Usually taken by high school students after AP coursework.",
    deadline: "",
    examDate: "",
    applyUrl: "https://apstudents.collegeboard.org/",
    featured: false,
  },
  {
    id: "mcat",
    name: "MCAT",
    country: "USA / Global",
    countryCode: "US",
    category: "Medical / Health Sciences",
    shortDesc: "Medical College Admission Test.",
    description:
      "Standardized, multiple-section exam assessing problem solving, critical thinking, and knowledge of natural, behavioral, and social science concepts and principles for medical school applicants.",
    eligibility:
      "Applicants to medical schools; usually after/before final undergrad year depending on country.",
    deadline: "",
    examDate: "",
    applyUrl:
      "https://students-residents.aamc.org/applying-medical-school/article/what-mcat/",
    featured: false,
  },
  {
    id: "usmle",
    name: "USMLE",
    country: "USA",
    countryCode: "US",
    category: "Medical / Health Sciences",
    shortDesc: "United States Medical Licensing Examination sequence.",
    description:
      "Multi-step examination for medical licensure in the United States (Steps 1, 2 CK, 3 etc.).",
    eligibility:
      "Graduates or students of accredited medical schools seeking US licensure.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.usmle.org/",
    featured: false,
    syllabus:
      "USMLE Step 1: basic biomedical sciences (anatomy, physiology, biochemistry, pathology, pharmacology, microbiology, immunology, behavioral sciences, genetics, and foundations of clinical science). Step 2 CK: clinical knowledge across specialties. Step 3: assessment of supervised patient management and application of clinical knowledge.",
    syllabusUrl: "https://www.usmle.org/step-exams",
  },
  {
    id: "nclex-rn",
    name: "NCLEX-RN",
    country: "USA / Canada / Global",
    countryCode: "US",
    category: "Medical / Health Sciences",
    shortDesc: "Nursing licensure exam for Registered Nurses.",
    description:
      "National Council Licensure Examination for Registered Nurses; required for nursing licensure in the US and used by some other countries/registries.",
    eligibility:
      "Graduates of approved nursing education programmes seeking RN licensure.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ncsbn.org/nclex.htm",
    featured: false,
  },
  {
    id: "cpa-us",
    name: "CPA (US variant)",
    country: "USA",
    countryCode: "US",
    category: "Business / Finance / Accounting",
    shortDesc: "Certified Public Accountant licensure (US).",
    description:
      "Professional accounting licensure for CPAs in the United States; education, exam and experience requirements vary by state.",
    eligibility:
      "Depends on state board requirements (education & experience).",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "ucat-anz",
    name: "UCAT ANZ",
    name_alt: "UCAT ANZ / UMAT replacement",
    country: "Australia / New Zealand",
    countryCode: "AU",
    category: "Medical / Health Sciences",
    shortDesc:
      "University Clinical Aptitude Test for Aus/NZ medicine admissions.",
    description:
      "Aptitude test used for entry into medical, dental and clinical science programmes in Australia and New Zealand.",
    eligibility: "Year 12 or equivalent; varies by university.",
    deadline: "Varies by year (typically mid-year)",
    examDate: "Multiple dates (year-specific)",
    applyUrl: "https://www.ucat.edu.au/",
    featured: false,
    syllabus:
      "UCAT ANZ assesses Verbal Reasoning, Decision Making, Quantitative Reasoning, Abstract Reasoning, and Situational Judgement. The test measures cognitive abilities and professional attributes needed for medical and dental practice in Australia and New Zealand.",
    syllabusUrl: "https://www.ucat.edu.au/",
  },
  {
    id: "gamsat",
    name: "GAMSAT",
    country: "Australia / Ireland / UK",
    countryCode: "AU",
    category: "Medical / Health Sciences",
    shortDesc:
      "Graduate medical admissions test used in Australia, Ireland, UK.",
    description:
      "Assesses reasoning in humanities/social sciences, written communication, and reasoning in biological and physical sciences for graduate-entry medical programmes.",
    eligibility:
      "Typically for graduate applicants to medicine and health programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.gamsat.acer.org/",
    featured: false,
  },
  {
    id: "atar",
    name: "ATAR",
    country: "Australia",
    countryCode: "AU",
    category: "Undergraduate Admission",
    shortDesc:
      "Australian Tertiary Admission Rank used for university selection.",
    description:
      "Rank derived from secondary school results used by Australian universities for undergraduate admissions.",
    eligibility: "Australian secondary school completers or equivalents.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.qtac.edu.au/atar",
    featured: false,
  },
  {
    id: "amc",
    name: "AMC",
    country: "Australia",
    countryCode: "AU",
    category: "Medical / Health Sciences",
    shortDesc:
      "Australian Medical Council exams for international medical graduates.",
    description:
      "Assessments (MCQ and clinical) for international medical graduates seeking registration to practise in Australia.",
    eligibility:
      "International medical graduates and others seeking Australian medical registration.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.amc.org.au/",
    featured: false,
  },
  {
    id: "nata",
    name: "NATA",
    country: "India",
    countryCode: "IN",
    category: "Design / Architecture / Arts",
    shortDesc: "National Aptitude Test in Architecture (India).",
    description:
      "Exam for admission to undergraduate architecture programmes in India; assesses aptitude in drawing and interpretation, aesthetics, and spatial reasoning.",
    eligibility:
      "Typically completion of 10+2 or equivalent; varies by institution.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.nata.in/",
    featured: false,
    syllabus:
      "NATA evaluates drawing and design skills, creativity, observation, proportion, perspective, composition, aesthetic sensitivity and critical thinking. Topics include freehand drawing, geometric drawing, 3D perception, and general aptitude (numbers, algebra, geometry basics).",
    syllabusUrl: "https://www.nata.in/nata2025v1-1.pdf",
  },
  {
    id: "isat-india-like",
    name: "ISAT (country-specific uses)",
    country: "India / Country-specific",
    countryCode: "IN",
    category: "Undergraduate Admission, Medical / Health Sciences",
    shortDesc:
      "Institution- or country-specific admissions/aptitude tests (ISAT).",
    description:
      "ISAT can refer to multiple institution- or country-specific entrance tests used in various countries (some used in India by specific institutions).",
    eligibility: "Varies by specific ISAT.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "gaokao",
    name: "Gaokao",
    country: "China",
    countryCode: "CN",
    category: "School / Pre-University / High School",
    shortDesc: "National college entrance examination of China.",
    description:
      "Highly competitive national examination used for admissions to Chinese higher education institutions; subject areas and format vary by province.",
    eligibility: "Completed secondary education; provincial rules apply.",
    deadline: "",
    examDate: "June (typical, province-dependent)",
    applyUrl: "",
    featured: false,
    syllabus:
      "Gaokao tests Chinese Language and Literature, Mathematics, English (or other foreign language), and elective subjects in Science (Physics, Chemistry, Biology) or Humanities (History, Geography, Political Studies). The exam assesses knowledge from high school curriculum and critical thinking skills. Format and subject options vary by province.",
    syllabusUrl: "https://www.chsi.com.cn/",
  },
  {
    id: "testdaf",
    name: "TestDaF",
    country: "Germany",
    countryCode: "DE",
    category: "Language",
    shortDesc: "German language test for university admission.",
    description:
      "Standardized German language exam for academic admission in Germany; common requirement for non-native speakers.",
    eligibility:
      "Completed secondary education; B2–C1 level typically required.",
    deadline: "Varies by test date",
    examDate: "Multiple dates",
    applyUrl: "https://www.testdaf.de/",
    featured: false,
    syllabus:
      "TestDaF assesses German language proficiency in Reading, Writing, Listening and Speaking at B2–C1 levels. The test covers academic German needed for university study, with tasks focused on understanding complex texts, academic writing, understanding lectures and participating in discussions.",
    syllabusUrl:
      "https://www.testdaf.de/testergebnisse/bewertungskriterien-und-skalen",
  },
  {
    id: "european-baccalaureate",
    name: "European Baccalaureate",
    country: "Europe",
    countryCode: "",
    category: "School / Pre-University / High School",
    shortDesc: "Multilingual European secondary school leaving qualification.",
    description:
      "Awarded by European Schools following the European Baccalaureate programme; recognised by universities across Europe.",
    eligibility: "Completing the European Schools’ diploma programme.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.eursc.eu/en/EuropeanBaccalaureate",
    featured: false,
  },
  {
    id: "imo",
    name: "IMO (International Mathematical Olympiad)",
    country: "International",
    countryCode: "",
    category: "Science / Math / Olympiads",
    shortDesc:
      "Prestigious international mathematics competition for pre-university students.",
    description:
      "Annual olympiad-style competition for national teams of secondary school pupils; highly selective and internationally recognised.",
    eligibility: "Selected national team members.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.imo-official.org/",
    featured: false,
  },
  {
    id: "ipho",
    name: "IPhO (International Physics Olympiad)",
    country: "International",
    countryCode: "",
    category: "Science / Math / Olympiads",
    shortDesc: "International physics competition for pre-university students.",
    description:
      "Annual international physics olympiad where national teams compete in theoretical and experimental physics exams.",
    eligibility: "Selected national team members.",
    deadline: "",
    examDate: "",
    applyUrl: "https://ipho.org/",
    featured: false,
  },
  {
    id: "icho",
    name: "IChO (International Chemistry Olympiad)",
    country: "International",
    countryCode: "",
    category: "Science / Math / Olympiads",
    shortDesc:
      "International chemistry competition for pre-university students.",
    description:
      "Annual olympiad testing chemistry knowledge and laboratory skills among national teams of secondary students.",
    eligibility: "Selected national team members.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.icho-official.org/",
    featured: false,
  },
  {
    id: "ibo-olympiad",
    name: "IBO (International Biology Olympiad)",
    country: "International",
    countryCode: "",
    category: "Science / Math / Olympiads",
    shortDesc:
      "International biology competition for talented pre-university students.",
    description:
      "Annual olympiad testing advanced biology knowledge and laboratory skills for national teams.",
    eligibility: "Selected national team members.",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.ibo-info.org/",
    featured: false,
  },
  {
    id: "ioi",
    name: "IOI (International Olympiad in Informatics)",
    country: "International",
    countryCode: "",
    category: "Science / Math / Olympiads",
    shortDesc:
      "International programming competition for secondary school students.",
    description:
      "Annual olympiad where participants solve algorithmic programming tasks; national teams compete with individual medals awarded.",
    eligibility: "Selected national team members.",
    deadline: "",
    examDate: "",
    applyUrl: "https://ioinformatics.org/",
    featured: false,
  },
  {
    id: "lsat",
    name: "LSAT",
    country: "USA / Canada / Global",
    countryCode: "US",
    category: "Law",
    shortDesc: "Law School Admission Test.",
    description:
      "Standardized test for law school admissions measuring reading comprehension, analytical reasoning, and logical reasoning.",
    eligibility: "Applicants to law schools (JD/LLB programmes).",
    deadline: "",
    examDate: "",
    applyUrl: "https://www.lsac.org/lsat",
    featured: false,
  },
  {
    id: "bar-entrance-exams",
    name: "Bar Entrance Exams (country-specific)",
    country: "Country-specific",
    countryCode: "",
    category: "Law",
    shortDesc: "Professional bar exams for legal practice registration.",
    description:
      "Various country-specific bar exams and qualification routes required to practise law (e.g., state bar exams in the USA, Solicitors/Barristers routes in the UK and other jurisdictions).",
    eligibility:
      "Law degree or qualifying legal education; varies by jurisdiction.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "portfolio-assessment",
    name: "Portfolio Assessment",
    country: "Global",
    countryCode: "",
    category: "Design / Architecture / Arts",
    shortDesc: "Assessment of candidate portfolios for creative admissions.",
    description:
      "Admissions pathway relying on curated portfolios of creative work (art, design, media) often supplemented with interviews or tests.",
    eligibility: "Varies by programme.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "studio-test",
    name: "Studio Test",
    country: "Varies",
    countryCode: "",
    category: "Design / Architecture / Arts",
    shortDesc: "Practical or studio-based assessment for creative courses.",
    description:
      "Live or in-person practical assessments to evaluate hands-on and studio skills for arts and design admissions.",
    eligibility: "Depends on institution.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "casper",
    name: "CASPer",
    country: "Global",
    countryCode: "",
    category: "Assessments / Interviews / Skills",
    shortDesc:
      "Situational judgement test used in health/education admissions.",
    description:
      "Online, video-based situational judgement test assessing non-cognitive skills such as empathy, ethics and professionalism used by various professional schools.",
    eligibility: "Applicants to programmes using CASPer as part of selection.",
    deadline: "",
    examDate: "",
    applyUrl: "https://takeaspera.com/casper/",
    featured: false,
  },
  {
    id: "coding-tests",
    name: "Coding Tests",
    country: "Global",
    countryCode: "",
    category: "Assessments / Interviews / Skills",
    shortDesc:
      "Online or onsite programming assessments for recruitment/admissions.",
    description:
      "Standardized or custom coding challenges used by universities and employers to evaluate programming and problem-solving ability.",
    eligibility: "Candidates applying for technical roles or programmes.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "university-specific-entrance-tests",
    name: "University-specific entrance tests",
    country: "Varies",
    countryCode: "",
    category: "Undergraduate Admission",
    shortDesc: "Entrance tests created by individual universities.",
    description:
      "Various tests administered by universities for undergraduate admissions (subject-specific or institution-run assessments).",
    eligibility: "Depends on university.",
    deadline: "",
    examDate: "",
    applyUrl: "",
    featured: false,
  },
  {
    id: "jee-advanced",
    name: "JEE Advanced",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "IIT entrance exam after JEE Main.",
    description:
      "Advanced-level engineering entrance examination for undergraduate admissions to IITs.",
    eligibility: "Top JEE Main qualifiers as per current eligibility criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://jeeadv.ac.in/",
    featured: true,
  },
  {
    id: "bitsat",
    name: "BITSAT",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Engineering entrance for BITS Pilani campuses.",
    description:
      "Computer-based entrance exam for integrated first-degree programs at BITS Pilani, Goa and Hyderabad.",
    eligibility: "Class 12 with Physics, Chemistry and Mathematics.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.bitsadmission.com/",
    featured: false,
  },
  {
    id: "viteee",
    name: "VITEEE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "VIT engineering entrance examination.",
    description:
      "Entrance exam for B.Tech admissions at VIT campuses through centralized counseling.",
    eligibility: "Class 12 with required subjects as per official brochure.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://viteee.vit.ac.in/",
    featured: false,
  },
  {
    id: "srmjeee",
    name: "SRMJEEE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "SRM Joint Engineering Entrance Examination.",
    description:
      "University-level entrance test for B.Tech programs at SRM campuses.",
    eligibility:
      "Class 12 with Physics, Mathematics and one additional subject.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://applications.srmist.edu.in/",
    featured: false,
  },
  {
    id: "comedk-uget",
    name: "COMEDK UGET",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Entrance for private engineering colleges in Karnataka.",
    description:
      "Consortium exam for undergraduate engineering admissions in participating institutions.",
    eligibility: "Class 12 with Physics, Chemistry and Mathematics.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.comedk.org/",
    featured: false,
  },
  {
    id: "mht-cet",
    name: "MHT-CET",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Maharashtra Common Entrance Test.",
    description:
      "State-level exam for engineering, pharmacy and allied professional admissions in Maharashtra.",
    eligibility: "Class 12 as per CET Cell criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://cetcell.mahacet.org/",
    featured: false,
  },
  {
    id: "kcet",
    name: "KCET",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Karnataka Common Entrance Test.",
    description:
      "State-level entrance exam for engineering and allied programs in Karnataka.",
    eligibility: "Class 12 as per KEA rules.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://cetonline.karnataka.gov.in/kea/",
    featured: false,
  },
  {
    id: "wbjee",
    name: "WBJEE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "West Bengal Joint Entrance Examination.",
    description:
      "State-level exam for engineering, technology, pharmacy and architecture programs.",
    eligibility: "Class 12 with required subjects as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://wbjeeb.nic.in/",
    featured: false,
  },
  {
    id: "ts-eapcet",
    name: "TS EAPCET",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Telangana EAPCET for professional courses.",
    description:
      "State-level entrance test for engineering, agriculture and pharmacy programs in Telangana.",
    eligibility: "Class 12 as per TS council requirements.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://eapcet.tsche.ac.in/",
    featured: false,
  },
  {
    id: "ap-eapcet",
    name: "AP EAPCET",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Andhra Pradesh EAPCET.",
    description:
      "State-level entrance test for engineering and allied professional admissions in Andhra Pradesh.",
    eligibility: "Class 12 as per APSCHE guidelines.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://cets.apsche.ap.gov.in/",
    featured: false,
  },
  {
    id: "met-manipal",
    name: "MET (Manipal)",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Manipal Entrance Test for multiple programs.",
    description:
      "Computer-based exam for admissions to various Manipal programs including engineering tracks.",
    eligibility: "Program-specific, usually Class 12 for UG engineering.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.manipal.edu/mu/admission.html",
    featured: false,
  },
  {
    id: "kiitee",
    name: "KIITEE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "KIIT entrance exam for UG/PG programs.",
    description:
      "University entrance exam for B.Tech and several other KIIT programs.",
    eligibility:
      "Program-specific eligibility; typically Class 12 for UG tracks.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://kiitee.kiit.ac.in/",
    featured: false,
  },
  {
    id: "aeee",
    name: "AEEE",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "Amrita Engineering Entrance Examination.",
    description: "Entrance exam for B.Tech admissions in Amrita campuses.",
    eligibility: "Class 12 with PCM as per official criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.amrita.edu/admissions/",
    featured: false,
  },
  {
    id: "ugee-iiith",
    name: "UGEE (IIIT Hyderabad)",
    country: "India",
    countryCode: "IN",
    category: "Engineering",
    shortDesc: "IIIT-H route for select dual-degree programs.",
    description:
      "Specialized admission test for dual-degree undergraduate programs at IIIT Hyderabad.",
    eligibility: "Class 12 with PCM as per IIIT-H policy.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ugadmissions.iiit.ac.in/",
    featured: false,
  },
  {
    id: "uceed",
    name: "UCEED",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Design entrance for B.Des programs.",
    description:
      "National design aptitude exam for undergraduate design admissions in participating institutes.",
    eligibility: "Class 12 or equivalent as per UCEED brochure.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.uceed.iitb.ac.in/",
    featured: false,
  },
  {
    id: "ceed",
    name: "CEED",
    country: "India",
    countryCode: "IN",
    category: "Postgraduate",
    shortDesc: "Design entrance for M.Des admissions.",
    description:
      "National entrance exam for postgraduate design programs and related opportunities.",
    eligibility: "Bachelor degree/diploma as per CEED criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.ceed.iitb.ac.in/",
    featured: false,
  },
  {
    id: "nift-entrance",
    name: "NIFT Entrance Exam",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Fashion and design entrance test.",
    description:
      "Entrance process for undergraduate and postgraduate programs at NIFT campuses.",
    eligibility: "Program-specific as per NIFT admission notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.nift.ac.in/",
    featured: false,
  },
  {
    id: "nid-dat",
    name: "NID DAT",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Design Aptitude Test for NID admissions.",
    description:
      "Two-stage design aptitude process (Prelims and Mains) for NID admissions.",
    eligibility: "Program-specific as per NID admissions criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://admissions.nid.edu/",
    featured: false,
  },
  {
    id: "cuet-ug",
    name: "CUET UG",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc:
      "Common entrance for UG admissions in participating universities.",
    description:
      "National-level entrance test for undergraduate admissions in central and other participating universities.",
    eligibility: "Class 12 or appearing candidates as per notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://cuet.nta.nic.in/",
    featured: false,
  },
  {
    id: "cuet-pg",
    name: "CUET PG",
    country: "India",
    countryCode: "IN",
    category: "Postgraduate",
    shortDesc:
      "Common entrance for PG admissions in participating universities.",
    description:
      "National-level entrance test for postgraduate admissions in participating universities.",
    eligibility: "Bachelor degree or final-year candidates as per criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://exams.nta.ac.in/CUET-PG/",
    featured: false,
  },
  {
    id: "nchmct-jee",
    name: "NCHM JEE",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Hospitality entrance exam for IHM admissions.",
    description:
      "Joint entrance examination for hospitality and hotel administration programs.",
    eligibility: "Class 12 with English as one subject.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://nchmjee.nta.nic.in/",
    featured: false,
  },
  {
    id: "jeecup",
    name: "JEECUP",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "UP polytechnic entrance examination.",
    description:
      "State-level exam for admissions to polytechnic diploma institutions in Uttar Pradesh.",
    eligibility: "Group-specific criteria based on Class 10/12.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://jeecup.admissions.nic.in/",
    featured: false,
  },
  {
    id: "icar-aieea-ug",
    name: "ICAR AIEEA UG",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Agriculture UG entrance pathway.",
    description:
      "Entrance route for undergraduate agriculture and allied science admissions under ICAR quota.",
    eligibility: "Class 12 with relevant science subjects.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://icar.nta.nic.in/",
    featured: false,
  },
  {
    id: "icar-aieea-pg",
    name: "ICAR AIEEA PG",
    country: "India",
    countryCode: "IN",
    category: "Postgraduate",
    shortDesc: "Agriculture PG entrance pathway.",
    description:
      "Entrance route for postgraduate agriculture and allied science admissions under ICAR quota.",
    eligibility: "Relevant bachelor degree in agriculture/allied domain.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://icar.nta.nic.in/",
    featured: false,
  },
  {
    id: "neet-pg",
    name: "NEET PG",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Postgraduate medical entrance for MD/MS/PG Diploma.",
    description:
      "National entrance exam for postgraduate medical courses across India.",
    eligibility: "MBBS degree and internship completion as per NBE rules.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://natboard.edu.in/",
    featured: false,
  },
  {
    id: "inicet",
    name: "INI-CET",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "PG entrance for INI institutes.",
    description:
      "Combined entrance test for PG medical programs at AIIMS, JIPMER, PGIMER and NIMHANS.",
    eligibility: "MBBS/BDS as per INI-CET prospectus.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.aiimsexams.ac.in/",
    featured: false,
  },
  {
    id: "neet-mds",
    name: "NEET MDS",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Dental postgraduate entrance exam.",
    description:
      "National-level entrance test for MDS admissions in dental colleges.",
    eligibility: "BDS degree and internship completion as per NBE rules.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://natboard.edu.in/",
    featured: false,
  },
  {
    id: "aiapget",
    name: "AIAPGET",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "AYUSH postgraduate entrance exam.",
    description:
      "All India AYUSH PG entrance test for Ayurveda, Unani, Siddha and Homeopathy courses.",
    eligibility: "Relevant AYUSH undergraduate degree.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://exams.nta.ac.in/AIAPGET/",
    featured: false,
  },
  {
    id: "aiims-bsc-nursing",
    name: "AIIMS B.Sc Nursing",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Nursing entrance for AIIMS institutes.",
    description:
      "Entrance examination for B.Sc Nursing and related nursing programs at AIIMS.",
    eligibility: "Class 12 with PCB and English as per AIIMS criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.aiimsexams.ac.in/",
    featured: false,
  },
  {
    id: "fmge",
    name: "FMGE",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Screening exam for foreign medical graduates.",
    description:
      "Licensure screening examination for candidates with foreign primary medical qualifications.",
    eligibility: "Foreign medical graduates meeting NMC/NBE criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://natboard.edu.in/",
    featured: false,
  },
  {
    id: "xat",
    name: "XAT",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Management entrance used by XLRI and many B-schools.",
    description:
      "National management aptitude test accepted by top B-schools in India.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://xatonline.in/",
    featured: false,
  },
  {
    id: "mat",
    name: "MAT",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Management Aptitude Test by AIMA.",
    description:
      "Standardized management entrance exam accepted by many institutions.",
    eligibility: "Bachelor degree; final-year students can apply.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://mat.aima.in/",
    featured: false,
  },
  {
    id: "cmat",
    name: "CMAT",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Common Management Admission Test by NTA.",
    description:
      "National management entrance test for AICTE-approved institutions.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://exams.nta.ac.in/CMAT/",
    featured: false,
  },
  {
    id: "snap",
    name: "SNAP",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Symbiosis National Aptitude Test.",
    description:
      "Entrance test for management programs offered by Symbiosis institutes.",
    eligibility: "Bachelor degree as per institute criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.snaptest.org/",
    featured: false,
  },
  {
    id: "nmat",
    name: "NMAT",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "Management admission test accepted by NMIMS and others.",
    description:
      "Computer-based management aptitude test with defined testing windows.",
    eligibility: "Bachelor degree as per participating institutes.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.mba.com/exams/nmat",
    featured: false,
  },
  {
    id: "atma",
    name: "ATMA",
    country: "India",
    countryCode: "IN",
    category: "MBA",
    shortDesc: "AIMS Test for Management Admissions.",
    description:
      "National-level management aptitude test conducted in multiple cycles.",
    eligibility: "Bachelor degree; final-year candidates may apply.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://atmaaims.com/",
    featured: false,
  },
  {
    id: "ipmat",
    name: "IPMAT",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Integrated Programme in Management Aptitude Test.",
    description:
      "Entrance exam for five-year integrated management programs at IIMs and other institutes.",
    eligibility: "Class 12 with age and marks criteria as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.iimidr.ac.in/programmes/ipm/",
    featured: false,
  },
  {
    id: "ailet",
    name: "AILET",
    country: "India",
    countryCode: "IN",
    category: "Law",
    shortDesc: "Law entrance exam for NLU Delhi.",
    description:
      "National-level law entrance exam for BA LLB, LLM and PhD admissions at NLU Delhi.",
    eligibility: "Program-specific criteria as per NLU Delhi notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://nationallawuniversitydelhi.in/",
    featured: false,
  },
  {
    id: "slat",
    name: "SLAT",
    country: "India",
    countryCode: "IN",
    category: "Law",
    shortDesc: "Symbiosis law admission test.",
    description:
      "Entrance test for law programs offered by Symbiosis Law Schools.",
    eligibility: "Class 12 for UG law as per official criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.set-test.org/",
    featured: false,
  },
  {
    id: "mh-cet-law",
    name: "MH CET Law",
    country: "India",
    countryCode: "IN",
    category: "Law",
    shortDesc: "State-level law entrance for Maharashtra colleges.",
    description:
      "Common entrance test for 3-year and 5-year LLB admissions in Maharashtra.",
    eligibility: "Class 12 or graduation depending on course.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://cetcell.mahacet.org/",
    featured: false,
  },
  {
    id: "ssc-cgl",
    name: "SSC CGL",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Combined Graduate Level exam.",
    description:
      "Recruitment exam for Group B and Group C posts in central government departments.",
    eligibility: "Bachelor degree; post-specific criteria apply.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-chsl",
    name: "SSC CHSL",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Combined Higher Secondary Level exam.",
    description:
      "Recruitment exam for central government posts requiring 10+2 qualification.",
    eligibility: "Class 12 or equivalent.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-gd",
    name: "SSC GD Constable",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Constable recruitment exam.",
    description:
      "Recruitment test for General Duty constable posts in CAPFs and related forces.",
    eligibility: "Class 10 as per official notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "rrb-ntpc",
    name: "RRB NTPC",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Railway recruitment for NTPC posts.",
    description:
      "Railway recruitment exam for non-technical popular categories across zones.",
    eligibility: "Class 12 or graduation based on post level.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.rrbcdg.gov.in/",
    featured: false,
  },
  {
    id: "rrb-group-d",
    name: "RRB Group D",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Railway recruitment for Level-1 posts.",
    description:
      "Recruitment exam for track maintainer, helper and other Group D level posts.",
    eligibility: "Class 10/ITI as per post requirements.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.rrbcdg.gov.in/",
    featured: false,
  },
  {
    id: "rrb-je",
    name: "RRB JE",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Railway Junior Engineer recruitment exam.",
    description:
      "Recruitment process for junior engineer and allied technical posts in railways.",
    eligibility: "Diploma/engineering degree as per post criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.rrbcdg.gov.in/",
    featured: false,
  },
  {
    id: "ibps-po",
    name: "IBPS PO",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Bank probationary officer recruitment exam.",
    description:
      "Common recruitment process for PO/MT posts in participating public sector banks.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.ibps.in/",
    featured: false,
  },
  {
    id: "ibps-clerk",
    name: "IBPS Clerk",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Clerical cadre recruitment in public sector banks.",
    description:
      "Common recruitment process for customer service associate clerical posts in participating banks.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.ibps.in/",
    featured: false,
  },
  {
    id: "sbi-po",
    name: "SBI PO",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "State Bank of India PO recruitment exam.",
    description:
      "Competitive recruitment exam for probationary officer posts in SBI.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://sbi.co.in/web/careers",
    featured: false,
  },
  {
    id: "sbi-clerk",
    name: "SBI Clerk",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "State Bank of India clerk recruitment exam.",
    description:
      "Recruitment exam for Junior Associate (Customer Support and Sales) posts in SBI.",
    eligibility: "Bachelor degree in any discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://sbi.co.in/web/careers",
    featured: false,
  },
  {
    id: "rbi-grade-b",
    name: "RBI Grade B",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Reserve Bank officer recruitment exam.",
    description:
      "Selection exam for Grade B officer posts in Reserve Bank of India.",
    eligibility: "Bachelor degree with required marks as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.rbi.org.in/",
    featured: false,
  },
  {
    id: "nda",
    name: "NDA",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "National Defence Academy entrance exam.",
    description: "UPSC exam for entry into NDA and Naval Academy programs.",
    eligibility: "Class 12 (or appearing) with service-specific criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "cds",
    name: "CDS",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Combined Defence Services exam.",
    description:
      "UPSC exam for IMA, INA, AFA and Officers Training Academy admissions.",
    eligibility: "Graduate/engineering degree as per academy criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "afcat",
    name: "AFCAT",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Indian Air Force officer entry exam.",
    description:
      "Selection exam for Flying and Ground Duty branches of Indian Air Force.",
    eligibility: "Graduate/engineering degree as per branch criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://afcat.cdac.in/",
    featured: false,
  },
  {
    id: "capf-ac",
    name: "CAPF (AC)",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Assistant Commandant recruitment exam.",
    description:
      "UPSC exam for Assistant Commandant posts in Central Armed Police Forces.",
    eligibility: "Bachelor degree with physical/medical standards as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "upsc-ese",
    name: "UPSC ESE (IES)",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Engineering Services Examination.",
    description:
      "UPSC exam for recruitment to engineering services in various departments.",
    eligibility: "Engineering degree in relevant discipline.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "upsc-cms",
    name: "UPSC CMS",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Combined Medical Services Examination.",
    description:
      "UPSC exam for recruitment of medical officers in government services.",
    eligibility: "MBBS final year passed/appearing as per notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "ctet",
    name: "CTET",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Central Teacher Eligibility Test.",
    description:
      "Teacher eligibility exam for central government schools and related institutions.",
    eligibility:
      "Senior secondary/graduation with teacher training qualifications.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ctet.nic.in/",
    featured: false,
  },
  {
    id: "ugc-net",
    name: "UGC NET",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Eligibility test for Assistant Professor/JRF.",
    description:
      "National eligibility test for Assistant Professor and JRF in various disciplines.",
    eligibility: "Master degree with required aggregate as per UGC norms.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ugcnet.nta.ac.in/",
    featured: false,
  },
  {
    id: "csir-net",
    name: "CSIR UGC NET",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "NET for science subjects.",
    description:
      "National eligibility test for JRF and lectureship in science disciplines.",
    eligibility: "M.Sc. or equivalent with required criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://csirnet.nta.ac.in/",
    featured: false,
  },
  {
    id: "state-psc",
    name: "State PSC Exams",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "State Public Service Commission recruitment exams.",
    description:
      "State-level civil service recruitment exams for administrative and allied posts.",
    eligibility: "Graduate degree; state-specific eligibility criteria apply.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.india.gov.in/my-government/recruitment-and-training",
    featured: false,
  },
  {
    id: "agniveer",
    name: "Agniveer Recruitment",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Armed forces recruitment under Agnipath scheme.",
    description:
      "Recruitment pathway for short-term service across Indian Army, Navy and Air Force streams.",
    eligibility:
      "Age, education and physical standards as per service-specific notifications.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.joinindianarmy.nic.in/",
    featured: false,
  },
  {
    id: "ca-foundation",
    name: "CA Foundation",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Entry exam for Chartered Accountancy pathway.",
    description:
      "Foundation-level exam by ICAI for students pursuing the CA track.",
    eligibility: "Class 12 pass/appearing with ICAI registration.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.icai.org/",
    featured: false,
  },
  {
    id: "cseet",
    name: "CSEET",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Entry test for Company Secretary pathway.",
    description: "Company Secretary Executive Entrance Test conducted by ICSI.",
    eligibility: "Class 12 pass/appearing as per ICSI rules.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.icsi.edu/",
    featured: false,
  },
  {
    id: "cma-foundation",
    name: "CMA Foundation",
    country: "India",
    countryCode: "IN",
    category: "Undergraduate",
    shortDesc: "Entry exam for CMA pathway.",
    description:
      "Foundation-level examination conducted by ICMAI for Cost and Management Accountancy.",
    eligibility: "Class 12 pass/appearing with ICMAI registration.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://icmai.in/",
    featured: false,
  },
  {
    id: "gpat",
    name: "GPAT",
    country: "India",
    countryCode: "IN",
    category: "Postgraduate",
    shortDesc: "Graduate Pharmacy Aptitude Test.",
    description: "National-level exam for M.Pharm admissions and scholarships.",
    eligibility: "Bachelor degree in Pharmacy.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://exams.nta.ac.in/GPAT/",
    featured: false,
  },
  {
    id: "niper-jee",
    name: "NIPER JEE",
    country: "India",
    countryCode: "IN",
    category: "Postgraduate",
    shortDesc: "PG entrance exam for NIPER institutes.",
    description:
      "Joint entrance exam for selected postgraduate and doctoral programs at NIPER institutes.",
    eligibility: "Program-specific qualifying degree as per NIPER brochure.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://niperadmissions.in/",
    featured: false,
  },
  {
    id: "gk-current-affairs-competitive",
    name: "GK & Current Affairs (Competitive)",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "General studies and current affairs preparation benchmark.",
    description:
      "Used as a core preparation track across multiple competitive exams focused on current affairs and static GK.",
    eligibility: "Open to all aspirants preparing for competitive exams.",
    deadline: "Not applicable",
    examDate: "Year-round preparation",
    applyUrl: "https://www.india.gov.in/",
    featured: false,
  },
  {
    id: "jipmer-nursing",
    name: "JIPMER Nursing",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Entrance pathway for nursing admissions at JIPMER programs.",
    description:
      "Nursing entrance route for programs under JIPMER and aligned admission processes as notified.",
    eligibility: "Class 12 with PCB and English as per official criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://jipmer.edu.in/",
    featured: false,
  },
  {
    id: "neet-ss",
    name: "NEET SS",
    country: "India",
    countryCode: "IN",
    category: "Medical",
    shortDesc: "Super-specialty medical entrance examination.",
    description:
      "National Eligibility cum Entrance Test for admission to DM/MCh and other super-specialty programs.",
    eligibility: "MD/MS/DNB in relevant specialty as per NBE/NMC criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://natboard.edu.in/",
    featured: false,
  },
  {
    id: "upsc-ifs-forest",
    name: "UPSC IFoS (Forest Service)",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Indian Forest Service exam through UPSC process.",
    description:
      "UPSC pathway for recruitment to Indian Forest Service with prelims, mains and interview stages.",
    eligibility: "Graduate in eligible disciplines as per UPSC notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "upsc-geologist",
    name: "UPSC Geo-Scientist",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "UPSC Combined Geo-Scientist recruitment exam.",
    description:
      "Recruitment exam for geologist and allied scientific posts in central government departments.",
    eligibility: "Relevant postgraduate qualification as notified by UPSC.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "upsc-epfo",
    name: "UPSC EPFO",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "EPFO Enforcement Officer / APFC recruitment exam.",
    description:
      "UPSC-conducted recruitment process for EPFO enforcement and accounts posts.",
    eligibility: "Graduate degree as per official notification.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.upsc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-mts",
    name: "SSC MTS",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Multi-Tasking Staff recruitment exam by SSC.",
    description:
      "Recruitment exam for Multi-Tasking Staff and Havaldar posts under central government offices.",
    eligibility: "Class 10 or equivalent as per SSC rules.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-cpo",
    name: "SSC CPO",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Sub-Inspector recruitment in CAPFs and Delhi Police.",
    description:
      "Combined Police Organization exam for SI posts in Delhi Police and CAPFs.",
    eligibility: "Graduate degree with physical standards as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-je",
    name: "SSC JE",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Junior Engineer recruitment exam by SSC.",
    description:
      "Recruitment exam for civil, electrical and mechanical junior engineer posts.",
    eligibility: "Diploma/degree in relevant engineering branch.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ssc-stenographer",
    name: "SSC Stenographer",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Stenographer Grade C and D recruitment exam.",
    description:
      "SSC recruitment process for stenographer posts in various ministries and departments.",
    eligibility: "Class 12 or equivalent with stenography skill test.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://ssc.gov.in/",
    featured: false,
  },
  {
    id: "ibps-rrb-po",
    name: "IBPS RRB PO",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Officer Scale-I recruitment in Regional Rural Banks.",
    description:
      "IBPS recruitment process for probationary officer-level roles in RRBs.",
    eligibility: "Graduate degree as per IBPS criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.ibps.in/",
    featured: false,
  },
  {
    id: "rbi-assistant",
    name: "RBI Assistant",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Reserve Bank assistant-level recruitment exam.",
    description:
      "Recruitment process for assistant posts in RBI offices across India.",
    eligibility: "Graduate degree with language proficiency as notified.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.rbi.org.in/",
    featured: false,
  },
  {
    id: "nabard-grade-a",
    name: "NABARD Grade A",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Assistant Manager recruitment in NABARD.",
    description:
      "Competitive exam for Grade A officer posts in the National Bank for Agriculture and Rural Development.",
    eligibility: "Program-specific graduation/postgraduation criteria.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.nabard.org/",
    featured: false,
  },
  {
    id: "sidbi-grade-a",
    name: "SIDBI Grade A",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Assistant Manager recruitment in SIDBI.",
    description:
      "Recruitment exam for Grade A officers in Small Industries Development Bank of India.",
    eligibility: "Graduate/postgraduate qualification as per SIDBI notice.",
    deadline: "Official schedule",
    examDate: "Annual",
    applyUrl: "https://www.sidbi.in/",
    featured: false,
  },
  {
    id: "bank-po-combined",
    name: "Bank PO (Combined Prep Track)",
    country: "India",
    countryCode: "IN",
    category: "Government",
    shortDesc: "Common prep track for public-sector Bank PO exams.",
    description:
      "Combined preparation track aligned to IBPS PO, SBI PO and similar officer-level bank recruitment patterns.",
    eligibility: "Graduate degree in any discipline.",
    deadline: "Multiple schedules",
    examDate: "Multiple cycles yearly",
    applyUrl: "https://www.ibps.in/",
    featured: false,
  },
  {
    id: "psat-nmsqt",
    name: "PSAT/NMSQT",
    country: "United States",
    countryCode: "US",
    category: "Undergraduate",
    shortDesc: "Preliminary SAT and National Merit scholarship qualifier.",
    description:
      "College Board assessment used as SAT preparation and scholarship qualifying test in US schools.",
    eligibility: "Typically high school students.",
    deadline: "School-based schedule",
    examDate: "Annual windows",
    applyUrl: "https://satsuite.collegeboard.org/psat-nmsqt",
    featured: false,
  },
  {
    id: "ap-calculus",
    name: "AP Calculus (AB/BC)",
    country: "United States",
    countryCode: "US",
    category: "Undergraduate",
    shortDesc: "Advanced Placement calculus exams by College Board.",
    description:
      "College-level calculus assessment for high school students targeting credit/placement.",
    eligibility: "High school students enrolled through registered schools.",
    deadline: "School registration schedule",
    examDate: "May session",
    applyUrl: "https://apstudents.collegeboard.org/courses/ap-calculus-ab",
    featured: false,
  },
  {
    id: "gre-subject-test",
    name: "GRE Subject Test",
    country: "United States",
    countryCode: "US",
    category: "Postgraduate",
    shortDesc: "Subject-specific GRE for selected graduate programs.",
    description:
      "Subject-focused GRE exam used by some graduate departments to evaluate domain readiness.",
    eligibility: "Graduate aspirants in relevant disciplines.",
    deadline: "Official schedule",
    examDate: "Limited annual windows",
    applyUrl: "https://www.ets.org/gre/test-takers/subject-test/about.html",
    featured: false,
  },
];

const INDIA_SYLLABUS_TEMPLATES = {
  engineering: {
    summary:
      "Physics, Chemistry, Mathematics with exam-level problem solving and time-based practice.",
    sections: [
      {
        title: "Mathematics",
        topics: [
          "Algebra, coordinate geometry, trigonometry, calculus, vectors and 3D geometry",
          "Permutation and combination, probability, sequence and series",
          "Statistics and mathematical reasoning",
        ],
      },
      {
        title: "Physics",
        topics: [
          "Mechanics, thermodynamics, waves and oscillations",
          "Electrostatics, current electricity, magnetism and electromagnetic induction",
          "Optics, modern physics, semiconductors and communication systems",
        ],
      },
      {
        title: "Chemistry",
        topics: [
          "Physical chemistry: mole concept, equilibrium, kinetics, thermodynamics",
          "Inorganic chemistry: periodic trends, chemical bonding, coordination compounds",
          "Organic chemistry: reaction mechanisms, hydrocarbons, biomolecules, polymers",
        ],
      },
    ],
  },
  medicalUG: {
    summary:
      "Class 11 and 12 Physics, Chemistry and Biology with strong NCERT alignment.",
    sections: [
      {
        title: "Biology",
        topics: [
          "Diversity, structural organization, cell structure and function",
          "Genetics and evolution, ecology and environment",
          "Human physiology, reproduction, biotechnology and health",
        ],
      },
      {
        title: "Physics",
        topics: [
          "Mechanics, heat and thermodynamics",
          "Electromagnetism, optics, modern physics",
          "Units, measurements, error analysis and data interpretation",
        ],
      },
      {
        title: "Chemistry",
        topics: [
          "Atomic structure, states of matter, chemical equilibrium",
          "Chemical bonding, p-block and d-block chemistry",
          "Organic fundamentals, biomolecules and everyday chemistry",
        ],
      },
    ],
  },
  medicalPG: {
    summary:
      "Integrated MBBS/BDS clinical and pre-clinical subjects with concept-based application.",
    sections: [
      {
        title: "Pre-Clinical and Para-Clinical",
        topics: [
          "Anatomy, physiology, biochemistry",
          "Pathology, microbiology, pharmacology, forensic medicine",
          "PSM and interpretation-based fundamentals",
        ],
      },
      {
        title: "Clinical Subjects",
        topics: [
          "Medicine and allied branches",
          "Surgery and allied branches",
          "Obstetrics and gynecology, pediatrics, orthopedics, ENT, ophthalmology",
        ],
      },
      {
        title: "Exam Focus",
        topics: [
          "Clinical scenario-based MCQs",
          "Image-based and data interpretation questions",
          "Recent guideline and protocol updates",
        ],
      },
    ],
  },
  mba: {
    summary:
      "Verbal ability, quantitative aptitude, logical reasoning and data interpretation.",
    sections: [
      {
        title: "Verbal Ability and Reading",
        topics: [
          "Reading comprehension and inference",
          "Para jumbles, sentence correction and verbal logic",
          "Vocabulary usage in context",
        ],
      },
      {
        title: "Quantitative Aptitude",
        topics: [
          "Arithmetic, algebra, number systems and geometry",
          "Modern math and data sufficiency patterns",
          "Speed-accuracy strategy for timed sections",
        ],
      },
      {
        title: "Reasoning and Data Interpretation",
        topics: [
          "Logical puzzles, arrangements and analytical reasoning",
          "Tables, charts, caselets and mixed DI sets",
          "Decision-making or business awareness (exam dependent)",
        ],
      },
    ],
  },
  law: {
    summary:
      "Legal reasoning, logical reasoning, language comprehension, GK and quantitative basics.",
    sections: [
      {
        title: "Language and Comprehension",
        topics: [
          "Reading comprehension with inference",
          "Grammar, vocabulary and contextual usage",
          "Passage-based analytical questions",
        ],
      },
      {
        title: "Legal and Logical Reasoning",
        topics: [
          "Principle-fact legal reasoning",
          "Critical reasoning, assumptions and conclusions",
          "Analytical logic and argument evaluation",
        ],
      },
      {
        title: "GK and Quantitative Techniques",
        topics: [
          "Current affairs and static GK",
          "Basic arithmetic and data interpretation",
          "Legal current developments and constitutional basics",
        ],
      },
    ],
  },
  government: {
    summary:
      "General awareness, reasoning, aptitude, language and post-specific technical/domain papers.",
    sections: [
      {
        title: "General Studies and Awareness",
        topics: [
          "History, polity, economy, geography and science",
          "Current affairs and government schemes",
          "Constitution and governance basics",
        ],
      },
      {
        title: "Aptitude and Reasoning",
        topics: [
          "Quantitative aptitude and arithmetic",
          "Logical and analytical reasoning",
          "Data interpretation and problem solving",
        ],
      },
      {
        title: "Language and Optional Domain",
        topics: [
          "English and/or regional language comprehension",
          "Writing, grammar and communication",
          "Technical/domain papers as per notification",
        ],
      },
    ],
  },
  undergraduate: {
    summary:
      "Class 11 and 12 based aptitude, language and domain subject preparation.",
    sections: [
      {
        title: "Language and Communication",
        topics: [
          "Reading comprehension and vocabulary",
          "Grammar, verbal usage and writing fundamentals",
          "Contextual interpretation and verbal reasoning",
        ],
      },
      {
        title: "Aptitude and Reasoning",
        topics: [
          "Basic quantitative aptitude",
          "Logical and analytical reasoning",
          "Data interpretation and numerical applications",
        ],
      },
      {
        title: "Domain Knowledge",
        topics: [
          "Subject-specific sections as per course",
          "Class 11 and 12 concept alignment",
          "Section-wise strategy based on official pattern",
        ],
      },
    ],
  },
  postgraduate: {
    summary:
      "Core discipline knowledge, analytical reasoning and application-focused questions.",
    sections: [
      {
        title: "Core Subject Coverage",
        topics: [
          "Fundamental and advanced UG-level concepts",
          "Applied problem solving and interpretation",
          "Discipline-specific depth areas",
        ],
      },
      {
        title: "Analytical and Quantitative Components",
        topics: [
          "Reasoning and analytical thinking",
          "Numerical and data-based evaluation",
          "Case-based or research orientation (where applicable)",
        ],
      },
      {
        title: "Exam Strategy",
        topics: [
          "Previous-year pattern and weightage analysis",
          "Section prioritization and attempt sequencing",
          "Accuracy management under time pressure",
        ],
      },
    ],
  },
  design: {
    summary:
      "Creativity, design aptitude, visualization, drawing and studio/portfolio readiness.",
    sections: [
      {
        title: "Design Aptitude",
        topics: [
          "Observation, visual reasoning and creativity",
          "Design sensitivity and problem framing",
          "Innovation and user-centered thinking",
        ],
      },
      {
        title: "Drawing and Visualization",
        topics: [
          "Perspective, composition and form development",
          "Sketching speed, line quality and storyboarding",
          "Color, material and space interpretation",
        ],
      },
      {
        title: "Studio and Interview Preparation",
        topics: [
          "Portfolio and statement of purpose alignment",
          "Situation tests or studio tasks (exam dependent)",
          "Design communication and critique handling",
        ],
      },
    ],
  },
};

const INDIA_SYLLABUS_OVERRIDES = {
  "jee-main": {
    summary: "PCM from Class 11 and 12 with NTA pattern and chapter-level weightage.",
    sections: [
      {
        title: "Mathematics",
        topics: [
          "Functions, limits, continuity and differentiation",
          "Integral calculus, differential equations, vectors and 3D",
          "Coordinate geometry, algebra and probability",
        ],
      },
      {
        title: "Physics",
        topics: [
          "Mechanics and rotational dynamics",
          "Current electricity, magnetism, EMI and AC",
          "Optics, modern physics and semiconductor electronics",
        ],
      },
      {
        title: "Chemistry",
        topics: [
          "Physical chemistry numericals and theory",
          "Inorganic NCERT-heavy chapters",
          "Organic mechanisms, named reactions and applications",
        ],
      },
    ],
  },
  "jee-advanced": {
    summary:
      "Advanced multi-concept PCM with deeper conceptual understanding and high difficulty.",
    sections: [
      {
        title: "Mathematics",
        topics: [
          "Advanced calculus and differential equations",
          "Complex numbers, vectors, 3D and conics",
          "Combinatorics, probability and inequality-based thinking",
        ],
      },
      {
        title: "Physics",
        topics: [
          "Mechanics with constraint-based problems",
          "Electromagnetism and modern physics integration",
          "Thermal physics, waves and optics with derivation logic",
        ],
      },
      {
        title: "Chemistry",
        topics: [
          "Physical chemistry with mixed-concept numericals",
          "Inorganic periodic trends and coordination chemistry",
          "Organic stereochemistry, mechanism and synthesis routes",
        ],
      },
    ],
  },
  "neet-ug": {
    summary: "PCB with strong NCERT fidelity and medical entrance style MCQs.",
    sections: [
      {
        title: "Biology",
        topics: [
          "Cell biology, genetics, ecology and evolution",
          "Human physiology, reproduction and health",
          "Plant physiology and biotechnology",
        ],
      },
      {
        title: "Physics",
        topics: [
          "Mechanics and thermodynamics",
          "Electricity, magnetism and optics",
          "Modern physics and measurement-based questions",
        ],
      },
      {
        title: "Chemistry",
        topics: [
          "Physical chemistry and mole-based calculations",
          "Inorganic NCERT and periodicity",
          "Organic basics, reactions and biomolecule chemistry",
        ],
      },
    ],
  },
  cat: {
    summary: "VARC, DILR and QA with adaptive test strategy and speed-accuracy balance.",
    sections: [
      {
        title: "VARC",
        topics: [
          "Reading comprehension, para summary and para jumbles",
          "Critical interpretation and inference",
          "Context-driven vocabulary and sentence logic",
        ],
      },
      {
        title: "DILR",
        topics: [
          "Arrangements, games and tournament puzzles",
          "Tables, charts and mixed DI caselets",
          "Selection and sequencing of sets under time constraints",
        ],
      },
      {
        title: "Quantitative Ability",
        topics: [
          "Arithmetic, algebra, geometry and number systems",
          "Modern math, probability and set-based applications",
          "Question selection strategy and approximation methods",
        ],
      },
    ],
  },
  "upsc-cse": {
    summary: "Three-stage exam: Prelims, Mains and Interview with broad GS coverage.",
    sections: [
      {
        title: "Prelims",
        topics: [
          "General Studies I: history, polity, economy, geography, environment",
          "CSAT: comprehension, reasoning and basic numeracy",
          "Current affairs and elimination strategy",
        ],
      },
      {
        title: "Mains",
        topics: [
          "Essay and General Studies I to IV",
          "Optional subject papers and answer writing structure",
          "Ethics, integrity and case-study handling",
        ],
      },
      {
        title: "Personality Test",
        topics: [
          "DAF-based preparation and opinion articulation",
          "Situational judgement and administrative perspective",
          "Communication clarity and balanced reasoning",
        ],
      },
    ],
  },
  clat: {
    summary:
      "Passage-driven legal and logical reasoning with current affairs and quantitative basics.",
    sections: [
      {
        title: "English and Comprehension",
        topics: [
          "Passage interpretation and inference",
          "Vocabulary in context and grammar awareness",
          "Critical reading speed and accuracy",
        ],
      },
      {
        title: "Legal and Logical Reasoning",
        topics: [
          "Principle-fact legal reasoning",
          "Argument analysis and logical consistency",
          "Contemporary legal issues and application",
        ],
      },
      {
        title: "GK and Quantitative Techniques",
        topics: [
          "Current affairs and static legal GK",
          "Data interpretation and arithmetic",
          "Section balancing and timed practice",
        ],
      },
    ],
  },
  gate: {
    summary:
      "General Aptitude, Engineering Mathematics and subject paper as per chosen discipline.",
    sections: [
      {
        title: "General Aptitude",
        topics: [
          "Verbal ability and numerical ability",
          "Data interpretation and reasoning",
          "Language comprehension and logic",
        ],
      },
      {
        title: "Engineering Mathematics",
        topics: [
          "Linear algebra, calculus, differential equations",
          "Probability, statistics and numerical methods",
          "Discrete mathematics (paper dependent)",
        ],
      },
      {
        title: "Core Subject Paper",
        topics: [
          "Discipline-specific topics for selected GATE paper",
          "Previous-year trend based high-weight modules",
          "NAT, MCQ and MSQ pattern-oriented practice",
        ],
      },
    ],
  },
};

function cloneSyllabusSections(sections) {
  if (!Array.isArray(sections)) return [];
  return sections.map((section) => ({
    title: section.title,
    topics: Array.isArray(section.topics) ? section.topics.slice() : [],
  }));
}

function getIndianSyllabusTemplateKey(exam) {
  const id = String(exam.id || "").toLowerCase();
  const category = String(exam.category || "").toLowerCase();

  if (category.includes("engineering")) return "engineering";
  if (category.includes("medical")) {
    if (
      id.includes("pg") ||
      id.includes("inicet") ||
      id.includes("fmge") ||
      id.includes("aiapget")
    ) {
      return "medicalPG";
    }
    return "medicalUG";
  }
  if (category.includes("mba")) return "mba";
  if (category.includes("law")) return "law";
  if (category.includes("government")) return "government";
  if (category.includes("undergraduate")) return "undergraduate";
  if (category.includes("postgraduate")) return "postgraduate";
  if (
    category.includes("design") ||
    category.includes("architecture") ||
    id.includes("nata") ||
    id.includes("nift") ||
    id.includes("nid") ||
    id.includes("uceed") ||
    id.includes("ceed")
  ) {
    return "design";
  }

  return "undergraduate";
}

function buildIndianDynamicSyllabus(exam) {
  const id = String(exam.id || "").toLowerCase();
  const override = INDIA_SYLLABUS_OVERRIDES[id];
  if (override) {
    return {
      summary: override.summary,
      sections: cloneSyllabusSections(override.sections),
    };
  }

  const templateKey = getIndianSyllabusTemplateKey(exam);
  const template = INDIA_SYLLABUS_TEMPLATES[templateKey];
  if (!template) return null;

  return {
    summary: `${exam.name} typically covers ${template.summary} Verify the current official notification for yearly changes.`,
    sections: cloneSyllabusSections(template.sections),
  };
}

for (let i = 0; i < EXAMS_DATA.length; i += 1) {
  const exam = EXAMS_DATA[i];
  if (!exam || exam.country !== "India") continue;

  const dynamicSyllabus = buildIndianDynamicSyllabus(exam);
  if (!dynamicSyllabus) continue;

  const nextExam = { ...exam };
  if (!nextExam.syllabus || !String(nextExam.syllabus).trim()) {
    nextExam.syllabus = dynamicSyllabus.summary;
  }
  if (
    !Array.isArray(nextExam.syllabusSections) ||
    nextExam.syllabusSections.length === 0
  ) {
    nextExam.syllabusSections = dynamicSyllabus.sections;
  }
  if (!nextExam.syllabusSource) {
    nextExam.syllabusSource = "dynamic-india";
  }
  if (!nextExam.syllabusNote) {
    nextExam.syllabusNote =
      "Dynamic syllabus guidance generated for this Indian exam. Use the official notification as final authority.";
  }

  EXAMS_DATA[i] = nextExam;
}

// Categories and countries for filters
const CATEGORIES = [
  "All",
  "Assessments / Interviews / Skills",
  "Business / Finance / Accounting",
  "Design / Architecture / Arts",
  "Engineering",
  "English Language Proficiency (Global)",
  "Government",
  "Language",
  "Law",
  "MBA",
  "Medical",
  "Medical / Health Sciences",
  "Oxford / Cambridge / UK-Specific",
  "Postgraduate",
  "Postgraduate / Graduate",
  "School / Pre-University / High School",
  "Science / Math / Olympiads",
  "Undergraduate",
  "Undergraduate Admission",
  "Undergraduate Admission, Medical / Health Sciences",
];
const COUNTRIES = [
  "All",
  "Australia",
  "Australia / Ireland / UK",
  "Australia / New Zealand",
  "China",
  "Country-specific",
  "Europe",
  "Germany",
  "Global",
  "India",
  "India / Country-specific",
  "International",
  "Japan",
  "UK",
  "UK / Global",
  "United Kingdom",
  "United States",
  "USA",
  "USA / Canada / Global",
  "USA / Global",
  "Varies",
];
