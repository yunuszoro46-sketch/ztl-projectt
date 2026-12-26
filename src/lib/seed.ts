import type {
  Course, CourseSkill, Employer, Gap, Graduate, JobRole, Posting, PostingHistory, PostingSkill,
  PostLanguage, Programme, Rule, Skill, Student, TeacherSkill,
} from "./types";

/** Every date in the demo is measured against this fixed day, so results never drift. */
export const TODAY = "2026-12-26";
export const dayBefore = (days: number, from = TODAY) =>
  new Date(Date.parse(from + "T00:00:00Z") - days * 86400000).toISOString().slice(0, 10);

const s = (id: string, name_en: string, name_bn: string, aliases: string[], prerequisite_id: string | null = null): Skill =>
  ({ id, name_en, name_bn, aliases, prerequisite_id });

export const skills: Skill[] = [
  s("html-css", "HTML and CSS", "এইচটিএমএল ও সিএসএস", ["html", "css", "html5", "css3", "এইচটিএমএল", "সিএসএস"]),
  s("javascript", "JavaScript", "জাভাস্ক্রিপ্ট", ["javascript", "java script", "js", "জাভাস্ক্রিপ্ট", "জাভা স্ক্রিপ্ট"], "html-css"),
  s("react", "React", "রিঅ্যাক্ট", ["react", "react.js", "reactjs", "রিঅ্যাক্ট", "রিয়্যাক্ট"], "javascript"),
  s("git", "Git", "গিট", ["git", "github", "version control", "গিট", "গিটহাব"]),
  s("sql", "SQL", "এসকিউএল", ["sql", "mysql", "database query", "এসকিউএল", "মাইএসকিউএল"]),
  s("visual-basic", "Visual Basic", "ভিজ্যুয়াল বেসিক", ["visual basic", "vb6", "vb.net", "ভিজ্যুয়াল বেসিক"]),
  s("networking", "Computer networking", "কম্পিউটার নেটওয়ার্কিং", ["computer networking", "networking", "lan", "router setup", "নেটওয়ার্কিং"]),
  s("hardware", "PC hardware repair", "পিসি হার্ডওয়্যার মেরামত", ["pc hardware repair", "hardware", "pc repair", "হার্ডওয়্যার"]),
  s("windows-os", "Operating system setup", "অপারেটিং সিস্টেম সেটআপ", ["operating system setup", "operating system", "windows install", "windows setup", "অপারেটিং সিস্টেম", "উইন্ডোজ"]),
  s("ms-office", "MS Office", "এমএস অফিস", ["ms office", "microsoft office", "excel", "এমএস অফিস", "এক্সেল"]),
  s("user-support", "User support", "ইউজার সাপোর্ট", ["user support", "customer support", "helpdesk", "help desk", "ইউজার সাপোর্ট", "কাস্টমার সাপোর্ট"]),
  s("wiring", "Electrical wiring", "বৈদ্যুতিক ওয়্যারিং", ["electrical wiring", "wiring", "house wiring", "ওয়্যারিং", "ওয়ারিং"]),
  s("motor-control", "Motor control", "মোটর কন্ট্রোল", ["motor control", "motor starter", "মোটর কন্ট্রোল"], "wiring"),
  s("plc", "PLC programming", "পিএলসি প্রোগ্রামিং", ["plc programming", "plc", "পিএলসি"], "motor-control"),
  s("electrical-safety", "Electrical safety", "বৈদ্যুতিক নিরাপত্তা", ["electrical safety", "lockout tagout", "বৈদ্যুতিক নিরাপত্তা", "ইলেকট্রিক্যাল সেফটি"]),
  s("circuit-diagram", "Circuit diagram reading", "সার্কিট ডায়াগ্রাম পড়া", ["circuit diagram reading", "circuit diagram", "schematic", "সার্কিট ডায়াগ্রাম"]),
  s("multimeter", "Multimeter testing", "মাল্টিমিটার টেস্টিং", ["multimeter testing", "multimeter", "মাল্টিমিটার"]),
  s("solar-install", "Solar panel installation", "সোলার প্যানেল স্থাপন", ["solar panel installation", "solar panel", "pv installation", "সোলার প্যানেল"], "wiring"),
  s("battery-inverter", "Battery and inverter setup", "ব্যাটারি ও ইনভার্টার সেটআপ", ["battery and inverter setup", "inverter", "battery setup", "ইনভার্টার"], "wiring"),
  s("fabric-inspection", "Fabric inspection", "ফেব্রিক ইন্সপেকশন", ["fabric inspection", "fabric checking", "4-point system", "ফেব্রিক ইন্সপেকশন", "কাপড় পরীক্ষা"]),
  s("aql", "AQL sampling", "একিউএল স্যাম্পলিং", ["aql sampling", "aql", "একিউএল"]),
  s("measurement", "Garment measurement", "পোশাকের মাপ নেওয়া", ["garment measurement", "measurement check", "পোশাকের মাপ", "মেজারমেন্ট"]),
  s("sewing-defects", "Sewing defect analysis", "সেলাই ত্রুটি বিশ্লেষণ", ["sewing defect analysis", "sewing defect", "defect analysis", "সেলাই ত্রুটি", "ডিফেক্ট অ্যানালাইসিস"]),
  s("quality-report", "Quality reporting", "কোয়ালিটি রিপোর্টিং", ["quality reporting", "quality report", "কোয়ালিটি রিপোর্ট"]),
];

const q = (skill_id: string, level: number) => ({ skill_id, level });
export const roles: JobRole[] = [
  { id: "web-dev", title_en: "Junior Web Developer", title_bn: "জুনিয়র ওয়েব ডেভেলপার", isco08: "2513",
    aliases: ["junior web developer", "web developer", "জুনিয়র ওয়েব ডেভেলপার", "ওয়েব ডেভেলপার"],
    required: [q("javascript", 3), q("html-css", 3), q("react", 2), q("git", 2), q("sql", 2)] },
  { id: "it-support", title_en: "IT Support Technician", title_bn: "আইটি সাপোর্ট টেকনিশিয়ান", isco08: "3512",
    aliases: ["it support technician", "it technician", "আইটি সাপোর্ট টেকনিশিয়ান", "আইটি টেকনিশিয়ান"],
    required: [q("networking", 3), q("hardware", 3), q("windows-os", 3), q("user-support", 2), q("ms-office", 2)] },
  { id: "elec-maint", title_en: "Electrical Maintenance Technician", title_bn: "ইলেকট্রিক্যাল মেইনটেন্যান্স টেকনিশিয়ান", isco08: "7412",
    aliases: ["electrical maintenance technician", "maintenance electrician", "ইলেকট্রিক্যাল মেইনটেন্যান্স টেকনিশিয়ান", "ইলেকট্রিক্যাল টেকনিশিয়ান"],
    required: [q("wiring", 3), q("motor-control", 3), q("electrical-safety", 3), q("plc", 2), q("circuit-diagram", 2), q("multimeter", 2)] },
  { id: "apparel-qc", title_en: "Apparel Quality Controller", title_bn: "অ্যাপারেল কোয়ালিটি কন্ট্রোলার", isco08: "7543",
    aliases: ["apparel quality controller", "garments quality controller", "quality inspector", "অ্যাপারেল কোয়ালিটি কন্ট্রোলার", "কোয়ালিটি কন্ট্রোলার"],
    required: [q("fabric-inspection", 3), q("measurement", 3), q("sewing-defects", 3), q("aql", 2), q("quality-report", 2)] },
  { id: "solar-tech", title_en: "Solar PV Technician", title_bn: "সোলার পিভি টেকনিশিয়ান", isco08: "7411",
    aliases: ["solar pv technician", "solar technician", "সোলার পিভি টেকনিশিয়ান", "সোলার টেকনিশিয়ান"],
    required: [q("solar-install", 3), q("wiring", 3), q("battery-inverter", 2), q("electrical-safety", 2)] },
];

export const programmes: Programme[] = [
  { id: "cst", name: "Computer Science and Technology", name_bn: "কম্পিউটার সায়েন্স অ্যান্ড টেকনোলজি", short: "Computer", students: 260, role_ids: ["web-dev", "it-support"] },
  { id: "et", name: "Electrical Technology", name_bn: "ইলেকট্রিক্যাল টেকনোলজি", short: "Electrical", students: 200, role_ids: ["elec-maint", "solar-tech"] },
  { id: "te", name: "Textile Engineering (apparel)", name_bn: "টেক্সটাইল ইঞ্জিনিয়ারিং (অ্যাপারেল)", short: "Textile", students: 140, role_ids: ["apparel-qc"] },
];

const courseDefs: [string, string, string, number, [string, number][]][] = [
  ["C-101", "cst", "Web Design", 3, [["html-css", 3], ["javascript", 1]]],
  ["C-102", "cst", "Database Management", 4, [["sql", 2]]],
  ["C-103", "cst", "Programming with Visual Basic", 3, [["visual-basic", 3]]],
  ["C-104", "cst", "Computer Networks", 5, [["networking", 3], ["windows-os", 2]]],
  ["C-105", "cst", "Computer Servicing", 5, [["hardware", 2], ["windows-os", 3]]],
  ["C-106", "cst", "Office Applications", 1, [["ms-office", 2], ["html-css", 1]]],
  ["C-201", "et", "Electrical Installation", 3, [["wiring", 3], ["electrical-safety", 2]]],
  ["C-202", "et", "Electrical Machines", 5, [["motor-control", 3], ["electrical-safety", 1]]],
  ["C-203", "et", "Electrical Drawing and Measurement", 4, [["circuit-diagram", 2], ["multimeter", 2]]],
  ["C-301", "te", "Fabric Testing", 4, [["fabric-inspection", 3]]],
  ["C-302", "te", "Garment Manufacturing", 5, [["measurement", 3], ["sewing-defects", 2]]],
  ["C-303", "te", "Quality Records", 6, [["quality-report", 2]]],
];
export const courses: Course[] = courseDefs.map(([id, programme_id, name, semester]) => ({ id, programme_id, name, semester }));
export const courseSkills: CourseSkill[] = courseDefs.flatMap(([course_id, , , , list]) =>
  list.map(([skill_id, taught_level]) => ({ course_id, skill_id, taught_level })));

const ts = (programme_id: string, skill_id: string, level: number): TeacherSkill => ({ programme_id, skill_id, level });
export const teacherSkills: TeacherSkill[] = [
  ts("cst", "react", 2), ts("cst", "git", 2), ts("cst", "javascript", 3), ts("cst", "html-css", 4), ts("cst", "sql", 3), ts("cst", "visual-basic", 4),
  ts("cst", "networking", 3), ts("cst", "hardware", 3), ts("cst", "windows-os", 3), ts("cst", "ms-office", 3), ts("cst", "user-support", 2),
  ts("et", "wiring", 4), ts("et", "motor-control", 3), ts("et", "electrical-safety", 3), ts("et", "plc", 1), ts("et", "circuit-diagram", 3),
  ts("et", "multimeter", 3), ts("et", "solar-install", 3), ts("et", "battery-inverter", 2),
  ts("te", "fabric-inspection", 4), ts("te", "measurement", 3), ts("te", "sewing-defects", 3), ts("te", "aql", 2), ts("te", "quality-report", 3),
];

const e = (id: string, name: string, sector: string, area: string): Employer => ({ id, name, sector, area });
export const employers: Employer[] = [
  e("EM-01", "Nodi Soft", "Software", "Mirpur"), e("EM-02", "Shapla Code House", "Software", "Mirpur"),
  e("EM-03", "Akash Digital Works", "Software", "Tejgaon"), e("EM-04", "Batighor Labs", "Software", "Tejgaon"),
  e("EM-05", "Meghna Web Studio", "Software", "Mirpur"), e("EM-06", "Tarunno Tech", "Software", "Savar"),
  e("EM-07", "Projapoti Systems", "Software", "Tejgaon"), e("EM-08", "Dighi Online", "Software", "Gazipur"),
  e("EM-09", "Sheba Point Services", "IT services", "Mirpur"), e("EM-10", "Joler Dhara Office Care", "IT services", "Tejgaon"),
  e("EM-11", "Rongdhonu Computers", "IT services", "Savar"), e("EM-12", "Surjomukhi Network Care", "IT services", "Gazipur"),
  e("EM-13", "Padma Utility Works", "Electrical", "Gazipur"), e("EM-14", "Alokito Engineering", "Electrical", "Savar"),
  e("EM-15", "Bijoy Power Care", "Electrical", "Tejgaon"), e("EM-16", "Jonaki Plant Services", "Electrical", "Gazipur"),
  e("EM-17", "Suti Kapor Apparels", "Apparel", "Gazipur"), e("EM-18", "Nokshi Garments", "Apparel", "Savar"),
  e("EM-19", "Komola Knit Works", "Apparel", "Gazipur"), e("EM-20", "Tant Ghar Fashions", "Apparel", "Mirpur"),
  e("EM-21", "Rod Energy", "Solar", "Savar"), e("EM-22", "Dokhina Solar Works", "Solar", "Gazipur"),
];

export const E004_TEXT = "মিরপুরের একটি সফটওয়্যার কোম্পানিতে জুনিয়র ওয়েব ডেভেলপার লাগবে। JavaScript ভালো জানতে হবে, React আর Git-এর কাজ জানা থাকতে হবে। SQL জানলে ভালো।";

const areaBn: Record<string, string> = { Mirpur: "মিরপুর", Tejgaon: "তেজগাঁও", Savar: "সাভার", Gazipur: "গাজীপুর" };
const bnNum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const skillById = Object.fromEntries(skills.map((x) => [x.id, x]));

/** Which of the 20 web developer posts do NOT ask for each skill. Counts equal worked example 1. */
const webMissing: Record<string, number[]> = {
  javascript: [5, 12],
  "html-css": [3, 9, 14, 17],
  react: [1, 5, 8, 10, 15, 18],
  git: [0, 2, 6, 8, 11, 13, 16, 19],
  sql: [0, 1, 4, 6, 9, 10, 13, 14, 17, 18],
};
const counts: Record<string, Record<string, number>> = {
  "it-support": { networking: 15, hardware: 14, "windows-os": 13, "user-support": 10, "ms-office": 9 },
  "elec-maint": { wiring: 17, "motor-control": 14, "electrical-safety": 13, plc: 12, "circuit-diagram": 9, multimeter: 8 },
  "apparel-qc": { "fabric-inspection": 16, measurement: 15, "sewing-defects": 14, aql: 13, "quality-report": 8 },
  "solar-tech": { "solar-install": 6, "battery-inverter": 5, wiring: 4, "electrical-safety": 3 },
};
const roleEmployers: Record<string, string[]> = {
  "web-dev": ["EM-01", "EM-02", "EM-03", "EM-05", "EM-04", "EM-06", "EM-07", "EM-08"],
  "it-support": ["EM-09", "EM-10", "EM-11", "EM-12", "EM-04", "EM-17", "EM-07"],
  "elec-maint": ["EM-13", "EM-14", "EM-15", "EM-16", "EM-18", "EM-19"],
  "apparel-qc": ["EM-17", "EM-18", "EM-19", "EM-20"],
  "solar-tech": ["EM-21", "EM-22", "EM-14"],
};

function writePost(lang: PostLanguage, i: number, role: JobRole, emp: Employer, list: PostingSkill[], pay: number | null, vac: number | null, extra: string | null) {
  const names = (f: (x: PostingSkill) => boolean, joiner: string) =>
    list.filter(f).map((x) => {
      const k = skillById[x.skill_id];
      const latin = role.id === "web-dev" || role.id === "it-support";
      return lang === "bn" && !(latin && i % 2 === 0) ? k.name_bn : k.name_en;
    }).join(joiner);
  const out: string[] = [];
  if (lang === "bn") {
    const j = " আর ";
    out.push([
      `${areaBn[emp.area]} এলাকায় ${role.title_bn} লাগবে`,
      `${emp.name} প্রতিষ্ঠানে ${role.title_bn} নিয়োগ দেওয়া হবে`,
      `জরুরি ভিত্তিতে ${role.title_bn} প্রয়োজন, কর্মস্থল ${areaBn[emp.area]}`,
    ][i % 3]);
    const a = names((x) => x.must_have && x.level === 3, j), b = names((x) => x.must_have && x.level === 2, j), c = names((x) => !x.must_have, j);
    if (a) out.push(`${a} ভালো জানতে হবে`);
    if (b) out.push(`${b} এর কাজ জানা থাকতে হবে`);
    if (c) out.push(`${c} জানলে ভালো`);
    if (extra) out.push(`${extra} জানলে ভালো`);
    if (pay) out.push(`বেতন ${bnNum(pay.toLocaleString("en-US"))} টাকা`);
    if (vac) out.push(`${bnNum(vac)} জন নেওয়া হবে`);
    return out.join("। ") + "।";
  }
  if (lang === "en") {
    const j = " and ";
    out.push([
      `${emp.name} in ${emp.area} is hiring a ${role.title_en}`,
      `Vacancy at our ${emp.area} office for the post of ${role.title_en}`,
      `We need a ${role.title_en} to join ${emp.name}`,
    ][i % 3]);
    const a = names((x) => x.must_have && x.level === 3, j), b = names((x) => x.must_have && x.level === 2, j), c = names((x) => !x.must_have, j);
    if (a) out.push(`Strong skill in ${a} is required`);
    if (b) out.push(`Working knowledge of ${b} is needed`);
    if (c) out.push(`${c} is a plus`);
    if (extra) out.push(`${extra} is a plus`);
    if (pay) out.push(`Salary BDT ${pay.toLocaleString("en-US")}`);
    if (vac) out.push(`${vac} vacancies`);
    return out.join(". ") + ".";
  }
  const j = " ar ";
  out.push(i % 2 ? `${emp.area} e ekjon ${role.title_en} lagbe` : `${emp.name} e ${role.title_en} nibe`);
  const a = names((x) => x.must_have && x.level === 3, j), b = names((x) => x.must_have && x.level === 2, j), c = names((x) => !x.must_have, j);
  if (a) out.push(`${a} bhalo jante hobe`);
  if (b) out.push(`${b} er kaj jana thakte hobe`);
  if (c) out.push(`${c} janle bhalo`);
  if (extra) out.push(`${extra} janle bhalo`);
  if (pay) out.push(`Beton ${pay} taka`);
  if (vac) out.push(`${vac} jon neya hobe`);
  return out.join(". ") + ".";
}

/** Small work details, so posts from one employer read differently. */
const details: Record<PostLanguage, string[]> = {
  bn: ["সকালের শিফটে কাজ", "যাতায়াত ভাতা আছে", "শুক্রবার সাপ্তাহিক ছুটি", "দুপুরের খাবার দেওয়া হবে", "নতুনরাও আবেদন করতে পারবেন", "রাতের শিফটেও কাজ আছে", "দ্রুত যোগদান করতে হবে"],
  en: ["Morning shift", "Transport allowance available", "Weekly holiday on Friday", "Lunch provided on site", "Fresh graduates may apply", "Some night duty", "Joining date is next month"],
  banglish: ["Sokaler shift", "Jatayat bhata ache", "Shukrobar chhuti", "Dupurer khabar ache", "Notun ra apply korte paren", "Rater shift o ache", "Druto join korte hobe"],
};
const langCycle: PostLanguage[] = ["bn", "bn", "en", "bn", "en", "banglish"];

function buildPostings(): Posting[] {
  const list: Posting[] = [];
  let n = 0;
  for (const role of roles) {
    const total = role.id === "solar-tech" ? 6 : 20;
    for (let i = 0; i < total; i++) {
      n++;
      const id = `E-${String(n).padStart(3, "0")}`;
      const emps = roleEmployers[role.id];
      const emp = employers.find((x) => x.id === emps[i % emps.length])!;
      let ks: PostingSkill[] = role.required
        .filter((r, k) => role.id === "web-dev"
          ? !webMissing[r.skill_id].includes(i)
          : (total === 20 ? (i * 7 + k * 6) % 20 : (i + k) % 6) < counts[role.id][r.skill_id])
        .map((r, k) => ({ skill_id: r.skill_id, level: r.level, must_have: r.level >= 3 || (i + k) % 3 !== 0 }));
      let language = langCycle[(n - 1) % 6];
      let pay: number | null = i % 3 === 0 ? null : 12000 + ((i * 7) % 9) * 1000;
      let vac: number | null = i % 4 === 0 ? null : 1 + (i % 5) || null;
      let raw = "";
      if (id === "E-004") {
        ks = [
          { skill_id: "javascript", level: 3, must_have: true }, { skill_id: "react", level: 2, must_have: true },
          { skill_id: "git", level: 2, must_have: true }, { skill_id: "sql", level: 2, must_have: false },
        ];
        language = "bn"; pay = null; vac = null; raw = E004_TEXT;
      } else raw = `${writePost(language, i, role, emp, ks, pay, vac, id === "E-011" ? "Figma" : null)} ${details[language][(i * 3 + Math.floor(i / 7)) % 7]}${language === "bn" ? "।" : "."}`;
      list.push({
        id, employer_id: emp.id, posted_on: dayBefore(((i * 13 + role.required.length * 3) % 86) + 2), language, raw_text: raw,
        role_id: role.id, skills: ks, pay: pay ? `BDT ${pay.toLocaleString("en-US")}` : null, vacancies: vac, status: "active", duplicate_of: null,
      });
    }
  }
  const copy = (src: string, id: string, later: number, suffix: string): Posting => {
    const p = list.find((x) => x.id === src)!;
    const day = Date.parse(p.posted_on) + later * 86400000;
    return { ...p, id, posted_on: new Date(day).toISOString().slice(0, 10), raw_text: p.raw_text + suffix };
  };
  list.push(copy("E-010", "E-087", 1, ""));
  list.push(copy("E-050", "E-088", 1, ""));
  list.push({
    id: "E-089", employer_id: "EM-11", posted_on: dayBefore(9), language: "bn", role_id: "it-support",
    raw_text: "সাভারে আইটি সাপোর্ট টেকনিশিয়ান লাগবে। নেটওয়ার্কিং ভালো জানতে হবে। আবেদনের আগে রেজিস্ট্রেশন ফি ৫০০ টাকা জমা দিতে হবে।",
    skills: [{ skill_id: "networking", level: 3, must_have: true }], pay: null, vacancies: null, status: "active", duplicate_of: null,
  });
  return list;
}
export const postings: Posting[] = buildPostings();

/** Summary of the earlier 90-day window (28 June to 26 September 2026). Needed by R03. Synthetic. */
export const postingHistory: PostingHistory[] = [
  { role_id: "web-dev", window: "previous 90 days", postings: 18, mentions: { javascript: 15, "html-css": 15, react: 10, git: 8, sql: 10, "visual-basic": 0 } },
  { role_id: "it-support", window: "previous 90 days", postings: 17, mentions: { networking: 12, hardware: 13, "windows-os": 11, "user-support": 7, "ms-office": 9 } },
  { role_id: "elec-maint", window: "previous 90 days", postings: 19, mentions: { wiring: 16, "motor-control": 13, "electrical-safety": 11, plc: 9, "circuit-diagram": 8, multimeter: 9 } },
  { role_id: "apparel-qc", window: "previous 90 days", postings: 21, mentions: { "fabric-inspection": 17, measurement: 16, "sewing-defects": 14, aql: 11, "quality-report": 8 } },
  { role_id: "solar-tech", window: "previous 90 days", postings: 3, mentions: { "solar-install": 3, "battery-inverter": 2, wiring: 2, "electrical-safety": 1 } },
];

const g = (n: number, programme_id: string, role_id: string, skill_id: string, priority: 1 | 2 | 3 | 4, rule_id: string, first_seen: string, decided_at: string | null = null, route: Gap["route"] = null): Gap =>
  ({ id: `G-${String(n).padStart(3, "0")}`, programme_id, role_id, skill_id, priority, rule_id, first_seen, decided_at, route, status: decided_at ? "Approved" : "Open" });
export const gaps: Gap[] = [
  g(1, "cst", "web-dev", "react", 1, "R01", "2026-11-18"),
  g(2, "cst", "web-dev", "javascript", 2, "R02", "2026-11-18"),
  g(3, "cst", "web-dev", "visual-basic", 3, "R03", "2026-12-01"),
  g(4, "cst", "web-dev", "git", 1, "R01", "2026-11-26"),
  g(5, "cst", "it-support", "hardware", 2, "R02", "2026-10-20", "2026-11-24", "lab"),
  g(6, "cst", "it-support", "user-support", 2, "R02", "2026-12-03"),
  g(7, "et", "elec-maint", "plc", 1, "R01", "2026-11-22"),
  g(8, "et", "elec-maint", "electrical-safety", 2, "R02", "2026-12-05"),
  g(9, "te", "apparel-qc", "aql", 1, "R01", "2026-11-02", "2026-11-30", "short"),
  g(10, "te", "apparel-qc", "sewing-defects", 2, "R02", "2026-10-12", "2026-11-21", "lab"),
  g(11, "et", "solar-tech", "solar-install", 4, "R05", "2026-12-10"),
  g(12, "et", "solar-tech", "battery-inverter", 4, "R05", "2026-12-10"),
];

export const students: Student[] = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1, num = String(n).padStart(3, "0");
  if (n === 4) return {
    id: "S-004", alias: "Student 004", programme_id: "cst", target_role_id: "web-dev",
    skills: { "html-css": 3, javascript: 2, sql: 2, git: 0, react: 0, networking: 2, "windows-os": 2, "ms-office": 2 },
  };
  const p = programmes[n % 3 === 0 ? 2 : n % 3 === 1 ? 0 : 1];
  const target = p.role_ids[Math.floor(i / 3) % p.role_ids.length];
  const own: Record<string, number> = {};
  p.role_ids.forEach((rid, a) => roles.find((r) => r.id === rid)!.required.forEach((r, k) => {
    own[r.skill_id] = Math.max(own[r.skill_id] ?? 0, (n * 5 + k * 3 + a) % (r.level + 1));
  }));
  if (p.id === "te") { own["ms-office"] = 1 + (n % 2); own["user-support"] = n % 3; }
  return { id: `S-${num}`, alias: `Student ${num}`, programme_id: p.id, target_role_id: target, skills: own };
});

/** programme, cohort, graduates, responded, further study, employed in field within 180 days, employed in field later, employed elsewhere */
const cohorts: [string, number, number, number, number, number, number, number][] = [
  ["cst", 2025, 50, 40, 5, 24, 3, 5],
  ["et", 2025, 14, 11, 1, 7, 1, 1],
  ["te", 2025, 12, 10, 0, 7, 1, 1],
  ["cst", 2024, 22, 15, 2, 7, 2, 3],
  ["et", 2024, 18, 12, 1, 7, 1, 2],
  ["te", 2024, 4, 3, 0, 2, 0, 1],
];
export const graduates: Graduate[] = (() => {
  let n = 0;
  return cohorts.flatMap(([programme_id, cohort, total, responded, study, inTime, late, other]) =>
    Array.from({ length: total }, (_, i): Graduate => {
      const num = String(++n).padStart(3, "0");
      const base = { id: `GR-${num}`, alias: `Graduate ${num}`, programme_id, cohort };
      if (i < study) return { ...base, responded: true, status: "further_study", in_field: false, days_to_job: null };
      if (i < study + inTime) return { ...base, responded: true, status: "employed", in_field: true, days_to_job: 35 + ((i * 17) % 140) };
      if (i < study + inTime + late) return { ...base, responded: true, status: "employed", in_field: true, days_to_job: 200 + i };
      if (i < study + inTime + late + other) return { ...base, responded: true, status: "employed", in_field: false, days_to_job: 90 + i };
      if (i < responded) return { ...base, responded: true, status: "seeking", in_field: false, days_to_job: null };
      return { ...base, responded: false, status: "unknown", in_field: false, days_to_job: null };
    }));
})();

const TEAM = "Team assumption, needs expert review";
export const defaultRules: Rule[] = [
  { id: "R01", title: "Critical gap", title_bn: "গুরুতর ঘাটতি", condition: "Demand weight is at least {weight}% and coverage is 0.", condition_bn: "চাহিদা অন্তত {weight}% এবং কভারেজ ০।", threshold: { weight: 60 }, action: "Add a practical module next semester.", priority: 1, source: TEAM, version: 1, decision_types: ["gap"] },
  { id: "R02", title: "Partial gap", title_bn: "আংশিক ঘাটতি", condition: "Demand weight is at least {weight}% and coverage is below {coverage}, when R01 does not apply.", condition_bn: "চাহিদা অন্তত {weight}% এবং কভারেজ {coverage}-এর কম, যখন R01 খাটে না।", threshold: { weight: 40, coverage: 0.67 }, action: "Add lab hours or a project.", priority: 2, source: TEAM, version: 1, decision_types: ["gap"] },
  { id: "R03", title: "Fading skill", title_bn: "চাহিদা কমছে এমন দক্ষতা", condition: "Taught at level {taught} or more, but in under {share}% of postings in two 90-day windows.", condition_bn: "লেভেল {taught} বা বেশি পড়ানো হয়, কিন্তু পরপর দুটি ৯০ দিনে {share}%-এর কম বিজ্ঞপ্তিতে আছে।", threshold: { taught: 2, share: 5 }, action: "Review with teachers. Never remove automatically.", priority: 3, source: TEAM, version: 1, decision_types: ["gap"] },
  { id: "R04", title: "Alignment score", title_bn: "সামঞ্জস্য স্কোর", condition: "Sum of (demand weight × coverage) ÷ sum of demand weight × 100, rounded to 1 decimal.", condition_bn: "(চাহিদা × কভারেজ)-এর যোগফল ÷ চাহিদার যোগফল × ১০০, ১ দশমিক পর্যন্ত।", threshold: {}, action: "Show the score with every step.", priority: null, source: TEAM, version: 1, decision_types: ["score", "coaching"] },
  { id: "R05", title: "Thin evidence", title_bn: "প্রমাণ কম", condition: "Fewer than {min_postings} unique postings for a role. Overrides R01 and R02.", condition_bn: "একটি পদের জন্য {min_postings}টির কম আলাদা বিজ্ঞপ্তি। R01 ও R02-এর ওপরে থাকে।", threshold: { min_postings: 10 }, action: "Show \"Not enough evidence\", limit to priority 4 and ask for more posts.", priority: 4, source: TEAM, version: 1, decision_types: ["gap", "coaching"] },
  { id: "R06", title: "Syllabus authority", title_bn: "সিলেবাসের কর্তৃপক্ষ", condition: "An institute cannot change a BTEB syllabus alone.", condition_bn: "প্রতিষ্ঠান একা BTEB সিলেবাস বদলাতে পারে না।", threshold: {}, action: "Offer three routes: extra lab or project, short course outside the syllabus, or a written proposal to BTEB.", priority: null, source: "BTEB sets the diploma syllabus; current procedure needs expert review", version: 1, decision_types: ["gap"] },
  { id: "R07", title: "Teacher readiness", title_bn: "শিক্ষকের প্রস্তুতি", condition: "No teacher holds the skill at the required level.", condition_bn: "প্রয়োজনীয় লেভেলে কোনো শিক্ষকের এই দক্ষতা নেই।", threshold: {}, action: "Add teacher training before the module start date.", priority: null, source: TEAM, version: 1, decision_types: ["gap"] },
  { id: "R08", title: "High impact", title_bn: "বড় প্রভাবের সিদ্ধান্ত", condition: "Closing a programme, cutting seats or refusing student support.", condition_bn: "প্রোগ্রাম বন্ধ, আসন কমানো বা শিক্ষার্থীর সহায়তা না দেওয়া।", threshold: {}, action: "Always priority 1 and decided by people.", priority: 1, source: TEAM, version: 1, decision_types: [] },
  { id: "R09", title: "Clean evidence", title_bn: "পরিষ্কার প্রমাণ", condition: "Posts from the same employer and role with at least {similarity}% similar text within {days} days count once. Posts asking applicants for money are excluded and flagged.", condition_bn: "একই নিয়োগকারী ও পদের {days} দিনের মধ্যে {similarity}% মিল থাকা পোস্ট একবার গোনা হয়। টাকা চাওয়া পোস্ট বাদ যায়।", threshold: { similarity: 90, days: 30 }, action: "Count once, or exclude and flag.", priority: null, source: TEAM, version: 1, decision_types: ["reading"] },
  { id: "R10", title: "Fair coaching", title_bn: "ন্যায্য পরামর্শ", condition: "Never use gender, religion, home district, age or disability. Always show at least 2 career paths. Never promise a job.", condition_bn: "লিঙ্গ, ধর্ম, জেলা, বয়স বা প্রতিবন্ধিতা ব্যবহার হয় না। অন্তত ২টি পথ দেখানো হয়। চাকরির নিশ্চয়তা দেওয়া হয় না।", threshold: {}, action: "Coach on skill levels only.", priority: null, source: TEAM, version: 1, decision_types: ["coaching"] },
  { id: "R11", title: "Honest outcomes", title_bn: "সৎ ফলাফল", condition: "Placement rate = employed in field within {days} days ÷ (respondents − those in further study). Always show the response rate. Hide any group with fewer than {min_group} people.", condition_bn: "নিয়োগ হার = {days} দিনের মধ্যে নিজ ক্ষেত্রে চাকরি ÷ (উত্তরদাতা − উচ্চশিক্ষায় থাকা)। উত্তরের হার সবসময় দেখানো হয়। {min_group} জনের কম হলে গ্রুপ লুকানো থাকে।", threshold: { days: 180, min_group: 5 }, action: "Show both rates, or hide the group.", priority: null, source: TEAM, version: 1, decision_types: ["outcome"] },
];
