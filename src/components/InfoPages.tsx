import { useState, type FormEvent } from 'react';
import { ArrowLeft, Check, CheckCircle2, Clock, Copy, Mail, Send } from 'lucide-react';
import type { InfoPageId } from '../utils/routing';

interface InfoPagesProps {
  pageId: InfoPageId;
  onBackHome: () => void;
}

const SUPPORT_EMAIL = 'support@imageresizer.app';

export function InfoPages({ pageId, onBackHome }: InfoPagesProps) {
  return (
    <div
      data-testid={`info-page-${pageId}`}
      className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[760px] mx-auto">
        <div className="mb-6">
          <a
            href="#/resize"
            onClick={(e) => {
              e.preventDefault();
              onBackHome();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-md py-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Image Resizer</span>
          </a>
        </div>

        <article className="bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] rounded-2xl p-6 sm:p-10">
          {pageId === 'about' && <AboutContent />}
          {pageId === 'privacy' && <PrivacyContent />}
          {pageId === 'terms' && <TermsContent />}
          {pageId === 'contact' && <ContactContent />}
        </article>
      </div>
    </div>
  );
}

function AboutContent() {
  return (
    <div className="space-y-6 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
      <header className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tracking-wide mb-2">
          About ImageResizer
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Fast, Private Image Tools Built Directly for Your Browser
        </h1>
        <p className="mt-3 text-base text-[#475569] dark:text-[#94A3B8]">
          Our mission is to make everyday image resizing, cropping, compression, and format conversion instant, free, and genuinely private—without paywalls, watermarks, or forced account sign-ups.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">Our Mission</h2>
        <p>
          Preparing images for websites, online applications, e-commerce catalogs, and social media should never require installing bloated desktop software or trusting unknown remote servers with your personal photos. ImageResizer gives photographers, developers, students, and small business owners a dependable workspace that opens immediately and finishes in milliseconds.
        </p>
        <ul className="space-y-2 pl-5 list-disc marker:text-[#2563EB] dark:marker:text-[#60A5FA]">
          <li>
            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Always Free &amp; Open:</strong> Every tool—including batch resizing, exact target-KB compression, and ZIP downloads—is available immediately with zero account walls or output watermarks.
          </li>
          <li>
            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Privacy by Architecture:</strong> Instead of promising to delete your files hours after uploading, we never upload them in the first place.
          </li>
          <li>
            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Consistent Visual Fidelity:</strong> Crisp resampling, accurate aspect-ratio locking, and transparent alpha handling ensure predictable output every time.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          How Client-Side HTML5 Canvas Processing Works
        </h2>
        <p>
          When you drop or select images in ImageResizer, your web browser acts as a self-contained image processing engine using modern standard Web APIs:
        </p>
        <div className="space-y-4 pt-1">
          <div>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              1. Local File Decoding in Memory
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
              Selected files are read directly from your device via{' '}
              <code className="font-mono text-xs bg-[#F1F5F9] dark:bg-[#1E293B] px-1.5 py-0.5 rounded text-[#0F172A] dark:text-[#E2E8F0]">
                URL.createObjectURL
              </code>{' '}
              and decoded into bitmap pixels inside your browser’s sandboxed RAM. No network upload request is ever initiated.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              2. Progressive High-Precision Canvas Scaling
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
              Rotations, flips, and crop regions are applied first on an offscreen HTML5{' '}
              <code className="font-mono text-xs bg-[#F1F5F9] dark:bg-[#1E293B] px-1.5 py-0.5 rounded text-[#0F172A] dark:text-[#E2E8F0]">
                &lt;canvas&gt;
              </code>
              . When scaling images down by more than 2×, our engine performs progressive step-down passes with{' '}
              <code className="font-mono text-xs bg-[#F1F5F9] dark:bg-[#1E293B] px-1.5 py-0.5 rounded text-[#0F172A] dark:text-[#E2E8F0]">
                imageSmoothingQuality = &apos;high&apos;
              </code>{' '}
              to avoid jagged edges and aliasing.
            </p>
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              3. Smart Encoding &amp; In-Browser ZIP Packaging
            </h3>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
              Final canvases are encoded locally via{' '}
              <code className="font-mono text-xs bg-[#F1F5F9] dark:bg-[#1E293B] px-1.5 py-0.5 rounded text-[#0F172A] dark:text-[#E2E8F0]">
                canvas.toBlob()
              </code>
              —preserving transparency for PNG/WebP, filling transparent pixels with solid{' '}
              <code className="font-mono text-xs bg-[#F1F5F9] dark:bg-[#1E293B] px-1.5 py-0.5 rounded text-[#0F172A] dark:text-[#E2E8F0]">
                #FFFFFF
              </code>{' '}
              for JPG, and running a fast binary-search quality pass when you set a Target File Size (KB). Multi-image batches are bundled locally into a single download using client-side ZIP compression.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="space-y-6 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
      <header className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tracking-wide mb-2">
          Legal &amp; Privacy
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
          Last Updated: December 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          1. 100% Local Image Processing (Zero Server Uploads)
        </h2>
        <p>
          Your privacy is foundational to how ImageResizer is engineered. Every image you select, drag, drop, or paste into this application is processed strictly inside your web browser’s local memory using HTML5 Canvas APIs.
        </p>
        <ul className="space-y-2 pl-5 list-disc marker:text-[#2563EB] dark:marker:text-[#60A5FA]">
          <li>
            Your images are <strong className="text-[#0F172A] dark:text-[#F8FAFC]">never uploaded</strong> to any external server, cloud bucket, or third-party processing endpoint.
          </li>
          <li>
            We never view, copy, log, train on, or retain your files or image metadata.
          </li>
          <li>
            Closing or refreshing the browser tab immediately clears all temporary in-memory object URLs and image buffers from your device.
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          2. Analytics &amp; Local Browser Preferences
        </h2>
        <p>
          To keep the site reliable and understand which tools are most helpful, we may collect standard, aggregated, non-personally-identifying usage metrics (such as page views, general device category, browser family, and referring pages). These analytics never access your uploaded image filenames or image contents.
        </p>
        <p>
          Your browser’s local storage may be used solely to remember non-sensitive interface preferences on your device. You can clear site storage or block cookies at any time through your browser settings without losing access to any image editing tools.
        </p>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          3. Third-Party Advertising &amp; Google AdSense / DoubleClick Cookies
        </h2>
        <p>
          To keep ImageResizer completely free to use with no paywalls or subscriptions, this website may display advertisements served by third-party advertising networks, including Google AdSense.
        </p>
        <ul className="space-y-2 pl-5 list-disc marker:text-[#2563EB] dark:marker:text-[#60A5FA]">
          <li>
            Third-party vendors, including Google, use cookies—such as the <strong className="text-[#0F172A] dark:text-[#F8FAFC]">DoubleClick DART cookie</strong>—to serve ads based on a user’s prior visits to this website or other websites on the internet.
          </li>
          <li>
            Google’s use of advertising cookies enables it and its partners to serve ads to users based on their visit to this site and/or other sites across the web.
          </li>
          <li>
            <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Managing Ad Personalization:</strong> You may opt out of personalized advertising at any time by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2563EB] dark:text-[#60A5FA] underline hover:text-[#1D4ED8] dark:hover:text-[#93C5FD]"
            >
              Google Ads Settings
            </a>
            , or opt out of third-party vendor cookies for personalized advertising by visiting{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2563EB] dark:text-[#60A5FA] underline hover:text-[#1D4ED8] dark:hover:text-[#93C5FD]"
            >
              www.aboutads.info
            </a>
            .
          </li>
        </ul>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          4. Contact Regarding Privacy
        </h2>
        <p>
          If you have any questions about this Privacy Policy or how your browser handles files in ImageResizer, please reach out directly to{' '}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-[#2563EB] dark:text-[#60A5FA] font-semibold hover:underline"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>
    </div>
  );
}

function TermsContent() {
  return (
    <div className="space-y-6 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
      <header className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tracking-wide mb-2">
          Legal Agreement
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
          Last Updated: December 2026
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">1. Acceptance &amp; Acceptable Use</h2>
        <p>
          By accessing and using ImageResizer, you agree to use the web utility responsibly and in compliance with all applicable local, national, and international laws. Because all image editing runs directly on your own device, you are solely responsible for the files you choose to process and distribute.
        </p>
        <ul className="space-y-2 pl-5 list-disc marker:text-[#2563EB] dark:marker:text-[#60A5FA]">
          <li>Do not attempt to disrupt, reverse-engineer, scrape, or abuse site infrastructure or embedded advertising integrations.</li>
          <li>Do not use the service to create or process unlawful content or infringe on the rights of third parties.</li>
        </ul>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          2. Intellectual Property &amp; Full User Ownership
        </h2>
        <p>
          <strong className="text-[#0F172A] dark:text-[#F8FAFC]">You retain 100% ownership and copyright</strong> over all original and edited images you process using ImageResizer. We claim zero rights, licenses, or commercial interest in any artwork, photographs, logos, or screenshots you open or export.
        </p>
        <p>
          The ImageResizer interface design, source code, brand mark, and written documentation remain the intellectual property of ImageResizer and may not be redistributed as a competing mirror without permission.
        </p>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">3. Disclaimer of Warranties</h2>
        <p>
          ImageResizer is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, or non-infringement. Always keep backup copies of irreplaceable original files before editing or overwriting local files on your device.
        </p>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">4. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law, ImageResizer and its maintainers shall not be liable for any indirect, incidental, special, consequential, or punitive damages—including loss of data, lost profits, or browser crashes—arising from your use of or inability to use this web application.
        </p>
      </section>

      <section className="space-y-3 pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">5. Changes to These Terms</h2>
        <p>
          We may revise these Terms of Service periodically as we add new browser-based editing capabilities. Continued use of the site after changes are posted constitutes acceptance of the updated terms.
        </p>
      </section>
    </div>
  );
}

function ContactContent() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Bug Report');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  function handleCopyEmail() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(SUPPORT_EMAIL).catch(() => {});
    }
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName) {
      setError('Please enter your name.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address so we can reply.');
      return;
    }
    if (trimmedMsg.length < 10) {
      setError('Please provide at least 10 characters describing your question or issue.');
      return;
    }

    setError(null);
    setSubmitted(true);
  }

  return (
    <div className="space-y-8 text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
      <header className="border-b border-[#E2E8F0] dark:border-[#1E293B] pb-6">
        <p className="text-xs font-bold text-[#2563EB] dark:text-[#60A5FA] tracking-wide mb-2">
          Support &amp; Feedback
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-[#475569] dark:text-[#94A3B8]">
          Have a feature suggestion, spotted a browser-specific bug, or need help with a specific image format? Send us a note directly below.
        </p>
      </header>

      {/* Direct Email & Response Time Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">Direct Support Email</h2>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-1 block text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#2563EB] dark:hover:text-[#60A5FA] truncate"
            >
              {SUPPORT_EMAIL}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:text-[#1D4ED8] dark:hover:text-[#93C5FD]"
            >
              {copiedEmail ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#166534] dark:text-[#86EFAC]" />
                  <span className="text-[#166534] dark:text-[#86EFAC]">Email copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy email address</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#0F172A] flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8]">Typical Response Time</h2>
            <p className="mt-1 text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">1–2 Business Days</p>
            <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8]">
              Please include your browser name and image format when reporting a bug.
            </p>
          </div>
        </div>
      </div>

      {/* Feedback & Bug Report Form */}
      <section className="pt-2 border-t border-[#E2E8F0] dark:border-[#1E293B]">
        <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-4">
          Send Feedback or Report a Bug
        </h2>

        {submitted ? (
          <div
            role="status"
            data-testid="contact-confirmation"
            className="p-6 rounded-xl border border-[#86EFAC] dark:border-[#166534] bg-[#DCFCE7]/50 dark:bg-[#052E16]/60 space-y-3"
          >
            <div className="flex items-center gap-2.5 text-[#166534] dark:text-[#86EFAC]">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold">Message Recorded Successfully</h3>
            </div>
            <p className="text-sm text-[#166534] dark:text-[#BBF7D0]">
              Thank you, <span className="font-semibold">{name}</span>. Your{' '}
              <span className="font-semibold">{topic.toLowerCase()}</span> has been validated locally. Because ImageResizer runs 100% client-side without external servers, you can also send urgent inquiries directly to{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                  `[ImageResizer] ${topic} from ${name}`
                )}&body=${encodeURIComponent(message)}`}
                className="font-bold underline"
              >
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setEmail('');
                setMessage('');
              }}
              className="px-4 py-2 rounded-lg bg-white dark:bg-[#0F172A] border border-[#86EFAC] dark:border-[#166534] text-xs font-semibold text-[#166534] dark:text-[#86EFAC] hover:bg-[#DCFCE7] dark:hover:bg-[#14532D] transition-colors"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-topic"
                className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
              >
                Topic
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="Bug Report">Bug Report</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Format Support Question">Format Support Question</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your question, feedback, or steps to reproduce an issue..."
                className="w-full p-3 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-white dark:bg-[#0F172A] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#2563EB] dark:focus:border-[#3B82F6] focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-sm text-red-700 dark:text-red-300 font-medium"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827] focus-visible:ring-[#2563EB]"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
