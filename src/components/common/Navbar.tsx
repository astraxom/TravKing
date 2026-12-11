import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  Bus,
  Car,
  Compass,
  Heart,
  Menu,
  Plane,
  Sparkles,
  TrainFront,
  User,
  X,
} from 'lucide-react';
import { TravkingLogo } from './TravkingLogo';
import { useTravking } from '../../context/TravkingContext';

const PRIMARY_NAV = [
  { label: 'Flights', to: '/flights', icon: Plane },
  { label: 'Hotels', to: '/hotels', icon: Building2 },
  { label: 'Trains', to: '/trains', icon: TrainFront },
  { label: 'Buses', to: '/buses', icon: Bus },
  { label: 'Cabs', to: '/cabs', icon: Car },
  { label: 'Packages', to: '/packages', icon: Briefcase },
  { label: 'Destinations', to: '/destinations', icon: Compass },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { userProfile, openAuthModal, wishlist, savedTrips, bookings } =
    useTravking();
  const location = useLocation();

  const tripsBadgeCount = savedTrips.length + bookings.length;
  const isPlannerActive = location.pathname.startsWith('/trip-planner');

  return (
    <header className="sticky top-0 z-50 bg-[#f7f2e9]/96 backdrop-blur-md border-b border-[#b8924a]/35 shadow-2xs no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="shrink-0 focus:outline-none"
          >
            <TravkingLogo size="sm" />
          </Link>

          {/* Clean Single-Row Nav Pill */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-0.5 rounded-xl bg-[#f3e3d6]/85 p-1 border border-[#b8924a]/30"
          >
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[9px] text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#7a1c1a] text-[#f7f2e9] font-semibold'
                        : 'text-[#2a1210]/85 hover:text-[#7a1c1a] hover:bg-[#f7f2e9]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#e0b860]' : 'text-[#c7483b]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              to="/trip-planner/step-1"
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isPlannerActive
                  ? 'bg-[#5e1412] text-[#f7f2e9]'
                  : 'bg-[#7a1c1a] text-[#f7f2e9] hover:bg-[#5e1412]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#e0b860]" />
              <span>Trip Builder</span>
            </Link>

            <NavLink
              to="/wishlist"
              aria-label="Wishlist"
              className={({ isActive }) =>
                `relative inline-flex items-center justify-center h-8 w-8 rounded-[10px] border transition-colors ${
                  isActive
                    ? 'border-[#7a1c1a] bg-[#efe0cf] text-[#7a1c1a]'
                    : 'border-[#b8924a]/40 bg-[#fbf6ee] text-[#2a1210] hover:border-[#7a1c1a] hover:text-[#7a1c1a]'
                }`
              }
            >
              <Heart className="h-3.5 w-3.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c7483b] px-1 text-[9.5px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/my-trips"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#efe0cf] text-[#7a1c1a] font-semibold'
                    : 'text-[#2a1210]/85 hover:bg-[#f3e3d6] hover:text-[#7a1c1a]'
                }`
              }
            >
              <span>My Trips</span>
              {tripsBadgeCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#7a1c1a] px-1 text-[10px] font-bold text-[#e0b860]">
                  {tripsBadgeCount}
                </span>
              )}
            </NavLink>

            {userProfile.isSignedIn ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#b8924a]/45 bg-[#fbf6ee] px-3 py-1.5 text-xs font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full bg-[#15803D]" />
                <span className="max-w-[95px] truncate">{userProfile.name}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#b8924a]/50 bg-[#fbf6ee] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#7a1c1a] hover:bg-[#efe0cf] transition-colors whitespace-nowrap cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-[#c7483b]" />
                <span>Login / Sign Up</span>
              </button>
            )}
          </div>

          {/* Mobile & Tablet Menu */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/trip-planner/step-1"
              className="rounded-[9px] bg-[#7a1c1a] px-3 py-1.5 text-[11px] font-semibold text-[#f7f2e9]"
            >
              Plan Trip
            </Link>
            <Link
              to="/my-trips"
              className="rounded-[9px] border border-[#b8924a]/45 bg-[#fbf6ee] px-2.5 py-1.5 text-xs font-semibold text-[#7a1c1a]"
            >
              My Trips{tripsBadgeCount > 0 ? ` (${tripsBadgeCount})` : ''}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center rounded-[10px] border border-[#b8924a]/45 bg-[#fbf6ee] p-2 text-[#2a1210] cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#b8924a]/30 bg-[#f7f2e9] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium border ${
                      isActive
                        ? 'border-[#7a1c1a] bg-[#7a1c1a] text-[#f7f2e9] font-semibold'
                        : 'border-[#b8924a]/35 bg-[#fbf6ee] text-[#2a1210]'
                    }`
                  }
                >
                  <Icon className="h-3.5 w-3.5 text-[#c7483b] shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#b8924a]/25">
            <div className="flex items-center gap-2">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#b8924a]/40 bg-[#fbf6ee] px-3 py-1.5 text-xs font-medium text-[#2a1210]"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                to="/support"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#b8924a]/40 bg-[#fbf6ee] px-3 py-1.5 text-xs font-medium text-[#2a1210]"
              >
                Support
              </Link>
            </div>
            {userProfile.isSignedIn ? (
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#efe0cf] px-3 py-1.5 text-xs font-semibold text-[#7a1c1a]"
              >
                {userProfile.name}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal();
                }}
                className="rounded-xl bg-[#7a1c1a] px-3.5 py-1.5 text-xs font-semibold text-[#f7f2e9] cursor-pointer"
              >
                Login / Sign Up
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
