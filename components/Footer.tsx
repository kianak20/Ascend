import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-3 py-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 sm:px-4">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p>© 2026 Ascend</p>
        <nav className="flex flex-wrap justify-center gap-4 sm:justify-start">
          <Link className="hover:text-ink dark:hover:text-white" href="/privacy-policy">
            Privacy Policy
          </Link>
          <Link className="hover:text-ink dark:hover:text-white" href="/terms-of-service">
            Terms
          </Link>
          <Link className="hover:text-ink dark:hover:text-white" href="/contact">
            Contact
          </Link>
        </nav>
      </div>
    </footer>
  );
}
