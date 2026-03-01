'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Instagram, Facebook, Youtube,
  Phone, Clock, CheckCircle, Calendar, Users, Zap, Shield, Trophy,
  Menu, X, ChevronDown, ArrowRight, Navigation, LogOut, User, LayoutDashboard,
} from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Check auth state on mount + whenever storage changes
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      setIsLoggedIn(!!token);
      if (userData) {
        try { setUserName(JSON.parse(userData).name?.split(' ')[0] || ''); } catch { setUserName(''); }
      } else {
        setUserName('');
      }
    };
    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const handleBookNow = () => {
    if (isLoggedIn) router.push('/book');
    else setAuthDialogOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setUserName('');
    setMobileMenuOpen(false);
  };

  const MAPS_URL = 'https://maps.app.goo.gl/Wi9uBWJvFcgY5DqK6';

  return (
    <main className="min-h-screen bg-[#070B1C] overflow-x-hidden">

      {/* ─── NAV ─── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#070B1C]/95 backdrop-blur-md shadow-lg shadow-black/30 py-3' : 'bg-transparent py-4'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <span className="text-xl sm:text-2xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-lg sm:text-xl font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-lg sm:text-xl font-bold text-[#B9FF2C]">CRICKET</span>
            </div>

            {/* Desktop Nav links */}
            <div className="hidden md:flex items-center gap-6">
              {['pricing', 'features', 'how-it-works', 'contact'].map(id => (
                <button key={id} onClick={() => scrollToSection(id)}
                  className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium capitalize">
                  {id.replace('-', ' ')}
                </button>
              ))}
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium">
                <Navigation className="w-3.5 h-3.5" /> Locate Us
              </a>
            </div>

            {/* Desktop right CTAs */}
            <div className="hidden md:flex items-center gap-2">
              {isLoggedIn ? (
                <>
                  <button onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-[#F4F6FF] text-sm font-medium px-3 py-2 rounded-xl hover:bg-white/5 transition-all">
                    <LayoutDashboard className="w-4 h-4" />
                    {userName ? `Hi, ${userName}` : 'My Bookings'}
                  </button>
                  <button onClick={handleLogout}
                    className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-red-400 text-sm font-medium px-3 py-2 rounded-xl hover:bg-red-400/10 transition-all">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                  <button onClick={handleBookNow}
                    className="flex items-center gap-2 bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] active:scale-95 font-bold px-5 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-[#B9FF2C]/20">
                    Book a Slot <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => router.push('/auth/login')}
                    className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-[#F4F6FF] text-sm font-medium px-4 py-2.5 rounded-xl border border-[#1a2342] hover:border-[#B9FF2C]/30 transition-all">
                    <User className="w-4 h-4" /> Sign In
                  </button>
                  <button onClick={handleBookNow}
                    className="flex items-center gap-2 bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] active:scale-95 font-bold px-5 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-[#B9FF2C]/20">
                    Book a Slot <ArrowRight className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile Hamburger */}
            <button className="md:hidden text-[#F4F6FF] p-2 rounded-lg hover:bg-white/10 transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0B1231]/98 backdrop-blur-xl border-t border-[#1a2342] mt-2 animate-fade-in">
            <div className="px-4 py-4 space-y-1">
              {/* Auth info on mobile */}
              {isLoggedIn && (
                <div className="flex items-center gap-2 px-3 py-2 mb-2 bg-[#B9FF2C]/10 rounded-xl">
                  <User className="w-4 h-4 text-[#B9FF2C]" />
                  <span className="text-[#B9FF2C] text-sm font-semibold truncate">
                    {userName ? `Hi, ${userName}!` : 'Signed In'}
                  </span>
                </div>
              )}
              {[
                { id: 'pricing', label: 'Pricing' },
                { id: 'features', label: 'Features' },
                { id: 'how-it-works', label: 'How It Works' },
                { id: 'contact', label: 'Contact' },
              ].map(({ id, label }) => (
                <button key={id} onClick={() => scrollToSection(id)}
                  className="flex items-center justify-between w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] hover:bg-[#B9FF2C]/10 py-3 px-3 rounded-xl transition-all font-medium">
                  {label}
                  <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
                </button>
              ))}
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
                className="flex items-center justify-between w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] hover:bg-[#B9FF2C]/10 py-3 px-3 rounded-xl transition-all font-medium"
                onClick={() => setMobileMenuOpen(false)}>
                <span className="flex items-center gap-2"><Navigation className="w-4 h-4" /> Locate Us</span>
                <ChevronDown className="w-4 h-4 rotate-[-90deg]" />
              </a>

              <div className="pt-3 border-t border-[#1a2342] space-y-2">
                {isLoggedIn ? (
                  <>
                    <button onClick={() => { setMobileMenuOpen(false); router.push('/dashboard'); }}
                      className="w-full flex items-center justify-center gap-2 border border-[#B9FF2C]/30 text-[#B9FF2C] font-semibold py-3 rounded-xl text-sm transition-all">
                      <LayoutDashboard className="w-4 h-4" /> My Bookings
                    </button>
                    <button onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 border border-red-400/30 text-red-400 font-semibold py-3 rounded-xl text-sm transition-all hover:bg-red-400/10">
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </>
                ) : (
                  <button onClick={() => { setMobileMenuOpen(false); router.push('/auth/login'); }}
                    className="w-full flex items-center justify-center gap-2 border border-[#1a2342] text-[#A9B1D1] font-semibold py-3 rounded-xl text-sm transition-all">
                    <User className="w-4 h-4" /> Sign In
                  </button>
                )}
                <button onClick={() => { setMobileMenuOpen(false); handleBookNow(); }}
                  className="w-full bg-[#B9FF2C] text-[#070B1C] font-bold py-3.5 rounded-xl text-base flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#B9FF2C]/20">
                  Book a Slot <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* ─── HERO ─── */}
      <section className="relative min-h-screen flex items-center pt-16">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('/images/hero-cricket.jpg')` }} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#070B1C]/85 via-[#070B1C]/75 to-[#070B1C]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B1C]/60 via-transparent to-transparent" />
        </div>
        <div className="absolute top-1/3 left-1/3 w-64 h-64 sm:w-96 sm:h-96 bg-[#B9FF2C]/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="max-w-2xl mx-auto lg:mx-0 text-center lg:text-left space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#F4F6FF] leading-[0.9] tracking-tight">
              BOOK YOUR<br />
              <span className="text-[#B9FF2C]">BOX</span> TODAY
            </h1>
            <p className="text-base sm:text-lg text-[#A9B1D1] max-w-md mx-auto lg:mx-0 leading-relaxed">
              Premium indoor box cricket with 360° nets, pro lighting, and instant booking. Available&nbsp;24/7.
            </p>
            <div className="hidden sm:flex flex-wrap gap-3 justify-center lg:justify-start">
              <button onClick={handleBookNow}
                className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] font-bold px-8 py-4 rounded-xl text-base flex items-center gap-2 active:scale-[0.97] transition-all shadow-xl shadow-[#B9FF2C]/25">
                Check Availability <ArrowRight className="w-5 h-5" />
              </button>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
                className="border border-[#B9FF2C]/40 text-[#F4F6FF] hover:bg-[#B9FF2C]/10 font-medium px-8 py-4 rounded-xl text-base flex items-center gap-2 active:scale-[0.97] transition-all">
                <Navigation className="w-4 h-4" /> Locate Us
              </a>
            </div>
            <p className="hidden sm:block text-xs text-[#4b5568]">
              Cancel free up to 2 hours before your slot.
            </p>
          </div>
        </div>
      </section>

      {/* ─── PRICING ─── */}
      <section id="pricing" className="py-20 bg-[#0B1231]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4F6FF] mb-3">Pick Your Plan</h2>
            <p className="text-[#A9B1D1] text-base sm:text-lg">Pay per hour. No hidden fees.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
            {[
              {
                title: 'Weekdays', sub: 'Monday – Friday', badge: null,
                rows: [{ label: 'Day (6AM – 6PM)', price: '₹700', advance: '₹200' }, { label: 'Night (6PM – 6AM)', price: '₹900', advance: '₹250' }],
              },
              {
                title: 'Weekends', sub: 'Saturday – Sunday', badge: 'MOST BOOKED',
                rows: [{ label: 'Day (6AM – 6PM)', price: '₹800', advance: '₹250' }, { label: 'Night (6PM – 6AM)', price: '₹1000', advance: '₹300' }],
              },
            ].map(plan => (
              <div key={plan.title} className={`relative bg-[#070B1C] rounded-2xl p-6 border-2 ${plan.badge ? 'border-[#B9FF2C]/60' : 'border-[#1a2342]'}`}>
                {plan.badge && (
                  <div className="absolute top-0 right-4 -translate-y-1/2 bg-[#B9FF2C] text-[#070B1C] text-[10px] font-black px-3 py-1 rounded-full tracking-wide">{plan.badge}</div>
                )}
                <h3 className="text-xl font-black text-[#F4F6FF] mb-1">{plan.title}</h3>
                <p className="text-[#6b7280] text-sm mb-5">{plan.sub}</p>
                <div className="space-y-4">
                  {plan.rows.map((row, i) => (
                    <div key={i} className="flex justify-between items-center py-3 border-b border-[#1a2342] last:border-0">
                      <div>
                        <p className="text-[#F4F6FF] font-semibold text-sm">{row.label}</p>
                        <p className="text-[#6b7280] text-xs mt-0.5">Advance: {row.advance}</p>
                      </div>
                      <p className="text-2xl font-black text-[#B9FF2C]">{row.price}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-[#A9B1D1] text-sm mt-8">All plans include: safety mats, bats &amp; balls, changing area, drinking water</p>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-20 bg-[#070B1C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4F6FF] mb-3">Everything You Need</h2>
            <p className="text-[#A9B1D1] text-base sm:text-lg max-w-2xl mx-auto">Premium facilities built for the ultimate cricket experience</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {[
              { icon: <Zap className="w-7 h-7 text-[#B9FF2C]" />, title: 'Pro Lighting', description: 'LED floodlights tuned for indoor cricket. No glare, no shadows.' },
              { icon: <Calendar className="w-7 h-7 text-[#B9FF2C]" />, title: 'Instant Booking', description: 'Pick a slot, get confirmation in seconds. Book 24/7.' },
              { icon: <Users className="w-7 h-7 text-[#B9FF2C]" />, title: 'Flexible Teams', description: 'Book for 4–12 players. Perfect for any occasion.' },
              { icon: <Shield className="w-7 h-7 text-[#B9FF2C]" />, title: '360° Nets', description: 'Safe, enclosed, and professional box cricket arena.' },
              { icon: <Trophy className="w-7 h-7 text-[#B9FF2C]" />, title: 'Match-Grade Turf', description: 'Authentic playing experience on professional turf.' },
              { icon: <CheckCircle className="w-7 h-7 text-[#B9FF2C]" />, title: 'All Equipment', description: 'Bats, balls, safety gear — everything included.' },
            ].map((f, i) => (
              <div key={i} className="bg-[#0B1231] border border-[#1a2342] hover:border-[#B9FF2C]/40 rounded-2xl p-5 sm:p-7 transition-all duration-300 group hover:bg-[#0d1540]">
                <div className="mb-4 group-hover:scale-110 transition-transform duration-300 w-fit">{f.icon}</div>
                <h3 className="text-sm sm:text-base font-bold text-[#F4F6FF] mb-2">{f.title}</h3>
                <p className="text-xs sm:text-sm text-[#A9B1D1] leading-relaxed hidden sm:block">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how-it-works" className="py-20 bg-[#0B1231]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4F6FF] mb-3">From Booking to First Ball</h2>
            <p className="text-[#A9B1D1] text-base sm:text-lg">4 simple steps to get you playing</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Choose Turf & Slot', description: 'Select your preferred turf and time slot.' },
              { step: '02', title: 'Confirm Details', description: 'Enter team size and contact info.' },
              { step: '03', title: 'Pay Advance', description: 'Secure your slot via Razorpay.' },
              { step: '04', title: 'Play & Enjoy!', description: 'Arrive 10 mins early and enjoy.' },
            ].map((s, i) => (
              <div key={i} className="relative text-center sm:text-left">
                <div className="text-5xl sm:text-6xl font-black text-[#1a2342] mb-3 select-none">{s.step}</div>
                <h3 className="text-sm sm:text-base font-bold text-[#F4F6FF] mb-2">{s.title}</h3>
                <p className="text-xs sm:text-sm text-[#A9B1D1]">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TURF SHOWCASE ─── */}
      <section className="relative py-24">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url('/images/turf-arena.jpg')` }} />
          <div className="absolute inset-0 bg-[#070B1C]/75" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="text-center lg:text-left">
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#F4F6FF] leading-[0.9] mb-6">
                THE BOX<br /><span className="text-[#B9FF2C]">CRICKET</span><br />EXPERIENCE
              </h2>
              <button onClick={handleBookNow}
                className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] font-bold px-8 py-4 rounded-xl text-base flex items-center gap-2 mx-auto lg:mx-0 active:scale-[0.97] transition-all shadow-xl shadow-[#B9FF2C]/25">
                See Availability <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#0B1231]/90 backdrop-blur-sm border border-[#B9FF2C]/25 rounded-2xl p-7">
              <h3 className="text-xl font-bold text-[#F4F6FF] mb-5">What&apos;s Inside</h3>
              <ul className="space-y-3">
                {['360° enclosed nets', 'Match-grade artificial turf', 'Professional LED floodlight system', 'Digital score tracking', 'Changing rooms with lockers', 'Drinking water station'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-[#A9B1D1] text-sm">
                    <CheckCircle className="w-5 h-5 text-[#B9FF2C] flex-shrink-0" />{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CONTACT ─── */}
      <section id="contact" className="py-20 bg-[#0B1231]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F4F6FF] mb-3">Let&apos;s Talk</h2>
            <p className="text-[#A9B1D1] text-base sm:text-lg">Have questions? We&apos;re here to help.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
            <div className="bg-[#070B1C] border border-[#1a2342] rounded-2xl p-6 text-center hover:border-[#B9FF2C]/30 transition-colors">
              <div className="flex justify-center mb-4"><Phone className="w-8 h-8 text-[#B9FF2C]" /></div>
              <h3 className="text-base font-bold text-[#F4F6FF] mb-2">Phone</h3>
              <p className="text-[#A9B1D1] text-sm">+91 6305277053</p>
              <p className="text-[#A9B1D1] text-sm">+91 9032439706</p>
            </div>
            <div className="bg-[#070B1C] border border-[#1a2342] rounded-2xl p-6 text-center hover:border-[#B9FF2C]/30 transition-colors">
              <div className="flex justify-center mb-4"><Clock className="w-8 h-8 text-[#B9FF2C]" /></div>
              <h3 className="text-base font-bold text-[#F4F6FF] mb-2">Hours</h3>
              <p className="text-[#A9B1D1] text-sm">Open Daily</p>
              <p className="text-[#A9B1D1] text-sm">Available 24/7</p>
            </div>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
              className="bg-[#070B1C] border border-[#1a2342] rounded-2xl p-6 text-center hover:border-[#B9FF2C]/50 hover:bg-[#B9FF2C]/5 transition-all group cursor-pointer block">
              <div className="flex justify-center mb-4">
                <Navigation className="w-8 h-8 text-[#B9FF2C] group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="text-base font-bold text-[#F4F6FF] mb-2">Location</h3>
              <p className="text-[#A9B1D1] text-sm">VSY Sports Arena</p>
              <p className="text-[#A9B1D1] text-sm">Hyderabad, India</p>
              <p className="text-[#B9FF2C] text-xs font-semibold mt-2 group-hover:underline">Open in Maps →</p>
            </a>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="py-10 bg-[#070B1C] border-t border-[#1a2342]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-lg font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-lg font-bold text-[#B9FF2C]">CRICKET</span>
            </div>
            <div className="flex items-center gap-5">
              {[
                { href: 'https://www.instagram.com/vsyboxcricketpro', Icon: Instagram },
                { href: 'https://www.facebook.com/people/Vsy-Box-Cricket-Pro', Icon: Facebook },
                { href: 'https://www.youtube.com/@vsysportsarena', Icon: Youtube },
              ].map(({ href, Icon }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer"
                  className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors">
                  <Icon size={22} />
                </a>
              ))}
            </div>
            <p className="text-[#6b7280] text-xs">© 2026 VSY Box Cricket. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ─── MOBILE BOTTOM BAR (Book Now + Locate Us) ─── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[#070B1C]/95 backdrop-blur-lg border-t border-[#1a2342] px-4 py-3 pb-safe flex items-center gap-3">
        <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2 bg-[#0B1231] border border-[#1a2342] text-[#A9B1D1] font-semibold px-5 py-3.5 rounded-xl text-sm active:scale-[0.97] transition-all">
          <Navigation className="w-4 h-4" /> Locate Us
        </a>
        <button onClick={handleBookNow}
          className="flex-1 bg-[#B9FF2C] text-[#070B1C] font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 active:scale-[0.97] transition-all shadow-lg shadow-[#B9FF2C]/20">
          Book Now <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* ─── AUTH DIALOG ─── */}
      {authDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setAuthDialogOpen(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative bg-[#0B1231] border border-[#1a2342] rounded-t-3xl sm:rounded-2xl w-full sm:max-w-md p-6 sm:p-8 shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <button onClick={() => setAuthDialogOpen(false)}
              className="absolute top-4 right-4 text-[#A9B1D1] hover:text-[#F4F6FF] bg-[#1a2342] p-1.5 rounded-lg transition-colors">
              <X size={16} />
            </button>
            <div className="sm:hidden w-10 h-1 bg-[#1a2342] rounded-full mx-auto mb-5" />
            <h2 className="text-xl font-bold text-[#F4F6FF] text-center mb-2">Sign In to Continue</h2>
            <p className="text-[#A9B1D1] text-sm text-center mb-6">
              Please sign in or create an account to book your slot.
            </p>
            <div className="flex gap-3">
              <button onClick={() => router.push('/auth/login')}
                className="flex-1 bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] font-bold py-3.5 rounded-xl text-sm active:scale-[0.97] transition-all">
                Sign In
              </button>
              <button onClick={() => router.push('/auth/register')}
                className="flex-1 border border-[#B9FF2C]/40 text-[#F4F6FF] hover:bg-[#B9FF2C]/10 font-medium py-3.5 rounded-xl text-sm active:scale-[0.97] transition-all">
                Register
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes fade-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 12px); }
      `}</style>
    </main>
  );
}
