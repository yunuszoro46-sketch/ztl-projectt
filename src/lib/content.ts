/* One content file, so numbers match on every page. */
export const siteUrl = "https://ztl-projectt.vercel.app";
export const message = { en: "Teach what employers ask for, and prove it works.", bn: "নিয়োগকারী যা চান তা-ই শেখান, আর প্রমাণ দেখান।" };

export const aboutLinks: [string, string, string][] = [
  ["/features", "Features", "ফিচার"], ["/data", "Data", "ডেটা"], ["/security", "Security", "নিরাপত্তা"], ["/architecture", "Architecture", "আর্কিটেকচার"],
  ["/audit", "Quality and audit", "মান ও অডিট"], ["/presentation", "Presentation", "উপস্থাপনা"], ["/pitchdeck", "Pitch deck", "পিচ ডেক"], ["/launch", "Launch plan", "লঞ্চ পরিকল্পনা"],
  ["/demo-user", "Demo as officer", "অফিসার ডেমো"], ["/demo-admin", "Demo as admin", "অ্যাডমিন ডেমো"],
];

export const tourSteps = [
  { href: "/app/employers?sample=E-004", en: "Start with one job post. Choose sample E-004 and click Analyse to turn Bangla text into skills and levels.", bn: "একটি বিজ্ঞপ্তি দিয়ে শুরু। E-004 বেছে বিশ্লেষণ করুন, বাংলা লেখা থেকে দক্ষতা ও লেভেল পাবেন।" },
  { href: "/app/alignment", en: "Compare demand with teaching. Set Git to level 2 and watch the score move.", bn: "চাহিদার সঙ্গে পড়ানোর তুলনা। Git লেভেল ২ করে স্কোর দেখুন।" },
  { href: "/app/gaps/G-004", en: "Open gap G-004 and get a recommendation that cites its rule.", bn: "G-004 খুলে নিয়মসহ পরামর্শ নিন।" },
  { href: "/app/documents?gap=G-004", en: "Generate a brief in Bangla or English for the semester meeting.", bn: "সেমিস্টার সভার জন্য বাংলা বা ইংরেজিতে প্রস্তাব তৈরি করুন।" },
  { href: "/app/outcomes", en: "Check graduate outcomes to see whether the changes worked.", bn: "পরিবর্তন কাজ করেছে কি না, গ্র্যাজুয়েটদের ফলাফলে দেখুন।" },
];

export interface Feature { id: string; name: string; where: string; href: string; act: string; see: string; status: "Built" | "Not built" }
export const features: Feature[] = [
  { id: "F1", name: "Employer requirement reader", where: "/app/employers", href: "/app/employers?sample=E-004&role=officer", act: "choose sample E-004 (Bangla), click \"Analyse\"", see: "role, 4 skills with levels and must-have or nice-to-have labels, and pay and vacancies marked \"Not stated\".", status: "Built" },
  { id: "F2", name: "Skills map and alignment score", where: "/app/alignment", href: "/app/alignment?programme=cst&target=web-dev&role=officer", act: "choose Computer Science and Technology and Junior Web Developer, then set Git to level 2", see: "the score move from 45.7% to 62.9%, with each step of the formula.", status: "Built" },
  { id: "F3", name: "Curriculum gap recommendation with cited rule", where: "/app/gaps/G-004", href: "/app/gaps/G-004?role=officer", act: "click \"Get recommendation\"", see: "priority 1, a reason under 30 words, rule R01, and a link that opens the rule text.", status: "Built" },
  { id: "F4", name: "Department head approval", where: "/app/queue", href: "/app/queue?role=head", act: "switch role to Department head, open G-004, click \"Approve\" and pick a delivery route", see: "status \"Approved\", with role, route and time on the gap timeline.", status: "Built" },
  { id: "F5", name: "AI career coach", where: "/app/coach", href: "/app/coach?student=S-004&role=officer", act: "choose student S-004, click \"Build my plan\"", see: "a 54.3% match, a plan in the order Git, JavaScript, React with the reason for each, and a second career path.", status: "Built" },
  { id: "F6", name: "Graduate outcome tracker", where: "/app/outcomes", href: "/app/outcomes?programme=cst&cohort=2025&role=officer", act: "choose Computer, 2025", see: "placement rate 68.6%, response rate 80.0%, and the comparison with that programme's alignment score.", status: "Built" },
  { id: "F7", name: "Curriculum change brief in Bangla and English", where: "/app/documents", href: "/app/documents?gap=G-004&role=officer", act: "select G-004, click \"Generate\", switch language", see: "a printable brief with evidence, rule, route, teacher need and approval status.", status: "Built" },
  { id: "F8", name: "Admin rule control", where: "/admin", href: "/admin?role=admin", act: "change the R01 threshold from 60 to 65, save, click \"Re-run G-004\"", see: "G-004 change from priority 1 (R01) to priority 2 (R02), and a new log entry.", status: "Built" },
  { id: "F9", name: "AI quality check and audit trail", where: "/audit", href: "/audit?role=admin", act: "click \"Run 12 tests\"", see: "pass or fail for each test with expected and actual values, a total score and a new log entry.", status: "Built" },
];
export const painLinks = [
  ["F1 and F7", "cut manual reading, typing and writing."], ["F2 and F3", "replace opinion with evidence."], ["F4", "keeps a person responsible."],
  ["F5", "helps current students now."], ["F6", "shows whether changes worked."], ["F8 and F9", "keep rules current and AI trustworthy."],
];

export const pain = {
  label: "Assumption to validate in pilot",
  posts: 60, minutes: 8, readingHours: 8, excelHours: 8, hours: 16, rate: 250, monthly: "BDT 4,000",
  graduates: 150, extraMonths: 2, entryPay: "BDT 15,000", yearly: "BDT 4.5M",
};
export const metric = { from: 180, to: 30, text: "Median days from first evidence of a gap to approved action: from 180 to 30 in year 1." };

export const limits = [
  "The demo uses synthetic data only.", "Online posts miss informal hiring.", "Dialect can reduce accuracy.", "Past demand does not guarantee jobs.", "The rules need expert review.", "It is not a replacement for a career counsellor.",
];

/* ---------- Business: every figure is a projection ---------- */
export const price = { institute: 1200, perProgramme: 300, programmes: 4, enterprise: 40000, hire: 20 };
export const cost = { institute: 300, enterprise: 10000, hire: 4 };
const units: [number, number, number, number][] = [[1, 100, 2, 2500], [2, 1000, 15, 25000], [3, 6000, 90, 150000], [4, 20000, 300, 500000], [5, 40000, 750, 1100000]];
export const money = (n: number) => `$${(n / 1e6).toLocaleString("en-US", { maximumFractionDigits: 2 })}M`;
export const years = units.map(([year, institutes, enterprises, hires]) => {
  const a = institutes * price.institute, b = enterprises * price.enterprise, c = hires * price.hire;
  const serve = institutes * cost.institute + enterprises * cost.enterprise + hires * cost.hire;
  return { year, institutes, enterprises, hires, a, b, c, revenue: a + b + c, serve, margin: Math.round((1 - serve / (a + b + c)) * 1000) / 10 };
});
export const countries = [
  ["India", "Hindi, English, Bengali", "INR, UPI", "Digital Personal Data Protection Act 2023", "National Skills Qualifications Framework"],
  ["Indonesia", "Bahasa Indonesia", "IDR, QRIS", "Personal Data Protection Law No. 27 of 2022", "SKKNI competency standards"],
  ["United Kingdom", "English", "GBP, cards", "UK GDPR and Data Protection Act 2018", "Occupational standards, Skills England"],
];
export const countryDesign = "One codebase, with a separate rule pack, framework, language file, currency, payment adapter and data region per country.";

export const faqs: [string, string, string, string][] = [
  ["Does DokkhoPath decide what we teach?", "No. Code calculates the gap and cites a rule. A department head approves or rejects every action.", "DokkhoPath কি ঠিক করে আমরা কী পড়াব?", "না। কোড ঘাটতি হিসাব করে নিয়ম দেখায়। প্রতিটি সিদ্ধান্ত বিভাগীয় প্রধান নেন।"],
  ["Can an institute change its BTEB syllabus here?", "No. It offers three routes an institute can use: an extra lab or project, a short course outside the syllabus, or a written proposal to BTEB.", "এখান থেকে কি BTEB সিলেবাস বদলানো যায়?", "না। তিনটি পথ আছে: অতিরিক্ত ল্যাব বা প্রকল্প, সিলেবাসের বাইরে স্বল্পমেয়াদি কোর্স, অথবা BTEB-তে লিখিত প্রস্তাব।"],
  ["Does it promise students a job?", "No. The coach shows a match, a learning order and at least two career paths.", "এটি কি চাকরির নিশ্চয়তা দেয়?", "না। এটি মিল, শেখার ক্রম এবং অন্তত দুটি পথ দেখায়।"],
  ["Is the data real?", "No. Every employer, student and graduate in this demo is synthetic. Your own changes stay in your browser.", "ডেটা কি আসল?", "না। ডেমোর সব নিয়োগকারী, শিক্ষার্থী ও গ্র্যাজুয়েট কৃত্রিম। আপনার পরিবর্তন শুধু আপনার ব্রাউজারে থাকে।"],
  ["What if the AI is wrong or offline?", "Every AI answer must pass five checks in code. If it fails twice, fixed rules finish the job and the screen says so.", "AI ভুল করলে বা বন্ধ থাকলে?", "প্রতিটি AI উত্তর কোডের পাঁচটি যাচাই পার হয়। দুবার ব্যর্থ হলে নির্দিষ্ট নিয়ম কাজ শেষ করে এবং পর্দায় তা লেখা থাকে।"],
  ["Do students pay?", "Never. Institutes pay for each programme.", "শিক্ষার্থীরা কি টাকা দেয়?", "কখনও না। প্রতিষ্ঠান প্রোগ্রাম অনুযায়ী দেয়।"],
];

export const agents = [
  { name: "Requirement Reader", job: "Turns one post into role, skills and levels.", input: "Text up to 2,000 characters and at most 12 candidate skills", tools: "Read skill list", cannot: "Save, change weights or create skills" },
  { name: "Curriculum Analyst", job: "Explains a gap and suggests action.", input: "Numbers computed by code and 3 rules", tools: "Read rules, call the score function", cannot: "Approve, or edit rules or courses" },
  { name: "Career Coach", job: "Explains the plan computed by code.", input: "Skill levels, target role and prerequisites", tools: "Read roles and skills", cannot: "See protected attributes, contact employers or rank students" },
  { name: "Brief Writer", job: "Drafts the Bangla and English brief.", input: "One gap record", tools: "Read gap and template", cannot: "Change numbers or send anything" },
];
export const outputChecks = [
  "The answer fits its schema.", "The rule is one of the 3 supplied, and every skill exists.", "Every number in the reason appears in the input.", "The priority equals the one computed by code.", "Confidence below 0.70 always sends the result to a person.",
];
