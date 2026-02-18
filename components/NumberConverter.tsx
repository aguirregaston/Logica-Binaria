import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Copy, Check, ToggleLeft, ToggleRight } from 'lucide-react';

const NumberConverter: React.FC = () => {
  const [decimal, setDecimal] = useState<string>('');
  const [binary, setBinary] = useState<string>('');
  const [hex, setHex] = useState<string>('');
  const [copied, setCopied] = useState<'dec' | 'bin' | 'hex' | null>(null);
  const [isSigned, setIsSigned] = useState<boolean>(false);

  // Recalculate values when mode changes
  useEffect(() => {
    if (binary) {
        handleBinaryChange(binary, !isSigned); // Pass the new state directly as it hasn't updated in closure yet if we called standard handle
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSigned]);

  const handleDecimalChange = (val: string) => {
    if (val === '') {
        setDecimal('');
        setBinary('');
        setHex('');
        return;
    }
    
    // Allow digits and negative sign
    if (/^-?\d*$/.test(val)) {
        setDecimal(val);
        const num = parseInt(val, 10);
        
        if (!isNaN(num)) {
            if (isSigned && num < 0) {
                // Convert negative decimal to Two's Complement Binary
                // We find the next multiple of 4 bits that fits the number
                let bits = 4;
                while (-(2 ** (bits - 1)) > num) {
                    bits += 4;
                }
                
                // Calculate 2's complement using unsigned shift
                // We mask it to the specific bit width we calculated
                const maxVal = 2 ** bits;
                const rawVal = maxVal + num; // num is negative, so this subtracts
                const binStr = rawVal.toString(2).padStart(bits, '0');
                
                setBinary(binStr);
                setHex(rawVal.toString(16).toUpperCase());

            } else {
                // Standard Positive or Unsigned Negative (Sign-Magnitude style)
                setBinary(num.toString(2));
                // Handle Hex: if regular negative, usually show -Hex
                if (num < 0) {
                    setHex('-' + Math.abs(num).toString(16).toUpperCase());
                } else {
                    setHex(num.toString(16).toUpperCase());
                }
            }
        } else if (val === '-') {
            setBinary(isSigned ? '' : '-');
            setHex(isSigned ? '' : '-');
        }
    }
  };

  const handleBinaryChange = (val: string, forceSignedMode?: boolean) => {
    // Determine which mode to use (current state or forced for useEffect update)
    const signedMode = forceSignedMode !== undefined ? forceSignedMode : isSigned;

    if (val === '') {
        setBinary('');
        setDecimal('');
        setHex('');
        return;
    }

    // Validation regex varies by mode
    // Signed mode: Only 0s and 1s (negative is implied by MSB)
    // Unsigned mode: 0s, 1s, and explicitly '-' allowed
    const regex = signedMode ? /^[0-1]*$/ : /^-?[0-1]*$/;

    if (regex.test(val)) {
        setBinary(val);
        
        // Signed Logic (Two's Complement)
        if (signedMode && val.length > 0) {
            const raw = parseInt(val, 2);
            if (!isNaN(raw)) {
                // If MSB is 1, it's negative
                if (val[0] === '1') {
                    const bitLength = val.length;
                    // Formula: Value = RawUnsigned - 2^Length
                    const dec = raw - Math.pow(2, bitLength);
                    setDecimal(dec.toString());
                    // Hex shows the raw bits (e.g., F for -1)
                    setHex(raw.toString(16).toUpperCase());
                } else {
                    // Positive (MSB is 0)
                    setDecimal(raw.toString());
                    setHex(raw.toString(16).toUpperCase());
                }
            }
        } 
        // Unsigned Logic
        else {
            const num = parseInt(val, 2);
            if (!isNaN(num)) {
                setDecimal(num.toString(10));
                setHex(num.toString(16).toUpperCase());
            } else if (val === '-') {
                setDecimal('-');
                setHex('-');
            }
        }
    }
  };

  const handleHexChange = (val: string) => {
    if (val === '') {
        setHex('');
        setDecimal('');
        setBinary('');
        return;
    }
    if (/^-?[0-9a-fA-F]*$/.test(val)) {
        setHex(val.toUpperCase());
        const num = parseInt(val, 16);
        if (!isNaN(num)) {
            // Hex usually maps directly to Decimal/Binary regardless of 'signed' mode in UI,
            // but if we want to reverse engineer 2's complement from Hex it's ambiguous without bit width.
            // We'll treat Hex input as raw value.
            setDecimal(num.toString(10));
            setBinary(num.toString(2));
        } else if (val === '-') {
            setDecimal('-');
            setBinary('-');
        }
    }
  };

  const copyToClipboard = (text: string, type: 'dec' | 'bin' | 'hex') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="w-full max-w-xl mx-auto mt-4 md:mt-10 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white border border-brand-lightGray rounded-lg md:rounded-sm p-6 md:p-8 shadow-sm relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <ArrowRightLeft size={80} className="md:w-[120px] md:h-[120px]" />
        </div>

        <h2 className="text-lg md:text-xl font-light text-brand-black mb-6 md:mb-8">Conversor Rápido</h2>

        <div className="space-y-6">
          {/* Decimal Input */}
          <div className="relative group">
            <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold mb-1 block">
                Decimal (Base 10)
            </label>
            <div className="relative flex items-center">
                <input
                    type="text"
                    inputMode="decimal"
                    value={decimal}
                    onChange={(e) => handleDecimalChange(e.target.value)}
                    className="w-full bg-brand-gray border border-transparent focus:bg-white focus:border-brand-black py-3 md:py-4 px-4 pr-10 text-2xl md:text-3xl font-mono text-brand-black rounded-sm outline-none transition-all placeholder-brand-lightGray"
                    placeholder="0"
                />
                <button 
                    onClick={() => copyToClipboard(decimal, 'dec')}
                    className="absolute right-3 p-2 bg-transparent rounded-full active:bg-black/5 text-brand-midGray hover:text-brand-black transition-colors"
                >
                    {copied === 'dec' ? <Check size={18} /> : <Copy size={18} />}
                </button>
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center py-2">
            <div className="h-px bg-brand-lightGray w-full absolute"></div>
            <div className="bg-white px-2 relative z-10 text-brand-lightGray">
                <ArrowRightLeft size={14} />
            </div>
          </div>

          {/* Binary Input */}
          <div className="relative group">
            <div className="flex justify-between items-end mb-1">
                <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold block">
                    Binario (Base 2)
                </label>
                
                {/* Signed Mode Toggle */}
                <button 
                    onClick={() => setIsSigned(!isSigned)}
                    className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-semibold transition-colors hover:text-brand-black focus:outline-none p-1 -mr-1"
                    style={{ color: isSigned ? '#111' : '#888' }}
                >
                    <span>C2 (Signo)</span>
                    {isSigned ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                </button>
            </div>

            <div className="relative flex items-center">
                <input
                    type="text"
                    inputMode="numeric"
                    value={binary}
                    onChange={(e) => handleBinaryChange(e.target.value)}
                    className="w-full bg-brand-gray border border-transparent focus:bg-white focus:border-brand-black py-3 md:py-4 px-4 pr-10 text-2xl md:text-3xl font-mono text-brand-black rounded-sm outline-none transition-all placeholder-brand-lightGray"
                    placeholder={isSigned ? "1111 (-1)" : "1010"}
                />
                 <button 
                    onClick={() => copyToClipboard(binary, 'bin')}
                    className="absolute right-3 p-2 bg-transparent rounded-full active:bg-black/5 text-brand-midGray hover:text-brand-black transition-colors"
                >
                    {copied === 'bin' ? <Check size={18} /> : <Copy size={18} />}
                </button>
            </div>
            {isSigned && (
                <p className="text-[10px] text-brand-midGray mt-1 text-right">
                    El primer bit (1) indica negativo
                </p>
            )}
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center py-2">
            <div className="h-px bg-brand-lightGray w-full absolute"></div>
            <div className="bg-white px-2 relative z-10 text-brand-lightGray">
                <ArrowRightLeft size={14} />
            </div>
          </div>

          {/* Hexadecimal Input */}
          <div className="relative group">
            <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold mb-1 block">
                Hexadecimal (Base 16)
            </label>
            <div className="relative flex items-center">
                <input
                    type="text"
                    value={hex}
                    onChange={(e) => handleHexChange(e.target.value)}
                    className="w-full bg-brand-gray border border-transparent focus:bg-white focus:border-brand-black py-3 md:py-4 px-4 pr-10 text-2xl md:text-3xl font-mono text-brand-black rounded-sm outline-none transition-all placeholder-brand-lightGray uppercase"
                    placeholder="0"
                />
                 <button 
                    onClick={() => copyToClipboard(hex, 'hex')}
                    className="absolute right-3 p-2 bg-transparent rounded-full active:bg-black/5 text-brand-midGray hover:text-brand-black transition-colors"
                >
                    {copied === 'hex' ? <Check size={18} /> : <Copy size={18} />}
                </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default NumberConverter;