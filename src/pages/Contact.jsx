import { useEffect, useRef, useState } from 'react';
import PageTransition from '../components/PageTransition';
import { getSettings, sendContact } from '../lib/api';
import { fadeUpOnScroll } from '../lib/gsapSetup';

const initialForm = {
  name: '',
  email: '',
  budget: '',
  message: '',
};

const FALLBACK_CONTACT = {
  email: 'hello@studio.example',
  phone: '+(084) 123 - 456 88',
  addressLine1: '401 Broadway, 24th Floor',
  addressLine2: 'Orchard View, London',
  hours: 'Mon–Fri, 10:00 – 18:00',
};

function telHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '#';
}

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [contact, setContact] = useState(FALLBACK_CONTACT);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const pageRef = useRef(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSettings();
        if (!active || !data) return;
        setContact({
          email: data.email || FALLBACK_CONTACT.email,
          phone: data.phone || FALLBACK_CONTACT.phone,
          addressLine1: data.addressLine1 || FALLBACK_CONTACT.addressLine1,
          addressLine2: data.addressLine2 || FALLBACK_CONTACT.addressLine2,
          hours: data.hours || FALLBACK_CONTACT.hours,
        });
      } catch {
        // Keep fallback
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return undefined;
    const headings = root.querySelectorAll('[data-reveal-heading]');
    const tweens = fadeUpOnScroll(headings);
    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
    };
  }, []);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setSuccess('');
    setError('');

    try {
      await sendContact(form);
      setSuccess('Message received. We will get back to you soon.');
      setForm(initialForm);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section ref={pageRef} className="section-y container-pad pt-28 sm:pt-32">
        <p className="label-eyebrow mb-3">Contact</p>
        <h1
          data-reveal-heading
          className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl"
        >
          Let&apos;s talk about your next film
        </h1>
        <p className="mt-5 max-w-2xl text-bone/65">
          Share a few details and we&apos;ll follow up with availability, process, and next steps.
        </p>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <form
            onSubmit={onSubmit}
            className="space-y-5 border border-white/10 bg-white/[0.02] p-6 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-2 block text-bone/50">Name</span>
                <input
                  required
                  name="name"
                  value={form.name}
                  onChange={onChange}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 outline-none transition focus:border-accent"
                  placeholder="Your name"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-2 block text-bone/50">Email</span>
                <input
                  required
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={onChange}
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 outline-none transition focus:border-accent"
                  placeholder="you@company.com"
                />
              </label>
            </div>

            <label className="block text-sm">
              <span className="mb-2 block text-bone/50">Budget</span>
              <input
                name="budget"
                value={form.budget}
                onChange={onChange}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 outline-none transition focus:border-accent"
                placeholder="Optional — e.g. $10k–$25k"
              />
            </label>

            <label className="block text-sm">
              <span className="mb-2 block text-bone/50">Message</span>
              <textarea
                required
                name="message"
                rows={6}
                value={form.message}
                onChange={onChange}
                className="w-full resize-y rounded-lg border border-white/15 bg-black/40 px-4 py-3 outline-none transition focus:border-accent"
                placeholder="Tell us about the project, timeline, and goals."
              />
            </label>

            {success ? <p className="text-sm text-emerald-400">{success}</p> : null}
            {error ? <p className="text-sm text-accent">{error}</p> : null}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send message'}
            </button>
          </form>

          <aside className="space-y-8">
            <div>
              <p className="label-eyebrow mb-3">DUNE FRAME</p>
              <p className="text-lg text-bone/80">{contact.addressLine1}</p>
              <p className="text-lg text-bone/80">{contact.addressLine2}</p>
            </div>
            <div>
              <p className="label-eyebrow mb-3">Email</p>
              <a href={`mailto:${contact.email}`} className="text-lg hover:text-accent">
                {contact.email}
              </a>
            </div>
            <div>
              <p className="label-eyebrow mb-3">Phone</p>
              <a href={telHref(contact.phone)} className="text-lg hover:text-accent">
                {contact.phone}
              </a>
            </div>
            <div>
              <p className="label-eyebrow mb-3">Hours</p>
              <p className="text-bone/70">{contact.hours}</p>
            </div>
          </aside>
        </div>
      </section>
    </PageTransition>
  );
}
