import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Handshake,
  HelpCircle,
  Mail,
  MessageSquare,
  Phone,
  Shield,
} from 'lucide-react';
import { PrototypeBanner } from '../components/common/DataSourceNotice';

export const TravelSupportPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Trip Planner Assistance');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 8) {
      setError('Please enter your name, valid email, and a brief question.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#0e0904] py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
            Travking Helpdesk
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
            Travel Support &amp; FAQs
          </h1>
          <p className="text-sm text-[#a9a29a]">
            Guidance on customizing bus/train trips, central hotel selection,
            and how sample prototype data works before live carrier APIs go
            online.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              q: 'How does Travking choose central hotels?',
              a: 'When you pick tourist attractions in Step 2 of Build Your Own Trip, our proximity calculator measures distance from each hotel to every selected attraction and ranks the most central stays first.',
            },
            {
              q: 'Can I modify my day-wise itinerary after generating it?',
              a: 'Yes! You are your own boss. Move activities between Day 1, Day 2, and Day 3, switch Morning/Afternoon/Evening slots, delete stops, or add custom local spots.',
            },
            {
              q: 'Are fares and bookings live right now?',
              a: 'Travking fetches live rail schedules, OSM hotels, OSRM road distances, and Open-Meteo weather, while reservation checkouts use simulated sample rates.',
            },
            {
              q: 'How are Verified Local Guides vetted?',
              a: 'Local guides listed in our ecosystem undergo language verification, identity checks, and destination knowledge screening in live rollouts.',
            },
          ].map((faq) => (
            <div
              key={faq.q}
              className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] p-5 space-y-2"
            >
              <div className="flex items-start gap-2 font-display text-sm font-bold text-[#f5f4f7]">
                <HelpCircle className="h-4 w-4 text-[#e7bd64] shrink-0 mt-0.5" />
                <span>{faq.q}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#a9a29a] leading-relaxed">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#f5f4f7]">
            Submit a Travel Support Request
          </h2>
          {submitted ? (
            <div className="rounded-2xl bg-[#282420] border border-[#a56e36]/45 p-5 flex items-start gap-3 text-sm text-[#f5f4f7]">
              <CheckCircle2 className="h-5 w-5 text-[#4ade80] shrink-0 mt-0.5" />
              <div>
                <strong>Support Request Recorded (Demo):</strong> Thank you,{' '}
                {name}. In production, a ticket confirmation would be emailed to{' '}
                {email}.
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-xl bg-[#f5f4f7]/90 border border-rose-500/40 px-3 py-2 text-xs text-rose-300">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your Email"
                  className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                />
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                >
                  <option>Trip Planner Assistance</option>
                  <option>Bus / Train Query</option>
                  <option>Hotel Connectivity Query</option>
                  <option>Feedback &amp; Feature Idea</option>
                </select>
              </div>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe how we can help..."
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#e7bd64] px-6 py-2.5 text-sm font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
              >
                Send Support Message
              </button>
            </form>
          )}
        </section>

        <PrototypeBanner />
      </div>
    </main>
  );
};

interface InfoPageProps {
  page:
    | 'about'
    | 'contact'
    | 'partner'
    | 'list_hotel'
    | 'privacy'
    | 'terms';
}

export const InfoAndPartnerPage: React.FC<InfoPageProps> = ({ page }) => {
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formDetails, setFormDetails] = useState('');
  const [sent, setSent] = useState(false);

  const handlePartnerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.includes('@')) return;
    setSent(true);
  };

  return (
    <main className="min-h-screen bg-[#0e0904] py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        {page === 'about' && (
          <section className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-7 sm:p-10 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
              Our Startup Story
            </span>
            <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
              About Travking — Your Journey, Your Rules
            </h1>
            <p className="text-sm sm:text-base text-[#a9a29a] leading-relaxed">
              Travking was built around a simple frustration: traditional travel
              sites sell scattered tickets and faraway hotel deals separately,
              forcing travellers to guess city transit and waste hours commuting.
            </p>
            <p className="text-sm sm:text-base text-[#a9a29a] leading-relaxed">
              With Travking’s core customization flow, you start by picking your
              destination and affordable bus or train route, select the tourist
              attractions you actually care about (with entry fees clearly noted),
              get automatically matched with centrally located hotels near those
              spots, and edit a flexible day-wise itinerary.
            </p>
            <Link
              to="/trip-planner/step-1"
              className="inline-block rounded-xl bg-[#e7bd64] text-[#0e0904] px-5 py-3 text-sm font-bold hover:bg-[#f7e6c4]"
            >
              Try Build Your Own Trip →
            </Link>
          </section>
        )}

        {(page === 'contact' || page === 'partner' || page === 'list_hotel') && (
          <section className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-7 sm:p-10 space-y-6">
            <div className="flex items-center gap-2 text-[#e7bd64] text-xs font-bold uppercase tracking-wider">
              {page === 'list_hotel' ? (
                <Building2 className="h-4 w-4" />
              ) : page === 'partner' ? (
                <Handshake className="h-4 w-4" />
              ) : (
                <MessageSquare className="h-4 w-4" />
              )}
              <span>
                {page === 'list_hotel'
                  ? 'Hospitality Onboarding'
                  : page === 'partner'
                  ? 'Transport & Guide Partnerships'
                  : 'Get In Touch'}
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
              {page === 'list_hotel'
                ? 'List Your Hotel on Travking'
                : page === 'partner'
                ? 'Partner With Travking'
                : 'Contact Us'}
            </h1>

            <p className="text-sm text-[#a9a29a] leading-relaxed">
              {page === 'list_hotel'
                ? 'Connect your centrally located hotel, heritage stay, or homestay with travellers actively planning custom trips near your neighbourhood.'
                : page === 'partner'
                ? 'Bus operators, regional rail partners, local restaurants, and certified city guides can integrate directly with our backend-ready APIs.'
                : 'Questions about partnerships, product feedback, or prototype testing? Reach our team anytime.'}
            </p>

            {page === 'contact' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="rounded-2xl bg-[#1d1712] border border-[#a56e36]/35 p-4 flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#e7bd64]" />
                  <div>
                    <div className="font-bold text-[#f5f4f7]">Email</div>
                    <div className="text-[#a9a29a] text-xs">
                      hello@travking.example
                    </div>
                  </div>
                </div>
                <div className="rounded-2xl bg-[#1d1712] border border-[#a56e36]/35 p-4 flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#e7bd64]" />
                  <div>
                    <div className="font-bold text-[#f5f4f7]">Helpline</div>
                    <div className="text-[#a9a29a] text-xs">
                      +91 80 4000 1234 (Sample)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {sent ? (
              <div className="rounded-2xl bg-[#282420] border border-[#a56e36]/45 p-5 text-sm text-[#f5f4f7]">
                <strong>Inquiry Recorded (Prototype):</strong> Thanks, {formName}!
                Our partnership team would respond to {formEmail} once connected
                to a live CRM endpoint.
              </div>
            ) : (
              <form onSubmit={handlePartnerSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder={
                      page === 'list_hotel'
                        ? 'Property & Owner Name'
                        : 'Your Name / Organization'
                    }
                    className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="Business Email"
                    className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <textarea
                  rows={4}
                  value={formDetails}
                  onChange={(e) => setFormDetails(e.target.value)}
                  placeholder={
                    page === 'list_hotel'
                      ? 'City, neighbourhood, nearby attractions, room count...'
                      : 'Tell us how you would like to connect with Travking...'
                  }
                  className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#e7bd64] px-6 py-2.5 text-sm font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </section>
        )}

        {(page === 'privacy' || page === 'terms') && (
          <section className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-7 sm:p-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
              <Shield className="h-4 w-4" />
              <span>Travking Legal Overview (Prototype)</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
              {page === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
            </h1>
            {page === 'privacy' ? (
              <div className="space-y-3 text-sm text-[#a9a29a] leading-relaxed">
                <p>
                  In this prototype build, all custom trip plans, wishlist items,
                  profile preferences, and sample booking records remain strictly
                  inside your browser’s local storage (`localStorage`). No personal
                  data is transmitted to proprietary Travking servers.
                </p>
                <p>
                  When Travking integrates live transport, hospitality, and
                  payment providers, personal booking information will be
                  encrypted in transit and shared strictly with chosen travel
                  suppliers to issue verified tickets.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-[#a9a29a] leading-relaxed">
                <p>
                  Fares, schedules, hotel descriptions, and promotional codes in
                  prototype sections carry sample data or open-API estimates.
                  Sample booking confirmations carry a `TRK-SAMPLE-...` code and
                  do not constitute valid carrier tickets or financial charges.
                </p>
                <p>
                  Travellers retain full control over their custom itineraries
                  and are advised to verify monument hours and seasonal transit
                  conditions prior to departure.
                </p>
              </div>
            )}
          </section>
        )}

        <PrototypeBanner />
      </div>
    </main>
  );
};
