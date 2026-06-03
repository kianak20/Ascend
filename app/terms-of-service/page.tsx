import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Terms of Service | Ascend",
  description: "Review the terms for using Ascend accountability, goal tracking, groups, and AI planning features."
};

const sections = [
  {
    title: "User Responsibilities",
    body: "You are responsible for the accuracy of information you add to Ascend, including goals, tasks, posts, group invitations, and account details."
  },
  {
    title: "Acceptable Use",
    body: "Do not use Ascend to harass others, share harmful content, attempt unauthorized access, abuse group invites, or interfere with the service."
  },
  {
    title: "Account Security",
    body: "Keep your password secure and notify support if you believe your account has been compromised. Ascend provides password reset tools for account recovery."
  },
  {
    title: "Limitation Of Liability",
    body: "Ascend is provided as an accountability and productivity tool. It does not guarantee outcomes and is not a substitute for professional medical, legal, financial, or mental health advice."
  },
  {
    title: "Service Availability",
    body: "We aim to keep Ascend reliable, but access may occasionally be interrupted for maintenance, updates, or issues outside our control."
  },
  {
    title: "Termination Of Accounts",
    body: "You may delete your account from settings. Ascend may restrict or terminate accounts that violate these terms or create security risk."
  },
  {
    title: "Intellectual Property",
    body: "Ascend owns the app interface, branding, and software. You retain responsibility for content you create or submit in your account."
  },
  {
    title: "Updates To Terms",
    body: "These terms may be updated as Ascend evolves. Continued use after updates means you accept the revised terms."
  },
  {
    title: "Contact",
    body: "Questions about these terms can be sent to support.ascendapp@gmail.com."
  }
];

export default function TermsOfServicePage() {
  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <article className="mx-auto max-w-3xl flex-1 px-3 py-8 sm:px-4 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Ascend</p>
        <h1 className="mt-3 text-3xl font-black">Terms of Service</h1>
        <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">Last Updated: May 10, 2026</p>
        <div className="mt-7 space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
              <h2 className="font-black">{section.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{section.body}</p>
            </section>
          ))}
        </div>
      </article>
      <Footer />
    </main>
  );
}
