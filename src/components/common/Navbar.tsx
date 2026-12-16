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
  Sparkles,
  TrainFront,
  User,
  X,
} from 'lucide-react';
import { TravkingLogo } from './TravkingLogo';
import { useTravking } from '../../context/TravkingContext';

const PRIMARY_NAV = [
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
    <header className="sticky top-0 z-50 bg-[#0e0904]/92 backdrop-blur-md border-b border-[#a56e36]/35 shadow-2xs no-print">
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
            className="hidden lg:flex items-center gap-0.5 rounded-xl bg-[#151210] p-1 border border-[#a56e36]/35"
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
                        ? 'bg-[#e7bd64] text-[#0e0904] font-bold'
                        : 'text-[#f5f4f7]/75 hover:text-[#f7e6c4] hover:bg-[#282420]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#0e0904]' : 'text-[#e7bd64]'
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
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                isPlannerActive
                  ? 'bg-[#f7e6c4] text-[#0e0904]'
                  : 'bg-linear-to-r from-[#f4d898] to-[#c8913f] text-[#0e0904] hover:brightness-105'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-[#0e0904]" />
              <span>Trip Builder</span>
            </Link>

            <NavLink
              to="/wishlist"
              aria-label="Wishlist"
              className={({ isActive }) =>
                `relative inline-flex items-center justify-center h-8 w-8 rounded-[10px] border transition-colors ${
                  isActive
                    ? 'border-[#e7bd64] bg-[#282420] text-[#f7e6c4]'
                    : 'border-[#a56e36]/45 bg-[#151210] text-[#f5f4f7] hover:border-[#e7bd64] hover:text-[#e7bd64]'
                }`
              }
            >
              <Heart className="h-3.5 w-3.5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e7bd64] px-1 text-[9.5px] font-bold text-[#0e0904]">
                  {wishlist.length}
                </span>
              )}
            </NavLink>

            <NavLink
              to="/my-trips"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-[#282420] text-[#f7e6c4] font-semibold'
                    : 'text-[#f5f4f7]/75 hover:bg-[#151210] hover:text-[#f7e6c4]'
                }`
              }
            >
              <span>My Trips</span>
              {tripsBadgeCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#282420] border border-[#e7bd64]/50 px-1 text-[10px] font-bold text-[#f7e6c4]">
                  {tripsBadgeCount}
                </span>
              )}
            </NavLink>

            {userProfile.isSignedIn ? (
              <Link
                to="/profile"
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#a56e36]/50 bg-[#282420]/85 px-3 py-1.5 text-xs font-semibold text-[#f7e6c4] hover:border-[#e7bd64] whitespace-nowrap"
              >
                <span className="h-2 w-2 rounded-full bg-[#4ade80]" />
                <span className="max-w-[95px] truncate">{userProfile.name}</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#a56e36]/50 bg-[#282420]/85 px-3.5 py-1.5 text-[12.5px] font-semibold text-[#f5f4f7] hover:border-[#e7bd64] hover:text-[#f7e6c4] transition-colors whitespace-nowrap cursor-pointer"
              >
                <User className="h-3.5 w-3.5 text-[#e7bd64]" />
                <span>Login / Sign Up</span>
              </button>
            )}
          </div>

          {/* Mobile & Tablet Menu */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/trip-planner/step-1"
              className="rounded-[9px] bg-[#e7bd64] px-3 py-1.5 text-[11px] font-bold text-[#0e0904]"
            >
              Plan Trip
            </Link>
            <Link
              to="/my-trips"
              className="rounded-[9px] border border-[#a56e36]/45 bg-[#282420] px-2.5 py-1.5 text-xs font-semibold text-[#f7e6c4]"
            >
              My Trips{tripsBadgeCount > 0 ? ` (${tripsBadgeCount})` : ''}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex items-center justify-center rounded-[10px] border border-[#a56e36]/45 bg-[#151210] p-2 text-[#f5f4f7] cursor-pointer"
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
        <div className="lg:hidden border-t border-[#a56e36]/35 bg-[#151210] px-4 py-4 space-y-3">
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
                        ? 'border-[#e7bd64] bg-[#e7bd64] text-[#0e0904] font-bold'
                        : 'border-[#a56e36]/35 bg-[#1d1712] text-[#f5f4f7]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#0e0904]' : 'text-[#e7bd64]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#a56e36]/25">
            <div className="flex items-center gap-2">
              <Link
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#a56e36]/40 bg-[#1d1712] px-3 py-1.5 text-xs font-medium text-[#f5f4f7]"
              >
                Wishlist ({wishlist.length})
              </Link>
              <Link
                to="/support"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-[#a56e36]/40 bg-[#1d1712] px-3 py-1.5 text-xs font-medium text-[#f5f4f7]"
              >
                Support
              </Link>
            </div>
            {userProfile.isSignedIn ? (
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#282420] border border-[#e7bd64]/45 px-3 py-1.5 text-xs font-semibold text-[#f7e6c4]"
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
                className="rounded-xl bg-[#e7bd64] px-3.5 py-1.5 text-xs font-bold text-[#0e0904] cursor-pointer"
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
