import React, { useState, useEffect } from 'react';
import { Operation } from '../types';
import { Calculator } from 'lucide-react';
import BinaryVisualizer from './BinaryVisualizer';

const BinaryCalculator: React.FC = () => {
  const [bin1, setBin1] = useState<string>('');
  const [bin2, setBin2] = useState<string>('');
  const [operation, setOperation] = useState<Operation>(Operation.ADD);
  const [result, setResult] = useState<{ bin: string; dec: number; hex: string } | null>(null);

  // Helper to validate binary input (allowing negative sign at start)
  const isValidBinary = (val: string) => /^-?[0-1]*$/.test(val);

  const handleCalculate = () => {
    if (!bin1 || !bin2) {
        setResult(null);
        return;
    }

    // Handle empty input or just "-"
    if (bin1 === '-' || bin2 === '-') {
        setResult(null);
        return;
    }

    const dec1 = parseInt(bin1, 2);
    const dec2 = parseInt(bin2, 2);

    if (isNaN(dec1) || isNaN(dec2)) return;

    let resDec = 0;
    if (operation === Operation.ADD) resDec = dec1 + dec2;
    if (operation === Operation.SUBTRACT) resDec = dec1 - dec2;
    if (operation === Operation.MULTIPLY) resDec = dec1 * dec2;

    // Determine target bit length based on inputs (to preserve leading zeros)
    // We strip the negative sign to count the actual bits
    const len1 = bin1.replace('-', '').length;
    const len2 = bin2.replace('-', '').length;
    const targetLen = Math.max(len1, len2);

    // Format binary result
    const absResDec = Math.abs(resDec);
    let resBin = absResDec.toString(2);
    
    // Pad with leading zeros if necessary to match input length
    // (unless result is naturally longer due to overflow)
    if (resBin.length < targetLen) {
        resBin = resBin.padStart(targetLen, '0');
    }

    // Re-apply sign if negative
    if (resDec < 0) {
        resBin = '-' + resBin;
    }

    const resHex = resDec.toString(16).toUpperCase();
    
    setResult({ bin: resBin, dec: resDec, hex: resHex });
  };

  useEffect(() => {
    handleCalculate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bin1, bin2, operation]);

  const cycleOperation = () => {
    if (operation === Operation.ADD) setOperation(Operation.SUBTRACT);
    else if (operation === Operation.SUBTRACT) setOperation(Operation.MULTIPLY);
    else setOperation(Operation.ADD);
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Input Section: Stack on mobile, Row on Desktop */}
      <div className="flex flex-col md:grid md:grid-cols-[1fr_auto_1fr] gap-6 md:gap-4 items-center md:items-end">
        
        {/* Input A */}
        <div className="space-y-1 w-full">
          <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold">Binario A</label>
          <input
            type="text"
            inputMode="numeric"
            value={bin1}
            onChange={(e) => isValidBinary(e.target.value) && setBin1(e.target.value)}
            placeholder="1010"
            className="w-full bg-transparent border-b border-brand-lightGray py-2 text-3xl md:text-2xl font-mono text-brand-black placeholder-brand-lightGray focus:outline-none focus:border-brand-black transition-colors text-center md:text-left"
          />
          <div className="text-xs text-brand-midGray h-4 text-center md:text-left">
            {bin1 && !isNaN(parseInt(bin1, 2)) ? `Decimal: ${parseInt(bin1, 2)}` : ''}
          </div>
        </div>

        {/* Operation Button */}
        <div className="flex flex-col gap-2 pb-2 md:pb-6">
           <button
             onClick={cycleOperation}
             className="w-12 h-12 md:w-10 md:h-10 flex items-center justify-center rounded-full bg-brand-gray hover:bg-brand-lightGray active:scale-95 transition-all text-brand-black text-2xl font-medium pb-1 shadow-sm md:shadow-none"
             title="Cambiar operación"
           >
             {operation}
           </button>
        </div>

        {/* Input B */}
        <div className="space-y-1 w-full">
          <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold md:text-right block">Binario B</label>
          <input
            type="text"
            inputMode="numeric"
            value={bin2}
            onChange={(e) => isValidBinary(e.target.value) && setBin2(e.target.value)}
            placeholder="0110"
            className="w-full bg-transparent border-b border-brand-lightGray py-2 text-3xl md:text-2xl font-mono text-brand-black placeholder-brand-lightGray focus:outline-none focus:border-brand-black transition-colors text-center md:text-right"
          />
           <div className="text-xs text-brand-midGray h-4 text-center md:text-right">
            {bin2 && !isNaN(parseInt(bin2, 2)) ? `Decimal: ${parseInt(bin2, 2)}` : ''}
          </div>
        </div>
      </div>

      {/* Result & Visualization Container */}
      <div className="relative border border-brand-lightGray rounded-lg md:rounded-sm bg-white shadow-sm overflow-hidden">
        
        {/* Main Result */}
        <div className="p-6 md:p-8 pb-4 text-center space-y-2 border-b border-brand-lightGray/50">
          <p className="text-xs uppercase tracking-widest text-brand-midGray mb-2 md:mb-4">Resultado</p>
          {result ? (
            <div className="space-y-4 animate-in zoom-in-95 duration-300">
              {/* Binary (Main) */}
              <div className="px-2">
                <h2 className="text-4xl md:text-5xl font-mono tracking-tight text-brand-black break-all leading-tight">
                    {result.bin}
                    <span className="text-sm text-brand-midGray font-sans ml-2 align-top">2</span>
                </h2>
              </div>
              
              {/* Decimal and Hex (Secondary) */}
              <div className="flex items-center justify-center gap-6 md:gap-8 pt-2">
                <div className="text-center">
                    <p className="text-lg md:text-xl text-brand-darkGray font-medium">
                        {result.dec}
                        <span className="text-xs text-brand-midGray font-normal ml-1">10</span>
                    </p>
                </div>
                <div className="w-px h-6 md:h-8 bg-brand-lightGray"></div>
                <div className="text-center">
                    <p className="text-lg md:text-xl text-brand-darkGray font-medium uppercase">
                        {result.hex}
                        <span className="text-xs text-brand-midGray font-normal ml-1">16</span>
                    </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-16 md:h-20 flex items-center justify-center text-brand-lightGray italic text-sm">
              Ingresa los valores...
            </div>
          )}
        </div>

        {/* Visualizer Panel (Always visible if result exists) */}
        {result && bin1 && bin2 && (
            <div className="bg-brand-gray/30 p-4 md:p-8 pt-6 overflow-x-auto scrollbar-hide">
                 <BinaryVisualizer bin1={bin1} bin2={bin2} operation={operation} />
            </div>
        )}
      </div>
    </div>
  );
};

export default BinaryCalculator;