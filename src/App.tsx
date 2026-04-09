import React, { useState } from 'react';
import { X, Zap, DollarSign, ChevronLeft, ChevronRight, Package, User, Quote, Star, Calculator, Sun, Home, Navigation, Briefcase, Award, MapPin, CheckCircle2, Phone, Mail, Globe, Map } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Custom marker icon using Leaflet's divIcon
const createCustomIcon = (type: 'real' | 'estimated' | 'battery' | 'installer' = 'real') => {
  const isReal = type === 'real';
  const isBattery = type === 'battery';
  const isInstaller = type === 'installer';
  
  let colorClass = 'text-blue-500';
  let borderColorClass = 'border-blue-500';
  let bgColorClass = 'bg-blue-400';
  let svgFill = '#dbeafe';
  let iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${svgFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><path d="M12 10v.01"/></svg>`;

  if (isReal) {
    colorClass = 'text-green-500';
    borderColorClass = 'border-green-500';
    bgColorClass = 'bg-green-400';
    svgFill = '#dcfce7';
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${svgFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
  } else if (isBattery) {
    colorClass = 'text-purple-500';
    borderColorClass = 'border-purple-500';
    bgColorClass = 'bg-purple-400';
    svgFill = '#f3e8ff';
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${svgFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`;
  } else if (isInstaller) {
    colorClass = 'text-orange-500';
    borderColorClass = 'border-orange-500';
    bgColorClass = 'bg-orange-400';
    svgFill = '#ffedd5';
    iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${svgFill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`;
  }

  return L.divIcon({
    className: 'bg-transparent border-none',
    html: `
      <div class="relative w-10 h-10">
        <div class="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-xl ${colorClass} relative z-10 border-2 ${borderColorClass}">
          ${iconSvg}
        </div>
        <div class="absolute inset-0 ${bgColorClass} rounded-full opacity-40"></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

// Custom icon for current location
const currentLocationIcon = L.divIcon({
  className: 'bg-transparent border-none',
  html: `
    <div class="relative w-8 h-8 flex items-center justify-center">
      <div class="absolute w-full h-full bg-blue-500 rounded-full opacity-30"></div>
      <div class="relative w-4 h-4 bg-blue-600 border-2 border-white rounded-full shadow-md z-10"></div>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

// Generate random points around a center
const generateRandomPoints = (centerLat: number, centerLng: number, count: number, radius: number, baseId: number, type: 'real' | 'estimated') => {
  const points = [];
  for (let i = 0; i < count; i++) {
    // Random offset within radius (roughly in degrees)
    const latOffset = (Math.random() - 0.5) * radius;
    const lngOffset = (Math.random() - 0.5) * radius;
    
    const savingsValue = Math.floor(Math.random() * 5000) + 1000;
    const capacityValue = (Math.random() * 10 + 3).toFixed(1);

    points.push({
      id: baseId + i,
      type: type,
      lat: centerLat + latOffset,
      lng: centerLng + lngOffset,
      title: `${type === 'real' ? 'Installation' : 'Estimate'} ${baseId + i}`,
      description: `This high-efficiency ${capacityValue} kW solar system was recently installed to help offset rising energy costs. The property features an optimal roof orientation, allowing the panels to capture maximum sunlight throughout the day. By generating clean, renewable energy, the homeowners are significantly reducing their carbon footprint while enjoying long-term financial savings.`,
      images: ["https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop"],
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop",
      savings: `$${savingsValue.toLocaleString()}`,
      capacity: `${capacityValue} kW`,
      products: [
        { name: "SunPower Maxeon 3 400W", type: "Solar Panels", quantity: Math.floor(parseFloat(capacityValue) * 1000 / 400) },
        { name: "SolarEdge SE-H Series", type: "Inverter", quantity: 1 },
        { name: "Tesla Powerwall 2", type: "Battery", quantity: 1 }
      ],
      installer: { name: "Sydney Solar", logo: "", blog: "", completedProjects: 120, experienceYears: 5, regions: "NSW, Greater Sydney" },
      review: { author: "User", rating: 5, text: "Good", date: "2024" },
      battery: "30 kWh",
      paybackPeriod: `${(Math.random() * 2 + 3).toFixed(1)} Years`,
      roofSuitability: "Medium",
      roofArea: "50 m²"
    });
  }
  return points;
};

const generateBatteryPoints = (centerLat: number, centerLng: number, count: number, radius: number, baseId: number) => {
  const points = [];
  for (let i = 0; i < count; i++) {
    const latOffset = (Math.random() - 0.5) * radius;
    const lngOffset = (Math.random() - 0.5) * radius;
    
    const savingsValue = Math.floor(Math.random() * 4000) + 2000;
    const systemSizeValue = (Math.random() * 8 + 5).toFixed(1);
    const batteryCapacityValue = (Math.random() * 10 + 5).toFixed(1);

    points.push({
      id: baseId + i,
      type: 'battery' as const,
      lat: centerLat + latOffset,
      lng: centerLng + lngOffset,
      title: `Premium Solar & Battery ${baseId + i}`,
      description: "A complete energy independence solution featuring high-efficiency panels and a state-of-the-art home battery system.",
      images: [
        "https://storage.googleapis.com/aistudio-user-content/0-2026-03-31-09-41-24-375-346/image0.jpg",
        "https://storage.googleapis.com/aistudio-user-content/0-2026-03-31-09-41-24-375-346/image1.jpg"
      ],
      systemSize: `${systemSizeValue} kW`,
      batteryCapacity: `${batteryCapacityValue} kWh`,
      savings: `$${savingsValue.toLocaleString()}`,
      productModel: "Tesla Powerwall 2 & SunPower Maxeon",
      paybackPeriod: `${(Math.random() * 2 + 4).toFixed(1)} Years`,
      installer: { 
        name: "SolarTech Solutions Sydney", 
        logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop", 
        blog: "A premium battery installation to ensure full energy independence.", 
        completedProjects: 450, 
        experienceYears: 8, 
        regions: "Greater Sydney, Central Coast" 
      }
    });
  }
  return points;
};

interface Installer {
  id: string;
  name: string;
  logo?: string;
  coverImage?: string;
  phone?: string;
  email?: string;
  website?: string;
  lat: number;
  lng: number;
  rating: number;
  reviews: number;
  experienceYears: number;
  completedProjects: number;
  description: string;
  regions?: string;
  certifications: string[];
}

const installers: Installer[] = [
  {
    id: 'inst-1',
    name: 'SolarTech Solutions Sydney',
    logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop',
    coverImage: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop',
    phone: '1300 123 456',
    email: 'contact@solartech.com.au',
    website: 'www.solartech.com.au',
    lat: -33.8720,
    lng: 151.2050,
    rating: 4.9,
    reviews: 128,
    experienceYears: 8,
    completedProjects: 450,
    regions: 'Greater Sydney, Central Coast',
    description: 'Premium solar and battery installation experts serving the greater Sydney area. We specialize in high-efficiency panels and smart home integration.',
    certifications: ['Clean Energy Council Accredited', 'Tesla Powerwall Certified']
  },
  {
    id: 'inst-2',
    name: 'EcoPower Installations',
    logo: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop',
    coverImage: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?q=80&w=800&auto=format&fit=crop',
    phone: '02 9876 5432',
    email: 'hello@ecopower.com.au',
    website: 'www.ecopower.com.au',
    lat: -33.8150,
    lng: 151.0011,
    rating: 4.7,
    reviews: 85,
    experienceYears: 5,
    completedProjects: 210,
    regions: 'Western Sydney, Parramatta',
    description: 'Dedicated to making renewable energy accessible. Fast installation times and excellent post-installation support.',
    certifications: ['CEC Accredited Installer']
  },
  {
    id: 'inst-3',
    name: 'GreenFuture Energy',
    logo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    coverImage: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?q=80&w=800&auto=format&fit=crop',
    phone: '1800 987 654',
    email: 'info@greenfuture.com.au',
    lat: -34.0200,
    lng: 151.1000,
    rating: 4.8,
    reviews: 204,
    experienceYears: 12,
    completedProjects: 890,
    regions: 'NSW Statewide',
    description: 'Veteran solar installers with over a decade of experience in both residential and commercial solar projects.',
    certifications: ['CEC Master Installer', 'Enphase Platinum Partner']
  }
];

const installations = [
  // Original detailed points
  { 
    id: 1, type: 'real' as const, lat: -33.8830, lng: 151.2110, title: "Surry Hills Commercial", 
    description: "A high-efficiency 15kW system installed on a commercial building roof, maximizing sun exposure throughout the day.", 
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1588508065123-287b28e013da?q=80&w=800&auto=format&fit=crop"
    ], 
    savings: "$4,200", capacity: "15.2 kW", paybackPeriod: "3.5 Years",
    products: [
      { name: "SunPower Maxeon 3 400W", type: "Solar Panels", quantity: 38 },
      { name: "SolarEdge SE10000H", type: "Inverter", quantity: 1 },
      { name: "Tesla Powerwall 2", type: "Battery Storage", quantity: 2 }
    ],
    installer: {
      name: "EcoSolar Solutions",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop",
      blog: "For this commercial project, the client wanted to maximize their roof space while maintaining the aesthetic of their modern building. We opted for high-efficiency all-black panels and a concealed conduit run. The result is a stunning installation that offsets 100% of their daytime energy usage and provides backup power during grid outages.",
      completedProjects: 450,
      experienceYears: 8,
      regions: "NSW, Greater Sydney"
    },
    review: {
      author: "Michael T.",
      rating: 5,
      text: "The team was incredibly professional. They handled all the commercial permits and the installation was seamless. Our energy bills have dropped to almost zero.",
      date: "October 2023"
    }
  },
  { 
    id: 2, type: 'real' as const, lat: -33.8835, lng: 151.2120, title: "Surry Hills Modern Home", 
    description: "Sleek black panels blending perfectly with the modern roof design, providing both aesthetics and power.", 
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1559302504-64aae6ca6b6f?q=80&w=800&auto=format&fit=crop"
    ], 
    savings: "$1,950", capacity: "6.0 kW", paybackPeriod: "4.2 Years",
    products: [
      { name: "Q CELLS Q.PEAK DUO 350W", type: "Solar Panels", quantity: 17 },
      { name: "Fronius Primo 5.0-1", type: "Inverter", quantity: 1 }
    ],
    installer: {
      name: "GreenEnergy Pros",
      logo: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
      blog: "A standard residential installation completed in just one day. The roof orientation was perfect for morning and afternoon sun, giving the homeowners a smooth generation curve throughout the day.",
      completedProjects: 210,
      experienceYears: 5,
      regions: "NSW, Coastal Areas"
    },
    review: {
      author: "Sarah L.",
      rating: 5,
      text: "I was worried about how the panels would look on our new roof, but the all-black design is so sleek you barely notice them. Very happy with the output!",
      date: "January 2024"
    }
  },
  { 
    id: 3, type: 'real' as const, lat: -33.8840, lng: 151.2115, title: "Surry Hills Heritage House", 
    description: "A robust system designed to cover the high energy usage of a large family, including EV charging.", 
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop"
    ], 
    savings: "$2,800", capacity: "8.5 kW", paybackPeriod: "3.8 Years",
    products: [
      { name: "LG NeON 2 360W", type: "Solar Panels", quantity: 24 },
      { name: "Enphase IQ7A", type: "Microinverters", quantity: 24 }
    ],
    installer: {
      name: "Coastal Solar",
      logo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
      blog: "Living near the beach requires salt-mist resistant panels. We installed LG NeON 2 panels with Enphase microinverters to handle the partial shading from nearby palm trees.",
      completedProjects: 320,
      experienceYears: 10,
      regions: "NSW, Eastern Suburbs"
    },
    review: {
      author: "David W.",
      rating: 4,
      text: "Great system. It easily covers our pool pump and charging the Tesla. The app is really easy to use to track our daily generation.",
      date: "November 2023"
    }
  },
  { 
    id: 4, type: 'real' as const, lat: -33.8825, lng: 151.2125, title: "Surry Hills Eco Terrace", 
    description: "Optimized for maximum efficiency during peak hours, significantly reducing reliance on the grid.", 
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop"
    ], 
    savings: "$1,500", capacity: "5.6 kW", paybackPeriod: "4.5 Years",
    products: [
      { name: "REC Alpha Pure 400W", type: "Solar Panels", quantity: 14 },
      { name: "SMA Sunny Boy 5.0", type: "Inverter", quantity: 1 }
    ],
    installer: {
      name: "Urban Renewables",
      logo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop",
      blog: "Terrace houses often present unique challenges with limited roof space. We used high-density REC Alpha panels to maximize the output from a very small footprint.",
      completedProjects: 150,
      experienceYears: 4,
      regions: "NSW, Inner City"
    },
    review: {
      author: "Emma R.",
      rating: 5,
      text: "They managed to fit a surprisingly powerful system on our tiny roof. The installation crew was polite and cleaned up perfectly afterwards.",
      date: "February 2024"
    }
  },
  { 
    id: 5, type: 'real' as const, lat: -33.8838, lng: 151.2105, title: "Surry Hills Residential", 
    description: "Small residential installation helping to offset daytime operational costs.", 
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop"
    ], 
    savings: "$1,200", capacity: "4.0 kW", paybackPeriod: "3.2 Years",
    products: [
      { name: "Trina Solar Vertex S 390W", type: "Solar Panels", quantity: 10 },
      { name: "Growatt MIN 4200TL-X", type: "Inverter", quantity: 1 }
    ],
    installer: {
      name: "EcoSolar Solutions",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop",
      blog: "A budget-friendly yet highly reliable system. The client wanted a quick return on investment, and this Trina/Growatt combo provides exactly that.",
      completedProjects: 450,
      experienceYears: 8,
      regions: "NSW, Greater Sydney"
    },
    review: {
      author: "James K.",
      rating: 5,
      text: "Excellent value for money. The system has been running flawlessly for 6 months now and the savings are exactly what was promised.",
      date: "August 2023"
    }
  },
  // Parramatta Region (Simulating another community)
  // Bondi Region
  {
    id: 999, type: 'battery' as const, lat: -33.8688, lng: 151.2093, title: "Premium Solar & Battery System",
    description: "A complete energy independence solution featuring high-efficiency panels and a state-of-the-art home battery system.",
    images: [
      "https://storage.googleapis.com/aistudio-user-content/0-2026-03-31-09-41-24-375-346/image0.jpg",
      "https://storage.googleapis.com/aistudio-user-content/0-2026-03-31-09-41-24-375-346/image1.jpg"
    ],
    systemSize: "12.5 kW",
    batteryCapacity: "13.5 kWh",
    savings: "$3,800",
    productModel: "Tesla Powerwall 2 & SunPower Maxeon",
    paybackPeriod: "4.8 Years",
    installer: {
      name: "SolarTech Solutions Sydney",
      logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=100&h=100&fit=crop",
      blog: "This Bondi client needed reliable backup power and maximum daytime solar offset. The Tesla Powerwall 2 integration was flawless.",
      completedProjects: 450,
      experienceYears: 8,
      regions: "Greater Sydney, Central Coast"
    }
  },
  // Generated points for Sydney-wide coverage
  ...generateRandomPoints(-33.8688, 151.2093, 150, 0.1, 1000, 'real'), // CBD & Inner West
  ...generateRandomPoints(-33.7701, 150.9061, 80, 0.1, 3000, 'real'), // Blacktown area
  ...generateRandomPoints(-33.7500, 151.1800, 90, 0.1, 5000, 'real'), // Chatswood/North
  ...generateRandomPoints(-34.0500, 151.1000, 60, 0.1, 7000, 'real'), // Sutherland Shire
  
  // Generated battery points
  ...generateBatteryPoints(-33.8688, 151.2093, 30, 0.1, 9000), // CBD & Inner West
  ...generateBatteryPoints(-33.8150, 151.0011, 20, 0.15, 9100), // Parramatta area
  ...generateBatteryPoints(-33.7500, 151.1800, 15, 0.1, 9200), // Chatswood/North
  ...generateBatteryPoints(-33.9000, 151.2500, 15, 0.08, 9300), // Eastern Suburbs
];

// Custom cluster icon showing installation count
const createClusterCustomIcon = (cluster: any) => {
  const count = cluster.getChildCount();
  const displayValue = count.toString();

  // Determine size and color based on count (Heatmap effect)
  let sizeClass = 'w-16 h-16';
  let bgColorClass = 'bg-blue-600';
  let borderColorClass = 'border-blue-300';
  let textClass = 'text-lg';

  if (count > 100) {
    sizeClass = 'w-24 h-24';
    bgColorClass = 'bg-indigo-700';
    borderColorClass = 'border-indigo-400';
    textClass = 'text-3xl';
  } else if (count > 30) {
    sizeClass = 'w-20 h-20';
    bgColorClass = 'bg-blue-700';
    borderColorClass = 'border-blue-400';
    textClass = 'text-2xl';
  }

  return L.divIcon({
    className: 'bg-transparent border-none',
    html: `
      <div class="relative ${sizeClass} flex items-center justify-center transition-all duration-500">
        <div class="absolute inset-0 ${bgColorClass} rounded-full opacity-90 shadow-[0_0_30px_rgba(0,0,0,0.3)] border-4 ${borderColorClass} backdrop-blur-md flex items-center justify-center z-10">
          <span class="font-extrabold ${textClass} text-white drop-shadow-md tracking-tight">${displayValue}</span>
        </div>
      </div>
    `,
    iconSize: [96, 96],
    iconAnchor: [48, 48],
  });
};

type AnyInstall = typeof installations[number];
type RealInstall = Extract<AnyInstall, { type: 'real' }>;
type EstimatedInstall = Extract<AnyInstall, { type: 'estimated' }>;
type BatteryInstall = Extract<AnyInstall, { type: 'battery' }>;

function BatteryPopup({ install, onClose }: { install: BatteryInstall, onClose: () => void }) {
  return (
    <motion.div 
      initial={{ scale: 0.95, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.95, y: 20, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Images - Split View */}
      <div className="relative h-56 shrink-0 flex">
        <img 
          src={install.images[0]} 
          alt="Solar Panels" 
          className="w-1/2 h-full object-cover"
        />
        <img 
          src={install.images[1]} 
          alt="Battery System" 
          className="w-1/2 h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 via-purple-900/30 to-transparent" />
        
        <button 
          className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors z-10"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        <div className="absolute bottom-4 left-6 right-6">
          <div className="bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-flex items-center gap-1.5 shadow-sm">
            <Zap size={14} /> Solar + Battery System
          </div>
          <h3 className="text-2xl font-bold text-white drop-shadow-md">{install.title}</h3>
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent hover:scrollbar-thumb-slate-300">
        <p className="text-slate-600 mb-6 leading-relaxed text-base">
          {install.description}
        </p>
        
        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="bg-green-50 rounded-2xl p-3 border border-green-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <DollarSign size={32} className="text-green-600" />
            </div>
            <div className="flex items-center gap-1 text-green-700 mb-1 relative z-10">
              <DollarSign size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Annual Savings</span>
            </div>
            <div className="text-lg font-bold text-green-800 relative z-10 truncate">{install.savings}</div>
          </div>
          
          <div className="bg-blue-50 rounded-2xl p-3 border border-blue-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Sun size={32} className="text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-blue-700 mb-1 relative z-10">
              <Sun size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">System Size</span>
            </div>
            <div className="text-lg font-bold text-blue-800 relative z-10 truncate">{install.systemSize || 'N/A'}</div>
          </div>

          <div className="bg-purple-50 rounded-2xl p-3 border border-purple-200 relative overflow-hidden group ring-1 ring-purple-100 ring-offset-1">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Zap size={32} className="text-purple-600" />
            </div>
            <div className="flex items-center gap-1 text-purple-700 mb-1 relative z-10">
              <Zap size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Battery</span>
            </div>
            <div className="text-lg font-bold text-purple-800 relative z-10 truncate">{install.batteryCapacity}</div>
          </div>

          <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Calculator size={32} className="text-amber-600" />
            </div>
            <div className="flex items-center gap-1 text-amber-700 mb-1 relative z-10">
              <Calculator size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Payback</span>
            </div>
            <div className="text-lg font-bold text-amber-800 relative z-10 truncate">{install.paybackPeriod || '4.5 Years'}</div>
          </div>
        </div>

        {/* Products Used Section */}
        <div className="mb-8">
          <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Package size={16} className="text-purple-500" /> Products Used
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {install.products?.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-purple-200 transition-colors group">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-500 font-medium mb-0.5 group-hover:text-purple-600 transition-colors">{product.type}</span>
                  <span className="text-sm font-semibold text-slate-800">{product.name}</span>
                </div>
                {product.quantity && (
                  <div className="bg-white px-2.5 py-1 rounded-lg border border-slate-100 shadow-sm text-xs font-bold text-purple-700">
                    x{product.quantity}
                  </div>
                )}
              </div>
            ))}
            {/* Fallback if products array is missing but we have productModel */}
            {(!install.products || install.products.length === 0) && install.productModel && (
               <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50 border border-purple-100">
                 <div className="flex flex-col">
                   <span className="text-xs text-purple-600 font-medium mb-0.5">Battery System</span>
                   <span className="text-sm font-semibold text-purple-900">{install.productModel}</span>
                 </div>
                 <div className="bg-white px-2.5 py-1 rounded-lg border border-purple-100 shadow-sm text-xs font-bold text-purple-700">
                    x1
                  </div>
               </div>
            )}
          </div>
        </div>

        {/* Installer Card */}
        {install.installer && (
          <div className="mb-8">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Briefcase size={16} className="text-purple-500" /> Installer Profile
            </h4>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group cursor-pointer">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -mr-10 -mt-10 z-0 transition-transform group-hover:scale-110"></div>
              
              <div className="relative z-10">
                <div className="flex items-start gap-4 mb-4">
                  {install.installer.logo ? (
                    <img 
                      src={install.installer.logo} 
                      alt={install.installer.name} 
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 shadow-sm shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-purple-100 border border-purple-200 shadow-sm flex items-center justify-center text-purple-600 shrink-0">
                      <Briefcase size={28} />
                    </div>
                  )}
                  
                  <div className="flex-1 pt-1">
                    <h4 className="text-lg font-bold text-slate-900 leading-tight mb-1 group-hover:text-purple-600 transition-colors">
                      {install.installer.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="text-purple-500" />
                        {install.installer.regions || "NSW Region"}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="flex items-center gap-1">
                        <Award size={12} className="text-purple-500" />
                        CEC Accredited
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-0.5">Projects</div>
                      <div className="text-sm font-bold text-slate-800">{install.installer.completedProjects || "100+"}</div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <User size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-0.5">Experience</div>
                      <div className="text-sm font-bold text-slate-800">{install.installer.experienceYears || "5"} Years</div>
                    </div>
                  </div>
                </div>

                {install.installer.blog && (
                  <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/50 relative">
                    <Quote size={20} className="absolute top-3 left-3 text-purple-200" />
                    <p className="text-sm text-slate-700 leading-relaxed italic pl-6 relative z-10">
                      "{install.installer.blog}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <button className="w-full mt-8 bg-purple-900 text-white py-3.5 rounded-xl font-semibold hover:bg-purple-800 transition-colors text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
          <Calculator size={18} />
          Calculate the value
        </button>
      </div>
    </motion.div>
  );
}

function RealCasePopup({ install, onClose }: { install: RealInstall, onClose: () => void }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev + 1) % install.images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev - 1 + install.images.length) % install.images.length);
  };

  return (
    <motion.div 
      initial={{ scale: 0.95, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.95, y: 20, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Image Carousel */}
      <div className="relative h-64 shrink-0 group">
        <AnimatePresence mode="wait">
          <motion.img 
            key={currentImageIndex}
            src={install.images[currentImageIndex]} 
            alt={`${install.title} - Image ${currentImageIndex + 1}`} 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full object-cover absolute inset-0"
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        <button 
          className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors z-10"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        {install.images.length > 1 && (
          <>
            <button 
              onClick={prevImage}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextImage}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight size={24} />
            </button>
            <div className="absolute bottom-20 left-0 right-0 flex justify-center gap-2 z-10">
              {install.images.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all ${idx === currentImageIndex ? 'w-6 bg-green-400' : 'w-2 bg-white/50'}`}
                />
              ))}
            </div>
          </>
        )}

        <div className="absolute bottom-4 left-6 right-6">
          <div className="flex flex-wrap gap-2 mb-2">
            <div className="bg-green-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
              Verified Case
            </div>
            <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
              New system
            </div>
          </div>
          <h3 className="text-2xl font-bold text-white drop-shadow-md">{install.title}</h3>
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent hover:scrollbar-thumb-slate-300">
        <p className="text-slate-600 mb-6 leading-relaxed text-base">
          {install.description}
        </p>
        
        {/* Key Metrics */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          <div className="bg-green-50 rounded-2xl p-3 border border-green-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <DollarSign size={32} className="text-green-600" />
            </div>
            <div className="flex items-center gap-1 text-green-700 mb-1 relative z-10">
              <DollarSign size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Annual Savings</span>
            </div>
            <div className="text-lg font-bold text-green-800 relative z-10 truncate">{install.savings}</div>
          </div>
          
          <div className="bg-blue-50 rounded-2xl p-3 border border-blue-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Zap size={32} className="text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-blue-700 mb-1 relative z-10">
              <Zap size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">System Size</span>
            </div>
            <div className="text-lg font-bold text-blue-800 relative z-10 truncate">{install.capacity}</div>
          </div>

          <div className="bg-indigo-50 rounded-2xl p-3 border border-indigo-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Zap size={32} className="text-indigo-600" />
            </div>
            <div className="flex items-center gap-1 text-indigo-700 mb-1 relative z-10">
              <Zap size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Battery</span>
            </div>
            <div className="text-lg font-bold text-indigo-800 relative z-10 truncate">{install.battery || 'None'}</div>
          </div>

          <div className="bg-amber-50 rounded-2xl p-3 border border-amber-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Calculator size={32} className="text-amber-600" />
            </div>
            <div className="flex items-center gap-1 text-amber-700 mb-1 relative z-10">
              <Calculator size={14} />
              <span className="font-semibold text-[10px] uppercase tracking-wider">Payback</span>
            </div>
            <div className="text-lg font-bold text-amber-800 relative z-10 truncate">{install.paybackPeriod || '3.5 Years'}</div>
          </div>
        </div>

        {/* Products Used Section */}
        <div className="mb-8">
          <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Package size={16} className="text-slate-500" /> Products Used
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {install.products?.map((product, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-500 font-medium mb-0.5">{product.type}</span>
                  <span className="text-sm font-semibold text-slate-800">{product.name}</span>
                </div>
                {product.quantity && (
                  <div className="bg-white px-2.5 py-1 rounded-lg border border-slate-100 shadow-sm text-xs font-bold text-slate-600">
                    x{product.quantity}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Installer Card */}
        {install.installer && (
          <div className="mb-8">
            <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Briefcase size={16} className="text-slate-500" /> Installer Profile
            </h4>
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group cursor-pointer">
              {/* Decorative background element */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -mr-10 -mt-10 z-0 transition-transform group-hover:scale-110"></div>
              
              <div className="relative z-10">
                <div className="flex items-start gap-4 mb-4">
                  {install.installer.logo ? (
                    <img 
                      src={install.installer.logo} 
                      alt={install.installer.name} 
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 shadow-sm shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-orange-100 border border-orange-200 shadow-sm flex items-center justify-center text-orange-600 shrink-0">
                      <Briefcase size={28} />
                    </div>
                  )}
                  
                  <div className="flex-1 pt-1">
                    <h4 className="text-lg font-bold text-slate-900 leading-tight mb-1 group-hover:text-orange-600 transition-colors">
                      {install.installer.name}
                    </h4>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin size={12} className="text-orange-500" />
                        {install.installer.regions || "NSW Region"}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="flex items-center gap-1">
                        <Award size={12} className="text-orange-500" />
                        CEC Accredited
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-0.5">Projects</div>
                      <div className="text-sm font-bold text-slate-800">{install.installer.completedProjects || "100+"}</div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                      <User size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold mb-0.5">Experience</div>
                      <div className="text-sm font-bold text-slate-800">{install.installer.experienceYears || "5"} Years</div>
                    </div>
                  </div>
                </div>

                {install.installer.blog && (
                  <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100/50 relative">
                    <Quote size={20} className="absolute top-3 left-3 text-orange-200" />
                    <p className="text-sm text-slate-700 leading-relaxed italic pl-6 relative z-10">
                      "{install.installer.blog}"
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        <button className="w-full mt-8 bg-slate-900 text-white py-3.5 rounded-xl font-semibold hover:bg-slate-800 transition-colors text-base shadow-lg hover:shadow-xl">
          Calculate the value
        </button>
      </div>
    </motion.div>
  );
}

function EstimatedPopup({ install, onClose }: { install: EstimatedInstall, onClose: () => void }) {
  return (
    <motion.div 
      initial={{ scale: 0.95, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.95, y: 20, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-2xl w-full max-h-[90vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Image */}
      <div className="relative h-56 shrink-0 group">
        <img 
          src={install.image} 
          alt={install.title} 
          className="w-full h-full object-cover absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-blue-900/80 via-blue-900/30 to-transparent" />
        
        <button 
          className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-colors z-10"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        <div className="absolute bottom-4 left-6 right-6">
          <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2 inline-flex items-center gap-1.5 shadow-sm">
            <Calculator size={14} /> AI Estimated Potential
          </div>
          <h3 className="text-2xl font-bold text-white drop-shadow-md">{install.title}</h3>
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent hover:scrollbar-thumb-slate-300">
        <p className="text-slate-600 mb-6 leading-relaxed text-base">
          {install.description}
        </p>
        
        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="bg-green-50 rounded-2xl p-4 border border-green-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <DollarSign size={40} className="text-green-600" />
            </div>
            <div className="flex items-center gap-1.5 text-green-700 mb-1 relative z-10">
              <DollarSign size={16} />
              <span className="font-semibold text-xs uppercase tracking-wider">Est. Annual Savings</span>
            </div>
            <div className="text-2xl font-bold text-green-800 relative z-10">{install.savings}</div>
          </div>
          
          <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity transform group-hover:scale-110">
              <Zap size={40} className="text-blue-600" />
            </div>
            <div className="flex items-center gap-1.5 text-blue-700 mb-1 relative z-10">
              <Zap size={16} />
              <span className="font-semibold text-xs uppercase tracking-wider">Rec. System Capacity</span>
            </div>
            <div className="text-2xl font-bold text-blue-800 relative z-10">{install.capacity}</div>
          </div>
        </div>
        
        <button className="w-full mt-6 bg-blue-600 text-white py-3.5 rounded-xl font-semibold hover:bg-blue-700 transition-colors text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
          <Calculator size={18} />
          Calculate the value
        </button>
      </div>
    </motion.div>
  );
}

function InstallerPopup({ installer, onClose, onShowCase }: { installer: Installer, onClose: () => void, onShowCase: (install: RealInstall) => void }) {
  // Find some mock cases for this installer. Just grab 2-3 real installations from the global list to simulate their portfolio.
  const portfolio = installations.filter(i => i.type === 'real').slice(0, 3) as RealInstall[];

  return (
    <motion.div 
      initial={{ scale: 0.95, y: 20, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      exit={{ scale: 0.95, y: 20, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header - Cover Image & Basic Info */}
      <div className="relative h-64 shrink-0 bg-slate-900">
        {installer.coverImage && (
          <img 
            src={installer.coverImage} 
            alt="Cover" 
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/40 text-white rounded-full transition-colors backdrop-blur-md z-10"
        >
          <X size={20} />
        </button>
        
        <div className="absolute bottom-6 left-6 right-6 flex items-end gap-5">
          {/* Logo */}
          <div className="w-24 h-24 bg-white rounded-2xl p-1 shadow-xl shrink-0 relative z-10">
            {installer.logo ? (
              <img src={installer.logo} alt={installer.name} className="w-full h-full object-cover rounded-xl" />
            ) : (
              <div className="w-full h-full bg-orange-50 text-orange-500 rounded-xl flex items-center justify-center">
                <Briefcase size={32} />
              </div>
            )}
          </div>
          
          <div className="flex-1 pb-1">
            <h2 className="text-3xl font-bold text-white leading-tight mb-2 drop-shadow-md">{installer.name}</h2>
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              {installer.regions && (
                <div className="flex items-center text-slate-200 bg-black/30 px-2.5 py-1 rounded-lg backdrop-blur-sm">
                  <MapPin size={14} className="mr-1.5 text-orange-400" />
                  {installer.regions}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Scrollable Content */}
      <div className="p-6 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent hover:scrollbar-thumb-slate-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Column: Company Profile */}
          <div className="md:col-span-2 space-y-8">
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Briefcase size={20} className="text-orange-500" />
                Company Profile
              </h3>
              <p className="text-slate-600 leading-relaxed text-base">
                {installer.description}
              </p>
            </section>

            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Award size={20} className="text-orange-500" />
                Certifications
              </h3>
              <div className="flex flex-wrap gap-2">
                {installer.certifications.map((cert, i) => (
                  <span key={i} className="px-3 py-1.5 bg-orange-50 text-orange-700 rounded-lg text-sm font-semibold border border-orange-100 flex items-center gap-1.5">
                    <CheckCircle2 size={16} />
                    {cert}
                  </span>
                ))}
              </div>
            </section>

            {/* Installation Footprint (Cases) */}
            <section>
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Map size={20} className="text-orange-500" />
                Installation Footprint
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {portfolio.map(inst => (
                  <div 
                    key={inst.id} 
                    className="group border border-slate-200 rounded-2xl overflow-hidden hover:border-orange-300 hover:shadow-lg transition-all cursor-pointer bg-white flex flex-col"
                    onClick={() => onShowCase(inst)}
                  >
                    <div className="relative h-32 w-full overflow-hidden">
                      <img src={inst.images[0]} alt={inst.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
                      <div className="absolute bottom-3 left-3 right-3">
                        <div className="text-white font-bold truncate text-sm">{inst.title}</div>
                      </div>
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                      <div className="flex justify-between items-center text-sm">
                        <div className="flex items-center gap-1.5 text-blue-700 font-semibold bg-blue-50 px-2 py-1 rounded-md">
                          <Zap size={14} /> {inst.capacity}
                        </div>
                        <div className="flex items-center gap-1 text-green-700 font-bold bg-green-50 px-2 py-1 rounded-md">
                          <DollarSign size={14} /> {inst.savings}/yr
                        </div>
                      </div>
                      <div className="text-xs font-bold text-orange-600 flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                        View Details <ChevronRight size={14} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Stats & Contact */}
          <div className="space-y-6">
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-4 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-800 leading-none">{installer.completedProjects}+</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Completed Projects</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center shrink-0">
                    <User size={24} />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-slate-800 leading-none">{installer.experienceYears}</div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Years Experience</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Info (If available) */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Contact Info</h4>
              <div className="space-y-3">
                {installer.phone && (
                  <div className="flex items-center gap-3 text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    <Phone size={16} className="text-slate-400" />
                    <span>{installer.phone}</span>
                  </div>
                )}
                {installer.email && (
                  <div className="flex items-center gap-3 text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    <Mail size={16} className="text-slate-400" />
                    <span className="truncate">{installer.email}</span>
                  </div>
                )}
                {installer.website && (
                  <div className="flex items-center gap-3 text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    <Globe size={16} className="text-slate-400" />
                    <span className="truncate">{installer.website}</span>
                  </div>
                )}
                {(!installer.phone && !installer.email && !installer.website) && (
                  <div className="text-sm text-slate-400 italic">Contact information not provided.</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="p-6 bg-white border-t border-slate-100 shrink-0">
        <button className="w-full bg-orange-600 text-white py-3.5 rounded-xl font-semibold hover:bg-orange-700 transition-colors text-base shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
          <Quote size={18} />
          Get a Free Quote from {installer.name.split(' ')[0]}
        </button>
      </div>
    </motion.div>
  );
}

function LocateControl({ onLocationFound }: { onLocationFound: (lat: number, lng: number) => void }) {
  const map = useMap();
  const [isLocating, setIsLocating] = useState(false);

  const handleLocate = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          onLocationFound(latitude, longitude);
          map.flyTo([latitude, longitude], 14);
          setIsLocating(false);
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Fallback to simulated Sydney location
          const lat = -33.8650;
          const lng = 151.2094;
          onLocationFound(lat, lng);
          map.flyTo([lat, lng], 14);
          setIsLocating(false);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      // Fallback
      const lat = -33.8650;
      const lng = 151.2094;
      onLocationFound(lat, lng);
      map.flyTo([lat, lng], 14);
      setIsLocating(false);
    }
  };

  return (
    <div className="absolute top-[80px] right-[10px] z-[1000]">
      <button 
        onClick={handleLocate}
        disabled={isLocating}
        className="bg-white w-8 h-8 rounded-sm shadow-[0_1px_5px_rgba(0,0,0,0.65)] flex items-center justify-center hover:bg-slate-50 transition-colors border-2 border-black/20 bg-clip-padding"
        title="Locate Me"
      >
        <Navigation size={16} className={`text-slate-700 ${isLocating ? 'animate-pulse' : ''}`} />
      </button>
    </div>
  );
}

export default function App() {
  const [selectedInstall, setSelectedInstall] = useState<AnyInstall | null>(null);
  const [selectedInstaller, setSelectedInstaller] = useState<Installer | null>(null);
  const [currentLocation, setCurrentLocation] = useState<[number, number] | null>(null);
  const [viewMode, setViewMode] = useState<'installations' | 'installers'>('installations');

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-4 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-6xl mb-6 mt-4 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Solar Installations Map
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl">
          Explore our recent photovoltaic projects across the region. Click on any marker to view detailed installation specs and estimated savings.
        </p>
      </header>

      {/* Embedded Map Container */}
      <div className="relative w-full max-w-6xl h-[600px] rounded-3xl overflow-hidden shadow-xl border border-slate-200 bg-white">
        
        {/* View Toggle Overlay */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400]">
          <div className="bg-white/90 backdrop-blur-sm p-1.5 rounded-xl shadow-lg border border-slate-200 inline-flex">
            <button 
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${viewMode === 'installations' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
              onClick={() => { setViewMode('installations'); setSelectedInstaller(null); setSelectedInstall(null); }}
            >
              Installations
            </button>
            <button 
              className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-all ${viewMode === 'installers' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
              onClick={() => { setViewMode('installers'); setSelectedInstaller(null); setSelectedInstall(null); }}
            >
              Installers
            </button>
          </div>
        </div>

        <MapContainer 
          center={[-33.8688, 151.0500]} 
          zoom={10} 
          className="w-full h-full z-0"
          zoomControl={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          <LocateControl onLocationFound={(lat, lng) => setCurrentLocation([lat, lng])} />

          {/* Current Location Marker */}
          {currentLocation && (
            <Marker 
              position={currentLocation} 
              icon={currentLocationIcon}
              zIndexOffset={1000}
            >
              <Popup className="font-sans">
                <div className="font-semibold text-slate-800">Current Location</div>
                <div className="text-xs text-slate-500">Your detected location</div>
              </Popup>
            </Marker>
          )}

          <MarkerClusterGroup
            chunkedLoading
            maxClusterRadius={60}
            iconCreateFunction={createClusterCustomIcon}
          >
            {viewMode === 'installations' ? (
              installations.map((inst) => (
                <Marker 
                  key={inst.id}
                  position={[inst.lat, inst.lng]}
                  icon={createCustomIcon(inst.type)}
                  eventHandlers={{
                    click: () => setSelectedInstall(inst)
                  }}
                />
              ))
            ) : (
              installers.map((inst) => (
                <Marker 
                  key={inst.id}
                  position={[inst.lat, inst.lng]}
                  icon={createCustomIcon('installer')}
                  eventHandlers={{
                    click: () => setSelectedInstaller(inst)
                  }}
                />
              ))
            )}
          </MarkerClusterGroup>
        </MapContainer>
      </div>

      {/* Popup for Installation Details */}
      <AnimatePresence>
        {selectedInstall && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            onClick={() => setSelectedInstall(null)}
          >
            {selectedInstall.type === 'real' ? (
              <RealCasePopup install={selectedInstall as RealInstall} onClose={() => setSelectedInstall(null)} />
            ) : selectedInstall.type === 'battery' ? (
              <BatteryPopup install={selectedInstall as BatteryInstall} onClose={() => setSelectedInstall(null)} />
            ) : (
              <EstimatedPopup install={selectedInstall as EstimatedInstall} onClose={() => setSelectedInstall(null)} />
            )}
          </motion.div>
        )}

        {selectedInstaller && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]"
            onClick={() => setSelectedInstaller(null)}
          >
            <InstallerPopup 
              installer={selectedInstaller} 
              onClose={() => setSelectedInstaller(null)} 
              onShowCase={(install) => {
                setSelectedInstaller(null);
                setViewMode('installations');
                setSelectedInstall(install);
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
