import { Mail } from 'lucide-react';
import type { SiteConfig } from '../types/oncocure';

interface AboutFooterProps {
  config: SiteConfig;
  onOpenContribute: () => void;
}

export function AboutSection({ config, onOpenContribute }: AboutFooterProps) {
  return (
    <section id="about" className="scroll-mt-20 border-b border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
              05. Mission &amp; Governance
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
              Built for Families. Open to Scientists.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Cancer research moves faster than any single person can follow. OncoCure brings together verified treatment outcomes, primary research papers, and open computational protein tools under one roof—written so an everyday patient understands the science, while researchers can audit endpoints and contribute directly via GitHub.
            </p>
          </div>

          <div className="lg:col-span-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                For Everyday Readers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Switch to <strong>For Everyone</strong> mode on any section to read plain-language summaries of how a therapy works and what clinical trials showed.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                For Clinicians &amp; Researchers
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Submit DOIs, primary endpoints, or protein tools via the contribution form or open a Pull Request on GitHub. Contact{' '}
                <a
                  href={`mailto:${config.contactEmail}`}
                  className="font-mono text-xs font-medium text-blue-700 hover:underline"
                >
                  {config.contactEmail}
                </a>
                .
              </p>
            </div>

            <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-white p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-blue-700 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Direct Research Contact</p>
                  <a
                    href={`mailto:${config.contactEmail}`}
                    className="font-mono text-xs text-blue-700 hover:underline"
                  >
                    {config.contactEmail}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenContribute}
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 cursor-pointer"
              >
                Submit Evidence
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer({ config }: { config: SiteConfig }) {
  return (
    <footer className="bg-slate-50 py-10">
      <div className="mx-auto max-w-6xl px-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
        <div>
          <p className="font-display text-sm font-semibold text-slate-900">OncoCure</p>
          <p className="mt-1">
            Open-source educational and scientific index ({config.license} License). Not a substitute for licensed oncology care.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <a href={`mailto:${config.contactEmail}`} className="font-mono hover:text-slate-900">
            {config.contactEmail}
          </a>
          <a
            href={`https://github.com/${config.githubRepo}`}
            target="_blank"
            rel="noreferrer"
            className="font-mono hover:text-slate-900"
          >
            github.com/{config.githubRepo}
          </a>
        </div>
      </div>
    </footer>
  );
}
