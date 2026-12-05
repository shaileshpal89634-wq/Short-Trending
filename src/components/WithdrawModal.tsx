import React, { useState } from 'react';
import {
  X,
  Wallet,
  ArrowRight,
  ShieldCheck,
  Building2,
  Smartphone,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles,
} from 'lucide-react';
import { CreatorWallet, RewardSettings } from '../types/wallet';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  wallet: CreatorWallet;
  settings: RewardSettings;
  onSubmitWithdraw: (data: {
    coins: number;
    method: 'UPI' | 'Bank Account';
    payTo: string;
    bankDetails?: {
      accountHolderName?: string;
      accountNumber?: string;
      ifscCode?: string;
      bankName?: string;
    };
  }) => Promise<{ success: boolean; error?: string }>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  wallet,
  settings,
  onSubmitWithdraw,
  onToast,
}) => {
  const rate = settings.coinsPerRupee || 10;
  const minCoins = settings.minWithdrawalCoins || 5000;
  const maxCoins = settings.maxWithdrawalCoins || 100000000; // 10 Crore Coins = ₹1 Crore
  const minInr = (minCoins / rate).toFixed(0);
  const maxInr = (maxCoins / rate).toLocaleString('en-IN');

  const [method, setMethod] = useState<'UPI' | 'Bank Account'>('UPI');
  const [coinsAmount, setCoinsAmount] = useState<number>(() => Math.max(minCoins, Math.min(wallet.availableCoins || minCoins, minCoins)));
  const [inrInput, setInrInput] = useState<string>(() => (Math.max(minCoins, Math.min(wallet.availableCoins || minCoins, minCoins)) / rate).toString());
  const [panNumber, setPanNumber] = useState('');
  const [upiId, setUpiId] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [confirmAccount, setConfirmAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [bankName, setBankName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const inrValue = (coinsAmount / rate).toFixed(2);
  const inrNumber = coinsAmount / rate;
  const isHighValue = inrNumber >= 50000;

  const handleCoinsChange = (c: number) => {
    setCoinsAmount(c);
    setInrInput((c / rate).toString());
  };

  const handleInrChange = (valStr: string) => {
    setInrInput(valStr);
    const num = parseFloat(valStr) || 0;
    setCoinsAmount(Math.round(num * rate));
  };

  const presets = [
    { label: '₹500 (Min)', coins: 5000 },
    { label: '₹1,000', coins: 10000 },
    { label: '₹10,000', coins: 100000 },
    { label: '₹1 Lakh', coins: 1000000 },
    { label: '₹10 Lakh', coins: 10000000 },
    { label: '₹1 Crore (Max)', coins: 100000000 },
    { label: 'Max All', coins: Math.floor(wallet.availableCoins) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (coinsAmount < minCoins) {
      onToast(`Minimum withdrawal is ₹${minInr} (${minCoins.toLocaleString()} Coins)`, 'error');
      return;
    }

    if (coinsAmount > maxCoins) {
      onToast(`Maximum single withdrawal limit is ₹${maxInr} (${maxCoins.toLocaleString()} Coins)`, 'error');
      return;
    }

    if (coinsAmount > wallet.availableCoins) {
      onToast(`Insufficient Available Coins! You only have ${wallet.availableCoins.toLocaleString()} Coins.`, 'error');
      return;
    }

    let payTo = '';
    let bankDetails = undefined;

    if (method === 'UPI') {
      const trimmedUpi = upiId.trim();
      if (!trimmedUpi || !trimmedUpi.includes('@')) {
        onToast('Please enter a valid UPI ID (e.g., yourname@okhdfcbank or 9876543210@paytm)', 'error');
        return;
      }
      if (inrNumber > 100000) {
        onToast('NPCI UPI limit is ₹1,00,000 per transaction. Please choose Bank Transfer (NEFT/RTGS) for amounts up to ₹1 Crore.', 'error');
        return;
      }
      payTo = trimmedUpi;
    } else {
      if (!accountHolder.trim()) {
        onToast('Please enter Account Holder Name', 'error');
        return;
      }
      if (!accountNumber.trim() || accountNumber.length < 8) {
        onToast('Please enter a valid Bank Account Number', 'error');
        return;
      }
      if (accountNumber !== confirmAccount) {
        onToast('Account numbers do not match!', 'error');
        return;
      }
      if (!ifsc.trim() || ifsc.length < 5) {
        onToast('Please enter a valid IFSC code (e.g. HDFC0001234)', 'error');
        return;
      }
      payTo = accountNumber.trim();
      bankDetails = {
        accountHolderName: accountHolder.trim(),
        accountNumber: accountNumber.trim(),
        ifscCode: ifsc.trim().toUpperCase(),
        bankName: bankName.trim() || 'Bank Transfer',
        panNumber: panNumber.trim().toUpperCase() || undefined,
      };
    }

    setIsSubmitting(true);
    const res = await onSubmitWithdraw({
      coins: coinsAmount,
      method,
      payTo,
      bankDetails,
    });
    setIsSubmitting(false);

    if (res.success) {
      onToast(`Withdrawal request for ₹${inrValue} submitted successfully!`, 'success');
      onClose();
    } else {
      onToast(res.error || 'Failed to submit withdrawal request', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#120a21] border border-white/10 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#1c0f33] to-[#120a21]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-md">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white leading-tight">Creator Withdrawal (पैसे निकालें)</h2>
              <p className="text-[11px] text-pink-300/80 font-medium">Automatic Payout & Balance Lock</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scroll Content */}
        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto flex-1 space-y-4 text-xs">
          {/* Balance Cards Summary */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider block mb-0.5">Available Coins</span>
              <div className="text-lg font-black text-amber-300 flex items-center gap-1">
                <span>🪙 {wallet.availableCoins.toLocaleString()}</span>
              </div>
              <span className="text-xs font-extrabold text-emerald-400 block mt-0.5">
                ≈ ₹{wallet.availableInr.toFixed(2)}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 relative overflow-hidden">
              <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider block mb-0.5">Pending Balance</span>
              <div className="text-lg font-black text-purple-300 flex items-center gap-1">
                <span>⏳ {wallet.pendingCoins.toLocaleString()}</span>
              </div>
              <span className="text-xs font-extrabold text-purple-300/80 block mt-0.5">
                ≈ ₹{wallet.pendingInr.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Amount Selection with ₹500 to ₹1 Crore limits */}
          <div className="space-y-2 p-3 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <label className="text-[11px] font-extrabold text-white">Withdrawal Amount (निकासी राशि)</label>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[9px] border border-emerald-500/30">
                  ₹500 - ₹1 Crore
                </span>
              </div>
              <span className="text-[10px] font-bold text-pink-300">
                Min: ₹{minInr} | Max: ₹{maxInr}
              </span>
            </div>

            {/* Dual Input: INR (₹) and Coins */}
            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-400">₹</span>
                <input
                  type="number"
                  min={Number(minInr)}
                  max={Number(maxCoins / rate)}
                  step={10}
                  value={inrInput}
                  onChange={(e) => handleInrChange(e.target.value)}
                  className="w-full bg-black/50 border border-emerald-500/30 focus:border-emerald-400 rounded-xl py-2 pl-7 pr-3 text-emerald-300 font-black text-sm focus:outline-none transition-colors"
                  placeholder={`Min ₹${minInr}`}
                />
                <span className="text-[9px] text-emerald-400/70 block mt-0.5 font-bold pl-1">Amount in Rupees (₹)</span>
              </div>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs">🪙</span>
                <input
                  type="number"
                  min={minCoins}
                  max={maxCoins}
                  step={100}
                  value={coinsAmount}
                  onChange={(e) => handleCoinsChange(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-black/50 border border-purple-500/30 focus:border-[#ff167f] rounded-xl py-2 pl-8 pr-3 text-amber-300 font-black text-sm focus:outline-none transition-colors"
                  placeholder={`Min ${minCoins}`}
                />
                <span className="text-[9px] text-amber-400/70 block mt-0.5 font-bold pl-1">Coins (10c = ₹1)</span>
              </div>
            </div>

            {/* Quick Presets for ₹500 to ₹1 Crore */}
            <div className="pt-1">
              <span className="text-[10px] text-white/50 block mb-1 font-semibold">Quick Amount Presets:</span>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {presets.map((p, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => handleCoinsChange(p.coins)}
                    disabled={p.coins > wallet.availableCoins && p.coins !== minCoins}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold transition-all border flex items-center justify-center text-center ${
                      coinsAmount === p.coins
                        ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white border-transparent shadow-md font-black'
                        : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:pointer-events-none'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* High Value Notice if >= ₹50,000 */}
            {isHighValue && (
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2 text-[10px] text-amber-200 mt-2">
                <span className="text-sm">💎</span>
                <div>
                  <span className="font-black text-amber-300">High-Value Transfer (उच्च मूल्य विथड्रॉल): </span>
                  ₹50,000 से ₹1 करोड़ (₹1,00,00,000) तक की राशि बैंक RTGS / NEFT द्वारा 100% सुरक्षित और प्राथमिकता से प्रोसेस की जाती है।
                </div>
              </div>
            )}
          </div>

          {/* Payment Method Switcher */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-white/80">Payout Method (पैसे कहाँ प्राप्त करें)</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                  method === 'UPI'
                    ? 'bg-[#ff167f]/20 border-[#ff167f] text-pink-200 shadow-[0_0_12px_rgba(255,22,127,0.3)]'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>UPI (GPay / PhonePe)</span>
              </button>

              <button
                type="button"
                onClick={() => setMethod('Bank Account')}
                className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 font-bold transition-all ${
                  method === 'Bank Account'
                    ? 'bg-[#7a35ff]/20 border-[#7a35ff] text-purple-200 shadow-[0_0_12px_rgba(122,53,255,0.3)]'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Bank Transfer (NEFT)</span>
              </button>
            </div>
          </div>

          {/* Form Fields */}
          {method === 'UPI' ? (
            <div className="space-y-1.5 p-3 rounded-2xl bg-black/30 border border-white/10">
              <label className="text-[11px] font-semibold text-white/80">UPI Virtual Payment Address (VPA)</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="example@okaxis, 9876543210@paytm, name@ybl"
                className="w-full bg-black/50 border border-white/15 rounded-xl py-2 px-3 text-white text-xs placeholder:text-white/30 focus:outline-none focus:border-[#ff167f]"
                required
              />
              <span className="text-[10px] text-white/40 block">Direct instantaneous payout to any Indian bank UPI handle.</span>
            </div>
          ) : (
            <div className="space-y-2.5 p-3 rounded-2xl bg-black/30 border border-white/10">
              <div>
                <label className="text-[10px] font-semibold text-white/80 block mb-1">Account Holder Name</label>
                <input
                  type="text"
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Full name as in bank passbook"
                  className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-white/80 block mb-1">Account Number</label>
                  <input
                    type="password"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Bank Account No."
                    className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-white/80 block mb-1">Confirm Account</label>
                  <input
                    type="text"
                    value={confirmAccount}
                    onChange={(e) => setConfirmAccount(e.target.value)}
                    placeholder="Re-enter Account No."
                    className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-semibold text-white/80 block mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={ifsc}
                    onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                    placeholder="SBIN0001234"
                    className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500 uppercase"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-white/80 block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. State Bank of India"
                    className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* PAN Number for TDS & Compliance (Required for high-value >= ₹50,000) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-semibold text-white/80">PAN Card Number (TDS & Compliance)</label>
                  {isHighValue ? (
                    <span className="text-[9px] font-black text-amber-400">Required for &gt;₹50k</span>
                  ) : (
                    <span className="text-[9px] text-white/40">Optional</span>
                  )}
                </div>
                <input
                  type="text"
                  value={panNumber}
                  onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className="w-full bg-black/50 border border-white/15 rounded-xl py-1.5 px-3 text-white text-xs focus:outline-none focus:border-purple-500 uppercase"
                />
                <span className="text-[9px] text-white/40 block mt-0.5">
                  भारतीय आयकर (Income Tax) नियमों के अनुसार ₹50,000 से अधिक राशि पर TDS कटौती हेतु PAN आवश्यक है।
                </span>
              </div>
            </div>
          )}

          {/* Security & Verification Guarantee */}
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-start gap-2 text-[10px] text-purple-200/90 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Anti-Fraud & Payout Guarantee:</span> Coins are safely locked into Pending Balance immediately. Automated server-side verification confirms engagement validity prior to disbursement.
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || coinsAmount > wallet.availableCoins || coinsAmount < minCoins}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 active:scale-[0.99] text-white font-extrabold text-sm shadow-xl shadow-pink-500/20 disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Locking Coins & Submitting...</span>
              </div>
            ) : (
              <>
                <span>Confirm & Withdraw ₹{inrValue} ({coinsAmount.toLocaleString()} Coins)</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
