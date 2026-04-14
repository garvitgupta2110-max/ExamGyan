import re
import json

with open("c:/Users/garvi/OneDrive/Desktop/exam gyan (4)/exam gyan (2)/exam gyan/data/exams.js", "r", encoding="utf-8") as f:
    content = f.read()

# Find existing exam names
matches = re.finditer(r'name:\s*["\']([^"\']+)["\']', content)
existing_names = set(m.group(1).lower() for m in matches)

new_exams = [
    {
        "id": "a-levels",
        "name": "A-Levels",
        "country": "United Kingdom / Global",
        "countryCode": "GB",
        "category": "High School / Pre-University",
        "shortDesc": "Advanced Level qualifications (UK and international).",
        "description": "Subject-based qualifications taken in the final two years of high school, used globally for university admissions.",
        "eligibility": "Typically 16-19 year old high school students.",
        "deadline": "Varies by exam board",
        "examDate": "May/June and Oct/Nov series",
        "applyUrl": "https://www.cambridgeinternational.org/",
        "featured": False
    },
    {
        "id": "ib-diploma",
        "name": "IB Diploma Programme",
        "country": "Global",
        "countryCode": "",
        "category": "High School / Pre-University",
        "shortDesc": "International Baccalaureate Diploma.",
        "description": "Internationally recognized pre-university educational programme and examination.",
        "eligibility": "High school students aged 16-19.",
        "deadline": "School administration dependent",
        "examDate": "May or November",
        "applyUrl": "https://www.ibo.org/",
        "featured": True
    },
    {
        "id": "suneung",
        "name": "Suneung (CSAT)",
        "country": "South Korea",
        "countryCode": "KR",
        "category": "Undergraduate",
        "shortDesc": "College Scholastic Ability Test in South Korea.",
        "description": "The highly competitive national standardized test accepted by all South Korean universities.",
        "eligibility": "High school seniors or graduates in South Korea.",
        "deadline": "September",
        "examDate": "November",
        "applyUrl": "https://www.suneung.re.kr/",
        "featured": False
    },
    {
        "id": "enem",
        "name": "ENEM",
        "country": "Brazil",
        "countryCode": "BR",
        "category": "Undergraduate",
        "shortDesc": "Exame Nacional do Ensino Médio.",
        "description": "National high school exam in Brazil used for both university admissions and evaluating high school quality.",
        "eligibility": "High school students or those who have completed high school.",
        "deadline": "June",
        "examDate": "November",
        "applyUrl": "https://enem.inep.gov.br/",
        "featured": False
    },
    {
        "id": "evau",
        "name": "Selectividad / EvAU",
        "country": "Spain",
        "countryCode": "ES",
        "category": "Undergraduate",
        "shortDesc": "Spanish university entrance exam.",
        "description": "Standardized test taken by students in Spain aiming to study at a public university.",
        "eligibility": "Students who have completed the 'Bachillerato' program.",
        "deadline": "May",
        "examDate": "June",
        "applyUrl": "https://www.educacionfpydeportes.gob.es/",
        "featured": False
    },
    {
        "id": "hsk",
        "name": "HSK",
        "country": "China / Global",
        "countryCode": "CN",
        "category": "Language",
        "shortDesc": "Hanyu Shuiping Kaoshi (Chinese Proficiency Test).",
        "description": "China's only standardized test of Standard Chinese language proficiency for non-native speakers.",
        "eligibility": "Non-native Chinese speakers. No age limits.",
        "deadline": "Varies globally",
        "examDate": "Multiple times a year",
        "applyUrl": "http://www.chinesetest.cn/",
        "featured": False
    },
    {
        "id": "jlpt",
        "name": "JLPT",
        "country": "Japan / Global",
        "countryCode": "JP",
        "category": "Language",
        "shortDesc": "Japanese-Language Proficiency Test.",
        "description": "Standardized criterion-referenced test to evaluate and certify Japanese language proficiency for non-native speakers.",
        "eligibility": "Non-native speakers of Japanese.",
        "deadline": "Varies by region (typically early April / early Sept)",
        "examDate": "July and December",
        "applyUrl": "https://www.jlpt.jp/e/",
        "featured": False
    },
    {
        "id": "topik",
        "name": "TOPIK",
        "country": "South Korea / Global",
        "countryCode": "KR",
        "category": "Language",
        "shortDesc": "Test of Proficiency in Korean.",
        "description": "Standardized Korean language test designed to measure the proficiency of non-native speakers.",
        "eligibility": "Non-native speakers of Korean.",
        "deadline": "Varies by test date",
        "examDate": "6 times a year (Korea); less internationally",
        "applyUrl": "https://www.topik.go.kr/",
        "featured": False
    },
    {
        "id": "delf-dalf",
        "name": "DELF / DALF",
        "country": "France / Global",
        "countryCode": "FR",
        "category": "Language",
        "shortDesc": "Diplôme d'Études / Approfondi en Langue Française.",
        "description": "Official certification of French-language abilities for non-native speakers administered by the French Ministry of Education.",
        "eligibility": "Non-native French speakers.",
        "deadline": "Varies by testing center",
        "examDate": "Multiple dates year-round",
        "applyUrl": "https://www.france-education-international.fr/delf-dalf",
        "featured": False
    },
    {
        "id": "dele",
        "name": "DELE",
        "country": "Spain / Global",
        "countryCode": "ES",
        "category": "Language",
        "shortDesc": "Diplomas de Español como Lengua Extranjera.",
        "description": "Official diplomas certifying the degree of competence and mastery of the Spanish language.",
        "eligibility": "Citizens of countries where Spanish is not the official language.",
        "deadline": "Varies by testing center",
        "examDate": "Multiple times a year (May, Nov normally)",
        "applyUrl": "https://examenes.cervantes.es/es",
        "featured": False
    },
    {
        "id": "acca",
        "name": "ACCA",
        "country": "United Kingdom / Global",
        "countryCode": "GB",
        "category": "Business / Finance / Accounting",
        "shortDesc": "Association of Chartered Certified Accountants.",
        "description": "A globally recognized professional accounting body offering the Chartered Certified Accountant qualification.",
        "eligibility": "Varies; ranges from school leavers to graduates.",
        "deadline": "Rolling",
        "examDate": "March, June, September, December",
        "applyUrl": "https://www.accaglobal.com/",
        "featured": False
    },
    {
        "id": "cma",
        "name": "CMA",
        "country": "United States / Global",
        "countryCode": "US",
        "category": "Business / Finance / Accounting",
        "shortDesc": "Certified Management Accountant.",
        "description": "Globally recognized, advanced-level credential representing mastery in management accounting and corporate finance.",
        "eligibility": "Bachelor's degree or professional accounting certification, plus 2 years work experience.",
        "deadline": "Rolling within test windows",
        "examDate": "Jan-Feb, May-Jun, Sep-Oct",
        "applyUrl": "https://www.imanet.org/cma-certification",
        "featured": False
    },
    {
        "id": "pmp",
        "name": "PMP",
        "country": "Global",
        "countryCode": "",
        "category": "Assessments / Interviews / Skills",
        "shortDesc": "Project Management Professional certification.",
        "description": "Internationally recognized professional designation offered by the Project Management Institute (PMI).",
        "eligibility": "A four-year degree with 36 months of project management experience OR high school diploma with 60 months experience.",
        "deadline": "Rolling",
        "examDate": "Year-round",
        "applyUrl": "https://www.pmi.org/certifications/project-management-pmp",
        "featured": False
    },
    {
        "id": "cissp",
        "name": "CISSP",
        "country": "Global",
        "countryCode": "",
        "category": "Assessments / Interviews / Skills",
        "shortDesc": "Certified Information Systems Security Professional.",
        "description": "Independent information security certification granted by the International Information System Security Certification Consortium.",
        "eligibility": "Five years of direct full-time security work experience in two or more of the eight domains.",
        "deadline": "Rolling",
        "examDate": "Year-round",
        "applyUrl": "https://www.isc2.org/Certifications/CISSP",
        "featured": False
    },
    {
        "id": "jamb-utme",
        "name": "JAMB UTME",
        "country": "Nigeria",
        "countryCode": "NG",
        "category": "Undergraduate",
        "shortDesc": "Joint Admissions and Matriculation Board Unified Tertiary Matriculation Exam.",
        "description": "Nigerian entrance examination for tertiary-level institutions.",
        "eligibility": "Secondary school graduates with required O-level credits.",
        "deadline": "Typically February",
        "examDate": "April/May",
        "applyUrl": "https://jamb.gov.ng/",
        "featured": False
    },
    {
        "id": "dha-prometric",
        "name": "DHA Exam",
        "country": "United Arab Emirates",
        "countryCode": "AE",
        "category": "Medical / Health Sciences",
        "shortDesc": "Dubai Health Authority licensing exam.",
        "description": "Mandatory exam for healthcare professionals hoping to practice in Dubai.",
        "eligibility": "Degrees in health sciences + requisite home country licensure and experience.",
        "deadline": "Rolling",
        "examDate": "Year-round",
        "applyUrl": "https://www.dha.gov.ae/",
        "featured": False
    },
    {
        "id": "bmat",
        "name": "BMAT",
        "country": "United Kingdom / Global",
        "countryCode": "GB",
        "category": "Medical / Health Sciences",
        "shortDesc": "BioMedical Admissions Test.",
        "description": "Aptitude test format previously used by select universities in UK, Singapore, Spain. Note: Being phased out by Cambridge Assessment but conceptually similar tests exist.",
        "eligibility": "Medical, dental, biomedical student applicants.",
        "deadline": "Typically September",
        "examDate": "October/November",
        "applyUrl": "https://www.admissionstesting.org/",
        "featured": False
    },
    {
        "id": "mdcat",
        "name": "MDCAT",
        "country": "Pakistan",
        "countryCode": "PK",
        "category": "Medical",
        "shortDesc": "Medical and Dental Colleges Admission Test.",
        "description": "Mandatory national scale entrance exam for MBBS and BDS admissions in Pakistan.",
        "eligibility": "FSc Pre-Medical or equivalent.",
        "deadline": "Typically July",
        "examDate": "August/September",
        "applyUrl": "https://www.pmc.gov.pk/",
        "featured": False
    },
    {
        "id": "ecat",
        "name": "ECAT",
        "country": "Pakistan",
        "countryCode": "PK",
        "category": "Engineering",
        "shortDesc": "Engineering College Admission Test.",
        "description": "Entrance test conducted for admission in Engineering degrees in Pakistan.",
        "eligibility": "FSc Pre-Engineering or equivalent.",
        "deadline": "Usually June",
        "examDate": "July",
        "applyUrl": "https://uet.edu.pk/",
        "featured": False
    },
    {
        "id": "celpip",
        "name": "CELPIP",
        "country": "Canada / Global",
        "countryCode": "CA",
        "category": "Language",
        "shortDesc": "Canadian English Language Proficiency Index Program.",
        "description": "General English proficiency test designated by IRCC for Canadian immigration and citizenship.",
        "eligibility": "Open to all candidates for Canadian immigration or professional designation.",
        "deadline": "Rolling",
        "examDate": "Year-round",
        "applyUrl": "https://www.celpip.ca/",
        "featured": False
    },
    {
        "id": "yks",
        "name": "YKS",
        "country": "Turkey",
        "countryCode": "TR",
        "category": "Undergraduate",
        "shortDesc": "Higher Education Institutions Examination.",
        "description": "Standardized university entrance exam in Turkey conducted by ÖSYM.",
        "eligibility": "High school seniors or graduates.",
        "deadline": "March",
        "examDate": "June",
        "applyUrl": "https://www.osym.gov.tr/",
        "featured": False
    },
	{
        "id": "abitur",
        "name": "Abitur",
        "country": "Germany",
        "countryCode": "DE",
        "category": "High School / Pre-University",
        "shortDesc": "German university entrance certification.",
        "description": "Highest secondary school degree in Germany, which allows graduates to matriculate at a university.",
        "eligibility": "Students completing Gymnasium/Gesamtschule.",
        "deadline": "School administration dependent",
        "examDate": "April/May by state",
        "applyUrl": "https://www.kmk.org/",
        "featured": False
    },
	{
        "id": "tef",
        "name": "TEF",
        "country": "Canada / France",
        "countryCode": "CA",
        "category": "Language",
        "shortDesc": "Test d'Evaluation de Français.",
        "description": "Used worldwide and widely by Canadian immigration to prove French proficiency.",
        "eligibility": "Open to non-native French speakers.",
        "deadline": "Varies by test center",
        "examDate": "Multiple times a year",
        "applyUrl": "https://www.lefrancaisdesaffaires.fr/en/tests-diplomas/tef/",
        "featured": False
    }
]

added_count = 0
filtered_new = []
for exam in new_exams:
    if exam["name"].lower() not in existing_names:
        # Also check if another form of it exists
        if not any(exam["name"].lower() in n or n in exam["name"].lower() for n in existing_names):
            filtered_new.append(exam)
            added_count += 1
            print(exam["name"])
        else:
            print("Skipped similar:", exam["name"])
    else:
        print("Skipped exact:", exam["name"])

# Append it as a JS object array string
json_str = ",\n".join(json.dumps(exam, indent=4) for exam in filtered_new)

if filtered_new:
    with open("c:/Users/garvi/OneDrive/Desktop/exam gyan (4)/exam gyan (2)/exam gyan/data/exams.js", "w", encoding="utf-8") as f:
        new_content = content.replace("const EXAMS_DATA = [", "const EXAMS_DATA = [\n" + json_str + ",")
        f.write(new_content)
    print("Added", added_count, "new world exams")
else:
    print("No new exams to add.")
