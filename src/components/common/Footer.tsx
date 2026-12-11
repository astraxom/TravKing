import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { TravkingLogo } from './TravkingLogo';

const SocialIcon: React.FC<{ path: string; label: string }> = ({
  path,
  label,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="h-4 w-4"
    aria-label={label}
  >
    <path d={path} />
  </svg>
);

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#140b09] text-[#f3e3d6] border-t border-[#b8924a]/30 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <TravkingLogo variant="light" showTagline />
            <p className="text-sm text-[#f7f2e9]/75 leading-relaxed">
              Your customizable budget trip planning &amp; booking companion.
              Choose From &amp; To, pick your train or bus, explore attractions
              with clear ticket costs, and shape your day-wise journey guide.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Travking on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7a1c1a]/60 border border-[#e0b860]/30 text-[#f7f2e9] hover:bg-[#e0b860] hover:text-[#140b09] transition-colors"
              >
                <SocialIcon
                  label="Instagram"
                  path="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm9.5 4.5h.01M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"
                />
              </a>
              <a
                href="#twitter"
                onClick={(e) => e.preventDefault()}
                aria-label="Travking on X / Twitter"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7a1c1a]/60 border border-[#e0b860]/30 text-[#f7f2e9] hover:bg-[#e0b860] hover:text-[#140b09] transition-colors"
              >
                <SocialIcon label="X / Twitter" path="M4 4l16 16M20 4L4 20" />
              </a>
              <a
                href="#linkedin"
                onClick={(e) => e.preventDefault()}
                aria-label="Travking on LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7a1c1a]/60 border border-[#e0b860]/30 text-[#f7f2e9] hover:bg-[#e0b860] hover:text-[#140b09] transition-colors"
              >
                <SocialIcon
                  label="LinkedIn"
                  path="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"
                />
              </a>
              <a
                href="#facebook"
                onClick={(e) => e.preventDefault()}
                aria-label="Travking on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7a1c1a]/60 border border-[#e0b860]/30 text-[#f7f2e9] hover:bg-[#e0b860] hover:text-[#140b09] transition-colors"
              >
                <SocialIcon
                  label="Facebook"
                  path="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"
                />
              </a>
            </div>
          </div>

          {/* Plan & Book */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e0b860] mb-4">
              Explore &amp; Plan
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/trip-planner/step-1"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Build Your Own Trip
                </Link>
              </li>
              <li>
                <Link
                  to="/destinations"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Explore Destinations
                </Link>
              </li>
              <li>
                <Link
                  to="/hotels"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Central Hotels
                </Link>
              </li>
              <li>
                <Link
                  to="/trains"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Live Trains &amp; Buses
                </Link>
              </li>
              <li>
                <Link
                  to="/trips/solo"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Solo, Family &amp; Devotional Trips
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Partners */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e0b860] mb-4">
              Company &amp; Partners
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/about"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  About Travking
                </Link>
              </li>
              <li>
                <Link
                  to="/partner"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Partner With Us
                </Link>
              </li>
              <li>
                <Link
                  to="/list-hotel"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  List Your Hotel
                </Link>
              </li>
              <li>
                <Link
                  to="/support"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Travel Support
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#e0b860] mb-4">
              Policies &amp; Helpdesk
            </h3>
            <ul className="space-y-2.5 text-sm mb-5">
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link
                  to="/my-trips"
                  className="hover:text-[#e0b860] transition-colors"
                >
                  My Trips &amp; Bookings
                </Link>
              </li>
            </ul>
            <div className="space-y-2 text-xs text-[#f7f2e9]/75">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#e0b860] shrink-0" />
                <span>support@travking.example</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#e0b860] shrink-0" />
                <span>+91 80 4000 1234 (Sample Helpline)</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#e0b860] shrink-0" />
                <span>Bengaluru, Karnataka, India</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#e0b860]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#f7f2e9]/70">
          <p>
            © {new Date().getFullYear()} Travking Travel Technologies — Your
            Journey, Your Rules.
          </p>
          <p>
            Connected to live travel APIs (RailRadar IRCTC API, Google Maps
            Places, OSM Photon, OSRM, Open-Meteo).
          </p>
        </div>
      </div>
    </footer>
  );
};
