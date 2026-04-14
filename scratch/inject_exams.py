import re
import json

with open("c:/Users/garvi/OneDrive/Desktop/exam gyan (4)/exam gyan (2)/exam gyan/data/exams.js", "r", encoding="utf-8") as f:
    content = f.read()

# Find the start and end of EXAMS_DATA array
start_idx = content.find("const EXAMS_DATA = [")
if start_idx == -1:
    print("Could not find EXAMS_DATA")
    exit()

# We just need to find existing Indian exams by name
matches = re.finditer(r'name:\s*["\']([^"\']+)["\']', content)
existing_names = set(m.group(1).lower() for m in matches)

print(len(existing_names))

new_exams = [
    {
        "id": "ssc-cgl",
        "name": "SSC CGL",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Staff Selection Commission Combined Graduate Level.",
        "description": "National level exam conducted by SSC for recruitment to various Group B and Group C posts in ministries, departments, and organizations of the Government of India.",
        "eligibility": "Bachelor's degree from a recognized university. Age limits vary by post (typically 18-32 years).",
        "deadline": "2025-05-01",
        "examDate": "Aug 2025",
        "applyUrl": "https://ssc.nic.in/",
        "featured": False
    },
    {
        "id": "rrb-ntpc",
        "name": "RRB NTPC",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Railway Recruitment Board Non-Technical Popular Categories.",
        "description": "Exam for recruitment to various non-technical posts in the Indian Railways such as Station Master, Ticket Clerk, Goods Guard, etc.",
        "eligibility": "Class 12 for undergraduate posts; Bachelor's degree for graduate posts.",
        "deadline": "2025-06-15",
        "examDate": "Sep 2025",
        "applyUrl": "https://indianrailways.gov.in/",
        "featured": False
    },
    {
        "id": "sbi-po",
        "name": "SBI PO",
        "country": "India",
        "countryCode": "IN",
        "category": "Business / Finance / Accounting",
        "shortDesc": "State Bank of India Probationary Officer.",
        "description": "Recruitment exam for Probationary Officers in the State Bank of India, highly competitive and prestigious banking job.",
        "eligibility": "Graduation in any discipline. Final year students can also apply.",
        "deadline": "2025-09-30",
        "examDate": "Nov 2025",
        "applyUrl": "https://sbi.co.in/web/careers",
        "featured": False
    },
    {
        "id": "ibps-po",
        "name": "IBPS PO",
        "country": "India",
        "countryCode": "IN",
        "category": "Business / Finance / Accounting",
        "shortDesc": "Institute of Banking Personnel Selection Probationary Officer.",
        "description": "Common recruitment process for PO/MT in participating public sector banks.",
        "eligibility": "A Degree (Graduation) in any discipline from a recognized University.",
        "deadline": "2025-08-20",
        "examDate": "Oct 2025",
        "applyUrl": "https://www.ibps.in/",
        "featured": False
    },
    {
        "id": "nda",
        "name": "NDA",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "National Defence Academy & Naval Academy Examination.",
        "description": "Conducted by UPSC for admission to the Army, Navy, and Air Force wings of the NDA and Indian Naval Academy Course.",
        "eligibility": "Class 12 pass (Physics and Math required for Air Force/Navy). Unmarried candidates only.",
        "deadline": "2025-01-09",
        "examDate": "Apr 2025",
        "applyUrl": "https://upsc.gov.in/",
        "featured": False
    },
    {
        "id": "cds",
        "name": "CDS",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Combined Defence Services Examination.",
        "description": "Conducted by UPSC for recruitment to Indian Military Academy, Officers Training Academy, Indian Naval Academy, and Indian Air Force Academy.",
        "eligibility": "Bachelor's Degree from a recognized university.",
        "deadline": "2025-01-09",
        "examDate": "Apr 2025",
        "applyUrl": "https://upsc.gov.in/",
        "featured": False
    },
    {
        "id": "afcat",
        "name": "AFCAT",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Air Force Common Admission Test.",
        "description": "Exam conducted by the Indian Air Force to recruit Class-I Gazetted Officers in Flying and Ground Duties (Technical and Non-Technical).",
        "eligibility": "Graduation (min 60%) with Math & Physics at 10+2 level for Flying/Tech branches.",
        "deadline": "2025-06-30",
        "examDate": "Aug 2025",
        "applyUrl": "https://afcat.cdac.in/",
        "featured": False
    },
    {
        "id": "cuet-ug",
        "name": "CUET UG",
        "country": "India",
        "countryCode": "IN",
        "category": "Undergraduate",
        "shortDesc": "Common University Entrance Test for Undergraduates.",
        "description": "National level exam conducted by NTA for admission to UG courses in Central Universities and other participating institutions.",
        "eligibility": "Class 12 passed or appearing from a recognized board.",
        "deadline": "2025-03-26",
        "examDate": "May 2025",
        "applyUrl": "https://exams.nta.ac.in/CUET-UG/",
        "featured": True
    },
    {
        "id": "cuet-pg",
        "name": "CUET PG",
        "country": "India",
        "countryCode": "IN",
        "category": "Postgraduate",
        "shortDesc": "Common University Entrance Test for Postgraduates.",
        "description": "National level exam by NTA for admission to postgraduate courses in Central, State, Private, and Deemed universities.",
        "eligibility": "Bachelor's degree or appearing for the final year.",
        "deadline": "2025-01-24",
        "examDate": "Mar 2025",
        "applyUrl": "https://exams.nta.ac.in/CUET-PG/",
        "featured": False
    },
    {
        "id": "bitsat",
        "name": "BITSAT",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "BITS Admission Test.",
        "description": "Conducted by BITS Pilani for admission to integrated first-degree programs at BITS campuses in Pilani, Goa, and Hyderabad.",
        "eligibility": "Class 12 board exams with Physics, Chemistry, and Mathematics (or Biology for B.Pharm) with at least 75% overall.",
        "deadline": "2025-04-10",
        "examDate": "May 2025",
        "applyUrl": "https://www.bitsadmission.com/",
        "featured": False
    },
    {
        "id": "viteee",
        "name": "VITEEE",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Vellore Institute of Technology Engineering Entrance Examination.",
        "description": "For admission to B.Tech programs at VIT Vellore, Chennai, AP, and Bhopal campuses.",
        "eligibility": "Class 12 with a minimum of 60% in Physics, Chemistry, and Mathematics/Biology.",
        "deadline": "2025-03-31",
        "examDate": "Apr 2025",
        "applyUrl": "https://viteee.vit.ac.in/",
        "featured": False
    },
    {
        "id": "wbjee",
        "name": "WBJEE",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "West Bengal Joint Entrance Examination.",
        "description": "State-level exam for admission to undergraduate courses in Engineering & Technology, Pharmacy, and Architecture in West Bengal.",
        "eligibility": "Class 12 with Physics, Mathematics, and Chemistry/Biology/Biotechnology/Computer Science.",
        "deadline": "2025-01-31",
        "examDate": "Apr 2025",
        "applyUrl": "https://wbjeeb.nic.in/",
        "featured": False
    },
    {
        "id": "mht-cet",
        "name": "MHT CET",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Maharashtra Health and Technical Common Entrance Test.",
        "description": "State-level entrance test for admission to Engineering, Pharmacy, and Agriculture courses in Maharashtra.",
        "eligibility": "Class 12 passed from a recognized board in India with PC/PCB/PCM.",
        "deadline": "2025-03-01",
        "examDate": "Apr 2025",
        "applyUrl": "https://cetcell.mahacet.org/",
        "featured": False
    },
    {
        "id": "comedk-uget",
        "name": "COMEDK UGET",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Consortium of Medical, Engineering and Dental Colleges of Karnataka UGET.",
        "description": "State-level entrance exam for admission to undergraduate engineering courses in private engineering colleges in Karnataka.",
        "eligibility": "Class 12 with Physics, Chemistry, Mathematics and English with 45% aggregate.",
        "deadline": "2025-04-05",
        "examDate": "May 2025",
        "applyUrl": "https://www.comedk.org/",
        "featured": False
    },
    {
        "id": "kcet",
        "name": "KCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Karnataka Common Entrance Test.",
        "description": "Regulated by KEA for admission to professional courses like Engineering Technology, B.Pharma, Diploma in Pharmacy, Agriculture courses, and Veterinary courses.",
        "eligibility": "Class 12 with English, Physics, Chemistry and Mathematics/Biology.",
        "deadline": "2025-02-10",
        "examDate": "Apr 2025",
        "applyUrl": "https://cetonline.karnataka.gov.in/kea/",
        "featured": False
    },
    {
        "id": "ts-eamcet",
        "name": "TS EAMCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Telangana State Engineering, Agriculture & Medical Common Entrance Test.",
        "description": "State-level exam for admission to Engineering, Medical, and Agricultural courses in Telangana.",
        "eligibility": "Class 12 passed/appearing with Physics, Chemistry, Mathematics/Biology.",
        "deadline": "2025-04-06",
        "examDate": "May 2025",
        "applyUrl": "https://eamcet.tsche.ac.in/",
        "featured": False
    },
    {
        "id": "nata",
        "name": "NATA",
        "country": "India",
        "countryCode": "IN",
        "category": "Design / Architecture / Arts",
        "shortDesc": "National Aptitude Test in Architecture.",
        "description": "National level examination for admission to undergraduate programs in Architecture (5-year B.Arch) across India.",
        "eligibility": "Class 12 passed or 10+3 Diploma with Mathematics. Min 50% aggregate.",
        "deadline": "2025-03-15",
        "examDate": "Multiple dates (Apr-Jul)",
        "applyUrl": "https://www.nata.in/",
        "featured": False
    },
    {
        "id": "uceed",
        "name": "UCEED",
        "country": "India",
        "countryCode": "IN",
        "category": "Design / Architecture / Arts",
        "shortDesc": "Undergraduate Common Entrance Examination for Design.",
        "description": "Conducted by IIT Bombay for admission to the B.Des programs at IIT Bombay, IIT Delhi, IIT Guwahati, IIT Hyderabad, and IIITDM Jabalpur.",
        "eligibility": "Passed Class 12 in any stream (Science, Commerce, or Arts & Humanities).",
        "deadline": "2024-10-31",
        "examDate": "Jan 2025",
        "applyUrl": "https://www.uceed.iitb.ac.in/",
        "featured": False
    },
    {
        "id": "nift-entrance",
        "name": "NIFT Entrance Exam",
        "country": "India",
        "countryCode": "IN",
        "category": "Design / Architecture / Arts",
        "shortDesc": "National Institute of Fashion Technology Entrance Examination.",
        "description": "For admission to various undergraduate (B.Des, B.FTech) and postgraduate (M.Des, MFM, M.FTech) design programs.",
        "eligibility": "Class 12 passed for UG; Bachelor's degree for PG.",
        "deadline": "2025-01-03",
        "examDate": "Feb 2025",
        "applyUrl": "https://www.nift.ac.in/",
        "featured": False
    },
    {
        "id": "nimcet",
        "name": "NIMCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Postgraduate",
        "shortDesc": "NIT MCA Common Entrance Test.",
        "description": "National-level entrance exam conducted by NITs for admission to their Master of Computer Applications (MCA) programme.",
        "eligibility": "B.Sc. / B.Sc. (Hons) / BCA / BIT or B.E. / B.Tech with 60% marks.",
        "deadline": "2025-04-20",
        "examDate": "Jun 2025",
        "applyUrl": "https://www.nimcet.in/",
        "featured": False
    },
    {
        "id": "ctet",
        "name": "CTET",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Central Teacher Eligibility Test.",
        "description": "National-level exam conducted by CBSE to determine the eligibility of candidates for appointment as teachers for Classes 1 to 8.",
        "eligibility": "Class 12 + D.El.Ed/B.El.Ed (for Paper 1); Graduation + B.Ed / D.El.Ed (for Paper 2).",
        "deadline": "2025-04-02",
        "examDate": "Jul 2025",
        "applyUrl": "https://ctet.nic.in/",
        "featured": False
    },
    {
        "id": "ugc-net",
        "name": "UGC NET",
        "country": "India",
        "countryCode": "IN",
        "category": "Postgraduate",
        "shortDesc": "University Grants Commission National Eligibility Test.",
        "description": "Exam to determine eligibility for the post of Assistant Professor and/or Junior Research Fellowship award in Indian universities.",
        "eligibility": "Master's degree or equivalent with at least 55% marks.",
        "deadline": "2025-05-10",
        "examDate": "Jun 2025",
        "applyUrl": "https://ugcnet.nta.nic.in/",
        "featured": False
    },
    {
        "id": "csir-net",
        "name": "CSIR NET",
        "country": "India",
        "countryCode": "IN",
        "category": "Postgraduate",
        "shortDesc": "Council of Scientific and Industrial Research National Eligibility Test.",
        "description": "Eligibility test for Junior Research Fellowship (JRF) and for Lectureship/Assistant Professor in science subjects.",
        "eligibility": "M.Sc. or equivalent degree, Integrated BS-MS, BS-4 years, BE, BTech, BPharma, MBBS with at least 55% marks.",
        "deadline": "2025-05-30",
        "examDate": "Jun 2025",
        "applyUrl": "https://csirnet.nta.nic.in/",
        "featured": False
    },
    {
        "id": "neet-pg",
        "name": "NEET PG",
        "country": "India",
        "countryCode": "IN",
        "category": "Medical / Health Sciences",
        "shortDesc": "National Eligibility cum Entrance Test for Postgraduate Medical Courses.",
        "description": "Single-window entrance examination for MD/MS and PG Diploma courses.",
        "eligibility": "MBBS degree or Provisional MBBS Pass Certificate and completed 1 year of internship.",
        "deadline": "2025-05-06",
        "examDate": "Jun 2025",
        "applyUrl": "https://nbe.edu.in/",
        "featured": False
    },
    {
        "id": "ini-cet",
        "name": "INI-CET",
        "country": "India",
        "countryCode": "IN",
        "category": "Medical / Health Sciences",
        "shortDesc": "Institute of National Importance Combined Entrance Test.",
        "description": "For admission to PG courses (MD/MS/M.Ch/DM/MDS) at AIIMS, JIPMER, PGIMER, and NIMHANS.",
        "eligibility": "MBBS degree from recognized university with required minimum marks and 1-year internship.",
        "deadline": "2025-10-10",
        "examDate": "Nov 2025",
        "applyUrl": "https://www.aiimsexams.ac.in/",
        "featured": False
    },
    {
        "id": "xat",
        "name": "XAT",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "Xavier Aptitude Test.",
        "description": "National-level management entrance examination conducted by XLRI Jamshedpur for admission to MBA/PGDM programs.",
        "eligibility": "Recognized Bachelor's degree of minimum three years duration or equivalent in any discipline.",
        "deadline": "2025-11-30",
        "examDate": "Jan 2026",
        "applyUrl": "https://xatonline.in/",
        "featured": False
    },
    {
        "id": "nmat",
        "name": "NMAT by GMAC",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "NMIMS Management Aptitude Test.",
        "description": "National level MBA entrance exam accepted by NMIMS University and other top B-schools in India and abroad.",
        "eligibility": "Bachelor's degree with 50% marks in aggregate. (Criteria may vary by accepting college).",
        "deadline": "2025-10-10",
        "examDate": "Oct-Dec 2025",
        "applyUrl": "https://www.mba.com/exams/nmat",
        "featured": False
    },
    {
        "id": "snap",
        "name": "SNAP",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "Symbiosis National Aptitude Test.",
        "description": "Management entrance test conducted by Symbiosis International (Deemed University) for admission to MBA programs offered by its institutes.",
        "eligibility": "Graduate from any recognized/statutory University or Institution of National Importance with a min of 50% marks.",
        "deadline": "2025-11-20",
        "examDate": "Dec 2025",
        "applyUrl": "https://www.snaptest.org/",
        "featured": False
    },
    {
        "id": "mat",
        "name": "MAT",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "Management Aptitude Test.",
        "description": "Standardized test being administered since 1988 to facilitate Business Schools to screen candidates for admission to MBA and allied programmes.",
        "eligibility": "Graduates in any discipline. Final year students can also apply.",
        "deadline": "Rolling (Feb, May, Sep, Dec sessions)",
        "examDate": "Multiple dates",
        "applyUrl": "https://mat.aima.in/",
        "featured": False
    },
    {
        "id": "cmat",
        "name": "CMAT",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "Common Management Admission Test.",
        "description": "National level entrance examination for entry into management programmes. Conducted by NTA.",
        "eligibility": "Bachelor's degree in any discipline. Final year students are also eligible.",
        "deadline": "2025-04-18",
        "examDate": "May 2025",
        "applyUrl": "https://exams.nta.ac.in/CMAT/",
        "featured": False
    },
    {
        "id": "iift",
        "name": "IIFT Exam",
        "country": "India",
        "countryCode": "IN",
        "category": "MBA",
        "shortDesc": "Indian Institute of Foreign Trade Entrance Exam.",
        "description": "Note: IIFT now primarily accepts CAT scores for MBA (IB) admissions.",
        "eligibility": "Recognized Bachelor's degree of minimum 3 years duration with at least 50% marks.",
        "deadline": "Refer to CAT deadline",
        "examDate": "N/A (CAT score based)",
        "applyUrl": "https://iift.ac.in/",
        "featured": False
    },
    {
        "id": "ailet",
        "name": "AILET",
        "country": "India",
        "countryCode": "IN",
        "category": "Law",
        "shortDesc": "All India Law Entrance Test.",
        "description": "Conducted by NLU Delhi for admission to its B.A.LL.B. (Hons.), LL.M. and Ph.D. programmes.",
        "eligibility": "Class 12 passed with 45% marks for UG. LLB degree for PG.",
        "deadline": "2025-11-15",
        "examDate": "Dec 2025",
        "applyUrl": "https://nationallawuniversitydelhi.in/",
        "featured": False
    },
    {
        "id": "lsat-india",
        "name": "LSAT India",
        "country": "India",
        "countryCode": "IN",
        "category": "Law",
        "shortDesc": "Law School Admission Test - India.",
        "description": "Standardized test for admission to multiple law colleges in India.",
        "eligibility": "Class 12 for UG programs. BA LLB/LLB for PG programs.",
        "deadline": "2025-05-01",
        "examDate": "Jan and May sessions",
        "applyUrl": "https://www.lsatindia.in/",
        "featured": False
    },
    {
        "id": "mhcet-law",
        "name": "MH CET Law",
        "country": "India",
        "countryCode": "IN",
        "category": "Law",
        "shortDesc": "Maharashtra Common Entrance Test for Law.",
        "description": "State level entrance exam for admission to 3-year and 5-year LLB programs in law colleges in Maharashtra.",
        "eligibility": "Class 12 for 5-year LLB; Graduation for 3-year LLB. Minimum marks required.",
        "deadline": "2025-03-31",
        "examDate": "May 2025",
        "applyUrl": "https://cetcell.mahacet.org/",
        "featured": False
    },
    {
        "id": "bpsc",
        "name": "BPSC CCE",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Bihar Public Service Commission Combined Competitive Exam.",
        "description": "State-level civil services exam for administrative posts in Bihar.",
        "eligibility": "Bachelor's degree.",
        "deadline": "2025-08-30",
        "examDate": "Oct 2025",
        "applyUrl": "https://www.bpsc.bih.nic.in/",
        "featured": False
    },
    {
        "id": "mppsc",
        "name": "MPPSC State Service Exam",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Madhya Pradesh Public Service Commission SS Exam.",
        "description": "State civil services exam for recruitment into administrative and police services in MP.",
        "eligibility": "Bachelor's degree from a recognized university.",
        "deadline": "2025-02-18",
        "examDate": "Apr 2025",
        "applyUrl": "https://mppsc.mp.gov.in/",
        "featured": False
    },
    {
        "id": "uppsc",
        "name": "UPPSC PCS",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Uttar Pradesh Public Service Commission Provincial Civil Services.",
        "description": "State-level civil services exam for recruitment into group A and B posts in UP.",
        "eligibility": "Bachelor's degree from a recognized university.",
        "deadline": "2025-01-30",
        "examDate": "Mar 2025",
        "applyUrl": "https://uppsc.up.nic.in/",
        "featured": False
    },
    {
        "id": "rpsc-ras",
        "name": "RPSC RAS",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Rajasthan Administrative Service Exam.",
        "description": "State level exam conducted by Rajasthan Public Service Commission for civil services.",
        "eligibility": "Must hold a Degree of any of the Universities incorporated by an Act of the Central or State Legislature in India.",
        "deadline": "2025-07-31",
        "examDate": "Oct 2025",
        "applyUrl": "https://rpsc.rajasthan.gov.in/",
        "featured": False
    },
    {
        "id": "kpsc-kas",
        "name": "KPSC KAS",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Karnataka Administrative Services Exam.",
        "description": "State civil services exam conducted by KPSC.",
        "eligibility": "Bachelor's degree from a recognized university.",
        "deadline": "2025-04-15",
        "examDate": "Aug 2025",
        "applyUrl": "https://kpsc.kar.nic.in/",
        "featured": False
    },
    {
        "id": "tnpsc-group1",
        "name": "TNPSC Group 1",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Tamil Nadu Public Service Commission Group 1 Exam.",
        "description": "State civil services exam for top administrative posts in Tamil Nadu.",
        "eligibility": "Bachelor's degree from a recognized university.",
        "deadline": "2025-04-25",
        "examDate": "Jul 2025",
        "applyUrl": "https://www.tnpsc.gov.in/",
        "featured": False
    },
    {
        "id": "mpsc-state",
        "name": "MPSC State Services",
        "country": "India",
        "countryCode": "IN",
        "category": "Government",
        "shortDesc": "Maharashtra Public Service Commission State Services Exam.",
        "description": "Rajyaseva exam for Deputy Collector, DSP, and other Group A/B posts.",
        "eligibility": "Bachelor's degree from a recognized university.",
        "deadline": "2025-01-25",
        "examDate": "Apr 2025",
        "applyUrl": "https://mpsc.gov.in/",
        "featured": False
    },
    {
        "id": "nabard-gradea",
        "name": "NABARD Grade A",
        "country": "India",
        "countryCode": "IN",
        "category": "Business / Finance / Accounting",
        "shortDesc": "National Bank for Agriculture and Rural Development Grade A.",
        "description": "Recruitment of Assistant Managers in Grade 'A' across Rural Development Banking Service.",
        "eligibility": "Bachelor's degree in any subject with 60% marks.",
        "deadline": "2025-07-20",
        "examDate": "Sep 2025",
        "applyUrl": "https://www.nabard.org/",
        "featured": False
    },
    {
        "id": "sebi-gradea",
        "name": "SEBI Grade A",
        "country": "India",
        "countryCode": "IN",
        "category": "Business / Finance / Accounting",
        "shortDesc": "Securities and Exchange Board of India Grade A Officer.",
        "description": "Direct recruitment for the post of Officer Grade A (Assistant Manager).",
        "eligibility": "Master's Degree in any discipline, Bachelors in Law, Engineering, or CA/CFA/CS.",
        "deadline": "2025-05-15",
        "examDate": "Jul 2025",
        "applyUrl": "https://www.sebi.gov.in/",
        "featured": False
    },
    {
        "id": "rbi-gradeb",
        "name": "RBI Grade B",
        "country": "India",
        "countryCode": "IN",
        "category": "Business / Finance / Accounting",
        "shortDesc": "Reserve Bank of India Grade B Officer Exam.",
        "description": "Recruitment exam for Officers in Grade 'B' (General) - Direct Recruit.",
        "eligibility": "Bachelor's degree with 60% marks and Class 12 & Class 10 with 60% marks.",
        "deadline": "2025-06-10",
        "examDate": "Jul-Aug 2025",
        "applyUrl": "https://opportunities.rbi.org.in/",
        "featured": False
    },
    {
        "id": "icar-aieea",
        "name": "ICAR AIEEA",
        "country": "India",
        "countryCode": "IN",
        "category": "Undergraduate",
        "shortDesc": "All India Entrance Examination for Admission in Agriculture.",
        "description": "For admission to bachelor's degree programmes in Agriculture and Allied Sciences.",
        "eligibility": "Class 12 passed with PCMB or Inter-Agriculture.",
        "deadline": "2025-04-15",
        "examDate": "May 2025",
        "applyUrl": "https://icar.nta.nic.in/",
        "featured": False
    },
    {
        "id": "keam",
        "name": "KEAM",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Kerala Engineering Architecture Medical.",
        "description": "State level exam for admission to Engineering, Pharmacy, and Architecture courses in Kerala.",
        "eligibility": "Class 12 with PCM/PCB and English.",
        "deadline": "2025-04-10",
        "examDate": "Jun 2025",
        "applyUrl": "https://cee.kerala.gov.in/",
        "featured": False
    },
    {
        "id": "gujcet",
        "name": "GUJCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Gujarat Common Entrance Test.",
        "description": "State level exam for admission to degree/diploma programs in Engineering and Pharmacy in Gujarat.",
        "eligibility": "Class 12 passed with PCM/PCB from a recognized board.",
        "deadline": "2025-01-31",
        "examDate": "Apr 2025",
        "applyUrl": "https://gujcet.gseb.org/",
        "featured": False
    },
    {
        "id": "ojee",
        "name": "OJEE",
        "country": "India",
        "countryCode": "IN",
        "category": "Engineering",
        "shortDesc": "Odisha Joint Entrance Examination.",
        "description": "State level entrance exam for admission to UG/PG courses like B.Pharm, MCA, MBA, M.Tech, M.Pharm, etc. side-entry admissions.",
        "eligibility": "Varies by course; generally Class 12 or equivalent for UG, and Bachelor's for PG.",
        "deadline": "2025-03-20",
        "examDate": "May 2025",
        "applyUrl": "https://ojee.nic.in/",
        "featured": False
    },
    {
        "id": "tancet",
        "name": "TANCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Postgraduate",
        "shortDesc": "Tamil Nadu Common Entrance Test.",
        "description": "For admission to MBA, MCA, M.E., M.Tech., M.Arch., and M.Plan. degree programmes.",
        "eligibility": "Recognized Bachelor's degree with 50% marks.",
        "deadline": "2025-02-12",
        "examDate": "Mar 2025",
        "applyUrl": "https://tancet.annauniv.edu/",
        "featured": False
    },
    {
        "id": "ap-lawcet",
        "name": "AP LAWCET",
        "country": "India",
        "countryCode": "IN",
        "category": "Law",
        "shortDesc": "Andhra Pradesh Law Common Entrance Test.",
        "description": "State level exam for admission into 3-year and 5-year LLB courses in Andhra Pradesh.",
        "eligibility": "Class 12 for 5-year LLB; Graduation for 3-year LLB.",
        "deadline": "2025-04-15",
        "examDate": "May 2025",
        "applyUrl": "https://cets.apsche.ap.gov.in/LAWCET/",
        "featured": False
    }
]

# Write out the existing names length just to verify
print("Found", len(existing_names), "exams")

added_count = 0
filtered_new = []
for exam in new_exams:
    if exam["name"].lower() not in existing_names:
        # Also check if another form of it exists
        if not any(exam["name"].lower() in n or n in exam["name"].lower() for n in existing_names):
            filtered_new.append(exam)
            added_count += 1
            # print(exam["name"])
        else:
            print("Skipped similar:", exam["name"])
    else:
        print("Skipped exact:", exam["name"])

# Append it as a JS object array string
json_str = ",\n".join(json.dumps(exam, indent=4) for exam in filtered_new)

if filtered_new:
    with open("c:/Users/garvi/OneDrive/Desktop/exam gyan (4)/exam gyan (2)/exam gyan/data/exams.js", "w", encoding="utf-8") as f:
        # replace `const EXAMS_DATA = [` with `const EXAMS_DATA = [\n` + json_str + `,`
        new_content = content.replace("const EXAMS_DATA = [", "const EXAMS_DATA = [\n" + json_str + ",")
        f.write(new_content)
    print("Added", added_count, "new exams")
else:
    print("No new exams to add.")
