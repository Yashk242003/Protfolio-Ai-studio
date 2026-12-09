import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ErrorBanner, PageSkeleton } from '../components/States';

export function ContactPage() {
  const { data, loading, error, refresh } = usePortfolio();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useDocumentMeta({
    title: `Contact — ${data?.settings?.brandName || 'Maya Linwood'}`,
    description:
      'Get in touch for brand identity, UI/UX design, packaging, campaign direction, or full-time design opportunities.',
  });

  if (loading && !data) return <PageSkeleton />;
  if (error && !data) return <ErrorBanner message={error} onRetry={refresh} />;
  if (!data) return null;

  const { profile, socialLinks } = data;
  const whatsappClean = profile.whatsappNumber.replace(/[^\d]/g, '');
  const whatsappUrl = `https://wa.me/${whatsappClean}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || 'Could not send your message. Please check all fields.');
      }
      setStatus({
        type: 'success',
        text: 'Thank you—your inquiry has been received and saved. I will respond within 24 hours.',
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus({
        type: 'error',
        text: err instanceof Error ? err.message : 'Something went wrong while sending your message.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1400px] px-6 py-14 md:px-10 md:py-24">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
        {/* Left Studio Contact Info */}
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <p className="font-mono text-xs text-[#555552]">Contact & Inquiries</p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#151515] md:text-6xl">
              Let&apos;s Create Something Memorable
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#555552]">
              {profile.availabilityText}. Tell me about your project scope, launch goals, or role—I respond directly to every message.
            </p>

            <div className="mt-10 divide-y divide-[#151515]/12 border-y border-[#151515]/12">
              <div className="py-5">
                <p className="font-mono text-[11px] text-[#555552]">Email</p>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-1 inline-flex items-center gap-2 text-lg font-semibold text-[#151515] hover:underline underline-offset-4"
                >
                  <span>{profile.email}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              {profile.phone && (
                <div className="py-5">
                  <p className="font-mono text-[11px] text-[#555552]">Phone</p>
                  <a
                    href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}
                    className="mt-1 inline-flex items-center gap-2 text-lg font-semibold text-[#151515] hover:underline underline-offset-4"
                  >
                    <span className="tabular-nums">{profile.phone}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              )}

              <div className="py-5">
                <p className="font-mono text-[11px] text-[#555552]">WhatsApp Direct</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2 text-lg font-semibold text-[#151515] hover:underline underline-offset-4"
                >
                  <span className="tabular-nums">{profile.whatsappNumber}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="py-5">
                <p className="font-mono text-[11px] text-[#555552]">Location</p>
                <p className="mt-1 text-base font-medium text-[#151515]">{profile.location}</p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <p className="font-mono text-[11px] text-[#555552]">Follow & Portfolio Channels</p>
            <div className="mt-4 flex flex-wrap gap-6">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#151515] hover:underline underline-offset-4"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="border border-[#151515]/12 bg-white p-7 md:p-10"
          >
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#151515]">
              Send a Project Brief
            </h2>
            <p className="mt-2 text-sm text-[#555552]">
              All fields are required. Your message is stored securely for direct follow-up.
            </p>

            {status && (
              <div
                role="status"
                aria-live="polite"
                className={`mt-6 flex items-start gap-3 border p-4 text-sm ${
                  status.type === 'success'
                    ? 'border-[#151515] bg-[#D5FF3F]/35 text-[#151515]'
                    : 'border-red-700/30 bg-red-50 text-red-900'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-[#151515]">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="mt-2 w-full rounded-sm border border-[#151515]/20 bg-[#F7F7F5] px-4 py-3 text-sm text-[#151515] placeholder:text-[#555552]/60 focus:border-[#151515] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-[#151515]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={180}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@studio.com"
                  className="mt-2 w-full rounded-sm border border-[#151515]/20 bg-[#F7F7F5] px-4 py-3 text-sm text-[#151515] placeholder:text-[#555552]/60 focus:border-[#151515] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#151515]">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={2}
                maxLength={180}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brand Identity Redesign / Product UI Engagement"
                className="mt-2 w-full rounded-sm border border-[#151515]/20 bg-[#F7F7F5] px-4 py-3 text-sm text-[#151515] placeholder:text-[#555552]/60 focus:border-[#151515] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-6">
              <label htmlFor="contact-message" className="block text-xs font-semibold text-[#151515]">
                Project Details & Message
              </label>
              <textarea
                id="contact-message"
                required
                minLength={10}
                maxLength={5000}
                rows={6}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your company, deliverables, timeline, and goals..."
                className="mt-2 w-full rounded-sm border border-[#151515]/20 bg-[#F7F7F5] px-4 py-3 text-sm text-[#151515] placeholder:text-[#555552]/60 focus:border-[#151515] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-8 flex items-center justify-between gap-4">
              <p className="text-xs text-[#555552]">Direct studio inquiry · No spam</p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2.5 rounded-sm bg-[#151515] px-7 py-3.5 text-sm font-semibold text-[#F7F7F5] whitespace-nowrap transition-colors hover:bg-[#D5FF3F] hover:text-[#151515] disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
