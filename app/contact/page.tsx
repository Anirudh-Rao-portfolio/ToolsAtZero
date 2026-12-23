import type { Metadata } from "next";
import Link from "next/link";
import { BugReportHelper } from "@/components/contact/bug-report-helper";

export const metadata: Metadata = {
  title: "Contact & Bug Reports — ToolsAtZero",
  description:
    "How to report a bug, broken tool, or documentation issue on ToolsAtZero, including what diagnostic details to include.",
  alternates: { canonical: "https://toolsatzero.com/contact" },
  openGraph: {
    title: "Contact & Bug Reports — ToolsAtZero",
    description:
      "Checklist and template for reporting tool issues or feedback on ToolsAtZero.",
    url: "https://toolsatzero.com/contact",
    siteName: "ToolsAtZero",
    type: "website",
    images: [{ url: "https://toolsatzero.com/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact & Bug Reports — ToolsAtZero",
    description: "Checklist and template for reporting tool issues or feedback on ToolsAtZero.",
    images: ["https://toolsatzero.com/og-image.png"],
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background text-foreground py-8 space-y-8">
      <header className="space-y-3 border-b-2 border-black pb-6">
        <span className="inline-block border border-black bg-accent px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">
          Support &amp; Feedback
        </span>
        <h1 className="font-editorial text-3xl sm:text-5xl font-black uppercase tracking-tight">
          Contact &amp; Bug Reports
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
          ToolsAtZero is a static browser-based application with no server-side ticket database. Use the diagnostic checklist and report builder below to prepare a clear bug report without uploading sensitive files.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-black p-5 bg-background space-y-3">
          <h2 className="font-editorial text-xl font-bold uppercase">What to Include in a Bug Report</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2 leading-relaxed">
            <li><strong>Tool Name &amp; URL:</strong> Exact route (e.g. <code>/tools/compress-pdf</code>).</li>
            <li><strong>Browser &amp; Device:</strong> OS, browser name/version, and desktop vs mobile screen size.</li>
            <li><strong>Issue Description:</strong> Exact error message or UI behavior observed.</li>
            <li><strong>Expected Behavior:</strong> What output or action you expected.</li>
            <li><strong>Sample File Guidance:</strong> Share file format, dimensions, and size only — never attach confidential personal documents.</li>
          </ul>
        </div>

        <div className="border border-black p-5 bg-secondary/30 space-y-3">
          <h2 className="font-editorial text-xl font-bold uppercase">Privacy Note for Reports</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Because ToolsAtZero processes files locally in your browser whenever supported, we do not have access to files you tested unless you explicitly share a non-sensitive sample. Check{" "}
            <Link href="/privacy-policy" className="underline font-bold text-foreground">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/about" className="underline font-bold text-foreground">
              About ToolsAtZero
            </Link>{" "}
            for architecture details.
          </p>
        </div>
      </section>

      <BugReportHelper />
    </main>
  );
}
