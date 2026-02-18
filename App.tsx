import React, { useState } from 'react';
import { Tab } from './types';
import BinaryCalculator from './components/BinaryCalculator';
import NumberConverter from './components/NumberConverter';
import ComplementVisualizer from './components/ComplementVisualizer';
import { Cpu, Calculator as CalcIcon, RefreshCw, FlipVertical } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.CALCULATOR);

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans text-brand-black selection:bg-brand-black selection:text-white">
      
      {/* Header - Compact on mobile */}
      <header className="pt-8 md:pt-12 pb-6 md:pb-8 px-6 text-center animate-in slide-in-from-top-4 duration-500">
        <div className="inline-flex items-center justify-center p-3 bg-brand-black text-white rounded-full mb-4 shadow-lg shadow-black/10 scale-90 md:scale-100 transition-transform">
          <Cpu size={24} strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-brand-black mb-2">
          Lógica Binaria
        </h1>
        <p className="text-brand-midGray text-xs md:text-sm max-w-md mx-auto leading-relaxed">
          Herramientas Binarias
        </p>
      </header>

      {/* Navigation - Horizontal scroll on small screens if needed, refined spacing */}
      <div className="sticky top-0 z-20 bg-[#FAFAFA]/95 backdrop-blur-sm py-2 mb-4 px-4 w-full border-b border-transparent transition-all">
        <div className="flex justify-center">
          <div className="bg-brand-gray p-1 rounded-lg inline-flex border border-brand-lightGray overflow-x-auto max-w-full no-scrollbar snap-x">
            <button
              onClick={() => setActiveTab(Tab.CALCULATOR)}
              className={`flex-shrink-0 snap-center flex items-center gap-2 px-3 md:px-6 py-2.5 rounded-md text-xs md:text-sm font-medium transition-all select-none ${
                activeTab === Tab.CALCULATOR
                  ? 'bg-white text-brand-black shadow-sm ring-1 ring-black/5'
                  : 'text-brand-midGray hover:text-brand-darkGray hover:bg-black/5'
              }`}
            >
              <CalcIcon size={16} />
              Calculadora
            </button>
            <button
              onClick={() => setActiveTab(Tab.CONVERTER)}
              className={`flex-shrink-0 snap-center flex items-center gap-2 px-3 md:px-6 py-2.5 rounded-md text-xs md:text-sm font-medium transition-all select-none ${
                activeTab === Tab.CONVERTER
                  ? 'bg-white text-brand-black shadow-sm ring-1 ring-black/5'
                  : 'text-brand-midGray hover:text-brand-darkGray hover:bg-black/5'
              }`}
            >
              <RefreshCw size={16} />
              Conversor
            </button>
            <button
              onClick={() => setActiveTab(Tab.COMPLEMENT)}
              className={`flex-shrink-0 snap-center flex items-center gap-2 px-3 md:px-6 py-2.5 rounded-md text-xs md:text-sm font-medium transition-all select-none ${
                activeTab === Tab.COMPLEMENT
                  ? 'bg-white text-brand-black shadow-sm ring-1 ring-black/5'
                  : 'text-brand-midGray hover:text-brand-darkGray hover:bg-black/5'
              }`}
            >
              <FlipVertical size={16} />
              Complementos
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pb-20">
        {activeTab === Tab.CALCULATOR && <BinaryCalculator />}
        {activeTab === Tab.CONVERTER && <NumberConverter />}
        {activeTab === Tab.COMPLEMENT && <ComplementVisualizer />}
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-[10px] text-brand-midGray uppercase tracking-widest border-t border-brand-lightGray/50 mx-6">
        Ingeniería en Computación
      </footer>
    </div>
  );
};

export default App;