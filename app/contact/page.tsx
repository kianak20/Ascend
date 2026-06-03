import { Mail, ShieldQuestion, UserRound, Wrench } from "lucide-react";
import { Footer } from "@/components/Footer";
import { ReportProblemForm } from "@/components/ReportProblemForm";

export const metadata = {
  title: "Contact | Ascend",
  description: "Contact Ascend support for general help, account issues, and password reset assistance."
};

const supportSections = [
  {
    title: "General Support",
    body: "Questions about goals, groups, check-ins, streaks, or dashboard behavior.",
    icon: Wrench
  },
  {
    title: "Account Issues",
    body: "Help with login, signup, account deletion, or profile updates.",
    icon: UserRound
  },
  {
    title: "Password Reset Help",
    body: "Support for reset links, expired tokens, or email delivery issues.",
    icon: ShieldQuestion
  }
];

export default function ContactPage() {
  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <section className="mx-auto w-full max-w-4xl flex-1 px-3 py-8 sm:px-4 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Ascend Support</p>
        <h1 className="mt-3 text-3xl font-black">Contact Ascend</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Need help with your account, goals, group invites, or password reset? Send a message and we will get back to you as soon as possible.
        </p>

        <section className="mt-7 rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
          <div className="flex items-start gap-3">
            <div className="grid size-11 place-items-center rounded-lg bg-slate-100 dark:bg-slate-800">
              <Mail size={20} />
            </div>
            <div>
              <h2 className="font-black">Support Email</h2>
              <a className="mt-1 block text-sm font-bold text-ink underline-offset-4 hover:underline dark:text-white" href="mailto:support.ascendapp@gmail.com">
                support.ascendapp@gmail.com
              </a>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Expected response time: 1-2 business days.</p>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {supportSections.map((section) => {
            const Icon = section.icon;
            return (
              <section key={section.title} className="rounded-lg bg-white p-5 shadow-soft ring-1 ring-slate-100 dark:bg-slate-900 dark:ring-slate-800">
                <div className="grid size-10 place-items-center rounded-lg bg-slate-100 dark:bg-slate-800">
                  <Icon size={19} />
                </div>
                <h2 className="mt-4 font-black">{section.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{section.body}</p>
              </section>
            );
          })}
        </div>

        <ReportProblemForm />
      </section>
      <Footer />
    </main>
  );
}
