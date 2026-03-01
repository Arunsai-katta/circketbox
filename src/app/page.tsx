'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Instagram,
  Facebook,
  Youtube,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  Calendar,
  Users,
  Zap,
  Shield,
  Trophy,
  Menu,
  X,
} from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const handleBookNow = () => {
    const token = localStorage.getItem('token');
    if (token) {
      router.push('/book');
    } else {
      setAuthDialogOpen(true);
    }
  };

  return (
    <main className="min-h-screen bg-[#070B1C]">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#070B1C]/95 backdrop-blur-md py-3' : 'bg-transparent py-5'
          }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-xl font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-xl font-bold text-[#B9FF2C]">CRICKET</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button
                onClick={() => scrollToSection('features')}
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium"
              >
                Pricing
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors text-sm font-medium"
              >
                Contact
              </button>
            </div>

            {/* CTA Button */}
            <div className="hidden md:block">
              <Button
                onClick={handleBookNow}
                className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold px-6"
              >
                Book a Slot
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden text-[#F4F6FF]"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#0B1231] border-t border-[#1a2342] mt-3">
            <div className="px-4 py-4 space-y-3">
              <button
                onClick={() => scrollToSection('features')}
                className="block w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] py-2"
              >
                Features
              </button>
              <button
                onClick={() => scrollToSection('pricing')}
                className="block w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] py-2"
              >
                Pricing
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="block w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] py-2"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="block w-full text-left text-[#A9B1D1] hover:text-[#B9FF2C] py-2"
              >
                Contact
              </button>
              <Button
                onClick={handleBookNow}
                className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold mt-3"
              >
                Book a Slot
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('/images/hero-cricket.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B1C]/90 via-[#070B1C]/70 to-[#070B1C]/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B1C] via-transparent to-transparent" />
        </div>

        {/* Accent Orb */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#B9FF2C]/20 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-[#F4F6FF] leading-[0.95]">
                BOOK YOUR
                <br />
                <span className="text-[#B9FF2C]">BOX</span> TODAY
              </h1>
              <p className="text-lg text-[#A9B1D1] max-w-lg leading-relaxed">
                Premium indoor box cricket with 360° nets, professional lighting, and instant booking. Experience cricket like never before.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  onClick={handleBookNow}
                  size="lg"
                  className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold px-8 py-6 text-lg animate-pulse-glow"
                >
                  Check Availability
                </Button>
                <Button
                  onClick={() => scrollToSection('features')}
                  variant="outline"
                  size="lg"
                  className="border-[#B9FF2C]/50 text-[#F4F6FF] hover:bg-[#B9FF2C]/10 px-8 py-6 text-lg"
                >
                  Learn More
                </Button>
              </div>
              <p className="text-sm text-[#6b7280]">
                No payment required to reserve. Cancel anytime before 2 hours.
              </p>
            </div>

            {/* Right Content - Quick Booking Card */}
            <div className="hidden lg:block">
              <Card className="card-glass p-6 max-w-md ml-auto">
                <CardContent className="p-0 space-y-5">
                  <h3 className="text-xl font-bold text-[#F4F6FF]">Quick Book</h3>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-[#A9B1D1] text-sm">Select Date</Label>
                      <Input
                        type="date"
                        min={new Date().toLocaleDateString('en-CA')}
                        className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-[#A9B1D1] text-sm">Select Turf</Label>
                      <Select>
                        <SelectTrigger className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1">
                          <SelectValue placeholder="Choose turf" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0B1231] border-[#1a2342]">
                          <SelectItem value="turf1">Turf 1 - 360° Arena</SelectItem>
                          <SelectItem value="turf2">Turf 2 - 360° Arena</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-[#A9B1D1] text-sm">Number of Players</Label>
                      <Select>
                        <SelectTrigger className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1">
                          <SelectValue placeholder="Select players" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#0B1231] border-[#1a2342]">
                          {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} Players
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={handleBookNow}
                      className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold py-5"
                    >
                      Check Availability
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-[#070B1C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#F4F6FF] mb-4">
              Everything You Need
            </h2>
            <p className="text-[#A9B1D1] text-lg max-w-2xl mx-auto">
              Premium facilities designed for the ultimate cricket experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Zap className="w-10 h-10 text-[#B9FF2C]" />,
                title: 'Pro Lighting',
                description:
                  'LED floodlights tuned for indoor cricket. No glare, no shadows. Play like it\'s daylight anytime.',
              },
              {
                icon: <Calendar className="w-10 h-10 text-[#B9FF2C]" />,
                title: 'Instant Booking',
                description:
                  'Pick a slot, get confirmation in seconds. No calls needed. Book 24/7 from anywhere.',
              },
              {
                icon: <Users className="w-10 h-10 text-[#B9FF2C]" />,
                title: 'Flexible Teams',
                description:
                  'Book for 4–12 players. Perfect for practice sessions, friendly matches, or tournaments.',
              },
              {
                icon: <Shield className="w-10 h-10 text-[#B9FF2C]" />,
                title: '360° Nets',
                description:
                  'Experience our unique 360-degree box cricket arena. Safe, enclosed, and professional.',
              },
              {
                icon: <Trophy className="w-10 h-10 text-[#B9FF2C]" />,
                title: 'Match-Grade Turf',
                description:
                  'Professional cricket turf that gives you the authentic playing experience.',
              },
              {
                icon: <CheckCircle className="w-10 h-10 text-[#B9FF2C]" />,
                title: 'All Equipment',
                description:
                  'Bats, balls, safety gear - everything you need is included with your booking.',
              },
            ].map((feature, index) => (
              <Card
                key={index}
                className="bg-[#0B1231] border-[#1a2342] hover:border-[#B9FF2C]/50 transition-all duration-300 group"
              >
                <CardContent className="p-8">
                  <div className="mb-5 group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-[#F4F6FF] mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-[#A9B1D1] leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-[#0B1231]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#F4F6FF] mb-4">
              Pick Your Plan
            </h2>
            <p className="text-[#A9B1D1] text-lg max-w-2xl mx-auto">
              Pay per hour. No hidden fees. Choose what works for you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Weekday Pricing */}
            <Card className="bg-[#070B1C] border-[#1a2342] relative overflow-hidden">
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-[#F4F6FF] mb-2">
                  Weekdays
                </h3>
                <p className="text-[#A9B1D1] mb-6">Monday - Friday</p>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-[#1a2342]">
                    <div>
                      <p className="text-[#F4F6FF] font-semibold">Day Time (6AM - 6PM)</p>
                      <p className="text-[#6b7280] text-sm">Per hour</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#B9FF2C]">₹700</p>
                      <p className="text-[#6b7280] text-sm">Advance: ₹200</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <div>
                      <p className="text-[#F4F6FF] font-semibold">Night Time (6PM - 6AM)</p>
                      <p className="text-[#6b7280] text-sm">Per hour</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#B9FF2C]">₹900</p>
                      <p className="text-[#6b7280] text-sm">Advance: ₹250</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weekend Pricing */}
            <Card className="bg-[#070B1C] border-[#B9FF2C]/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#B9FF2C] text-[#070B1C] text-xs font-bold px-4 py-1 rounded-bl-lg">
                MOST BOOKED
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold text-[#F4F6FF] mb-2">
                  Weekends
                </h3>
                <p className="text-[#A9B1D1] mb-6">Saturday - Sunday</p>

                <div className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-[#1a2342]">
                    <div>
                      <p className="text-[#F4F6FF] font-semibold">Day Time (6AM - 6PM)</p>
                      <p className="text-[#6b7280] text-sm">Per hour</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#B9FF2C]">₹800</p>
                      <p className="text-[#6b7280] text-sm">Advance: ₹250</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-3">
                    <div>
                      <p className="text-[#F4F6FF] font-semibold">Night Time (6PM - 6AM)</p>
                      <p className="text-[#6b7280] text-sm">Per hour</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#B9FF2C]">₹1000</p>
                      <p className="text-[#6b7280] text-sm">Advance: ₹300</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="text-center mt-12">
            <p className="text-[#A9B1D1]">
              All plans include: safety mats, bats & balls, changing area, drinking water
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-[#070B1C]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#F4F6FF] mb-4">
              From Booking to First Ball
            </h2>
            <p className="text-[#A9B1D1] text-lg max-w-2xl mx-auto">
              Simple steps to get you playing
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              {
                step: '01',
                title: 'Choose Turf & Slot',
                description: 'Select your preferred turf and time slot from our availability calendar.',
              },
              {
                step: '02',
                title: 'Confirm Details',
                description: 'Enter your team size and contact information for booking confirmation.',
              },
              {
                step: '03',
                title: 'Pay Advance',
                description: 'Secure your slot with a small advance payment through Razorpay.',
              },
              {
                step: '04',
                title: 'Play & Enjoy',
                description: 'Arrive 10 minutes early and enjoy your game!',
              },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-6xl font-black text-[#1a2342] mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-[#F4F6FF] mb-3">
                  {item.title}
                </h3>
                <p className="text-[#A9B1D1]">{item.description}</p>
                {index < 3 && (
                  <div className="hidden md:block absolute top-8 right-0 w-full h-0.5 bg-gradient-to-r from-[#1a2342] to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Turf Showcase Section */}
      <section className="relative py-32">
        <div className="absolute inset-0 z-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('/images/turf-arena.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-[#070B1C]/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[#F4F6FF] leading-[0.95] mb-8">
                THE BOX
                <br />
                <span className="text-[#B9FF2C]">CRICKET</span>
                <br />
                EXPERIENCE
              </h2>
              <Button
                onClick={handleBookNow}
                size="lg"
                className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold px-8"
              >
                See Availability →
              </Button>
            </div>

            <div className="bg-[#0B1231]/90 backdrop-blur-sm border border-[#B9FF2C]/25 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-[#F4F6FF] mb-6">
                What&apos;s Inside
              </h3>
              <ul className="space-y-4">
                {[
                  '360° enclosed nets',
                  'Match-grade artificial turf',
                  'Professional LED floodlight system',
                  'Digital score tracking',
                  'Changing rooms with lockers',
                  'Drinking water station',
                ].map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-3 text-[#A9B1D1]"
                  >
                    <CheckCircle className="w-5 h-5 text-[#B9FF2C] flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-[#0B1231]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-black text-[#F4F6FF] mb-4">
              Let&apos;s Talk
            </h2>
            <p className="text-[#A9B1D1] text-lg max-w-2xl mx-auto">
              Have questions? We&apos;re here to help.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="bg-[#070B1C] border-[#1a2342] text-center">
              <CardContent className="p-8">
                <Phone className="w-10 h-10 text-[#B9FF2C] mx-auto mb-4" />
                <h3 className="text-lg font-bold text-[#F4F6FF] mb-2">Phone</h3>
                <p className="text-[#A9B1D1]">+91 6305277053</p>
                <p className="text-[#A9B1D1]">+91 9032439706</p>
              </CardContent>
            </Card>

            <Card className="bg-[#070B1C] border-[#1a2342] text-center">
              <CardContent className="p-8">
                <Clock className="w-10 h-10 text-[#B9FF2C] mx-auto mb-4" />
                <h3 className="text-lg font-bold text-[#F4F6FF] mb-2">Hours</h3>
                <p className="text-[#A9B1D1]">Open Daily</p>
                <p className="text-[#A9B1D1]">Available 24/7</p>
              </CardContent>
            </Card>

            <Card className="bg-[#070B1C] border-[#1a2342] text-center">
              <CardContent className="p-8">
                <MapPin className="w-10 h-10 text-[#B9FF2C] mx-auto mb-4" />
                <h3 className="text-lg font-bold text-[#F4F6FF] mb-2">Location</h3>
                <p className="text-[#A9B1D1]">VSY Sports Arena</p>
                <p className="text-[#A9B1D1]">Hyderabad, India</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#070B1C] border-t border-[#1a2342]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-xl font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-xl font-bold text-[#B9FF2C]">CRICKET</span>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-4">
              <a
                href="https://www.instagram.com/vsyboxcricketpro"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors"
              >
                <Instagram size={24} />
              </a>
              <a
                href="https://www.facebook.com/people/Vsy-Box-Cricket-Pro"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors"
              >
                <Facebook size={24} />
              </a>
              <a
                href="https://www.youtube.com/@vsysportsarena"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#A9B1D1] hover:text-[#B9FF2C] transition-colors"
              >
                <Youtube size={24} />
              </a>
            </div>

            {/* Copyright */}
            <p className="text-[#6b7280] text-sm">
              © 2026 VSY Box Cricket. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Dialog */}
      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent className="bg-[#0B1231] border-[#1a2342] text-[#F4F6FF] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <p className="text-[#A9B1D1] text-center">
              Please sign in or create an account to book your slot.
            </p>
            <div className="flex gap-4">
              <Button
                onClick={() => router.push('/auth/login')}
                className="flex-1 bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
              >
                Sign In
              </Button>
              <Button
                onClick={() => router.push('/auth/register')}
                variant="outline"
                className="flex-1 border-[#B9FF2C]/50 text-[#F4F6FF] hover:bg-[#B9FF2C]/10"
              >
                Register
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
