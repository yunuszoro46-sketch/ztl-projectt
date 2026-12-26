import type { Metadata } from "next";
import { Card, PageHead, T, Table } from "@/components/ui";
import { siteUrl } from "@/lib/content";
export const metadata: Metadata = { title: "Launch plan" };
const channels = [
  ["Polytechnic visits", "Founder", "Visit 3 institutes in Mirpur and Tejgaon with the live demo", "BDT 3,000 a week", "5 pilots by week 6"],
  ["Principals' WhatsApp groups", "Partnership lead", "Send 1 useful gap example and answer questions", "BDT 500 a week", "10 demo calls a month"],
  ["Software and apparel employer associations", "Partnership lead", "Meet 1 association and ask members to share posts", "BDT 2,000 a week", "50 shared posts a month"],
  ["Job fairs", "Field officer", "Prepare or attend 1 fair and collect posts from employers", "BDT 4,000 a week", "30 employers a quarter"],
  ["Referrals", "Customer lead", "Call 5 active officers and ask for 1 introduction each", "BDT 1,000 a week, plus one free month per referral", "50 institutes by month 6"],
];
const plan = [["Weeks 1 to 2", "Interview 20 placement officers with the script on this page"], ["Weeks 3 to 6", "Run 5 free pilots"], ["Weeks 7 to 12", "Reach 20 paying institutes"], ["Months 4 to 6", "Reach 50 through referrals, with one free month each"], ["Months 7 to 12", "Reach 100 through college groups and 2 resellers"]];
export default function Page() {
  return (
    <>
      <PageHead data={false} title={<T en="Launch plan" bn="লঞ্চ পরিকল্পনা" />}><T en="Text that is ready to send, the channels to use and the path to 100 customers." bn="পাঠানোর মতো লেখা, চ্যানেল ও প্রথম ১০০ গ্রাহকের পথ।" /></PageHead>
      <div className="grid gap-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <Card title="Launch post in English"><div className="grid gap-3"><p>What should your polytechnic teach differently next semester?</p><p>Most of us answer from memory. The evidence is there, in hundreds of job posts on Facebook and WhatsApp, but nobody has time to compare them with the syllabus.</p><p>DokkhoPath reads those posts in Bangla, English or Banglish. It shows which skills employers ask for, what your courses cover and where the gap is. Your department head approves every change.</p><p>Try the open demo with sample data: {siteUrl}</p><p>We are looking for 5 polytechnics in Dhaka for a free pilot. Message us if your institute wants to join.</p></div></Card>
          <Card title="Launch post in Bangla"><div lang="bn" className="grid gap-3"><p>আগামী সেমিস্টারে আপনার পলিটেকনিকে কী নতুনভাবে পড়ানো দরকার?</p><p>আমরা বেশির ভাগ সময় অভিজ্ঞতা থেকে উত্তর দিই। অথচ প্রমাণ আছে ফেসবুক ও হোয়াটসঅ্যাপের শত শত চাকরির বিজ্ঞপ্তিতে। সিলেবাসের সঙ্গে মিলিয়ে দেখার সময় কারও নেই।</p><p>DokkhoPath বাংলা, ইংরেজি বা বাংলিশ বিজ্ঞপ্তি পড়ে। কোন দক্ষতা চাওয়া হচ্ছে, আপনার কোর্সে কতটা পড়ানো হয় আর ঘাটতি কোথায়, তা দেখায়। প্রতিটি পরিবর্তন বিভাগীয় প্রধান অনুমোদন করেন।</p><p>নমুনা ডেটা দিয়ে ডেমো দেখুন: {siteUrl}</p><p>ঢাকার ৫টি পলিটেকনিকের সঙ্গে আমরা বিনা খরচে পাইলট করতে চাই। আগ্রহী হলে মেসেজ দিন।</p></div></Card>
        </div>
        <Card title="WhatsApp message to principals"><div className="grid gap-5 md:grid-cols-2"><p lang="bn">আসসালামু আলাইকুম, স্যার/ম্যাডাম। আমরা DokkhoPath তৈরি করেছি। এটি চাকরির বিজ্ঞপ্তি পড়ে দেখায়, আপনার ডিপ্লোমা প্রোগ্রামে কোন দক্ষতার ঘাটতি আছে। সিদ্ধান্ত আপনার বিভাগীয় প্রধানই নেবেন। আপনার প্লেসমেন্ট অফিসারকে ১৫ মিনিটের একটি ডেমো দেখাতে চাই। এই সপ্তাহে কোন দিন সুবিধা হবে? ডেমো: {siteUrl}</p><p>Assalamu alaikum, Sir/Madam. We built DokkhoPath. It reads job posts and shows which skills your diploma programmes are missing. Your department head still makes every decision. We would like to show your placement officer a 15 minute demo. Which day suits you this week? Demo: {siteUrl}</p></div></Card>
        <Card title="Interview script: 5 questions"><ol className="grid list-decimal gap-4 pl-5">{[
          ["Tell me about the last time you prepared for a semester meeting. What did you bring?", "শেষবার সেমিস্টার সভার প্রস্তুতি কীভাবে নিয়েছিলেন? কী নিয়ে গিয়েছিলেন?"],
          ["Where do job posts reach you, and what do you do with each one?", "চাকরির বিজ্ঞপ্তি কোথা থেকে পান? পাওয়ার পর কী করেন?"],
          ["How many hours did this take last month? Can we look at the file together?", "গত মাসে এতে কত ঘণ্টা লেগেছে? ফাইলটি একসঙ্গে দেখা যাবে?"],
          ["Think of the last course change. When did someone first notice the need, and when was it approved?", "শেষ যে কোর্স পরিবর্তন হয়েছে, প্রয়োজনটি কবে চোখে পড়েছিল আর কবে অনুমোদন হয়েছিল?"],
          ["What have you already tried or paid for to solve this, and who agreed to pay?", "এই সমস্যার জন্য আগে কী ব্যবহার করেছেন বা কিনেছেন? খরচ কে অনুমোদন করেছিলেন?"],
        ].map(([a, b]) => <li key={a}>{a}<br /><span lang="bn" className="text-soft">{b}</span></li>)}</ol></Card>
        <Card title="Channel plan"><p className="mb-3 text-soft">Costs and targets are projections.</p><Table caption="Channel plan" head={["Channel", "Owner", "Weekly action", "Cost", "Target"]}>{channels.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={c} className={i ? "min-w-36" : "min-w-36 font-medium"}>{c}</td>)}</tr>)}</Table></Card>
        <Card title="First 100 customers"><p className="mb-3 text-soft">Projection</p><Table caption="First 100 customers" head={["When", "Goal"]}>{plan.map(([a, b]) => <tr key={a}><td className="min-w-32 font-medium">{a}</td><td>{b}</td></tr>)}</Table></Card>
      </div>
    </>
  );
}
