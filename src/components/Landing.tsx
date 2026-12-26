"use client";
import { useStore } from "@/lib/store";
import { faqs, message, pain, price } from "@/lib/content";
import { E004_TEXT } from "@/lib/seed";
import { LinkButton, TextLink } from "./ui";

export function Landing() {
  const { t, s } = useStore();
  const steps: [string, string, string, string][] = [
    ["Read the demand", "Paste job posts in Bangla, English or Banglish. Each becomes a role with skills and levels.", "চাহিদা পড়ুন", "বাংলা, ইংরেজি বা বাংলিশ বিজ্ঞপ্তি দিন। পদ, দক্ষতা ও লেভেল পাবেন।"],
    ["See the gap", "Compare demand with your courses. Each gap shows its numbers and the rule behind it.", "ঘাটতি দেখুন", "কোর্সের সঙ্গে চাহিদা মেলান। প্রতিটি ঘাটতিতে সংখ্যা ও নিয়ম থাকে।"],
    ["Approve and check", "The department head picks a route. Graduate outcomes later show whether it worked.", "অনুমোদন ও যাচাই", "বিভাগীয় প্রধান পথ বাছেন। পরে গ্র্যাজুয়েটদের ফলাফলে প্রভাব দেখা যায়।"],
  ];
  return (
    <>
      <section className="grid items-center gap-8 py-4 lg:grid-cols-2 lg:py-10">
        <div>
          <h1 className="text-4xl sm:text-5xl">{t(message.en, message.bn)}</h1>
          <p className="mt-3 text-xl text-soft" lang={s.lang === "en" ? "bn" : "en"}>{t(message.bn, message.en)}</p>
          <p className="mt-5 max-w-xl text-lg">{t("DokkhoPath helps placement officers at Dhaka polytechnics turn employer requirements into approved curriculum action. The goal is to cut the time from new demand to an approved change from 180 days to 30.", "DokkhoPath ঢাকার পলিটেকনিকের প্লেসমেন্ট অফিসারকে নিয়োগকারীর চাহিদা থেকে অনুমোদিত কারিকুলাম পরিবর্তনে পৌঁছাতে সাহায্য করে। লক্ষ্য, নতুন চাহিদা থেকে অনুমোদন পর্যন্ত সময় ১৮০ দিন থেকে ৩০ দিনে নামানো।")}</p>
          <div className="mt-6 flex flex-wrap gap-3"><LinkButton href="/demo-user">{t("Try the demo", "ডেমো দেখুন")}</LinkButton><LinkButton kind="plain" href="/features">{t("See all features", "সব ফিচার দেখুন")}</LinkButton></div>
          <p className="mt-3 text-sm text-soft">{t("No sign-up. Synthetic data.", "সাইন-আপ লাগে না। কৃত্রিম ডেটা।")}</p>
        </div>
        <figure className="rounded-lg border border-line bg-white p-5">
          <blockquote lang="bn" className="border-b border-line pb-4">{E004_TEXT}</blockquote>
          <table className="num mt-3 w-full text-left [&_td]:py-2"><caption className="sr-only">{t("Skills read from the post and what the programme teaches", "বিজ্ঞপ্তির দক্ষতা ও পড়ানো লেভেল")}</caption>
            <thead><tr className="text-sm text-soft"><th className="py-1 font-medium">{t("Skill", "দক্ষতা")}</th><th className="font-medium">{t("Asked", "চাওয়া")}</th><th className="font-medium">{t("Taught", "পড়ানো")}</th></tr></thead>
            <tbody>{[["JavaScript", 3, 1], ["React", 2, 0], ["Git", 2, 0], ["SQL", 2, 2]].map(([a, b, c]) => <tr key={a} className="border-t border-line"><td className="font-medium">{a}</td><td>{t("Level", "লেভেল")} {b}</td><td className={Number(c) < Number(b) ? "font-semibold text-accent" : ""}>{t("Level", "লেভেল")} {c}</td></tr>)}</tbody>
          </table>
          <figcaption className="mt-3 text-sm text-soft">{t("Sample post E-004 against a synthetic Computer Science and Technology programme.", "নমুনা E-004 ও একটি কৃত্রিম কম্পিউটার প্রোগ্রামের তুলনা।")}</figcaption>
        </figure>
      </section>
      <section className="border-t border-line py-10">
        <h2 className="max-w-3xl text-2xl">{t("Before each semester meeting, someone asks: \"What should we teach differently?\"", "প্রতি সেমিস্টার সভার আগে প্রশ্ন আসে: \"আমরা কী নতুনভাবে পড়াব?\"")}</h2>
        <p className="mt-3 max-w-3xl">{t("The officer has posts from Facebook, WhatsApp and phone calls, but no evidence that can be compared. Job boards do not compare vacancies with a syllabus, Excel cannot read mixed-language posts, and graduate surveys never link back to courses.", "অফিসারের কাছে ফেসবুক, হোয়াটসঅ্যাপ ও ফোনের তথ্য আছে, কিন্তু তুলনা করার মতো প্রমাণ নেই। জব বোর্ড সিলেবাসের সঙ্গে মেলায় না, এক্সেল মিশ্র ভাষা পড়ে না, আর জরিপ কোর্সের সঙ্গে যুক্ত হয় না।")}</p>
        <dl className="num mt-6 grid gap-6 sm:grid-cols-2">
          <div><dt className="text-2xl font-semibold">{t(`${pain.hours} hours a month`, `মাসে ${pain.hours} ঘণ্টা`)}</dt><dd className="mt-1 text-soft">{t(`${pain.posts} posts at ${pain.minutes} minutes each, plus ${pain.excelHours} hours of Excel. At BDT ${pain.rate} an hour that is ${pain.monthly} a month.`, `${pain.posts}টি বিজ্ঞপ্তি, প্রতিটিতে ${pain.minutes} মিনিট, সঙ্গে এক্সেলে ${pain.excelHours} ঘণ্টা। ঘণ্টায় BDT ${pain.rate} ধরে মাসে ${pain.monthly}।`)}</dd></div>
          <div><dt className="text-2xl font-semibold">{t(`${pain.yearly} in lost earnings a year`, `বছরে ${pain.yearly} আয় হারায়`)}</dt><dd className="mt-1 text-soft">{t(`${pain.graduates} graduates, ${pain.extraMonths} extra months of job search, ${pain.entryPay} entry pay.`, `${pain.graduates} গ্র্যাজুয়েট, চাকরি খুঁজতে বাড়তি ${pain.extraMonths} মাস, শুরুর বেতন ${pain.entryPay}।`)}</dd></div>
        </dl>
        <p className="mt-4 text-sm text-soft">{t(pain.label, "পাইলটে যাচাই করার মতো অনুমান")}</p>
      </section>
      <section className="border-t border-line py-10">
        <h2 className="text-2xl">{t("How it works", "যেভাবে কাজ করে")}</h2>
        <ol className="mt-5 grid gap-6 md:grid-cols-3">{steps.map(([a, b, c, d], i) => <li key={a} className="border-t-2 border-accent pt-3"><h3 className="text-lg">{i + 1}. {t(a, c)}</h3><p className="mt-1 text-soft">{t(b, d)}</p></li>)}</ol>
      </section>
      <section className="border-t border-line py-10">
        <h2 className="text-2xl">{t("Pricing", "মূল্য")}</h2>
        <p className="mt-1 text-sm text-soft">{t("Projection", "প্রক্ষেপণ (Projection)")}</p>
        <dl className="mt-4 grid gap-6 sm:grid-cols-3">
          <div><dt className="font-semibold">{t("Institutes", "প্রতিষ্ঠান")}</dt><dd>{t(`US$${price.perProgramme} per programme a year. With ${price.programmes} programmes that is US$${price.institute.toLocaleString("en-US")}.`, `প্রতি প্রোগ্রামে বছরে US$${price.perProgramme}। ${price.programmes}টি প্রোগ্রামে US$${price.institute.toLocaleString("en-US")}।`)}</dd></div>
          <div><dt className="font-semibold">{t("Boards, ministries and college groups", "বোর্ড, মন্ত্রণালয় ও কলেজ গ্রুপ")}</dt><dd>{t(`US$${price.enterprise.toLocaleString("en-US")} a year for regional analytics.`, `আঞ্চলিক বিশ্লেষণে বছরে US$${price.enterprise.toLocaleString("en-US")}।`)}</dd></div>
          <div><dt className="font-semibold">{t("Employers", "নিয়োগকারী")}</dt><dd>{t(`US$${price.hire} per confirmed, consented graduate hire. Students never pay.`, `সম্মতিসহ প্রতিটি নিশ্চিত নিয়োগে US$${price.hire}। শিক্ষার্থীরা কখনও টাকা দেয় না।`)}</dd></div>
        </dl>
        <TextLink href="/pitchdeck">{t("See the full projections", "পুরো প্রক্ষেপণ দেখুন")}</TextLink>
      </section>
      <section className="border-t border-line py-10">
        <h2 className="text-2xl">{t("Common questions", "সাধারণ প্রশ্ন")}</h2>
        <div className="mt-4 max-w-3xl">{faqs.map(([q, a, qb, ab]) => <details key={q} className="border-b border-line"><summary className="flex min-h-12 items-center py-2 font-medium">{t(q, qb)}</summary><p className="pb-4 text-soft">{t(a, ab)}</p></details>)}</div>
        <div className="mt-6"><LinkButton href="/demo-user">{t("Try the demo", "ডেমো দেখুন")}</LinkButton></div>
      </section>
    </>
  );
}
