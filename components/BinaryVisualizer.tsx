import React, { useMemo } from 'react';
import { Operation } from '../types';

interface BinaryVisualizerProps {
  bin1: string;
  bin2: string;
  operation: Operation;
}

const BinaryVisualizer: React.FC<BinaryVisualizerProps> = ({ bin1, bin2, operation }) => {
  // --- ADDITION / SUBTRACTION VISUALIZER ---
  const addSubData = useMemo(() => {
    if (operation === Operation.MULTIPLY) return null;

    const sign1 = bin1.startsWith('-') ? -1 : 1;
    const sign2 = bin2.startsWith('-') ? -1 : 1;
    
    const absBin1 = bin1.replace('-', '');
    const absBin2 = bin2.replace('-', '');
    
    const num1 = parseInt(absBin1, 2) || 0;
    const num2 = parseInt(absBin2, 2) || 0;
    
    let effOp = Operation.ADD;
    let topNumStr = absBin1;
    let bottomNumStr = absBin2;
    
    let val1 = num1 * sign1;
    let val2 = num2 * sign2;
    
    if (operation === Operation.SUBTRACT) {
      val2 = -val2; 
    }

    const finalVal = val1 + val2;
    const finalSign = finalVal < 0 ? -1 : 1;
    
    // Determine effective operation on magnitudes
    if ((val1 >= 0 && val2 >= 0) || (val1 < 0 && val2 < 0)) {
        effOp = Operation.ADD;
        if (num2 > num1) {
            topNumStr = absBin2;
            bottomNumStr = absBin1;
        }
    } else {
        effOp = Operation.SUBTRACT;
        if (num1 >= num2) {
            topNumStr = absBin1;
            bottomNumStr = absBin2;
        } else {
            topNumStr = absBin2;
            bottomNumStr = absBin1;
        }
    }

    const len = Math.max(topNumStr.length, bottomNumStr.length);
    const topPadded = topNumStr.padStart(len, '0');
    const bottomPadded = bottomNumStr.padStart(len, '0');

    const cols = [];
    let carry = 0;

    for (let i = len - 1; i >= 0; i--) {
        const bitA = parseInt(topPadded[i]);
        const bitB = parseInt(bottomPadded[i]);
        let resBit = 0;
        let newCarry = 0;

        if (effOp === Operation.ADD) {
            const sum = bitA + bitB + carry;
            resBit = sum % 2;
            newCarry = Math.floor(sum / 2);
        } else {
            // Subtraction
            let sub = bitA - bitB - carry;
            if (sub < 0) {
                sub += 2;
                newCarry = 1;
            } else {
                newCarry = 0;
            }
            resBit = sub;
        }

        cols.unshift({
            bitA,
            bitB,
            carryIn: carry,
            result: resBit,
            carryOut: newCarry 
        });
        
        carry = newCarry;
    }

    if (effOp === Operation.ADD && carry > 0) {
        cols.unshift({
            bitA: 0,
            bitB: 0,
            carryIn: carry,
            result: 1,
            carryOut: 0
        });
    }

    return {
        steps: cols,
        effectiveOp: effOp,
        isNegativeResult: finalSign < 0
    };
  }, [bin1, bin2, operation]);

  // --- MULTIPLICATION VISUALIZER ---
  const mulData = useMemo(() => {
    if (operation !== Operation.MULTIPLY) return null;

    const absBin1 = bin1.replace('-', '');
    const absBin2 = bin2.replace('-', '');
    
    // For visualization, we treat as positive magnitudes and apply sign at end
    const sign1 = bin1.startsWith('-') ? -1 : 1;
    const sign2 = bin2.startsWith('-') ? -1 : 1;
    const finalSign = sign1 * sign2;

    const num1 = parseInt(absBin1, 2) || 0;
    const num2 = parseInt(absBin2, 2) || 0;
    const product = num1 * num2;
    const productStr = product.toString(2);

    const partials = [];
    // Iterate from right to left of the multiplier (bottom number)
    for (let i = 0; i < absBin2.length; i++) {
        const bit = absBin2[absBin2.length - 1 - i];
        let val = '0';
        if (bit === '1') {
            val = absBin1;
        } else {
            val = '0'.repeat(absBin1.length);
        }
        partials.push({ val, shift: i });
    }

    // Determine grid width based on final result length (or operands if result is 0)
    const totalWidth = Math.max(productStr.length, absBin1.length + absBin2.length);

    return {
        top: absBin1,
        bottom: absBin2,
        partials,
        result: productStr,
        finalSign,
        totalWidth
    };
  }, [bin1, bin2, operation]);


  // RENDER: Addition / Subtraction
  if (addSubData) {
    const { steps, effectiveOp, isNegativeResult } = addSubData;
    return (
        <div className="w-full">
            <div className="inline-block min-w-full flex flex-col items-center">
                <div className="grid font-mono text-xl md:text-2xl gap-x-3 md:gap-x-4 justify-center" 
                    style={{ gridTemplateColumns: `repeat(${steps.length + 1}, min-content)` }}>
                    
                    {/* Carries */}
                    <div className="col-span-1"></div>
                    {steps.map((step, idx) => (
                        <div key={`carry-${idx}`} className="text-center h-8 text-brand-midGray text-sm md:text-base flex items-end justify-center">
                            {step.carryIn > 0 && (
                                <span className="animate-in fade-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${(steps.length - 1 - idx) * 100}ms` }}>1</span>
                            )}
                        </div>
                    ))}

                    {/* Top Operand */}
                    <div className="col-span-1"></div>
                    {steps.map((step, idx) => (
                        <div key={`top-${idx}`} className="text-center py-1 text-brand-darkGray">{step.bitA}</div>
                    ))}

                    {/* Bottom Operand + Op */}
                    <div className="text-brand-midGray font-bold flex items-center justify-center">{effectiveOp}</div>
                    {steps.map((step, idx) => (
                        <div key={`btm-${idx}`} className="text-center py-1 text-brand-darkGray">{step.bitB}</div>
                    ))}

                    {/* Line */}
                    <div className="col-span-full h-px bg-brand-black/20 my-1"></div>

                    {/* Result */}
                    <div className="text-brand-midGray font-bold flex items-center justify-center">
                        {isNegativeResult ? '-' : ''}
                    </div>
                    {steps.map((step, idx) => (
                        <div key={`res-${idx}`} className="text-center font-bold text-brand-black">
                            <span className="animate-in zoom-in-50 duration-300 block" style={{ animationDelay: `${(steps.length - 1 - idx) * 100 + 200}ms` }}>
                                {step.result}
                            </span>
                        </div>
                    ))}
                </div>
                <p className="text-[10px] uppercase tracking-widest text-brand-midGray mt-6">
                    {effectiveOp === Operation.ADD ? 'Suma de Magnitudes' : 'Resta de Magnitudes'}
                </p>
            </div>
        </div>
    );
  }

  // RENDER: Multiplication
  if (mulData) {
    const { top, bottom, partials, result, finalSign, totalWidth } = mulData;
    
    // We use a flex column layout with right alignment for simple staggered view
    // Using monospace font ensures character alignment
    return (
        <div className="w-full flex flex-col items-center">
             <div className="font-mono text-xl md:text-2xl flex flex-col items-end">
                {/* Top Operand */}
                <div className="tracking-widest text-brand-darkGray mb-1">{top}</div>
                {/* Bottom Operand */}
                <div className="tracking-widest text-brand-darkGray mb-2 relative">
                    <span className="absolute -left-6 text-brand-midGray">×</span>
                    {bottom}
                </div>
                
                {/* Line */}
                <div className="w-full h-px bg-brand-black/20 mb-2"></div>

                {/* Partial Products */}
                {partials.map((p, i) => (
                    <div key={i} className="tracking-widest text-brand-midGray animate-in fade-in slide-in-from-right-4 duration-500" style={{ paddingRight: `${p.shift * 0.6}em`, animationDelay: `${i * 150}ms` }}>
                        {p.val}
                    </div>
                ))}

                {/* Line */}
                <div className="w-full h-px bg-brand-black/20 my-2"></div>

                {/* Result */}
                <div className="tracking-widest font-bold text-brand-black flex gap-2 animate-in zoom-in-95 duration-500 delay-500">
                    {finalSign < 0 && <span className="text-brand-midGray">-</span>}
                    {result}
                </div>
             </div>
             <p className="text-[10px] uppercase tracking-widest text-brand-midGray mt-6">
                Multiplicación de Magnitudes
            </p>
        </div>
    );
  }

  return null;
};

export default BinaryVisualizer;