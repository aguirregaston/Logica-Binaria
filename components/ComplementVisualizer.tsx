import React, { useState, useMemo } from 'react';
import { ArrowDown, Plus } from 'lucide-react';

const ComplementVisualizer: React.FC = () => {
  const [input, setInput] = useState<string>('0101');
  const [bitWidth, setBitWidth] = useState<number>(4);

  // Validate and handle input
  const handleInputChange = (val: string) => {
    if (/^[0-1]*$/.test(val)) {
      setInput(val);
      // Auto-adjust bitwidth if input gets too long
      if (val.length > 8) setBitWidth(16);
      else if (val.length > 4) setBitWidth(8);
      else setBitWidth(4);
    }
  };

  const data = useMemo(() => {
    // Pad input to current bitwidth
    const padded = input.padStart(bitWidth, '0').slice(-bitWidth); // Take last N bits
    
    // 1. One's Complement (Invert bits)
    const onesCompArray = padded.split('').map(bit => bit === '0' ? '1' : '0');
    const onesCompStr = onesCompArray.join('');

    // 2. Two's Complement logic (Add 1 to One's Complement)
    // We need to visualize the carry propagation
    const twosCompSteps = [];
    let carry = 1; // We start by adding 1
    const resultBits = [];

    for (let i = onesCompArray.length - 1; i >= 0; i--) {
      const bit = parseInt(onesCompArray[i]);
      const sum = bit + carry;
      const res = sum % 2;
      const newCarry = Math.floor(sum / 2);
      
      twosCompSteps.unshift({
        originalBit: bit,
        carryIn: carry,
        result: res,
        newCarry: newCarry
      });
      resultBits.unshift(res);
      carry = newCarry;
    }
    
    const twosCompStr = resultBits.join('');

    return {
      original: padded,
      onesComp: onesCompStr,
      twosComp: twosCompStr,
      additionSteps: twosCompSteps
    };
  }, [input, bitWidth]);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 md:space-y-12 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Input Section - Stacked on Mobile */}
      <div className="bg-white border border-brand-lightGray rounded-lg md:rounded-sm p-4 md:p-6 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-start md:items-end justify-between">
          <div className="w-full">
            <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold mb-2 block">
              Número Binario (Positivo)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder="0101"
              className="w-full bg-brand-gray border border-transparent focus:bg-white focus:border-brand-black py-3 px-4 text-2xl font-mono text-brand-black rounded-sm outline-none transition-all placeholder-brand-lightGray"
            />
          </div>
          
          {/* Bit Width Selector */}
          <div className="w-full md:w-auto">
             <label className="text-[10px] uppercase tracking-widest text-brand-midGray font-semibold mb-2 block md:hidden">
               Longitud de Bits
             </label>
             <div className="grid grid-cols-3 gap-2 md:flex">
                {[4, 8, 16].map(width => (
                  <button
                    key={width}
                    onClick={() => setBitWidth(width)}
                    className={`flex items-center justify-center py-3 md:py-2 px-1 md:px-4 text-xs md:text-xs font-mono border rounded-sm transition-all active:scale-95 touch-manipulation whitespace-nowrap ${
                      bitWidth === width 
                      ? 'bg-brand-black text-white border-brand-black shadow-md' 
                      : 'text-brand-midGray border-brand-lightGray hover:border-brand-midGray bg-transparent'
                    }`}
                  >
                    {width} bits
                  </button>
                ))}
             </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-brand-midGray leading-relaxed">
          El sistema ajusta a {bitWidth} bits para la representación.
        </p>
      </div>

      {/* 1. ONE'S COMPLEMENT VISUALIZATION */}
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-brand-black uppercase tracking-widest border-b border-brand-lightGray pb-2">
          Paso 1: Complemento a 1
        </h3>
        <p className="text-sm text-brand-midGray">Inversión de bits (NOT).</p>
        
        <div className="bg-brand-gray/20 p-4 md:p-6 rounded-sm flex flex-col items-center overflow-x-auto scrollbar-hide">
          <div className="inline-grid gap-x-2 md:gap-x-3 gap-y-2 justify-items-center" style={{ gridTemplateColumns: `repeat(${bitWidth}, min-content)` }}>
            
            {/* Original Row */}
            {data.original.split('').map((bit, i) => (
               <div key={`orig-${i}`} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center border border-brand-lightGray bg-white text-brand-midGray font-mono text-lg rounded-sm">
                 {bit}
               </div>
            ))}

            {/* Arrows */}
            {data.original.split('').map((_, i) => (
               <div key={`arrow-${i}`} className="text-brand-midGray/50 animate-in fade-in slide-in-from-top-2 duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                 <ArrowDown size={14} className="md:w-4 md:h-4" />
               </div>
            ))}

            {/* Inverted Row */}
            {data.onesComp.split('').map((bit, i) => (
               <div key={`inv-${i}`} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center border border-brand-black bg-brand-black text-white font-mono text-lg font-bold rounded-sm animate-in zoom-in-50 duration-500" style={{ animationDelay: `${i * 100 + 200}ms` }}>
                 {bit}
               </div>
            ))}
            
          </div>
        </div>
      </div>

      {/* 2. TWO'S COMPLEMENT VISUALIZATION */}
      <div className="space-y-4 pb-12">
        <h3 className="text-sm font-semibold text-brand-black uppercase tracking-widest border-b border-brand-lightGray pb-2">
          Paso 2: Complemento a 2
        </h3>
        <p className="text-sm text-brand-midGray">Sumar 1 al resultado anterior.</p>

        <div className="bg-brand-gray/20 p-4 md:p-8 rounded-sm flex flex-col items-center overflow-x-auto scrollbar-hide">
           <div className="inline-block relative min-w-full md:min-w-0">
             <div className="grid font-mono text-lg md:text-2xl gap-x-2 md:gap-x-4 justify-end justify-items-center" 
                  style={{ gridTemplateColumns: `repeat(${data.additionSteps.length + 1}, min-content)` }}>
                
                {/* Carry Row */}
                <div className="col-span-1"></div>
                {data.additionSteps.map((step, idx) => (
                   <div key={`carry-${idx}`} className="text-center h-6 text-brand-midGray text-[10px] md:text-xs flex items-end justify-center pb-1">
                      {step.carryIn > 0 && idx === data.additionSteps.length - 1 ? (
                        <span className="text-brand-black font-bold animate-pulse">+1</span> 
                      ) : step.carryIn > 0 ? (
                        <span className="animate-in fade-in slide-in-from-right-2 duration-300">1</span>
                      ) : null}
                   </div>
                ))}

                {/* Operand (Ones Complement) */}
                <div className="col-span-1"></div>
                {data.additionSteps.map((step, idx) => (
                   <div key={`op-${idx}`} className="text-center py-1 text-brand-midGray">{step.originalBit}</div>
                ))}

                {/* Divider */}
                <div className="col-span-full h-px bg-brand-black/20 my-1 relative w-full"></div>

                {/* Result (Twos Complement) */}
                <div className="flex items-center justify-center text-brand-black font-bold text-xs md:text-sm mr-1 md:mr-2">
                   =
                </div>
                {data.additionSteps.map((step, idx) => (
                   <div key={`res-${idx}`} className="text-center font-bold text-brand-black bg-brand-black text-white rounded-sm w-7 h-7 md:w-9 md:h-9 flex items-center justify-center shadow-md animate-in zoom-in-90 duration-300 text-sm md:text-base" style={{ animationDelay: `${(data.additionSteps.length - 1 - idx) * 100}ms` }}>
                      {step.result}
                   </div>
                ))}

             </div>
           </div>
        </div>

        <div className="bg-brand-black p-4 rounded-sm text-center animate-in slide-in-from-bottom-4 duration-700 delay-300 shadow-lg">
           <p className="text-brand-midGray text-[10px] md:text-xs uppercase tracking-widest mb-1">Resultado Final</p>
           <p className="text-white font-mono text-xl md:text-2xl tracking-widest">{data.twosComp}</p>
        </div>

      </div>
    </div>
  );
};

export default ComplementVisualizer;