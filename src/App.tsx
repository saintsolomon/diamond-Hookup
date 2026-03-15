/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Crown,
  Diamond,
  PersonStanding, 
  MessageSquare, 
  Wallet, 
  User, 
  Search, 
  Settings, 
  Bell, 
  ShieldCheck, 
  LogOut, 
  ChevronLeft, 
  MoreVertical, 
  Camera, 
  Heart, 
  Star, 
  Zap, 
  RotateCcw, 
  X, 
  Calendar,
  LayoutDashboard,
  Users as UsersIcon,
  BarChart3,
  UserPlus,
  Smartphone,
  CreditCard,
  Lock,
  ChevronRight,
  Info,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Percent,
  ArrowUpRight,
  ArrowDownLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  ShoppingBag,
  Phone,
  Plus,
  MessageCircle,
  QrCode,
  Scan,
  MapPin,
  Trash2
} from 'lucide-react';
import { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import { io, Socket } from 'socket.io-client';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { QRCodeCanvas } from 'qrcode.react';
import { Html5QrcodeScanner } from 'html5-qrcode';

// Types & Mock Data
import { UserProfile, Chat, Transaction, Booking, Product, CommunicationStyle } from './types';
import { MOCK_PROFILES, MOCK_CHATS, MOCK_TRANSACTIONS, MOCK_BOOKINGS } from './constants';
import { UserProvider, useUser } from './context/UserContext';
import { 
  DiscoverSkeleton, 
  MessagesSkeleton, 
  WalletSkeleton, 
  ShopSkeleton,
  ProfileSkeleton,
  TransactionSkeleton 
} from './components/Skeleton';
import { ImageCropper } from './components/ImageCropper';
import { LazyImage, LazyVideo } from './components/LazyMedia';
import { cn } from './utils/cn';

// --- Components ---

const Toast = ({ message, type = 'success', onClose }: { message: string, type?: 'success' | 'error', onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className={cn(
        "fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-full shadow-2xl font-bold text-sm whitespace-nowrap",
        type === 'success' ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
      )}
    >
      {message}
    </motion.div>
  );
};

const BottomNav = () => {
  const location = useLocation();
  const navItems = [
    { path: '/discover', icon: Search, label: 'Discover' },
    { path: '/shop', icon: ShoppingBag, label: 'Shop' },
    { path: '/messages', icon: MessageSquare, label: 'Messages', badge: 8 },
    { path: '/wallet', icon: Wallet, label: 'Wallet' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-900 px-6 py-3 z-50">
      <div className="flex items-center justify-between max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className={cn(
                "flex flex-col items-center gap-1 transition-colors relative",
                isActive ? "text-orange-600" : "text-zinc-500 hover:text-zinc-300"
              )}
            >
              <item.icon className={cn("h-6 w-6", isActive && "fill-current")} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
              {item.badge && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-orange-600 text-[10px] items-center justify-center font-bold text-white border border-black">
                    {item.badge}
                  </span>
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

const Header = ({ 
  title, 
  showBack = false, 
  rightIcon: RightIcon, 
  extraRightIcon: ExtraRightIcon,
  leftIcon: LeftIcon,
  onLeftClick,
  onRightClick,
  onExtraRightClick
}: { 
  title: string, 
  showBack?: boolean, 
  rightIcon?: any,
  extraRightIcon?: any,
  leftIcon?: any,
  onLeftClick?: () => void,
  onRightClick?: () => void,
  onExtraRightClick?: () => void
}) => {
  const navigate = useNavigate();
  
  return (
    <header className="sticky top-0 z-50 bg-zinc-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between border-b border-zinc-900">
      <div className="flex items-center gap-3">
        {showBack ? (
          <button 
            onClick={onLeftClick || (() => navigate(-1))}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        ) : LeftIcon ? (
          <button 
            onClick={onLeftClick}
            className="bg-orange-600 p-1.5 rounded-lg flex items-center justify-center hover:bg-orange-500 transition-colors"
          >
            <LeftIcon className="h-5 w-5 text-white" />
          </button>
        ) : (
          <div className="bg-orange-600 p-1.5 rounded-lg flex items-center justify-center">
            <Crown className="h-5 w-5 text-white" />
          </div>
        )}
        <h1 className="text-lg font-bold text-white">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        {ExtraRightIcon && (
          <button 
            onClick={onExtraRightClick}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <ExtraRightIcon className="h-6 w-6" />
          </button>
        )}
        {RightIcon && (
          <button 
            onClick={onRightClick}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <RightIcon className="h-6 w-6" />
          </button>
        )}
      </div>
    </header>
  );
};

// --- Pages ---

const LandingPage = () => {
  const features = [
    {
      title: "Elite Verification",
      description: "Every profile is manually verified to ensure the highest quality community.",
      icon: ShieldCheck,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10"
    },
    {
      title: "Diamond Rewards",
      description: "Earn diamond tokens for engagement and redeem them for premium features.",
      icon: Diamond,
      color: "text-orange-600",
      bg: "bg-orange-600/10"
    },
    {
      title: "Smart Matching",
      description: "Our AI-driven algorithm finds your perfect sparkle based on deep compatibility.",
      icon: Zap,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10"
    },
    {
      title: "Secure Calls",
      description: "Connect safely with end-to-end encrypted video and audio calls.",
      icon: Lock,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    }
  ];

  const stats = [
    { label: "Elite Members", value: "50K+", icon: UsersIcon },
    { label: "Daily Matches", value: "12K+", icon: Heart },
    { label: "Success Rate", value: "85%", icon: TrendingUp },
    { label: "Countries", value: "40+", icon: Search }
  ];

  const steps = [
    { number: "01", title: "Create Profile", description: "Highlight your unique personality and elite lifestyle." },
    { number: "02", title: "Get Verified", description: "Our team ensures you meet the Diamond standard." },
    { number: "03", title: "Find Sparkles", description: "Browse curated profiles of like-minded elite singles." },
    { number: "04", title: "Connect", description: "Start meaningful conversations and video calls." }
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-white selection:bg-orange-600/30">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-1.5 rounded-lg">
              <Crown className="text-white h-6 w-6" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase">Diamond Hookup</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest text-zinc-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Elite Members</a>
          </div>
          <Link to="/discover" className="bg-orange-600 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:bg-orange-500 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-orange-600/20">
            Enter App
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[600px] bg-orange-600/10 blur-[120px] rounded-full -z-10" />
        
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-600/10 border border-orange-600/20 text-orange-600 text-xs font-black uppercase tracking-widest mb-8"
              >
                <Zap className="h-4 w-4" />
                The Elite Dating Experience
              </motion.div>
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter mb-8"
              >
                Find Your <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-orange-400">Perfect Sparkle</span>
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl text-zinc-400 mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                Experience the world's most exclusive dating community. Where luxury meets meaningful connection, and every match is a diamond.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
              >
                <button className="flex items-center justify-center gap-3 bg-white text-black px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-200 transition-all hover:scale-105 active:scale-95 shadow-2xl">
                  <Smartphone className="h-5 w-5" />
                  App Store
                </button>
                <button className="flex items-center justify-center gap-3 bg-zinc-900 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm border border-zinc-800 hover:bg-zinc-800 transition-all hover:scale-105 active:scale-95">
                  <Smartphone className="h-5 w-5" />
                  Play Store
                </button>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-12 flex items-center justify-center lg:justify-start gap-4"
              >
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map(i => (
                    <LazyImage 
                      key={i}
                      src={`https://picsum.photos/seed/user${i}/100/100`} 
                      className="size-10 rounded-full border-2 border-zinc-950 object-cover"
                      alt="User"
                    />
                  ))}
                </div>
                <div className="text-left">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map(i => <Star key={i} className="size-3 text-orange-500 fill-current" />)}
                  </div>
                  <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Trusted by 50,000+ Elite Singles</p>
                </div>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
              className="flex-1 relative"
            >
              <div className="relative z-10 bg-zinc-900 rounded-[3rem] p-4 border-8 border-zinc-800 shadow-[0_0_100px_rgba(234,88,12,0.15)] max-w-[320px] mx-auto transform rotate-3 hover:rotate-0 transition-transform duration-700">
                <LazyImage 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDCPCYiU2hzT3e9wYrJX6-9jlZO_hM1n2CAsJ2HauOgeHcak47CNNHk6Z5YoKku3djJzqFX8bessf4i4RZRUWQ7WmUCi9tii_Hstu0oZl_DxOUDQg634fnSmbdcFDo5nV2do_5XD8usO_Swp4tFUYIOwl89BQyWBl0ALf8Y_ni_ilkp4pPD0R0xHILRK4by7gbwW0V5u3kLxQROV6RmFYLFsiJlWQnlOCsZFF7jZN5m0raPUQHr8F4ShkJRKCWuZ06RlbJUAbFjPg" 
                  alt="App Interface" 
                  className="rounded-[2rem] w-full shadow-2xl"
                />
                {/* Floating Elements */}
                <div className="absolute -right-12 top-1/4 bg-white text-black p-4 rounded-2xl shadow-2xl animate-bounce duration-[3000ms]">
                  <Heart className="size-6 text-red-500 fill-current" />
                </div>
                <div className="absolute -left-12 bottom-1/4 bg-orange-600 text-white p-4 rounded-2xl shadow-2xl animate-bounce duration-[4000ms]">
                  <Crown className="size-6 text-white fill-current" />
                </div>
              </div>
              {/* Background Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-orange-600/5 blur-[100px] -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-zinc-900 bg-zinc-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-12">
            {stats.map((stat, i) => (
              <div key={i} className="text-center space-y-2">
                <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-zinc-800 mb-4">
                  <stat.icon className="size-6 text-orange-600" />
                </div>
                <h3 className="text-4xl font-black tracking-tighter">{stat.value}</h3>
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-sm font-black text-orange-600 uppercase tracking-[0.3em] mb-4">Premium Features</h2>
            <h3 className="text-4xl md:text-6xl font-black tracking-tighter mb-6">Designed for the Elite</h3>
            <p className="text-zinc-400 text-lg">We've built the most sophisticated tools to help you find and connect with your perfect match in a secure, high-end environment.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <div key={i} className="group p-8 rounded-[2rem] bg-zinc-900/50 border border-zinc-800 hover:border-orange-600/50 transition-all hover:-translate-y-2">
                <div className={cn("size-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110", feature.bg)}>
                  <feature.icon className={cn("size-7", feature.color)} />
                </div>
                <h4 className="text-xl font-bold mb-3">{feature.title}</h4>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-32 bg-zinc-900/20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row gap-20 items-center">
            <div className="flex-1">
              <h2 className="text-sm font-black text-orange-600 uppercase tracking-[0.3em] mb-4">The Journey</h2>
              <h3 className="text-4xl md:text-6xl font-black tracking-tighter mb-12">How Diamond Hookup Works</h3>
              <div className="space-y-12">
                {steps.map((step, i) => (
                  <div key={i} className="flex gap-6">
                    <span className="text-4xl font-black text-zinc-800 leading-none">{step.number}</span>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{step.title}</h4>
                      <p className="text-zinc-500 text-sm">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div className="space-y-4 pt-12">
                <LazyImage src="https://picsum.photos/seed/elite1/400/600" className="rounded-3xl w-full aspect-[3/4] object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Elite Member" />
                <LazyImage src="https://picsum.photos/seed/elite2/400/400" className="rounded-3xl w-full aspect-square object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Elite Member" />
              </div>
              <div className="space-y-4">
                <LazyImage src="https://picsum.photos/seed/elite3/400/400" className="rounded-3xl w-full aspect-square object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Elite Member" />
                <LazyImage src="https://picsum.photos/seed/elite4/400/600" className="rounded-3xl w-full aspect-[3/4] object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Elite Member" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32">
        <div className="max-w-5xl mx-auto px-6">
          <div className="relative rounded-[3rem] bg-gradient-to-br from-orange-600 to-orange-500 p-12 md:p-20 text-center overflow-hidden shadow-2xl shadow-orange-600/20">
            <div className="absolute top-0 right-0 p-12 opacity-10">
              <Crown className="size-64 text-white" />
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-8 relative z-10">
              Ready to find your <br/> elite match?
            </h2>
            <p className="text-orange-100 text-lg mb-12 max-w-xl mx-auto relative z-10">
              Join the most exclusive community of singles today. Your perfect sparkle is just a click away.
            </p>
            <Link to="/discover" className="inline-flex items-center gap-3 bg-white text-black px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-zinc-100 transition-all hover:scale-105 active:scale-95 shadow-2xl relative z-10">
              Get Started Now
              <ArrowUpRight className="size-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-2">
                <div className="bg-orange-600 p-1.5 rounded-lg">
                  <Crown className="text-white h-5 w-5" />
                </div>
                <span className="text-lg font-black tracking-tighter uppercase">Diamond Hookup</span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed">
                The world's most exclusive dating community for elite singles seeking meaningful sparks and luxury connections.
              </p>
              <div className="flex gap-4">
                {['Twitter', 'Instagram', 'LinkedIn'].map(social => (
                  <a key={social} href="#" className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-orange-600 transition-all">
                    <span className="sr-only">{social}</span>
                    <div className="size-5 bg-zinc-400 rounded-sm" />
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-zinc-500">Product</h4>
              <ul className="space-y-4 text-sm font-medium text-zinc-400">
                <li><a href="#" className="hover:text-white transition-colors">Discover</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Elite Radar</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Diamond Rewards</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Safety</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-zinc-500">Company</h4>
              <ul className="space-y-4 text-sm font-medium text-zinc-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 uppercase tracking-widest text-xs text-zinc-500">Legal</h4>
              <ul className="space-y-4 text-sm font-medium text-zinc-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-zinc-500 text-xs">© 2026 Diamond Hookup. All rights reserved.</p>
            <div className="flex items-center gap-2 text-zinc-500 text-xs">
              <ShieldCheck className="size-4" />
              <span>Verified Secure Platform</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};


const FilterModal = ({ 
  onClose, 
  filters, 
  setFilters 
}: { 
  onClose: () => void, 
  filters: any, 
  setFilters: (f: any) => void 
}) => {
  const goals = ['Long-term', 'Short-term', 'Casual', 'Marriage', 'Friendship'];
  const lifestyles = ['Active', 'Homebody', 'Early Bird', 'Night Owl', 'Social Drinker', 'Non-smoker', 'Vegan'];
  const dealBreakers = ['Smoking', 'Dishonesty', 'Arrogance', 'Laziness', 'Boring'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      className="fixed inset-0 z-[100] bg-zinc-950 flex flex-col"
    >
      <Header title="Filters" showBack onLeftClick={onClose} />
      
      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        <section id="filter-section-goals">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Relationship Goals</h3>
          <div className="flex flex-wrap gap-2">
            {goals.map(goal => (
              <button
                key={goal}
                id={`filter-goal-${goal.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setFilters({ ...filters, goal: filters.goal === goal ? null : goal })}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-all",
                  filters.goal === goal 
                    ? "bg-orange-600 border-orange-600 text-white" 
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-600"
                )}
              >
                {goal}
              </button>
            ))}
          </div>
        </section>

        <section id="filter-section-lifestyle">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Lifestyle Preferences</h3>
          <div className="flex flex-wrap gap-2">
            {lifestyles.map(item => (
              <button
                key={item}
                id={`filter-lifestyle-${item.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => {
                  const newLifestyle = filters.lifestyle.includes(item)
                    ? filters.lifestyle.filter((i: string) => i !== item)
                    : [...filters.lifestyle, item];
                  setFilters({ ...filters, lifestyle: newLifestyle });
                }}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-all",
                  filters.lifestyle.includes(item)
                    ? "bg-orange-600 border-orange-600 text-white" 
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-600"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        <section id="filter-section-dealbreakers">
          <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Deal Breakers (Exclude)</h3>
          <div className="flex flex-wrap gap-2">
            {dealBreakers.map(item => (
              <button
                key={item}
                id={`filter-dealbreaker-${item.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => {
                  const newDealBreakers = filters.dealBreakers.includes(item)
                    ? filters.dealBreakers.filter((i: string) => i !== item)
                    : [...filters.dealBreakers, item];
                  setFilters({ ...filters, dealBreakers: newDealBreakers });
                }}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium border transition-all",
                  filters.dealBreakers.includes(item)
                    ? "bg-red-600 border-red-600 text-white" 
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-600"
                )}
              >
                {item}
              </button>
            ))}
          </div>
        </section>
      </div>

      <div className="p-6 border-t border-zinc-900">
        <button 
          id="btn-apply-filters"
          onClick={onClose}
          className="w-full bg-orange-600 py-4 rounded-xl font-bold text-lg hover:bg-orange-500 transition-colors"
        >
          Show Results
        </button>
        <button 
          id="btn-reset-filters"
          onClick={() => setFilters({ goal: null, lifestyle: [], dealBreakers: [] })}
          className="w-full mt-2 py-2 text-zinc-500 text-sm font-medium hover:text-zinc-300"
        >
          Reset Filters
        </button>
      </div>
    </motion.div>
  );
};

const AdvertSlider = () => {
  const navigate = useNavigate();
  const ads = [
    { id: 1, title: 'Premium Diamond', desc: 'Get 50% off your first month!', color: 'from-orange-600 to-rose-600', icon: Diamond },
    { id: 2, title: 'Profile Boost', desc: 'Get 10x more matches today.', color: 'from-purple-600 to-indigo-600', icon: Zap },
    { id: 3, title: 'MoMo Special', desc: 'GH₵ 10 bonus on first GH₵ 100 deposit.', color: 'from-emerald-600 to-teal-600', icon: Wallet },
  ];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % ads.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [ads.length]);

  return (
    <div id="advert-slider" className="relative h-28 w-full overflow-hidden rounded-2xl mb-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          id={`ad-slide-${ads[current].id}`}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          className={cn(
            "absolute inset-0 p-6 flex items-center justify-between bg-gradient-to-r",
            ads[current].color
          )}
        >
          <div className="flex-1">
            <h3 className="font-black text-lg leading-tight">{ads[current].title}</h3>
            <p className="text-xs opacity-90 font-medium">{ads[current].desc}</p>
            <button 
              onClick={() => navigate('/shop')}
              className="mt-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/30"
            >
              Claim Now
            </button>
          </div>
          <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
            {(() => {
              const Icon = ads[current].icon;
              return <Icon className="h-8 w-8 text-white" />;
            })()}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
        {ads.map((_, i) => (
          <div 
            key={i} 
            className={cn(
              "h-1 rounded-full transition-all",
              i === current ? "w-4 bg-white" : "w-1 bg-white/40"
            )}
          />
        ))}
      </div>
    </div>
  );
};

const QRScannerModal = ({ onClose, onScan }: { onClose: () => void, onScan: (data: string) => void }) => {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        onScan(decodedText);
        scanner.clear();
      },
      (error) => {
        // console.warn(error);
      }
    );

    return () => {
      scanner.clear().catch(error => console.error("Failed to clear scanner", error));
    };
  }, [onScan]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="w-full flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold">Scan QR Code</h2>
          <button onClick={onClose} className="p-2 bg-zinc-900 rounded-full">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <div id="reader" className="w-full aspect-square bg-zinc-900 rounded-3xl overflow-hidden border-2 border-orange-600 shadow-2xl shadow-orange-600/20"></div>
        
        <p className="mt-8 text-zinc-500 text-center text-sm">
          Point your camera at a Diamond Hookup QR code to instantly find a profile.
        </p>
      </div>
    </motion.div>
  );
};

const MyQRCodeModal = ({ user, onClose }: { user: UserProfile, onClose: () => void }) => {
  const qrValue = `diamondhookup:user:${user.id}`;
  const qrRef = useRef<HTMLDivElement>(null);

  const downloadQRCode = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `diamondhookup-qr-${user.name.toLowerCase().replace(/\s/g, '-')}.png`;
      link.href = url;
      link.click();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="bg-zinc-900 w-full max-w-sm rounded-[40px] p-8 border border-zinc-800 flex flex-col items-center text-center shadow-2xl"
      >
        <div className="relative mb-6">
          <div className="size-20 rounded-full border-4 border-orange-600 p-1 bg-zinc-950">
            <LazyImage src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover rounded-full" />
          </div>
          <div className="absolute -bottom-1 -right-1 size-6 bg-orange-600 rounded-full border-2 border-zinc-900 flex items-center justify-center">
            <QrCode className="size-3 text-white" />
          </div>
        </div>
        
        <h3 className="text-2xl font-black text-white mb-1">{user.name}</h3>
        <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-8">Scan to connect on Vibrant</p>
        
        <div ref={qrRef} className="bg-white p-6 rounded-[32px] mb-8 shadow-xl shadow-orange-600/10">
          <QRCodeCanvas 
            value={qrValue} 
            size={200}
            level="H"
            includeMargin={false}
            imageSettings={{
              src: "/favicon.ico", // Or a small logo if available
              x: undefined,
              y: undefined,
              height: 40,
              width: 40,
              excavate: true,
            }}
          />
        </div>
        
        <div className="w-full space-y-3">
          <button 
            onClick={downloadQRCode}
            className="w-full bg-orange-600 py-4 rounded-2xl font-black uppercase tracking-widest text-xs text-white hover:bg-orange-500 transition-all active:scale-95 shadow-lg shadow-orange-600/20"
          >
            Download QR Code
          </button>
          <button 
            onClick={onClose}
            className="w-full bg-zinc-800 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] text-zinc-400 hover:bg-zinc-700 transition-all"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const SearchContactsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);

  useEffect(() => {
    if (location.state?.openScanner) {
      setShowScanner(true);
      // Clear state so it doesn't reopen on back navigation
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleSearch = async (e?: FormEvent, searchPhone?: string) => {
    if (e) e.preventDefault();
    const phoneToSearch = searchPhone || phone;
    if (!phoneToSearch) return;
    
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`/api/users/search?phone=${encodeURIComponent(phoneToSearch)}`);
      if (res.ok) {
        const data = await res.json();
        setResult(data);
      } else {
        setError('User not found. Invite them to join Diamond Hookup!');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQRScan = async (data: string) => {
    setShowScanner(false);
    if (data.startsWith('diamondhookup:user:')) {
      const userId = data.split(':').pop();
      setLoading(true);
      try {
        const res = await fetch(`/api/user/profile/${userId}`);
        if (res.ok) {
          const userData = await res.json();
          setResult(userData);
        } else {
          setError('User profile not found.');
        }
      } catch (err) {
        setError('Failed to load profile from QR.');
      } finally {
        setLoading(false);
      }
    } else {
      setError('Invalid Diamond Hookup QR code.');
    }
  };

  const shareToWhatsApp = () => {
    const text = "Hey! Join me on Diamond Hookup, the most exclusive dating community. Download here: https://diamondhookup.app";
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareLocation = (targetPhone?: string) => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`;
        const text = `Hey! Here is my current location: ${mapsUrl}`;
        const phone = targetPhone?.replace(/\+/g, '') || '';
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
      },
      (err) => {
        setError("Unable to retrieve your location. Please check your permissions.");
      }
    );
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <Header title="Search Contacts" showBack />
      
      <div className="px-6 py-8">
        <div className="flex gap-4 mb-8">
          <div className="flex-1 bg-zinc-900/50 p-6 rounded-3xl border border-zinc-800">
            <h3 className="text-xl font-bold mb-2">Find your contacts</h3>
            <p className="text-zinc-500 text-sm mb-6">Search by phone number.</p>
            
            <form onSubmit={(e) => handleSearch(e)} className="relative">
              <input 
                type="tel" 
                placeholder="+233..." 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-black border border-zinc-800 rounded-2xl px-5 py-4 text-white focus:outline-none focus:border-orange-600 transition-colors pl-12"
              />
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
              <button 
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-orange-600 p-2 rounded-xl text-white disabled:opacity-50"
              >
                <Search className="h-5 w-5" />
              </button>
            </form>
          </div>
          
          <button 
            onClick={() => setShowScanner(true)}
            className="w-24 bg-zinc-900/50 border border-zinc-800 rounded-3xl flex flex-col items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
          >
            <Scan className="h-8 w-8 text-orange-600" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Scan QR</span>
          </button>
        </div>

        <AnimatePresence>
          {showScanner && (
            <QRScannerModal 
              onClose={() => setShowScanner(false)} 
              onScan={handleQRScan} 
            />
          )}
        </AnimatePresence>

        {loading && (
          <div className="flex justify-center py-10">
            <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {error && (
          <div className="text-center py-10">
            <div className="bg-zinc-900 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserPlus className="h-8 w-8 text-zinc-700" />
            </div>
            <p className="text-zinc-400 mb-6">{error}</p>
            <button 
              onClick={shareToWhatsApp}
              className="bg-[#25D366] text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 mx-auto hover:scale-105 transition-transform"
            >
              <MessageCircle className="h-5 w-5" />
              Invite on WhatsApp
            </button>
          </div>
        )}

        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800"
          >
            <div className="relative aspect-square">
              <LazyImage src={result.avatarUrl} alt={result.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <h4 className="text-2xl font-bold">{result.name}, {result.age}</h4>
                <p className="text-zinc-400 text-sm">{result.location}</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-zinc-300 text-sm mb-6 line-clamp-3">{result.bio}</p>
              <div className="flex gap-3">
                <button 
                  onClick={() => navigate('/discover')}
                  className="flex-1 bg-orange-600 py-4 rounded-2xl font-bold text-sm"
                >
                  View Profile
                </button>
                <button 
                  onClick={() => window.open(`https://wa.me/${result.phoneNumber?.replace(/\+/g, '')}`, '_blank')}
                  className="w-14 h-14 bg-[#25D366] rounded-2xl flex items-center justify-center text-white"
                >
                  <MessageCircle className="h-6 w-6" />
                </button>
                <button 
                  onClick={() => shareLocation(result.phoneNumber)}
                  className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white hover:bg-blue-500 transition-colors"
                  title="Share Location"
                >
                  <MapPin className="h-6 w-6" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

const DiscoverPage = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [profileIndex, setProfileIndex] = useState(0);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isLocationActive, setIsLocationActive] = useState(false);
  const [filters, setFilters] = useState({
    goal: null as string | null,
    lifestyle: [] as string[],
    dealBreakers: [] as string[]
  });

  useEffect(() => {
    const fetchProfiles = async () => {
      if (!user.id) return;
      try {
        const res = await fetch(`/api/profiles?userId=${user.id}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setProfiles(data);
        }
      } catch (error) {
        console.error('Failed to fetch profiles:', error);
        setToast('Failed to load profiles. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, [user.id]);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      console.error("Geolocation is not supported by this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setIsLocationActive(true);
        try {
          await fetch('/api/user/coordinates/1', { // Hardcoded user ID 1 for demo
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ coordinates: { lat: latitude, lng: longitude } })
          });
        } catch (error) {
          console.error('Failed to update coordinates:', error);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLocationActive(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const filteredProfiles = profiles.filter(profile => {
    if (filters.goal && profile.relationshipGoal !== filters.goal) return false;
    
    if (filters.lifestyle && filters.lifestyle.length > 0) {
      const hasLifestyle = filters.lifestyle.some(l => profile.lifestyle?.includes(l));
      if (!hasLifestyle) return false;
    }

    if (filters.dealBreakers && filters.dealBreakers.length > 0) {
      const hasDealBreaker = filters.dealBreakers.some(db => profile.lifestyle?.includes(db) || profile.dealBreakers?.includes(db));
      if (hasDealBreaker) return false;
    }

    return true;
  });

  const currentProfile = filteredProfiles[profileIndex % filteredProfiles.length];

  const handleAction = async (type: string, rating: number = 1) => {
    if (!currentProfile) return;
    
    try {
      // Send feedback to server
      await fetch('/api/matches/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          targetId: currentProfile.id,
          rating: rating,
          feedbackType: type.toLowerCase().replace(/\s/g, '_')
        })
      });
      
      setToast(`${type} sent to ${currentProfile.name}!`);
      setProfileIndex(prev => prev + 1);
      setMediaIndex(0);
    } catch (error) {
      console.error('Action failed:', error);
      setToast('Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <Header 
        title="Diamond Hookup" 
        leftIcon={Zap} 
        rightIcon={Search} 
        extraRightIcon={Scan}
        onLeftClick={() => navigate('/radar')}
        onRightClick={() => navigate('/search-contacts')}
        onExtraRightClick={() => navigate('/search-contacts', { state: { openScanner: true } })}
      />
      
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
        {showFilters && (
          <FilterModal 
            onClose={() => setShowFilters(false)} 
            filters={filters} 
            setFilters={setFilters} 
          />
        )}
      </AnimatePresence>

      <div className="px-4 mt-4">
        <AdvertSlider />
        
        {loading ? (
          <DiscoverSkeleton />
        ) : filteredProfiles.length > 0 ? (
          <>
            <motion.div 
              key={currentProfile.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x > 100) {
                  handleAction('Like', 1);
                } else if (info.offset.x < -100) {
                  handleAction('Dislike', -1);
                }
              }}
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={(custom: any) => ({
                x: custom === 'like' ? 500 : custom === 'dislike' ? -500 : -300,
                opacity: 0,
                transition: { duration: 0.3 }
              })}
              className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl group cursor-grab active:cursor-grabbing"
            >
              {/* Media Gallery */}
              <div className="absolute inset-0 w-full h-full">
                {currentProfile.media && currentProfile.media.length > 0 ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={mediaIndex}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="w-full h-full"
                    >
                      {currentProfile.media[mediaIndex].type === 'video' ? (
                        <LazyVideo 
                          src={currentProfile.media[mediaIndex].url} 
                          className="w-full h-full object-cover"
                          autoPlay
                          muted
                          loop
                        />
                      ) : (
                        <LazyImage 
                          src={currentProfile.media[mediaIndex].url} 
                          alt={`${currentProfile.name} ${mediaIndex + 1}`} 
                          className="w-full h-full object-cover"
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  currentProfile.videoUrl ? (
                    <LazyVideo 
                      src={currentProfile.videoUrl} 
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      loop
                    />
                  ) : (
                    <LazyImage 
                      src={currentProfile.avatarUrl} 
                      alt={currentProfile.name} 
                      className="w-full h-full object-cover"
                    />
                  )
                )}
              </div>

              {/* Gallery Controls (Taps) */}
              {currentProfile.media && currentProfile.media.length > 1 && (
                <div className="absolute inset-0 flex z-10">
                  <div 
                    className="flex-1 h-full cursor-pointer" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setMediaIndex(prev => Math.max(0, prev - 1));
                    }}
                  />
                  <div 
                    className="flex-1 h-full cursor-pointer" 
                    onClick={(e) => {
                      e.stopPropagation();
                      setMediaIndex(prev => Math.min(currentProfile.media!.length - 1, prev + 1));
                    }}
                  />
                </div>
              )}

              {/* Gallery Indicators */}
              {currentProfile.media && currentProfile.media.length > 1 && (
                <div className="absolute top-4 left-4 right-4 flex gap-1.5 z-20">
                  {currentProfile.media.map((_, idx) => (
                    <div 
                      key={idx}
                      className={cn(
                        "h-1 flex-1 rounded-full transition-all duration-300",
                        idx === mediaIndex ? "bg-white" : "bg-white/30"
                      )}
                    />
                  ))}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex items-center gap-2">
                  <h2 className="text-3xl font-bold">{currentProfile.name}, {currentProfile.age}</h2>
                  {currentProfile.matchScore !== undefined && (
                    <div className="bg-emerald-500 text-black text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Heart className="size-2.5 fill-black" />
                      {currentProfile.matchScore}% MATCH
                    </div>
                  )}
                  <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-black"></div>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center text-zinc-300 text-sm">
                    <PersonStanding className="h-4 w-4 mr-1" />
                    <span>{currentProfile.distanceKm !== null ? `${currentProfile.distanceKm} km away` : currentProfile.distance}</span>
                    {((isLocationActive && currentProfile.id === '1') || currentProfile.coordinates) && (
                      <span className="ml-2 flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-0.5 rounded-full">
                        <span className="size-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                        Live Location
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/bookings');
                      }}
                      className="bg-orange-600 px-4 py-1 rounded-full text-xs font-bold hover:bg-orange-500 transition-colors"
                    >
                      Book Now
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/video-call');
                      }}
                      className="bg-zinc-800/80 backdrop-blur-sm border border-zinc-700 px-4 py-1 rounded-full text-xs font-bold hover:bg-zinc-700 transition-colors flex items-center gap-1.5"
                    >
                      <Camera className="h-3 w-3" />
                      Book Call
                    </button>
                    {currentProfile.phoneNumber && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          window.open(`https://wa.me/${currentProfile.phoneNumber?.replace(/\+/g, '')}`, '_blank');
                        }}
                        className="bg-[#25D366] p-2 rounded-full text-white hover:scale-110 transition-transform"
                      >
                        <MessageCircle className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {currentProfile.relationshipGoal && (
                    <span className="text-[10px] bg-orange-600/20 text-orange-600 px-2 py-0.5 rounded-full border border-orange-600/30">
                      {currentProfile.relationshipGoal}
                    </span>
                  )}
                  {currentProfile.communication_style && (
                    <span className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-600/30 flex items-center gap-1">
                      <MessageSquare className="h-2.5 w-2.5" />
                      {currentProfile.communication_style}
                    </span>
                  )}
                  {currentProfile.lifestyle?.slice(0, 2).map(l => (
                    <span key={l} className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full border border-zinc-700">
                      {l}
                    </span>
                  ))}
                </div>
                {currentProfile.mutualInterests && currentProfile.mutualInterests.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-3">
                    {currentProfile.mutualInterests.slice(0, 3).map(interest => (
                      <span key={interest} className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full text-emerald-400">
                        {interest}
                      </span>
                    ))}
                    <span className="text-[10px] text-emerald-500/60 font-medium ml-1">
                      Mutual Interests
                    </span>
                  </div>
                )}
                <p className="mt-3 text-zinc-200 line-clamp-2 text-sm">{currentProfile.bio}</p>
              </div>
            </motion.div>

        <div className="flex items-center justify-between max-w-[320px] mx-auto mt-8">
              <button 
                id="btn-discover-rewind"
                onClick={() => setProfileIndex(prev => prev + 1)}
                className="w-12 h-12 rounded-full border border-yellow-500/50 flex items-center justify-center text-yellow-500 bg-zinc-900 active:scale-90 transition-transform"
              >
                <RotateCcw className="h-6 w-6" />
              </button>
              <button 
                id="btn-discover-dislike"
                onClick={() => setProfileIndex(prev => prev + 1)}
                className="w-16 h-16 rounded-full flex items-center justify-center text-rose-500 bg-zinc-900 border border-zinc-800 active:scale-90 transition-transform"
              >
                <X className="h-8 w-8" />
              </button>
              <button 
                id="btn-discover-superlike"
                onClick={() => handleAction('Super Like')}
                className="w-12 h-12 rounded-full border border-cyan-500/50 flex items-center justify-center text-cyan-500 bg-zinc-900 active:scale-90 transition-transform"
              >
                <Star className="h-6 w-6 fill-current" />
              </button>
              <button 
                id="btn-discover-like"
                onClick={() => handleAction('Like')}
                className="w-16 h-16 rounded-full flex items-center justify-center text-emerald-500 bg-zinc-900 border border-zinc-800 active:scale-90 transition-transform"
              >
                <Heart className="h-8 w-8 fill-current" />
              </button>
              <button 
                id="btn-discover-zap"
                onClick={() => handleAction('Zap')}
                className="w-12 h-12 rounded-full border border-purple-500/50 flex items-center justify-center text-purple-500 bg-zinc-900 active:scale-90 transition-transform"
              >
                <Zap className="h-6 w-6 fill-current" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="bg-zinc-900 p-6 rounded-full mb-4">
              <Search className="h-12 w-12 text-zinc-700" />
            </div>
            <h3 className="text-xl font-bold mb-2">No matches found</h3>
            <p className="text-zinc-500 max-w-xs mx-auto mb-6">Try adjusting your filters to see more people in your area.</p>
            <button 
              onClick={() => setFilters({ goal: null, lifestyle: [], dealBreakers: [] })}
              className="text-orange-600 font-bold"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

const ChatView = ({ chat, onBack }: { chat: Chat, onBack: () => void }) => {
  const navigate = useNavigate();
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Connect to the server
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to chat server');
      socket.emit('join_chat', chat.id);
    });

    socket.on('load_messages', (loadedMessages: any[]) => {
      setMessages(loadedMessages);
    });

    socket.on('receive_message', (newMessage: any) => {
      setMessages(prev => [...prev, newMessage]);
      setIsOtherTyping(false);
    });

    socket.on('message_updated', (updatedData: { id: string, reactions: any[] }) => {
      setMessages(prev => prev.map(msg => 
        msg.id === updatedData.id ? { ...msg, reactions: updatedData.reactions } : msg
      ));
    });

    socket.on('user_typing', (data: { chatId: string, isTyping: boolean }) => {
      if (data.chatId === chat.id) {
        setIsOtherTyping(data.isTyping);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [chat.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOtherTyping]);

  const handleTyping = (text: string) => {
    setMessageText(text);
    
    if (!socketRef.current) return;

    // Emit typing event
    socketRef.current.emit('typing', { chatId: chat.id, isTyping: true });

    // Clear previous timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing', { chatId: chat.id, isTyping: false });
    }, 2000);
  };

  const handleSendMessage = (e?: FormEvent) => {
    e?.preventDefault();
    if (!messageText.trim() || !socketRef.current) return;

    const newMessage = {
      senderId: 'me',
      text: messageText,
    };

    socketRef.current.emit('send_message', {
      chatId: chat.id,
      message: newMessage
    });

    // Stop typing indicator immediately
    socketRef.current.emit('typing', { chatId: chat.id, isTyping: false });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    setMessageText('');
  };
  
  return (
    <div className="fixed inset-0 z-[60] bg-zinc-950 flex flex-col">
      <Header 
        title={chat.user.name} 
        showBack 
        rightIcon={Camera} 
        onLeftClick={onBack}
        onRightClick={() => navigate('/video-call', { state: { chatId: chat.id, user: chat.user, isInitiator: true } })}
      />
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex justify-center">
          <span className="text-[10px] uppercase tracking-widest text-zinc-600 bg-zinc-900 px-3 py-1 rounded-full">Today</span>
        </div>
        
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex gap-3", msg.senderId === 'me' ? "flex-row-reverse" : "flex-row")}>
            <LazyImage 
              src={msg.senderId === 'me' ? MOCK_PROFILES[0].avatarUrl : chat.user.avatarUrl} 
              className="size-8 rounded-full object-cover flex-shrink-0 shadow-sm border border-zinc-800" 
              alt="Avatar"
            />
            <div className={cn(
              "p-3 rounded-2xl max-w-[75%]",
              msg.senderId === 'me' 
                ? "bg-orange-600 rounded-tr-none" 
                : "bg-zinc-900 rounded-tl-none"
            )}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              <p className={cn("text-[10px] mt-1 opacity-70", msg.senderId === 'me' ? "text-orange-100" : "text-zinc-400")}>
                {msg.timestamp}
              </p>
            </div>
          </div>
        ))}

        {isOtherTyping && (
          <div className="flex flex-col gap-1">
            <div className="flex justify-start gap-3">
              <LazyImage src={chat.user.avatarUrl} className="size-8 rounded-full object-cover flex-shrink-0" />
              <div className="bg-zinc-900 p-3 rounded-2xl rounded-tl-none flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
            <span className="text-[10px] text-zinc-500 ml-11">{chat.user.name} is typing...</span>
          </div>
        )}
      </div>

      <form 
        onSubmit={handleSendMessage}
        className="p-4 bg-zinc-950 border-t border-zinc-900 flex items-center gap-3"
      >
        <button type="button" className="text-zinc-500 hover:text-white"><Camera className="h-6 w-6" /></button>
        <button 
          type="button" 
          onClick={() => navigate('/video-call')}
          className="text-zinc-500 hover:text-orange-600 transition-colors"
          title="Request Video Call"
        >
          <Video className="h-6 w-6" />
        </button>
        <div className="flex-1 bg-zinc-900 rounded-full px-4 py-2 flex items-center">
          <input 
            type="text" 
            placeholder="Type a message..." 
            className="bg-transparent border-none outline-none w-full text-sm"
            value={messageText}
            onChange={(e) => handleTyping(e.target.value)}
          />
        </div>
        <button 
          type="submit"
          className="text-orange-600 hover:text-orange-500"
          disabled={!messageText.trim()}
        >
          <Zap className={cn("h-6 w-6", messageText.trim() && "fill-current")} />
        </button>
      </form>
    </div>
  );
};

const MessagesPage = () => {
  const { user } = useUser();
  const [activeChat, setActiveChat] = useState<Chat | null>(null);
  const [chats, setChats] = useState<Chat[]>([]);
  const [matches, setMatches] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [chatsRes, matchesRes] = await Promise.all([
          fetch(`/api/messages/history/${user.id}/2`), // Mocked for now
          fetch(`/api/matches/${user.id}`)
        ]);
        
        // This is a bit simplified, ideally we'd have a 'conversations' endpoint
        // For now, we'll use mock data if real data is empty or fails
        const chatsData = await chatsRes.json();
        const matchesData = await matchesRes.json();
        
        if (Array.isArray(matchesData)) {
          setMatches(matchesData);
        } else {
          setMatches(MOCK_PROFILES.slice(0, 5));
        }

        setChats(MOCK_CHATS); // Keep mock chats for UI richness in demo
      } catch (error) {
        console.error('Failed to fetch messages data:', error);
        setMatches(MOCK_PROFILES.slice(0, 5));
        setChats(MOCK_CHATS);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header title="Messages" rightIcon={Settings} />
      
      <AnimatePresence>
        {activeChat && <ChatView chat={activeChat} onBack={() => setActiveChat(null)} />}
      </AnimatePresence>

      {loading ? (
        <MessagesSkeleton />
      ) : (
        <>
          <div className="px-4 py-6 border-b border-zinc-900">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">New Matches</h2>
              <span className="text-xs text-orange-600 font-medium">{matches.length} New</span>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar">
              {matches.map((profile) => (
                <div key={profile.id} className="flex-shrink-0 flex flex-col items-center gap-1">
                  <div className="relative w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-orange-600 to-purple-600">
                    <div className="w-full h-full rounded-full border-2 border-zinc-950 overflow-hidden">
                      <LazyImage src={profile.avatarUrl} alt={profile.name} className="w-full h-full object-cover" />
                    </div>
                    {profile.isOnline && <div className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-green-500 border-2 border-zinc-950 rounded-full"></div>}
                  </div>
                  <span className="text-xs font-medium text-zinc-300">{profile.name.split(' ')[0]}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-4 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-4">Messages</h2>
            <div className="space-y-1">
              {chats.map((chat) => (
                <div 
                  key={chat.id} 
                  onClick={() => setActiveChat(chat)}
                  className="flex items-center gap-4 py-3 px-2 rounded-2xl hover:bg-zinc-900 transition-colors cursor-pointer"
                >
                  <div className="relative flex-shrink-0">
                    <LazyImage src={chat.user.avatarUrl} alt={chat.user.name} className="w-14 h-14 rounded-full object-cover" />
                    {chat.user.isOnline && <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-zinc-950 rounded-full"></div>}
                  </div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <h3 className={cn("truncate", chat.isUnread ? "font-bold text-white" : "font-medium text-zinc-300")}>{chat.user.name}</h3>
                      <span className={cn("text-[10px]", chat.isUnread ? "text-orange-600 font-bold" : "text-zinc-500")}>{chat.lastMessageTime}</span>
                    </div>
                    <p className={cn("text-sm truncate", chat.isUnread ? "text-white font-semibold" : "text-zinc-500")}>
                      {chat.isTyping ? <span className="text-purple-500 italic">Typing...</span> : chat.lastMessage}
                    </p>
                  </div>
                  {chat.isUnread && <div className="w-2.5 h-2.5 bg-orange-600 rounded-full ml-2"></div>}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <BottomNav />
    </div>
  );
};

const TransactionHistoryModal = ({ onClose }: { onClose: () => void }) => {
  const { user } = useUser();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/user/transactions/${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTransactions(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch transactions:", err);
        setLoading(false);
      });
  }, [user.id]);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-zinc-900 w-full max-w-md rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl flex flex-col max-h-[80vh]"
      >
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-xl font-bold">Transaction History</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="h-6 w-6 text-zinc-400" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <TransactionSkeleton />
          ) : transactions.length > 0 ? (
            transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-4 rounded-2xl bg-zinc-950 border border-zinc-800">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "size-12 rounded-full flex items-center justify-center",
                    tx.amount > 0 ? "bg-green-500/20 text-green-500" : "bg-orange-600/20 text-orange-600"
                  )}>
                    {tx.amount > 0 ? <Zap className="h-6 w-6 fill-current" /> : <Smartphone className="h-6 w-6" />}
                  </div>
                  <div>
                    <p className="font-bold text-sm">{tx.type}</p>
                    <p className="text-xs text-zinc-500">{tx.date}</p>
                    <span className={cn(
                      "inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-widest",
                      tx.status === 'Success' ? "bg-green-500/10 text-green-500" :
                      tx.status === 'Pending' ? "bg-yellow-500/10 text-yellow-500" :
                      "bg-rose-500/10 text-rose-500"
                    )}>
                      {tx.status}
                    </span>
                  </div>
                </div>
                <p className={cn("font-bold text-base", tx.amount > 0 ? "text-green-500" : "text-white")}>
                  {tx.amount > 0 ? '+' : ''} GH₵ {Math.abs(tx.amount).toFixed(2)}
                </p>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-zinc-500">No transactions found.</p>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

const WalletPage = () => {
  const { user } = useUser();
  const [toast, setToast] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleWithdraw = () => {
    setToast("Withdrawal request sent successfully!");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header title="Wallet & Withdraw" rightIcon={Info} />
      
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
        {showHistory && <TransactionHistoryModal onClose={() => setShowHistory(false)} />}
      </AnimatePresence>

      {loading ? (
        <WalletSkeleton />
      ) : (
        <>
          <div className="px-4 pt-8 pb-4">
            <div className="bg-orange-600/10 rounded-xl p-8 border border-orange-600/20 flex flex-col items-center justify-center text-center">
              <p className="text-orange-600 text-sm font-semibold uppercase tracking-wider mb-2">Current Earnings Balance</p>
              <h1 className="text-white tracking-tight text-4xl font-bold leading-tight">GH₵ {user.tokens?.toLocaleString() || '0'}.00</h1>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-4 py-4">
            <button 
              id="btn-withdraw-momo"
              onClick={handleWithdraw}
              className="flex w-full items-center justify-center rounded-xl h-14 px-5 bg-orange-600 text-white text-base font-bold hover:opacity-90 active:scale-[0.98] transition-all"
            >
              <Smartphone className="mr-2 h-5 w-5" />
              <span>Withdraw to MoMo</span>
            </button>
            <p className="text-zinc-500 text-xs text-center">Daily withdrawal limit: GH₵ 5,000.00</p>
          </div>

          <div className="px-4 py-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Transaction History</h3>
              <span 
                onClick={() => setShowHistory(true)}
                className="text-orange-600 text-sm font-medium cursor-pointer"
              >
                View all
              </span>
            </div>
            <div className="space-y-4">
              {MOCK_TRANSACTIONS.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "size-10 rounded-full flex items-center justify-center",
                      tx.amount > 0 ? "bg-green-500/20 text-green-500" : "bg-orange-600/20 text-orange-600"
                    )}>
                      {tx.amount > 0 ? <Zap className="h-5 w-5 fill-current" /> : <Smartphone className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{tx.type}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-zinc-500">{tx.date}</p>
                        <span className={cn(
                          "text-[8px] font-bold uppercase tracking-widest",
                          tx.status === 'Success' ? "text-green-500" :
                          tx.status === 'Pending' ? "text-yellow-500" :
                          "text-rose-500"
                        )}>
                          • {tx.status}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className={cn("font-bold text-base", tx.amount > 0 ? "text-green-500" : "text-white")}>
                    {tx.amount > 0 ? '+' : ''} GH₵ {Math.abs(tx.amount).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      <BottomNav />
    </div>
  );
};

const EditProfileModal = ({ 
  user, 
  onClose, 
  onSave 
}: { 
  user: UserProfile; 
  onClose: () => void; 
  onSave: (updatedUser: UserProfile) => void; 
}) => {
  const [formData, setFormData] = useState<UserProfile>({ ...user });
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? parseInt(value) || 0 : value
    }));
  };

  const handleInterestsChange = (e: ChangeEvent<HTMLInputElement>) => {
    const interests = e.target.value.split(',').map(i => i.trim()).filter(i => i !== '');
    setFormData(prev => ({ ...prev, interests }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch(`/api/user/profile/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        onSave(formData);
        onClose();
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="bg-zinc-900 w-full max-w-md rounded-3xl border border-zinc-800 overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <h2 className="text-xl font-bold">Edit Profile</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="h-6 w-6 text-zinc-400" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Full Name</label>
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors"
              placeholder="Your Name"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Age</label>
              <input 
                type="number" 
                name="age"
                value={formData.age}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors"
                placeholder="Age"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Location</label>
              <input 
                type="text" 
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors"
                placeholder="City, Country"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Bio</label>
            <textarea 
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={3}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors resize-none"
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Interests (comma separated)</label>
            <input 
              type="text" 
              value={formData.interests.join(', ')}
              onChange={handleInterestsChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors"
              placeholder="Gaming, Travel, Music..."
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500 ml-1">Communication Style</label>
            <select 
              name="communication_style"
              value={formData.communication_style || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, communication_style: e.target.value as CommunicationStyle }))}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 focus:border-orange-600 outline-none transition-colors appearance-none"
            >
              <option value="" disabled>Select your style</option>
              {Object.values(CommunicationStyle).map(style => (
                <option key={style} value={style}>{style}</option>
              ))}
            </select>
          </div>
        </form>

        <div className="p-6 border-t border-zinc-800">
          <button 
            type="submit"
            onClick={handleSubmit}
            disabled={isSaving}
            className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-orange-600/20 active:scale-[0.98] disabled:opacity-50"
          >
            {isSaving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, setUser, refreshUser } = useUser();
  const [isUploading, setIsUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    // Fetch latest user data
    setLoading(true);
    fetch(`/api/user/profile/${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (!data.error) setUser(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user.id]);

  const handleSignOut = () => {
    navigate('/');
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleVideoSelect = () => {
    videoInputRef.current?.click();
  };

  const handleRemoveVideo = async () => {
    if (!window.confirm("Are you sure you want to remove your profile video?")) return;
    
    setIsUploading(true);
    try {
      const updatePayload = {
        ...user,
        videoUrl: null,
      };

      const updateRes = await fetch(`/api/user/profile/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatePayload),
      });

      if (updateRes.ok) {
        setUser(updatePayload);
        setToast('Video removed successfully!');
      }
    } catch (error) {
      console.error('Failed to remove video:', error);
      setToast('Failed to remove video.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageToCrop(reader.result as string);
      };
      reader.readAsDataURL(file);
      return;
    }

    // Handle video upload directly
    const isVideo = file.type.startsWith('video/');
    await performUpload(file, isVideo);
  };

  const performUpload = async (file: File | Blob, isVideo = false) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file, isVideo ? 'video.mp4' : 'avatar.jpg');

    try {
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const uploadData = await uploadRes.json();

      if (uploadData.url) {
        const updatePayload = {
          ...user,
          avatarUrl: isVideo ? user.avatarUrl : uploadData.url,
          videoUrl: isVideo ? uploadData.url : user.videoUrl,
        };

        const updateRes = await fetch(`/api/user/profile/${user.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatePayload),
        });

        if (updateRes.ok) {
          setUser(updatePayload);
          setToast(`${isVideo ? 'Video' : 'Photo'} uploaded successfully!`);
        }
      }
    } catch (error) {
      console.error('Upload failed:', error);
      setToast('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
      setImageToCrop(null);
    }
  };

  const handleCropComplete = async (croppedImage: Blob) => {
    await performUpload(croppedImage, false);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header title="Profile Settings" rightIcon={MoreVertical} />
      
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>

      {loading ? (
        <ProfileSkeleton />
      ) : (
        <>
          <div className="mt-8 px-6 flex flex-col items-center">
        <div className="relative">
          <div className="w-28 h-28 rounded-full border-4 border-orange-600 shadow-[0_0_20px_rgba(234,88,12,0.3)] overflow-hidden bg-zinc-900 flex items-center justify-center">
            {isUploading ? (
              <Zap className="h-8 w-8 text-orange-600 animate-pulse" />
            ) : (
              <LazyImage 
                src={user.avatarUrl} 
                alt="User Avatar" 
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <button 
            onClick={handleFileSelect}
            disabled={isUploading}
            className="absolute bottom-0 right-0 bg-orange-600 p-2 rounded-full border-2 border-zinc-950 hover:bg-orange-500 transition-colors disabled:opacity-50"
          >
            <Camera className="h-4 w-4 text-white" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileUpload}
          />
          <input 
            type="file" 
            ref={videoInputRef} 
            className="hidden" 
            accept="video/*"
            onChange={handleFileUpload}
          />
        </div>
        <div className="mt-4 text-center">
          <h2 className="text-2xl font-bold text-white">{user.name}</h2>
          <p className="text-zinc-500 text-sm">@{user.name.toLowerCase().replace(/\s/g, '_')}</p>
        </div>
        
        {user.videoUrl ? (
          <div className="mt-6 w-full max-w-xs aspect-video rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900 relative group">
            <LazyVideo 
              src={user.videoUrl} 
              className="w-full h-full object-cover"
              controls
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <div className="bg-black/50 backdrop-blur-md px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-white">
                Profile Video
              </div>
              <button 
                onClick={handleRemoveVideo}
                className="bg-red-500/80 backdrop-blur-md p-1.5 rounded-full text-white hover:bg-red-500 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <button 
            onClick={handleVideoSelect}
            disabled={isUploading}
            className="mt-6 w-full max-w-xs aspect-video rounded-2xl border-2 border-dashed border-zinc-800 bg-zinc-900/50 flex flex-col items-center justify-center gap-2 hover:border-orange-600/50 transition-colors group disabled:opacity-50"
          >
            <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Video className="h-5 w-5 text-zinc-500" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Add Profile Video</span>
          </button>
        )}

        <div className="flex gap-3 mt-6 w-full">
          <button 
            onClick={() => setShowEditModal(true)}
            className="flex-1 py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-xl transition-all border border-zinc-800"
          >
            Edit Profile
          </button>
          <button 
            onClick={() => setShowQRModal(true)}
            className="w-14 h-14 bg-zinc-900 hover:bg-zinc-800 text-orange-600 rounded-xl flex items-center justify-center border border-zinc-800 transition-all"
          >
            <QrCode className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-8 w-full grid grid-cols-2 gap-4">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center gap-2 relative overflow-hidden group">
            <div className="absolute inset-0 bg-orange-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Token Balance</span>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-orange-600 fill-current" />
              <span className="text-xl font-bold">{user.tokens || 0}</span>
            </div>
          </div>
          {!user.isPremium && (
            <button 
              onClick={() => setToast("VIP subscription coming soon!")}
              className="bg-gradient-to-br from-orange-600 to-orange-500 border border-orange-400/20 rounded-2xl p-4 flex flex-col items-center justify-center gap-1 shadow-lg shadow-orange-600/20 active:scale-95 transition-all"
            >
              <Crown className="h-5 w-5 text-white fill-current" />
              <span className="text-[10px] font-black uppercase tracking-tighter text-white">Become VIP</span>
            </button>
          )}
          {user.isPremium && (
            <div className="bg-zinc-900/50 border border-emerald-500/30 rounded-2xl p-4 flex flex-col items-center justify-center gap-1">
              <Crown className="h-5 w-5 text-emerald-500 fill-current" />
              <span className="text-[10px] font-black uppercase tracking-tighter text-emerald-500">VIP Member</span>
            </div>
          )}
        </div>

        <div className="mt-8 w-full space-y-6">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-1">My QR Code</h3>
            <div 
              onClick={() => setShowQRModal(true)}
              className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center gap-4 cursor-pointer hover:bg-zinc-900 transition-all group"
            >
              <div className="bg-white p-3 rounded-2xl shadow-lg group-hover:scale-105 transition-transform">
                <QRCodeCanvas 
                  value={`diamondhookup:user:${user.id}`} 
                  size={100}
                  level="M"
                />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-white">Tap to expand</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold mt-1">Share your profile instantly</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-1">About Me</h3>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4">
              <p className="text-zinc-200 text-sm leading-relaxed">
                {user.bio || "No bio added yet. Tell people about yourself!"}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 px-1">Interests</h3>
            <div className="flex flex-wrap gap-2">
              {user.interests && user.interests.length > 0 ? (
                user.interests.map((interest, idx) => (
                  <span 
                    key={idx}
                    className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-full text-xs font-medium text-zinc-300"
                  >
                    {interest}
                  </span>
                ))
              ) : (
                <p className="text-zinc-500 text-xs px-1 italic">No interests added yet.</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Age</span>
              <span className="text-lg font-bold">{user.age}</span>
            </div>
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Location</span>
              <span className="text-sm font-bold text-center line-clamp-1">{user.location}</span>
            </div>
          </div>

          {user.communication_style && (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Communication Style</span>
              <div className="flex items-center gap-2 text-blue-400">
                <MessageSquare className="h-4 w-4" />
                <span className="text-sm font-bold">{user.communication_style}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {showEditModal && (
          <EditProfileModal 
            user={user} 
            onClose={() => setShowEditModal(false)} 
            onSave={(updatedUser) => {
              setUser(updatedUser);
              setToast("Profile updated successfully!");
            }}
          />
        )}
        {showQRModal && (
          <MyQRCodeModal 
            user={user} 
            onClose={() => setShowQRModal(false)} 
          />
        )}
        {imageToCrop && (
          <ImageCropper
            image={imageToCrop}
            onCropComplete={handleCropComplete}
            onCancel={() => setImageToCrop(null)}
          />
        )}
      </AnimatePresence>

      <div className="mt-10 px-6">
        <div className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800">
          <h3 className="text-white font-semibold mb-4 text-center">Share Profile</h3>
          <div className="flex justify-center gap-8">
            <button className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 bg-[#25D366] flex items-center justify-center rounded-full shadow-lg group-active:scale-95 transition-transform">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs text-zinc-500">WhatsApp</span>
            </button>
            <button className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 bg-[#1877F2] flex items-center justify-center rounded-full shadow-lg group-active:scale-95 transition-transform">
                <UsersIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs text-zinc-500">Facebook</span>
            </button>
          </div>
        </div>
      </div>

      <nav className="mt-10 px-6 space-y-2">
        <h3 className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-4 px-1">General Settings</h3>
        {[
          { icon: Bell, label: 'Notifications', color: 'text-orange-500', bg: 'bg-orange-500/10', action: () => {
            showLocalNotification('Test Notification', 'This is how a match or message notification will look!');
          }},
          { icon: ShieldCheck, label: 'Privacy & Security', color: 'text-green-500', bg: 'bg-green-500/10' },
          { icon: User, label: 'Account Settings', color: 'text-purple-500', bg: 'bg-purple-500/10' },
        ].map((item) => (
          <button 
            key={item.label} 
            onClick={item.action}
            className="w-full flex items-center justify-between p-4 bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors border border-transparent hover:border-zinc-800"
          >
            <div className="flex items-center gap-4">
              <div className={cn("w-10 h-10 rounded-full flex items-center justify-center", item.bg, item.color)}>
                <item.icon className="h-5 w-5" />
              </div>
              <span className="font-medium">{item.label}</span>
            </div>
            <ChevronRight className="h-5 w-5 text-zinc-600" />
          </button>
        ))}
      </nav>

      <div className="px-6 mt-6">
        <button 
          id="btn-sign-out"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 p-4 text-red-500 font-semibold hover:bg-red-500/10 rounded-xl transition-colors"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
      </>
      )}
      <BottomNav />
    </div>
  );
};

const ProductUploadModal = ({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) => {
  const { user } = useUser();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !price || !description || !image) {
      setError("Please fill all fields and select an image");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Upload Image
      const formData = new FormData();
      formData.append('file', image);
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      
      if (!uploadRes.ok) throw new Error(uploadData.error || "Image upload failed");

      // 2. Create Product
      const productRes = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name,
          price: parseFloat(price),
          description,
          imageUrl: uploadData.url
        })
      });
      const productData = await productRes.json();

      if (!productRes.ok) throw new Error(productData.error || "Product creation failed");

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-md bg-zinc-900 rounded-3xl border border-zinc-800 p-6 overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-black">Sell Product</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div 
            onClick={() => document.getElementById('product-image')?.click()}
            className="aspect-video bg-zinc-800 rounded-2xl border-2 border-dashed border-zinc-700 flex flex-col items-center justify-center cursor-pointer hover:border-orange-600/50 transition-colors overflow-hidden"
          >
            {preview ? (
              <LazyImage src={preview} className="w-full h-full object-cover" alt="Preview" />
            ) : (
              <>
                <Camera className="h-8 w-8 text-zinc-500 mb-2" />
                <p className="text-xs text-zinc-500 font-bold uppercase tracking-widest">Add Product Photo</p>
              </>
            )}
            <input 
              id="product-image" 
              type="file" 
              accept="image/*" 
              className="hidden" 
              onChange={handleImageChange}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Product Name</label>
            <input 
              type="text" 
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Premium Diamond Pack"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-600 transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Price (GH₵)</label>
              <input 
                type="number" 
                value={price}
                onChange={e => setPrice(e.target.value)}
                placeholder="0.00"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-600 transition-colors"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Category</label>
              <select className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-600 transition-colors appearance-none">
                <option>Services</option>
                <option>Gifts</option>
                <option>Premium</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Description</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Tell buyers more about what you're selling..."
              rows={3}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange-600 transition-colors resize-none"
            />
          </div>

          {error && (
            <p className="text-red-500 text-[10px] font-bold uppercase text-center">{error}</p>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-orange-600 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-orange-500 active:scale-95 transition-all shadow-xl shadow-orange-600/20 disabled:opacity-50"
          >
            {loading ? "Uploading..." : "List Product"}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const ShopPage = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');

  const fetchProducts = () => {
    setLoading(true);
    const url = activeTab === 'all' ? '/api/products' : `/api/user/products/${user.id}`;
    fetch(url)
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch products:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, [activeTab]);

  const handleBuy = (product: Product) => {
    navigate('/checkout', { state: { product } });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header 
        title="Vibrant Shop" 
        rightIcon={Plus} 
        onRightClick={() => setShowUpload(true)}
      />
      
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
        {showUpload && (
          <ProductUploadModal 
            onClose={() => setShowUpload(false)} 
            onSuccess={() => {
              setToast("Product listed successfully!");
              fetchProducts();
            }}
          />
        )}
      </AnimatePresence>

      <div className="px-4 pt-6">
        <div className="bg-gradient-to-br from-orange-600 to-amber-500 rounded-2xl p-6 mb-8 relative overflow-hidden shadow-2xl shadow-orange-600/20">
          <div className="relative z-10">
            <h2 className="text-2xl font-black mb-1">Premium Store</h2>
            <p className="text-white/80 text-sm font-medium max-w-[200px]">Boost your profile and get more matches instantly.</p>
          </div>
          <Zap className="absolute -right-4 -bottom-4 h-32 w-32 text-white/10 rotate-12" />
        </div>

        <div className="flex items-center gap-2 mb-6 bg-zinc-900/50 p-1 rounded-2xl border border-zinc-800">
          <button 
            onClick={() => setActiveTab('all')}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'all' ? "bg-orange-600 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            Marketplace
          </button>
          <button 
            onClick={() => setActiveTab('my')}
            className={cn(
              "flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
              activeTab === 'my' ? "bg-orange-600 text-white shadow-lg" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            My Listings
          </button>
        </div>
        
        {loading ? (
          <ShopSkeleton />
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {products.length > 0 ? products.map((product) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden flex flex-col group hover:border-orange-600/50 transition-all"
              >
                <div className="aspect-square relative overflow-hidden">
                  <LazyImage 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-black text-orange-500 border border-orange-500/30">
                    GH₵ {product.price.toFixed(2)}
                  </div>
                  {product.sellerAvatar && (
                    <div className="absolute bottom-2 left-2 flex items-center gap-1.5 bg-black/40 backdrop-blur-md p-1 rounded-full pr-3 border border-white/10">
                      <LazyImage src={product.sellerAvatar} className="size-5 rounded-full object-cover" alt="" />
                      <span className="text-[8px] font-bold text-white/80 truncate max-w-[60px]">{product.sellerName}</span>
                    </div>
                  )}
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <h4 className="font-bold text-sm line-clamp-1 mb-1">{product.name}</h4>
                  <p className="text-[10px] text-zinc-500 line-clamp-2 mb-3 flex-1 leading-relaxed">{product.description}</p>
                  <button 
                    onClick={() => handleBuy(product)}
                    className="w-full bg-orange-600 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-orange-500 active:scale-95 transition-all shadow-lg shadow-orange-600/10"
                  >
                    Buy Now
                  </button>
                </div>
              </motion.div>
            )) : (
              <div className="col-span-2 py-20 text-center">
                <ShoppingBag className="h-12 w-12 text-zinc-800 mx-auto mb-4" />
                <p className="text-zinc-500 font-bold uppercase tracking-widest text-xs">No products found</p>
                {activeTab === 'my' && (
                  <button 
                    onClick={() => setShowUpload(true)}
                    className="mt-4 text-orange-600 text-xs font-black uppercase tracking-widest"
                  >
                    List your first product
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

const BookingPage = () => {
  const [selectedDay, setSelectedDay] = useState(5);

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header title="Bookings" rightIcon={Calendar} />
      
      <div className="p-4 space-y-6">
        <section className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
          <div className="flex items-center justify-between mb-4">
            <ChevronLeft className="text-orange-600 cursor-pointer" />
            <p className="text-base font-bold">October 2023</p>
            <ChevronRight className="text-orange-600 cursor-pointer" />
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <p key={`${d}-${i}`} className="text-zinc-500 text-[13px] font-bold h-10 flex items-center justify-center">{d}</p>
            ))}
            {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
              <button 
                key={day} 
                onClick={() => setSelectedDay(day)}
                className={cn(
                  "h-10 w-full flex items-center justify-center rounded-lg text-sm font-medium transition-colors",
                  day === selectedDay ? "bg-orange-600 text-white font-bold" : "hover:bg-orange-600/10"
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Upcoming Bookings</h3>
            <span className="text-orange-600 text-sm font-semibold cursor-pointer">View all</span>
          </div>
          <div className="space-y-3">
            {MOCK_BOOKINGS.map((booking) => (
              <div key={booking.id} className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl hover:shadow-md transition-shadow cursor-pointer">
                <LazyImage src={booking.user.avatarUrl} alt={booking.user.name} className="size-12 rounded-full object-cover" />
                <div className="flex-1">
                  <p className="font-semibold">{booking.user.name}</p>
                  <p className="text-zinc-500 text-sm">{booking.service}</p>
                </div>
                <div className="text-right">
                  <p className="text-orange-600 font-bold">{booking.time}</p>
                  <p className="text-zinc-500 text-xs">{booking.date}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <BottomNav />
    </div>
  );
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  const product = location.state?.product as Product | undefined;
  
  const [toast, setToast] = useState<string | null>(null);
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [paymentMethod, setPaymentMethod] = useState<'momo' | 'visa'>('momo');
  const [momoNumber, setMomoNumber] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvc: '' });

  useEffect(() => {
    // Fetch user's phone number for quick pay
    fetch('/api/user/profile/1')
      .then(res => res.json())
      .then(data => {
        if (data.phoneNumber) setMomoNumber(data.phoneNumber);
      })
      .catch(err => console.error("Failed to fetch profile:", err));
  }, []);

  const handlePay = async () => {
    if (paymentMethod === 'momo' && (!momoNumber || momoNumber.length < 10)) {
      setToast("Please enter a valid MoMo number");
      return;
    }
    if (paymentMethod === 'visa' && (!cardDetails.number || cardDetails.number.length < 16)) {
      setToast("Please enter valid card details");
      return;
    }

    setStep('processing');
    
    try {
      const res = await fetch('/api/payments/momo/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          phoneNumber: momoNumber,
          provider: 'MTN', // Hardcoded for demo
          amount: total,
          type: product ? 'product_purchase' : 'token_purchase',
          targetUserId: product?.userId || null
        })
      });

      const data = await res.json();

      if (data.success) {
        // Simulate OTP entry in UI
        for (let i = 0; i < 6; i++) {
          await new Promise(resolve => setTimeout(resolve, 500));
          setOtp(prev => {
            const next = [...prev];
            next[i] = '•';
            return next;
          });
        }

        // Simulate verification after a delay
        setTimeout(async () => {
          const verifyRes = await fetch('/api/payments/momo/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transactionId: data.transactionId })
          });
          const verifyData = await verifyRes.json();
          
          if (verifyData.success) {
            setStep('success');
            setToast("Payment successful!");
            const nextPath = '/wallet';
            setTimeout(() => navigate(nextPath), 2000);
          } else {
            setStep('details');
            setToast("Payment verification failed.");
          }
        }, 1000);
      } else {
        setStep('details');
        setToast(data.error || "Payment initiation failed.");
      }
    } catch (error) {
      console.error('Payment error:', error);
      setStep('details');
      setToast("Something went wrong. Please try again.");
    }
  };

  const subtotal = product ? product.price : 450;
  const fee = subtotal * 0.02;
  const total = subtotal + fee;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      <Header title="Secure Checkout" showBack rightIcon={Lock} />
      
      <AnimatePresence>
        {toast && <Toast message={toast} onClose={() => setToast(null)} />}
      </AnimatePresence>

      <div className="flex-1 p-6 space-y-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {step === 'details' && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Order Summary */}
              <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 shadow-xl">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-4">Order Summary</h3>
                <div className="flex items-center gap-4 mb-6">
                  <div className="size-16 bg-zinc-800 rounded-2xl overflow-hidden border border-zinc-700">
                    {product ? (
                      <LazyImage src={product.imageUrl} className="w-full h-full object-cover" alt="" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Zap className="h-8 w-8 text-orange-600" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{product ? product.name : 'Premium Tokens'}</h4>
                    <p className="text-zinc-500 text-xs">{product ? 'Physical Product' : 'Digital Service'}</p>
                  </div>
                </div>
                
                <div className="space-y-3 pt-4 border-t border-zinc-800">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Subtotal</span>
                    <span className="font-bold">GH₵ {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Service Fee (2%)</span>
                    <span className="font-bold">GH₵ {fee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg pt-3 border-t border-zinc-800">
                    <span className="font-black uppercase tracking-widest text-xs mt-1">Total</span>
                    <span className="font-black text-orange-500">GH₵ {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Payment Method</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    id="btn-select-momo"
                    onClick={() => setPaymentMethod('momo')}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                      paymentMethod === 'momo' ? "bg-orange-600/10 border-orange-600" : "bg-zinc-900 border-zinc-800 opacity-50"
                    )}
                  >
                    <Smartphone className={cn("h-6 w-6", paymentMethod === 'momo' ? "text-orange-600" : "text-zinc-500")} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Mobile Money</span>
                  </button>
                  <button 
                    id="btn-select-visa"
                    onClick={() => setPaymentMethod('visa')}
                    className={cn(
                      "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                      paymentMethod === 'visa' ? "bg-orange-600/10 border-orange-600" : "bg-zinc-900 border-zinc-800 opacity-50"
                    )}
                  >
                    <CreditCard className={cn("h-6 w-6", paymentMethod === 'visa' ? "text-orange-600" : "text-zinc-500")} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Card / Visa</span>
                  </button>
                </div>

                {paymentMethod === 'momo' ? (
                  <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">MoMo Number</label>
                      <input 
                        id="input-momo-number"
                        type="tel" 
                        value={momoNumber}
                        onChange={e => setMomoNumber(e.target.value)}
                        placeholder="024 XXX XXXX"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-4 text-lg font-bold focus:outline-none focus:border-orange-600 transition-colors"
                      />
                    </div>
                    <div className="flex items-center gap-2 px-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                      <p className="text-[10px] text-zinc-500 font-medium">Your payment is secured with end-to-end encryption.</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 space-y-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Card Number</label>
                      <input 
                        id="input-card-number"
                        type="text" 
                        placeholder="XXXX XXXX XXXX XXXX"
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-4 text-lg font-bold focus:outline-none focus:border-orange-600 transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Expiry</label>
                        <input 
                          id="input-card-expiry"
                          type="text" 
                          placeholder="MM/YY"
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-4 text-lg font-bold focus:outline-none focus:border-orange-600 transition-colors"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">CVC</label>
                        <input 
                          id="input-card-cvc"
                          type="text" 
                          placeholder="XXX"
                          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-4 text-lg font-bold focus:outline-none focus:border-orange-600 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <section className="bg-orange-600/10 border border-orange-600/20 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="text-orange-600 h-5 w-5" />
                  <h3 className="text-md font-bold">Two-Factor Authentication</h3>
                </div>
                <p className="text-sm text-zinc-400 mb-4">
                  We've sent a 6-digit code to your phone ending in <b>*4289</b>.
                </p>
                <div className="flex gap-2 justify-between mb-4">
                  {[0, 1, 2, 3, 4, 5].map(i => (
                    <input 
                      key={i} 
                      id={`otp-${i}`}
                      className="w-12 h-14 text-center text-xl font-bold rounded-lg border-2 border-zinc-800 bg-zinc-950 focus:border-orange-600 outline-none" 
                      maxLength={1} 
                      placeholder="•" 
                      value={otp[i]}
                      onChange={(e) => {
                        const val = e.target.value;
                        const newOtp = [...otp];
                        newOtp[i] = val;
                        setOtp(newOtp);
                        if (val && i < 5) {
                          document.getElementById(`otp-${i + 1}`)?.focus();
                        }
                      }}
                    />
                  ))}
                </div>
                <button className="text-orange-600 text-sm font-semibold hover:underline">Resend code in 45s</button>
              </section>

              <div className="grid grid-cols-3 gap-4 py-4 border-t border-zinc-900">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <p className="text-[8px] uppercase font-bold text-zinc-500">Fraud Protected</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Lock className="h-5 w-5 text-emerald-500" />
                  <p className="text-[8px] uppercase font-bold text-zinc-500">SSL Encrypted</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <p className="text-[8px] uppercase font-bold text-zinc-500">Verified Seller</p>
                </div>
              </div>
            </motion.div>
          )}

          {step === 'processing' && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="flex flex-col items-center justify-center py-20 text-center space-y-6"
            >
              <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-24 h-24 rounded-full border-4 border-orange-600/20 border-t-orange-600"
                />
                <Smartphone className="absolute inset-0 m-auto h-10 w-10 text-orange-600 animate-pulse" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2">Processing Payment</h3>
                <p className="text-zinc-500 max-w-xs mx-auto">
                  {paymentMethod === 'momo' 
                    ? "Please check your phone for the MoMo prompt and enter your PIN to authorize."
                    : "Verifying your card details with your bank. This may take a moment."}
                </p>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center space-y-6"
            >
              <div className="w-24 h-24 rounded-full bg-emerald-500 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                <ShieldCheck className="h-12 w-12 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 text-emerald-500">Payment Successful!</h3>
                <p className="text-zinc-500">Your order has been confirmed. Redirecting you to your dashboard...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {step === 'details' && (
        <div className="p-6 bg-zinc-950 border-t border-zinc-900">
          <button 
            id="btn-pay-now"
            onClick={handlePay}
            disabled={paymentMethod === 'momo' && !momoNumber}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black uppercase tracking-[0.2em] py-5 rounded-2xl shadow-xl shadow-orange-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
          >
            <Lock className="h-5 w-5" />
            Pay Now
          </button>
          <p className="text-center text-[10px] text-zinc-600 mt-4 uppercase tracking-widest font-bold">
            Secure 256-bit SSL Encrypted Payment
          </p>
        </div>
      )}
    </div>
  );
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'finance' | 'users'>('finance');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'reported' | 'banned'>('all');
  const [users, setUsers] = useState<UserProfile[]>(MOCK_PROFILES);
  const [banningUser, setBanningUser] = useState<UserProfile | null>(null);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error' } | null>(null);

  const handleBanUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'banned', isOnline: false } : u));
    setBanningUser(null);
    setToast({ message: "User has been banned successfully", type: 'success' });
  };

  const handleUnbanUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'active' } : u));
    setToast({ message: "User access restored", type: 'success' });
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase());
    if (statusFilter === 'all') return matchesSearch;
    return matchesSearch && user.status === statusFilter;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24">
      <Header title="Admin Control" rightIcon={Settings} />
      
      {/* Tabs */}
      <div className="flex border-b border-zinc-900">
        <button 
          onClick={() => setActiveTab('finance')}
          className={cn(
            "flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all",
            activeTab === 'finance' ? "text-orange-600 border-b-2 border-orange-600" : "text-zinc-500"
          )}
        >
          Finance
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={cn(
            "flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-all",
            activeTab === 'users' ? "text-orange-600 border-b-2 border-orange-600" : "text-zinc-500"
          )}
        >
          Users
        </button>
      </div>

      <div className="p-6 space-y-8">
        {activeTab === 'finance' ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl">
                <div className="flex items-center gap-2 mb-2 text-zinc-500">
                  <DollarSign className="h-4 w-4" />
                  <p className="text-[10px] uppercase font-bold tracking-wider">Total Revenue</p>
                </div>
                <p className="text-3xl font-black">GH₵ 84.2k</p>
                <div className="flex items-center gap-1 mt-2 text-emerald-500 text-xs font-bold">
                  <TrendingUp className="h-3 w-3" />
                  <span>+12.5%</span>
                </div>
              </div>
              <div className="p-5 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-xl">
                <div className="flex items-center gap-2 mb-2 text-orange-600">
                  <Percent className="h-4 w-4" />
                  <p className="text-[10px] uppercase font-bold tracking-wider">Platform Fees (2%)</p>
                </div>
                <p className="text-3xl font-black text-orange-600">GH₵ 1.6k</p>
                <div className="flex items-center gap-1 mt-2 text-orange-600/60 text-xs font-bold">
                  <TrendingUp className="h-3 w-3" />
                  <span>+8.2%</span>
                </div>
              </div>
            </div>

            {/* Fee Trends Chart Simulation */}
            <section>
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 mb-4">Fee Collection Trends</h3>
              <div className="h-40 bg-zinc-900 rounded-2xl border border-zinc-800 p-4 flex items-end justify-between gap-2">
                {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2">
                    <motion.div 
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      className="w-full bg-gradient-to-t from-orange-600/20 to-orange-600 rounded-t-lg"
                    />
                    <span className="text-[8px] text-zinc-600 font-bold">Day {i+1}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Transactions */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Recent Transactions</h3>
                <button className="text-xs text-orange-600 font-bold hover:underline">View All</button>
              </div>
              <div className="space-y-3">
                {MOCK_TRANSACTIONS.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 bg-zinc-900 rounded-xl border border-zinc-800">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        tx.amount > 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-orange-600/10 text-orange-600"
                      )}>
                        {tx.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="text-sm font-bold">{tx.type}</p>
                        <p className="text-[10px] text-zinc-500">{tx.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn("text-sm font-black", tx.amount > 0 ? "text-emerald-500" : "text-white")}>
                        {tx.amount > 0 ? '+' : ''}GH₵ {Math.abs(tx.amount).toFixed(2)}
                      </p>
                      <p className="text-[8px] text-orange-600 font-bold">Fee: GH₵ {(Math.abs(tx.amount) * 0.02).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Search & Filter */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input 
                  type="text"
                  placeholder="Search users by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-12 pr-4 py-3 text-sm outline-none focus:border-orange-600 transition-colors"
                />
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {['all', 'active', 'reported', 'banned'].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status as any)}
                    className={cn(
                      "px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest border transition-all whitespace-nowrap",
                      statusFilter === status 
                        ? "bg-orange-600 border-orange-600 text-white" 
                        : "bg-zinc-900 border-zinc-800 text-zinc-500"
                    )}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* User List */}
            <div className="space-y-3">
              {filteredUsers.map(user => (
                <div key={user.id} className="bg-zinc-900 rounded-2xl border border-zinc-800 p-4 flex items-center gap-4">
                  <div className="relative">
                    <LazyImage src={user.avatarUrl} alt={user.name} className="h-14 w-14 rounded-full object-cover border-2 border-zinc-800" />
                    {user.isOnline && <div className="absolute bottom-0 right-0 h-4 w-4 bg-emerald-500 border-4 border-zinc-900 rounded-full" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-bold">{user.name}</p>
                      {user.status === 'reported' && <span className="text-[8px] bg-red-500/20 text-red-500 px-1.5 py-0.5 rounded font-bold uppercase">Reported</span>}
                      {user.status === 'banned' && <span className="text-[8px] bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded font-bold uppercase">Banned</span>}
                    </div>
                    <p className="text-xs text-zinc-500">{user.location}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2.5 bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-colors">
                      <Settings className="h-4 w-4" />
                    </button>
                    {user.status === 'banned' ? (
                      <button 
                        onClick={() => handleUnbanUser(user.id)}
                        className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition-colors"
                        title="Unban User"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    ) : (
                      <button 
                        onClick={() => setBanningUser(user)}
                        className="p-2.5 rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                        title="Ban User"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              {filteredUsers.length === 0 && (
                <div className="text-center py-12">
                  <User className="h-12 w-12 text-zinc-800 mx-auto mb-4" />
                  <p className="text-zinc-500 font-medium">No users found matching your criteria.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>
      <BottomNav />

      {/* Ban Confirmation Modal */}
      <AnimatePresence>
        {banningUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setBanningUser(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                  <ShieldCheck className="h-10 w-10 text-red-500" />
                </div>
                <h3 className="text-2xl font-black tracking-tighter mb-2">Ban User?</h3>
                <p className="text-zinc-500 text-sm mb-8">
                  Are you sure you want to ban <span className="text-white font-bold">{banningUser.name}</span>? 
                  This will immediately disable their account and revoke all access.
                </p>
                <div className="flex flex-col w-full gap-3">
                  <button 
                    onClick={() => handleBanUser(banningUser.id)}
                    className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all"
                  >
                    Confirm Ban
                  </button>
                  <button 
                    onClick={() => setBanningUser(null)}
                    className="w-full py-4 bg-zinc-800 hover:bg-zinc-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <Toast 
            message={toast.message} 
            type={toast.type} 
            onClose={() => setToast(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

const RadarPage = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [foundCount, setFoundCount] = useState(0);
  const [nearbyUsers, setNearbyUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    const fetchNearby = async () => {
      try {
        const res = await fetch('/api/admin/users');
        const data = await res.json();
        if (Array.isArray(data)) {
          setNearbyUsers(data.slice(0, 5));
          setFoundCount(data.length);
        }
      } catch (error) {
        console.error('Failed to fetch nearby users:', error);
      }
    };
    fetchNearby();
  }, []);

  const handleRefresh = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setFoundCount(Math.floor(Math.random() * 20) + 5);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-24 overflow-hidden">
      <Header title="Nearby Pulse" showBack={true} rightIcon={Settings} onRightClick={() => {}} />
      
      <div className="relative flex-1 flex flex-col items-center justify-center min-h-[500px] py-10">
        {/* Radar Background Rings */}
        {[100, 200, 300, 450].map((size) => (
          <div 
            key={size}
            className={cn(
              "absolute border border-orange-600/20 rounded-full transition-all duration-1000",
              isScanning && "border-orange-600/50 scale-110"
            )}
            style={{ width: size, height: size }}
          />
        ))}
        
        {/* Scanning Beam */}
        {isScanning && (
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute w-[450px] h-[450px] rounded-full bg-gradient-to-tr from-orange-600/20 to-transparent pointer-events-none"
          />
        )}

        {/* Central User */}
        <div className="relative z-10">
          <div className="size-20 rounded-full border-4 border-orange-600 p-1 bg-zinc-950 overflow-hidden">
            <LazyImage className="w-full h-full object-cover rounded-full" src="https://picsum.photos/seed/me/200" alt="Me" />
          </div>
          <div className="absolute -bottom-1 -right-1 size-6 bg-orange-600 rounded-full border-4 border-zinc-950 flex items-center justify-center">
            <Zap className="h-3 w-3 text-white fill-current" />
          </div>
        </div>

        {/* Nearby Users */}
        {!isScanning && nearbyUsers.map((p, i) => (
          <motion.div 
            key={p.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.2 }}
            className="absolute"
            style={{ 
              top: `${20 + (i % 3) * 25}%`, 
              left: i % 2 === 0 ? '15%' : 'auto',
              right: i % 2 !== 0 ? '15%' : 'auto'
            }}
          >
            <div className="relative group">
              <div className="size-14 rounded-full border-2 border-orange-600/40 p-0.5 bg-zinc-950 overflow-hidden cursor-pointer hover:border-orange-600 transition-colors">
                <LazyImage className="w-full h-full object-cover rounded-full" src={p.avatarUrl} alt={p.name} />
              </div>
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-900 text-white text-[10px] px-2 py-1 rounded-full whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {p.distance || 'Nearby'}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col px-6 text-center space-y-4">
        <div className="space-y-1">
          <h3 className="text-2xl font-bold">{isScanning ? 'Scanning...' : 'Scanning Area...'}</h3>
          <p className="text-zinc-500 text-sm">Found {foundCount} people within 5 miles of you.</p>
        </div>
        <div className="flex justify-center gap-3">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-600/10 text-orange-600 text-xs font-semibold">
            <span className={cn("size-2 bg-orange-600 rounded-full mr-2", !isScanning && "animate-pulse")}></span>
            {isScanning ? 'Searching...' : 'Live Now'}
          </span>
        </div>
        <button 
          id="btn-radar-refresh"
          onClick={handleRefresh}
          disabled={isScanning}
          className="w-full bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-600/20 transition-all flex items-center justify-center gap-2"
        >
          <RotateCcw className={cn("h-5 w-5", isScanning && "animate-spin")} />
          {isScanning ? 'Scanning...' : 'Refresh Results'}
        </button>
      </div>
      <BottomNav />
    </div>
  );
};

// --- Main App ---

const VideoCallPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: currentUser } = useUser();
  const { chatId, user, isInitiator, offer: incomingOffer } = location.state || {};
  
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callTime, setCallTime] = useState(0);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!chatId) {
      navigate('/messages');
      return;
    }

    const timer = setInterval(() => setCallTime(prev => prev + 1), 1000);
    
    // Initialize Socket
    const socket = io();
    socketRef.current = socket;
    socket.emit('join_chat', chatId);

    // Initialize WebRTC
    const startCall = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStreamRef.current = stream;
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        });
        peerConnectionRef.current = pc;

        stream.getTracks().forEach(track => pc.addTrack(track, stream));

        pc.onicecandidate = (event) => {
          if (event.candidate) {
            socket.emit('ice_candidate', { chatId, candidate: event.candidate });
          }
        };

        pc.ontrack = (event) => {
          if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = event.streams[0];
            setStatus('connected');
          }
        };

        if (isInitiator) {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('call_user', { chatId, offer, user: currentUser }); // Send my info
        } else if (incomingOffer) {
          await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit('answer_call', { chatId, answer });
        }

        socket.on('call_accepted', async (data: { answer: RTCSessionDescriptionInit }) => {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        });

        socket.on('ice_candidate', async (data: { candidate: RTCIceCandidateInit }) => {
          try {
            await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
          } catch (e) {
            console.error('Error adding ice candidate', e);
          }
        });

        socket.on('call_ended', () => {
          endCall();
        });

      } catch (err) {
        console.error('Failed to get media devices:', err);
        navigate('/messages');
      }
    };

    startCall();

    return () => {
      clearInterval(timer);
      endCall();
      socket.disconnect();
    };
  }, [chatId]);

  const endCall = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }
    if (socketRef.current) {
      socketRef.current.emit('end_call', { chatId });
    }
    setStatus('ended');
    navigate('/messages');
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = isMuted;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(track => {
        track.enabled = isVideoOff;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[200] bg-zinc-950 flex flex-col overflow-hidden">
      {/* Remote Video (Full Screen) */}
      <div className="absolute inset-0 bg-zinc-900">
        <video 
          ref={remoteVideoRef}
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        {status === 'connecting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/80 backdrop-blur-md">
            <div className="size-32 rounded-full bg-zinc-800 flex items-center justify-center mb-6 animate-pulse border-2 border-orange-600/30">
              <LazyImage src={user?.avatarUrl} className="size-28 rounded-full object-cover" alt="" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Calling {user?.name}...</h3>
            <p className="text-zinc-500 text-sm">Secure end-to-end encrypted connection</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 pointer-events-none" />
      </div>

      {/* Local Video (Picture-in-Picture) */}
      <div className="absolute top-20 right-6 w-32 h-44 rounded-2xl border-2 border-white/20 overflow-hidden shadow-2xl bg-zinc-800 z-10">
        <video 
          ref={localVideoRef}
          autoPlay 
          muted 
          playsInline 
          className={cn("w-full h-full object-cover", isVideoOff && "hidden")}
        />
        {isVideoOff && (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800">
            <User className="h-8 w-8 text-zinc-600" />
          </div>
        )}
        <div className="absolute bottom-2 left-2 bg-black/40 backdrop-blur-md px-2 py-0.5 rounded text-[8px] font-bold uppercase text-white border border-white/10">
          You
        </div>
      </div>

      {/* Header Info */}
      <div className="absolute top-0 left-0 right-0 p-6 flex items-center justify-between z-10">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            {user?.name}
            {status === 'connected' && <div className="size-2 bg-emerald-500 rounded-full animate-pulse" />}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <ShieldCheck className="h-3 w-3 text-emerald-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500/80">Secure Connection</span>
          </div>
        </div>
        <div className="text-white font-mono text-sm bg-black/40 px-4 py-1.5 rounded-full backdrop-blur-xl border border-white/10 shadow-xl">
          {formatTime(callTime)}
        </div>
      </div>

      {/* Controls */}
      <div className="absolute bottom-12 left-0 right-0 px-8 flex items-center justify-center gap-6 z-10">
        <button 
          onClick={toggleMute}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-xl transition-all active:scale-90 border",
            isMuted ? "bg-red-600 border-red-500 text-white" : "bg-white/10 text-white border-white/20 hover:bg-white/20"
          )}
        >
          {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
        </button>
        
        <button 
          onClick={endCall}
          className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white shadow-[0_0_30px_rgba(220,38,38,0.4)] active:scale-90 transition-all hover:bg-red-500"
        >
          <PhoneOff className="h-8 w-8" />
        </button>

        <button 
          onClick={toggleVideo}
          className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-xl transition-all active:scale-90 border",
            isVideoOff ? "bg-red-600 border-red-500 text-white" : "bg-white/10 text-white border-white/20 hover:bg-white/20"
          )}
        >
          {isVideoOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
        </button>
      </div>
    </div>
  );
};

const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('This browser does not support notifications.');
    return;
  }

  if (Notification.permission === 'granted') {
    return;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      console.log('Notification permission granted.');
    }
  }
};

const showLocalNotification = (title: string, body: string, url: string = '/') => {
  if (Notification.permission === 'granted') {
    const notification = new Notification(title, {
      body,
      icon: '/favicon.ico',
    });

    notification.onclick = () => {
      window.focus();
      window.location.href = url;
      notification.close();
    };
  }
};

const IncomingCallModal = ({ 
  user, 
  onAccept, 
  onDecline 
}: { 
  user: any, 
  onAccept: () => void, 
  onDecline: () => void 
}) => {
  return (
    <motion.div 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -100, opacity: 0 }}
      className="fixed top-6 left-6 right-6 z-[300] bg-zinc-900 border border-zinc-800 rounded-3xl p-4 shadow-2xl flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        <div className="relative">
          <LazyImage src={user.avatarUrl} className="size-12 rounded-full object-cover" alt="" />
          <div className="absolute -bottom-1 -right-1 size-4 bg-emerald-500 rounded-full border-2 border-zinc-900 animate-pulse" />
        </div>
        <div>
          <h4 className="font-bold text-white">{user.name}</h4>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Incoming Video Call...</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button 
          onClick={onDecline}
          className="p-3 bg-red-600/20 text-red-500 rounded-2xl hover:bg-red-600 hover:text-white transition-all"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
        <button 
          onClick={onAccept}
          className="p-3 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-600/20"
        >
          <Video className="h-5 w-5" />
        </button>
      </div>
    </motion.div>
  );
};

const AppContent = () => {
  const navigate = useNavigate();
  const [incomingCall, setIncomingCall] = useState<{ user: any, offer: any, chatId: string } | null>(null);

  useEffect(() => {
    const socket = io();
    
    socket.on('new_message_notification', (data: { title: string, body: string, chatId: string }) => {
      showLocalNotification(data.title, data.body, `/messages?chatId=${data.chatId}`);
    });

    socket.on('new_match_notification', (data: { title: string, body: string, userId: string }) => {
      showLocalNotification(data.title, data.body, `/discover?userId=${data.userId}`);
    });

    socket.on('incoming_call', (data: { user: any, offer: any, chatId: string }) => {
      setIncomingCall(data);
    });

    socket.on('call_ended', () => {
      setIncomingCall(null);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleAccept = () => {
    if (incomingCall) {
      const callData = { ...incomingCall, isInitiator: false };
      setIncomingCall(null);
      navigate('/video-call', { state: callData });
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 font-sans selection:bg-orange-600/30">
      <AnimatePresence>
        {incomingCall && (
          <IncomingCallModal 
            user={incomingCall.user} 
            onAccept={handleAccept} 
            onDecline={() => setIncomingCall(null)} 
          />
        )}
      </AnimatePresence>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/search-contacts" element={<SearchContactsPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/radar" element={<RadarPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/bookings" element={<BookingPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/video-call" element={<VideoCallPage />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
};

export default function App() {
  useEffect(() => {
    // Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then(registration => {
          console.log('SW registered: ', registration);
        }).catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
      });
    }

    requestNotificationPermission();
  }, []);

  return (
    <Router>
      <UserProvider>
        <AppContent />
      </UserProvider>
    </Router>
  );
}
