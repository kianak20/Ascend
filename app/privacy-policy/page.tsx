import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy | Ascend",
  description: "Learn how Ascend collects, stores, and protects account, goal, and check-in data."
};

const sections = [
  {
    title: "Information Collected",
    body: "Ascend collects the information needed to operate the app, including your name, email address, goals, tasks, check-ins, streaks, group membership, settings, and support messages you choose to send."
  },
  {
    title: "Account Information",
    body: "Your account uses an email address and password. We use your email for authentication, password reset messages, account support, and important service notices."
  },
  {
    title: "Cookies And Sessions",
    body: "Ascend uses secure session cookies to keep you logged in, protect authenticated routes, and remember whether you selected a longer session duration."
  },
  {
    title: "Data Storage",
    body: "App data is stored so your goals, tasks, streaks, groups, and preferences persist between visits. Local development builds may use a local JSON database; production deployments should use a managed database."
  },
  {
    title: "Password Security",
    body: "Passwords are hashed before storage. Ascend does not store plain text passwords. Password reset tokens expire and are cleared after use."
  },
  {
    title: "Third-Party Services",
    body: "Ascend may use Resend for transactional email, authentication/session services for account access, and lightweight analytics logs to understand signup and task activity."
  },
  {
    title: "User Rights",
    body: "You can update your profile, change your password, request help with account access, or delete your account from the app settings."
  },
  {
    title: "Contact",
    body: "Questions about privacy can be sent to support.ascendapp@gmail.com."
  }
];

export default function PrivacyPolicyPage() {
  return (
    <main className="flex min-h-screen flex-col bg-mist text-ink dark:bg-slate-950 dark:text-white">
      <article className="mx-auto max-w-3xl flex-1 px-3 py-8 sm:px-4 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-coral">Ascend</p>
        <h1 className="mt-3 text-3xl font-black">Privacy Policy</h1>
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
