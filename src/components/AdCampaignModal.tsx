import React, { useState, useEffect } from 'react';
import {
  X,
  Megaphone,
  Sparkles,
  PlusCircle,
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Layers,
  Film,
  LayoutGrid,
  Tag,
  DollarSign,
  TrendingUp,
  Eye,
  MousePointerClick,
  Info,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { AdCampaign, AdPlacement, AdProviderSource } from '../types/ads';
import { WalletApiService } from '../services/walletApi';
import confetti from 'canvas-confetti';

interface AdCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { username: string; name: string };
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onCampaignCreated?: (campaign: AdCampaign) => void;
}

const BRAND_PRESETS = [
  {
    brandName: 'Zomato India',
    advertiserHandle: 'zomato_india',
    brandLogo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80',
    headline: 'दमदार हैदराबादी बिरयानी व बर्गर पर 50% छूट!',
    caption: 'Order your favorite meal in 25 mins! Use coupon ZOMATO50 for flat ₹150 OFF on first 3 orders 🍔🔥',
    mediaUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80',
    mediaType: 'image' as const,
    ctaText: '🍔 अभी ऑर्डर करें (Order Now)',
    ctaUrl: 'https://www.zomato.com',
    discountCode: 'ZOMATO50',
    discountBadge: '50% OFF',
    category: 'Food',
    providerSource: 'Platform Direct Sponsor' as AdProviderSource,
    targetPlacements: ['story', 'reel', 'post'] as AdPlacement[],
  },
  {
    brandName: 'Skill India & PM-SETU',
    advertiserHandle: 'skill_india_official',
    brandLogo: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80',
    headline: 'सरकारी फ्री ट्रेनिंग, स्कॉलरशिप व रोजगार सर्टिफिकेट 2026',
    caption: 'PM-SETU Skill India Mission: निःशुल्क डिजिटल, ड्रोन व टेक प्रशिक्षण पाएं और नई भर्तियों के लिए प्रमाणित कौशल हासिल करें। 🎓🇮🇳',
    mediaUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
    mediaType: 'image' as const,
    ctaText: '🏛️ योजना देखें (Apply Official)',
    ctaUrl: 'https://www.skillindiadigital.gov.in',
    discountCode: '',
    discountBadge: 'GOVT VERIFIED',
    category: 'Education & Skills',
    providerSource: 'Govt / Public Service' as AdProviderSource,
    targetPlacements: ['story', 'post', 'banner'] as AdPlacement[],
  },
  {
    brandName: 'Bharat Telecom ₹299 Plan',
    advertiserHandle: 'bharat_telecom_offers',
    brandLogo: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=150&auto=format&fit=crop&q=80',
    headline: '₹299 में 3GB/दिन हाई-स्पीड डेटा + अनलिमिटेड कॉलिंग!',
    caption: 'Switch or recharge today for 30 days validity with 100 SMS/day. Best value mobile & internet plan! 📱⚡',
    mediaUrl: 'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&auto=format&fit=crop&q=80',
    mediaType: 'image' as const,
    ctaText: '📱 प्लान देखें (Recharge Offer)',
    ctaUrl: 'https://www.bsnl.co.in',
    discountCode: 'DATA299',
    discountBadge: '3GB/DAY',
    category: 'Mobile & Recharge',
    providerSource: 'Google AdMob' as AdProviderSource,
    targetPlacements: ['story', 'reel', 'banner'] as AdPlacement[],
  },
  {
    brandName: 'Meesho Mega Bazaar',
    advertiserHandle: 'meesho_fashion',
    brandLogo: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=150&auto=format&fit=crop&q=80',
    headline: 'ट्रेंडिंग कुर्ती व फेस्टिव साड़ियां मात्र ₹199 से शुरू!',
    caption: 'Direct factory prices with free Cash on Delivery across India. 7-day easy returns! 🛍️✨',
    mediaUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80',
    mediaType: 'image' as const,
    ctaText: '🛍️ डील्स देखें (Explore Deals)',
    ctaUrl: 'https://www.meesho.com',
    discountCode: 'MEESHO199',
    discountBadge: 'START ₹199',
    category: 'Shopping',
    providerSource: 'Affiliate Partner' as AdProviderSource,
    targetPlacements: ['story', 'post'] as AdPlacement[],
  },
];

export const AdCampaignModal: React.FC<AdCampaignModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onToast,
  onCampaignCreated,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'campaigns' | 'policy'>('create');
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State for new campaign
  const [brandName, setBrandName] = useState('Zomato India');
  const [advertiserHandle, setAdvertiserHandle] = useState('zomato_india');
  const [brandLogo, setBrandLogo] = useState(BRAND_PRESETS[0].brandLogo);
  const [headline, setHeadline] = useState(BRAND_PRESETS[0].headline);
  const [caption, setCaption] = useState(BRAND_PRESETS[0].caption);
  const [mediaUrl, setMediaUrl] = useState(BRAND_PRESETS[0].mediaUrl);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [ctaText, setCtaText] = useState(BRAND_PRESETS[0].ctaText);
  const [ctaUrl, setCtaUrl] = useState(BRAND_PRESETS[0].ctaUrl);
  const [discountCode, setDiscountCode] = useState('ZOMATO50');
  const [discountBadge, setDiscountBadge] = useState('50% OFF');
  const [category, setCategory] = useState('Food');
  const [providerSource, setProviderSource] = useState<AdProviderSource>('Platform Direct Sponsor');
  const [targetPlacements, setTargetPlacements] = useState<AdPlacement[]>(['story', 'reel', 'post']);
  const [dailyBudgetInr, setDailyBudgetInr] = useState(2000);
  const [totalBudgetInr, setTotalBudgetInr] = useState(20000);

  // Interactive Live Preview Placement selector
  const [previewPlacement, setPreviewPlacement] = useState<AdPlacement>('reel');

  const loadCampaigns = async () => {
    setIsLoading(true);
    try {
      const data = await WalletApiService.getAdCampaigns();
      setCampaigns(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCampaigns();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: typeof BRAND_PRESETS[0]) => {
    setBrandName(preset.brandName);
    setAdvertiserHandle(preset.advertiserHandle);
    setBrandLogo(preset.brandLogo);
    setHeadline(preset.headline);
    setCaption(preset.caption);
    setMediaUrl(preset.mediaUrl);
    setMediaType(preset.mediaType);
    setCtaText(preset.ctaText);
    setCtaUrl(preset.ctaUrl);
    setDiscountCode(preset.discountCode || '');
    setDiscountBadge(preset.discountBadge || '');
    setCategory(preset.category);
    setProviderSource(preset.providerSource);
    setTargetPlacements(preset.targetPlacements);
    if (preset.targetPlacements.length > 0) {
      setPreviewPlacement(preset.targetPlacements[0]);
    }
    onToast(`Loaded preset for ${preset.brandName}! ✨`, 'info');
  };

  const handleTogglePlacement = (placement: AdPlacement) => {
    if (targetPlacements.includes(placement)) {
      if (targetPlacements.length === 1) {
        onToast('At least one ad placement must be selected!', 'error');
        return;
      }
      const updated = targetPlacements.filter((p) => p !== placement);
      setTargetPlacements(updated);
      if (previewPlacement === placement) {
        setPreviewPlacement(updated[0]);
      }
    } else {
      setTargetPlacements([...targetPlacements, placement]);
    }
  };

  const handleSubmitCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !headline.trim() || !ctaUrl.trim()) {
      onToast('Please fill all required brand, headline, and link fields!', 'error');
      return;
    }
    if (targetPlacements.length === 0) {
      onToast('Select at least one placement: Story, Reel, or Post!', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await WalletApiService.createAdCampaign({
        brandName,
        advertiserHandle,
        brandLogo,
        headline,
        caption,
        targetPlacements,
        mediaUrl,
        mediaType,
        ctaText,
        ctaUrl,
        discountCode: discountCode.trim() || undefined,
        discountBadge: discountBadge.trim() || undefined,
        category,
        providerSource,
        dailyBudgetInr,
        totalBudgetInr,
        createdBy: currentUser.username,
      });

      if (res.success && res.campaign) {
        confetti({
          particleCount: 60,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#ff167f', '#a855f7', '#fbbf24', '#10b981'],
        });
        onToast(`Ad Campaign "${brandName}" successfully launched across [${targetPlacements.join(', ')}]! 🚀`, 'success');
        if (onCampaignCreated) onCampaignCreated(res.campaign);
        await loadCampaigns();
        setActiveTab('campaigns');
      } else {
        onToast(res.error || 'Failed to create campaign', 'error');
      }
    } catch (e) {
      onToast('Network error creating ad campaign', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (id: string) => {
    const res = await WalletApiService.toggleAdCampaign(id);
    if (res.success) {
      onToast('Campaign status toggled!', 'info');
      await loadCampaigns();
    }
  };

  // Forecast metrics based on daily budget
  const estimatedDailyImpressions = Math.round((dailyBudgetInr / 75) * 1000);
  const estimatedDailyClicks = Math.round(estimatedDailyImpressions * 0.055);
  const creatorDailyRevenueSplit = Math.round(dailyBudgetInr * 0.5);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-3xl bg-gradient-to-b from-[#160829] via-[#0d041a] to-[#07020d] rounded-3xl border border-purple-500/30 p-4 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-purple-500/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white">
                  विज्ञापन स्टूडियो (Ads Hub & Campaigns)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black border border-pink-500/40">
                  STORY • REEL • POST
                </span>
              </div>
              <p className="text-xs text-white/60">
                Story, Reel और Post में विज्ञापन चलाएं — 50% रेवेन्यू शेयर क्रिएटर को!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadCampaigns}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-pink-400' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 pt-3 pb-2 shrink-0 border-b border-purple-500/15">
          <button
            onClick={() => setActiveTab('create')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'create'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/5'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>नया विज्ञापन बनाएं (Create Ad)</span>
          </button>

          <button
            onClick={() => setActiveTab('campaigns')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'campaigns'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/5'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>सक्रिय अभियान ({campaigns.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('policy')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'policy'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-zinc-400 hover:text-white bg-white/5'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span>विज्ञापन नीति व कमाई</span>
          </button>
        </div>

        {/* Scrollable Body Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar pt-3 space-y-4">
          {/* TAB 1: CREATE AD CAMPAIGN */}
          {activeTab === 'create' && (
            <div className="space-y-4">
              {/* Presets Quick Picker */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    शीर्ष ब्रांड टेम्पलेट्स (1-क्लिक में लोड करें)
                  </span>
                  <span className="text-[10px] text-white/50">One-click Presets</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {BRAND_PRESETS.map((preset) => (
                    <button
                      key={preset.brandName}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-2 ${
                        brandName === preset.brandName
                          ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 border-pink-500 text-white shadow-sm'
                          : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/80'
                      }`}
                    >
                      <img
                        src={preset.brandLogo}
                        alt={preset.brandName}
                        className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/20"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-bold truncate text-white">{preset.brandName}</p>
                        <p className="text-[9px] text-pink-300 font-semibold">{preset.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Placements Multi-Select */}
              <div className="p-3.5 rounded-2xl bg-black/40 border border-purple-500/20 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-purple-400" />
                    विज्ञापन कहां प्रदर्शित होगा? (Target Placements):
                  </label>
                  <span className="text-[11px] text-pink-400 font-bold">
                    {targetPlacements.length} Selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Story Placement Option */}
                  <div
                    onClick={() => handleTogglePlacement('story')}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                      targetPlacements.includes('story')
                        ? 'bg-gradient-to-r from-pink-500/20 to-purple-500/20 border-pink-500 text-white shadow-[0_0_15px_rgba(255,22,127,0.2)]'
                        : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      targetPlacements.includes('story') ? 'bg-pink-500 text-white' : 'bg-white/10 text-white/40'
                    }`}>
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-black text-white">📱 Story Ads</p>
                        {targetPlacements.includes('story') && <CheckCircle2 className="w-3.5 h-3.5 text-pink-400" />}
                      </div>
                      <p className="text-[10px] text-white/70 leading-relaxed mt-0.5">
                        स्टोरी के बीच में 9:16 कार्ड + "लिंक खोलें" स्वाइप-अप बटन।
                      </p>
                    </div>
                  </div>

                  {/* Reel Placement Option */}
                  <div
                    onClick={() => handleTogglePlacement('reel')}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                      targetPlacements.includes('reel')
                        ? 'bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                        : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      targetPlacements.includes('reel') ? 'bg-purple-500 text-white' : 'bg-white/10 text-white/40'
                    }`}>
                      <Film className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-black text-white">🎬 Reel Short Ads</p>
                        {targetPlacements.includes('reel') && <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />}
                      </div>
                      <p className="text-[10px] text-white/70 leading-relaxed mt-0.5">
                        फुल-स्क्रीन 9:16 रील वीडियो + प्रायोजित टैग + CTA फ्लोटिंग बटन।
                      </p>
                    </div>
                  </div>

                  {/* Post Placement Option */}
                  <div
                    onClick={() => handleTogglePlacement('post')}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                      targetPlacements.includes('post')
                        ? 'bg-gradient-to-r from-indigo-500/20 to-pink-500/20 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]'
                        : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      targetPlacements.includes('post') ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/40'
                    }`}>
                      <LayoutGrid className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-black text-white">📰 Post Feed Ads</p>
                        {targetPlacements.includes('post') && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
                      </div>
                      <p className="text-[10px] text-white/70 leading-relaxed mt-0.5">
                        होम फीड पोस्ट कार्ड + स्पॉन्सर्ड बैज + डायरेक्ट एक्शन बटन।
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Form & Live Preview Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Form Fields */}
                <form onSubmit={handleSubmitCampaign} className="space-y-3">
                  {/* Brand Name & Handle */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Brand Name *
                      </label>
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        placeholder="e.g. Zomato India"
                        required
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Brand Handle (@)
                      </label>
                      <input
                        type="text"
                        value={advertiserHandle}
                        onChange={(e) => setAdvertiserHandle(e.target.value)}
                        placeholder="e.g. zomato_india"
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  {/* Brand Logo URL */}
                  <div>
                    <label className="text-[11px] font-bold text-white/80 block mb-1">
                      Brand Logo URL
                    </label>
                    <input
                      type="url"
                      value={brandLogo}
                      onChange={(e) => setBrandLogo(e.target.value)}
                      placeholder="https://..."
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  {/* Headline */}
                  <div>
                    <label className="text-[11px] font-bold text-white/80 block mb-1">
                      Ad Headline (मुख्य शीर्षक) *
                    </label>
                    <input
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="e.g. फ्लैट 50% की विशेष छूट!"
                      required
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                    />
                  </div>

                  {/* Caption */}
                  <div>
                    <label className="text-[11px] font-bold text-white/80 block mb-1">
                      Ad Caption / विवरण
                    </label>
                    <textarea
                      rows={2}
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Enter promo description, features, hashtags..."
                      className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500 resize-none"
                    />
                  </div>

                  {/* Media URL & Type */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Media URL (Image / Video) *
                      </label>
                      <input
                        type="url"
                        value={mediaUrl}
                        onChange={(e) => setMediaUrl(e.target.value)}
                        placeholder="https://..."
                        required
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Media Type
                      </label>
                      <select
                        value={mediaType}
                        onChange={(e) => setMediaType(e.target.value as 'image' | 'video')}
                        className="w-full bg-[#130822] border border-white/15 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      >
                        <option value="image">Image (छवि)</option>
                        <option value="video">Video (वीडियो)</option>
                      </select>
                    </div>
                  </div>

                  {/* CTA Text & Link */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Call-To-Action (बटन) *
                      </label>
                      <select
                        value={ctaText}
                        onChange={(e) => setCtaText(e.target.value)}
                        className="w-full bg-[#130822] border border-white/15 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      >
                        <option value="🍔 अभी ऑर्डर करें (Order Now)">🍔 अभी ऑर्डर करें (Order Now)</option>
                        <option value="🎧 अभी खरीदें (Shop Now)">🎧 अभी खरीदें (Shop Now)</option>
                        <option value="🛍️ डील्स देखें (Explore Deals)">🛍️ डील्स देखें (Explore Deals)</option>
                        <option value="⚡ ऐप पाएं (Install App)">⚡ ऐप पाएं (Install App)</option>
                        <option value="🌐 वेबसाइट देखें (Visit Site)">🌐 वेबसाइट देखें (Visit Site)</option>
                        <option value="🎟️ कूपन पाएं (Claim Code)">🎟️ कूपन पाएं (Claim Code)</option>
                        <option value="📞 संपर्क करें (Contact Us)">📞 संपर्क करें (Contact Us)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Destination Link (URL) *
                      </label>
                      <input
                        type="url"
                        value={ctaUrl}
                        onChange={(e) => setCtaUrl(e.target.value)}
                        placeholder="https://..."
                        required
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  {/* Category & Provider Source (Model C Multi-Source) */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        विज्ञापन श्रेणी (Category)
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-[#130822] border border-white/15 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      >
                        <option value="Sarkari Yojana">🏛️ सरकारी विज्ञापन (Govt)</option>
                        <option value="Jobs & Naukri">💼 नौकरी / भर्ती (Jobs)</option>
                        <option value="Education & Skills">🎓 शिक्षा व स्किल</option>
                        <option value="Shopping">🛒 सामान / शॉपिंग</option>
                        <option value="Mobile & Recharge">📱 मोबाइल और रिचार्ज</option>
                        <option value="Health">🏥 स्वास्थ्य जागरूकता</option>
                        <option value="Travel">🚌 यात्रा व बुकिंग</option>
                        <option value="Local Shops">🏪 स्थानीय दुकानें</option>
                        <option value="Kisan Yojana">🌾 किसान योजनाएं</option>
                        <option value="Entertainment">🎬 मनोरंजन व ऐप्स</option>
                        <option value="Food">🍔 फूड व डिलीवरी</option>
                        <option value="Tech & Audio">🎧 टेक व ऑडियो</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        विज्ञापन स्रोत (Provider Source)
                      </label>
                      <select
                        value={providerSource}
                        onChange={(e) => setProviderSource(e.target.value as AdProviderSource)}
                        className="w-full bg-[#130822] border border-white/15 rounded-xl px-2 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      >
                        <option value="Platform Direct Sponsor">Platform Direct Sponsor</option>
                        <option value="Google AdMob">Google AdMob Network</option>
                        <option value="Govt / Public Service">Govt / Public Service</option>
                        <option value="Affiliate Partner">Affiliate Partner</option>
                      </select>
                    </div>
                  </div>

                  {/* Discount Code & Badge */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Discount Coupon Code
                      </label>
                      <input
                        type="text"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                        placeholder="e.g. ZOMATO50"
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-white/80 block mb-1">
                        Promo Badge
                      </label>
                      <input
                        type="text"
                        value={discountBadge}
                        onChange={(e) => setDiscountBadge(e.target.value)}
                        placeholder="e.g. 50% OFF"
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  </div>

                  {/* Budget & Schedule */}
                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <div>
                      <label className="text-[10px] font-bold text-purple-300 block mb-1">
                        दैनिक बजट (Daily Budget ₹)
                      </label>
                      <input
                        type="number"
                        min="500"
                        step="500"
                        value={dailyBudgetInr}
                        onChange={(e) => setDailyBudgetInr(Number(e.target.value))}
                        className="w-full bg-black/40 border border-purple-400/30 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-purple-300 block mb-1">
                        कुल बजट (Total Budget ₹)
                      </label>
                      <input
                        type="number"
                        min="2000"
                        step="1000"
                        value={totalBudgetInr}
                        onChange={(e) => setTotalBudgetInr(Number(e.target.value))}
                        className="w-full bg-black/40 border border-purple-400/30 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#b82eff] to-[#7a35ff] hover:opacity-95 text-white font-black text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 disabled:opacity-50"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>
                      {isSubmitting
                        ? 'प्रचार अभियान सक्रिय हो रहा है...'
                        : `अभियान शुरू करें (Launch Ad - ₹${dailyBudgetInr.toLocaleString('en-IN')}/day)`}
                    </span>
                  </button>
                </form>

                {/* Right Side: Interactive Live Preview & Forecast */}
                <div className="flex flex-col space-y-3">
                  {/* Forecast Box */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-purple-500/15 border border-emerald-400/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4" />
                        अनुमानित रीच व प्रभाव (Estimated Reach)
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                        AI Projections
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                        <Eye className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-0.5" />
                        <p className="text-[10px] text-white/60">Views / Day</p>
                        <p className="text-xs font-black text-white">~{estimatedDailyImpressions.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                        <MousePointerClick className="w-3.5 h-3.5 text-pink-400 mx-auto mb-0.5" />
                        <p className="text-[10px] text-white/60">Clicks / Day</p>
                        <p className="text-xs font-black text-white">~{estimatedDailyClicks.toLocaleString('en-IN')}</p>
                      </div>
                      <div className="p-2 rounded-xl bg-black/30 border border-white/5">
                        <DollarSign className="w-3.5 h-3.5 text-amber-400 mx-auto mb-0.5" />
                        <p className="text-[10px] text-white/60">Creator Split</p>
                        <p className="text-xs font-black text-amber-300">₹{creatorDailyRevenueSplit}</p>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Live Preview Header Switcher */}
                  <div className="p-3 rounded-2xl bg-black/50 border border-white/10 flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-pink-400" />
                        लाइव विज्ञापन पूर्वावलोकन (Live Preview)
                      </span>
                      <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded-lg text-[10px]">
                        {(['story', 'reel', 'post'] as AdPlacement[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPreviewPlacement(p)}
                            className={`px-2 py-0.5 rounded capitalize font-bold transition-all ${
                              previewPlacement === p
                                ? 'bg-pink-500 text-white'
                                : 'text-white/60 hover:text-white'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Mockup Card */}
                    <div className="flex-1 rounded-2xl overflow-hidden bg-gradient-to-b from-[#180826] to-[#0c0416] border border-white/15 relative flex flex-col min-h-[220px]">
                      {/* Top Bar */}
                      <div className="p-2.5 bg-black/60 backdrop-blur-md flex items-center justify-between z-10 border-b border-white/10">
                        <div className="flex items-center gap-2">
                          <img
                            src={brandLogo}
                            alt="logo"
                            className="w-7 h-7 rounded-full object-cover ring-1 ring-pink-500"
                          />
                          <div>
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-white">{brandName || 'Brand'}</span>
                              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px] font-black">
                                ✓
                              </span>
                            </div>
                            <span className="text-[9px] text-pink-300 font-bold block">
                              प्रायोजित • Sponsored ({previewPlacement.toUpperCase()})
                            </span>
                          </div>
                        </div>

                        {discountBadge && (
                          <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-[10px] font-black text-white">
                            {discountBadge}
                          </span>
                        )}
                      </div>

                      {/* Mockup Media */}
                      <div className="flex-1 relative bg-black/40 flex items-center justify-center overflow-hidden">
                        {mediaType === 'video' ? (
                          <video
                            src={mediaUrl}
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-cover max-h-52"
                          />
                        ) : (
                          <img
                            src={mediaUrl}
                            alt="ad"
                            className="w-full h-full object-cover max-h-52"
                          />
                        )}

                        {/* Floating CTA Overlay */}
                        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between p-2 rounded-xl bg-black/80 backdrop-blur-md border border-white/15">
                          <div className="min-w-0 flex-1 pr-2">
                            <p className="text-[11px] font-extrabold text-white truncate">{headline}</p>
                            {discountCode && (
                              <p className="text-[9px] font-mono font-bold text-amber-300">Code: {discountCode}</p>
                            )}
                          </div>
                          <span className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-black shrink-0 shadow-md">
                            {ctaText.split(' ')[0]} {ctaText.split(' ')[1] || 'Action'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ACTIVE CAMPAIGNS */}
          {activeTab === 'campaigns' && (
            <div className="space-y-3">
              {campaigns.length === 0 ? (
                <div className="p-8 text-center text-white/50 space-y-2">
                  <p className="text-sm">अभी कोई विज्ञापन अभियान नहीं है।</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="px-4 py-2 rounded-xl bg-pink-500 text-white text-xs font-bold"
                  >
                    पहला विज्ञापन बनाएं
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {campaigns.map((camp) => (
                    <div
                      key={camp.id}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-purple-500/40 transition-all space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={camp.brandLogo}
                            alt={camp.brandName}
                            className="w-11 h-11 rounded-xl object-cover ring-1 ring-purple-500/40"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-black text-white">{camp.brandName}</h3>
                              <span className="text-xs text-white/50">@{camp.advertiserHandle}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                                  camp.status === 'ACTIVE'
                                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    : 'bg-zinc-500/20 text-zinc-400 border-zinc-500/40'
                                }`}
                              >
                                {camp.status}
                              </span>
                            </div>
                            <p className="text-xs text-white/80 font-semibold">{camp.headline}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleStatus(camp.id)}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            camp.status === 'ACTIVE'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                          }`}
                        >
                          {camp.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                        </button>
                      </div>

                      {/* Placements Tag Row */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-white/50">Placements:</span>
                        {camp.targetPlacements.map((p) => (
                          <span
                            key={p}
                            className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-black border border-purple-500/30 uppercase"
                          >
                            {p === 'story' ? '📱 Story' : p === 'reel' ? '🎬 Reel' : '📰 Post'}
                          </span>
                        ))}
                        {camp.discountCode && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] font-mono font-bold border border-amber-500/30">
                            Code: {camp.discountCode}
                          </span>
                        )}
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                        <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                          <p className="text-[10px] text-white/50">Impressions</p>
                          <p className="text-sm font-black text-white">{camp.impressions.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                          <p className="text-[10px] text-white/50">Clicks</p>
                          <p className="text-sm font-black text-pink-400">{camp.clicks.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                          <p className="text-[10px] text-white/50">CTR (%)</p>
                          <p className="text-sm font-black text-emerald-400">
                            {camp.impressions > 0
                              ? ((camp.clicks / camp.impressions) * 100).toFixed(2)
                              : '0.00'}
                            %
                          </p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                          <p className="text-[10px] text-white/50">Spent / Budget</p>
                          <p className="text-sm font-black text-amber-300">
                            ₹{camp.spentInr.toLocaleString('en-IN')} / ₹{camp.totalBudgetInr.toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: POLICY & HOW REVENUE SHARING WORKS */}
          {activeTab === 'policy' && (
            <div className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/10 text-white/90">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Trending Shorts विज्ञापन और 50% क्रिएटर रेवेन्यू शेयर नीति
              </h3>

              <div className="space-y-2 text-xs leading-relaxed text-white/80">
                <p>
                  <strong>1. Story Ads (स्टोरी विज्ञापन):</strong> 
                  यूजर स्टोरीज के बीच में 9:16 कार्ड के रूप में प्रदर्शित होते हैं। इसमें ब्रांड का लोगो, प्रायोजित टैग और "स्वाइप अप / लिंक खोलें" बटन होता है।
                </p>
                <p>
                  <strong>2. Reel Short Ads (रील विज्ञापन):</strong> 
                  वर्टिकल 9:16 रील फीड में हर 3-4 वीडियो के बाद या प्रायोजित श्रेणी में प्रदर्शित होते हैं। इसमें इंटरेक्टिव एक्शन बटन (Shop Now, Install App) और कूपन कोड शामिल होता है।
                </p>
                <p>
                  <strong>3. Post Feed Ads (पोस्ट विज्ञापन):</strong> 
                  इंस्टाग्राम-स्टाइल होम फीड में नियमित पोस्टों के बीच प्रामाणिक प्रायोजित कार्ड के रूप में दिखाई देते हैं।
                </p>
              </div>

              {/* 50/30/20 Split Breakdown */}
              <div className="p-3.5 rounded-xl bg-purple-500/15 border border-purple-500/30 space-y-2 mt-3">
                <h4 className="text-xs font-black text-purple-300 uppercase tracking-wider">
                  राजस्व वितरण प्रणाली (Revenue Split Formula):
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-lg bg-black/40">
                    <p className="text-base font-black text-emerald-400">50%</p>
                    <p className="text-[10px] font-bold text-white">कंटेंट क्रिएटर शेयर</p>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <p className="text-base font-black text-pink-400">30%</p>
                    <p className="text-[10px] font-bold text-white">म्यूजिक कॉपीराइट शेयर</p>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <p className="text-base font-black text-indigo-400">20%</p>
                    <p className="text-[10px] font-bold text-white">प्लेटफॉर्म मेंटेनेंस</p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-200">
                <span className="font-bold">सीधी UPI व बैंक निकासी:</span> क्रिएटर विज्ञापनों से अर्जित कॉइन्स को न्यूनतम <strong>₹500</strong> से लेकर अधिकतम <strong>₹1 करोड़</strong> तक तुरंत अपने बैंक या UPI खाते में निकाल सकते हैं!
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
