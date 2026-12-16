import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  LogOut,
  Plus,
  Trash2,
  User,
  UserPlus,
} from 'lucide-react';
import { PrototypeBanner } from '../components/common/DataSourceNotice';
import { useTravking } from '../context/TravkingContext';
import { STARTING_CITIES } from '../data/transportAndExtras';
import { TripCategoryId } from '../types/travel';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist } = useTravking();

  return (
    <main className="min-h-screen bg-[#0e0904] py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#e7bd64]">
            Saved Favourites
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#f5f4f7]">
            My Wishlist ({wishlist.length})
          </h1>
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#a56e36]/50 bg-[#151210] p-12 text-center space-y-3">
            <Heart className="h-10 w-10 text-[#a56e36] mx-auto" />
            <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
              Your wishlist is empty
            </h2>
            <p className="text-xs sm:text-sm text-[#a9a29a] max-w-md mx-auto">
              Tap the heart icon on any destination or hotel card to save it
              here for quick comparison.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                to="/destinations"
                className="rounded-xl bg-[#e7bd64] px-4 py-2 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4]"
              >
                Explore Destinations
              </Link>
              <Link
                to="/hotels"
                className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-4 py-2 text-xs font-bold text-[#e7bd64] hover:bg-[#282420]"
              >
                Browse Hotels
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {wishlist.map((item) => {
              const targetUrl =
                item.kind === 'destination'
                  ? `/destinations/${item.refId}`
                  : item.kind === 'hotel'
                  ? `/hotels/${item.refId}`
                  : '/packages';
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#a56e36]/35 bg-[#151210] overflow-hidden shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[16/10] bg-[#282420]">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute top-3 left-3 rounded-full bg-[#0e0904]/90 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#f7e6c4]">
                        {item.kind}
                      </span>
                    </div>
                    <div className="p-4 space-y-1">
                      <h2 className="font-display text-base font-bold text-[#f5f4f7]">
                        {item.title}
                      </h2>
                      <p className="text-xs text-[#a9a29a]">{item.subtitle}</p>
                      {item.priceLabel && (
                        <p className="text-xs font-bold text-[#e7bd64] pt-1">
                          {item.priceLabel}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="p-4 pt-2 border-t border-[#a56e36]/25 flex items-center justify-between">
                    <Link
                      to={targetUrl}
                      className="rounded-xl bg-[#e7bd64] px-3.5 py-2 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4]"
                    >
                      Open Details
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        toggleWishlist({
                          kind: item.kind,
                          refId: item.refId,
                          title: item.title,
                          subtitle: item.subtitle,
                          image: item.image,
                          priceLabel: item.priceLabel,
                        })
                      }
                      className="rounded-xl border border-rose-500/40 p-2 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export const ProfilePage: React.FC = () => {
  const {
    userProfile,
    updateUserProfile,
    openAuthModal,
    signOutDemo,
    showToast,
  } = useTravking();

  const [name, setName] = useState(userProfile.name);
  const [phone, setPhone] = useState(userProfile.phone);
  const [homeCity, setHomeCity] = useState(userProfile.homeCity);
  const [preferredTransport, setPreferredTransport] = useState(
    userProfile.preferredTransport
  );
  const [preferredTravelStyle, setPreferredTravelStyle] = useState(
    userProfile.preferredTravelStyle
  );

  const [coName, setCoName] = useState('');
  const [coAge, setCoAge] = useState('28');
  const [coRelation, setCoRelation] = useState('Family');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty.');
      return;
    }
    updateUserProfile({
      name: name.trim(),
      phone: phone.trim(),
      homeCity,
      preferredTransport,
      preferredTravelStyle,
    });
    showToast('Traveller preferences saved locally.');
  };

  const handleAddCoTraveller = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coName.trim()) return;
    updateUserProfile({
      savedTravellers: [
        ...userProfile.savedTravellers,
        {
          name: coName.trim(),
          age: Math.max(1, Number(coAge) || 25),
          relation: coRelation,
        },
      ],
    });
    setCoName('');
    showToast('Added saved co-traveller.');
  };

  return (
    <main className="min-h-screen bg-[#0e0904] py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#282420] border border-[#e7bd64]/50 text-[#f7e6c4] font-display text-2xl font-bold">
              {userProfile.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#f5f4f7]">
                {userProfile.isSignedIn ? userProfile.name : 'Guest Profile'}
              </h1>
              <p className="text-xs text-[#a9a29a]">
                {userProfile.isSignedIn
                  ? userProfile.email
                  : 'Sign in with demo auth to personalize your profile'}
              </p>
            </div>
          </div>

          {userProfile.isSignedIn ? (
            <button
              type="button"
              onClick={signOutDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#a56e36]/45 bg-[#151210] px-4 py-2 text-xs font-semibold text-[#e7bd64] hover:bg-[#282420] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#e7bd64] px-4 py-2.5 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
            >
              <User className="h-4 w-4 text-[#0e0904]" />
              <span>Login / Sign Up</span>
            </button>
          )}
        </div>

        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
            Traveller Preferences
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#f5f4f7] mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-sm text-[#f5f4f7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#f5f4f7] mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98xxx xxxxx"
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-sm text-[#f5f4f7]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#f5f4f7] mb-1">
                Default Starting City
              </label>
              <select
                value={homeCity}
                onChange={(e) => setHomeCity(e.target.value)}
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-sm text-[#f5f4f7]"
              >
                {STARTING_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#f5f4f7] mb-1">
                Preferred Core Transport
              </label>
              <select
                value={preferredTransport}
                onChange={(e) =>
                  setPreferredTransport(e.target.value as 'bus' | 'train')
                }
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-sm text-[#f5f4f7]"
              >
                <option value="train">Train</option>
                <option value="bus">Bus</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#f5f4f7] mb-1">
                Preferred Trip Style
              </label>
              <select
                value={preferredTravelStyle}
                onChange={(e) =>
                  setPreferredTravelStyle(e.target.value as TripCategoryId)
                }
                className="w-full rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-sm text-[#f5f4f7]"
              >
                <option value="solo">Solo Trips</option>
                <option value="family">Family Trips</option>
                <option value="devotional">Devotional Trips</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[#e7bd64] text-[#0e0904] px-5 py-2.5 text-xs font-bold hover:bg-[#f7e6c4] cursor-pointer"
          >
            Save Preferences
          </button>
        </form>

        {/* Co-Travellers */}
        <section className="rounded-3xl border border-[#a56e36]/35 bg-[#151210] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#e7bd64]" />
            <h2 className="font-display text-lg font-bold text-[#f5f4f7]">
              Saved Co-Travellers
            </h2>
          </div>

          {userProfile.savedTravellers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {userProfile.savedTravellers.map((t, idx) => (
                <div
                  key={`${t.name}-${idx}`}
                  className="flex items-center justify-between rounded-xl border border-[#a56e36]/35 bg-[#1d1712] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#f5f4f7]">{t.name}</div>
                    <div className="text-[#a9a29a]">
                      Age {t.age} • {t.relation}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateUserProfile({
                        savedTravellers: userProfile.savedTravellers.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleAddCoTraveller}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
          >
            <input
              type="text"
              value={coName}
              onChange={(e) => setCoName(e.target.value)}
              placeholder="Co-traveller name"
              className="sm:col-span-2 rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={1}
              max={110}
              value={coAge}
              onChange={(e) => setCoAge(e.target.value)}
              placeholder="Age"
              className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <select
                value={coRelation}
                onChange={(e) => setCoRelation(e.target.value)}
                className="rounded-xl border border-[#a56e36]/45 bg-[#1d1712] px-2.5 py-2 text-xs flex-1"
              >
                <option>Family</option>
                <option>Friend</option>
                <option>Partner</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-[#e7bd64] px-3 py-2 text-xs font-bold text-[#0e0904] hover:bg-[#f7e6c4] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#0e0904]" />
              </button>
            </div>
          </form>
        </section>

        <PrototypeBanner />
      </div>
    </main>
  );
};
