
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calculator, Calendar, 
  TrendingUp, AlertCircle, Save, CheckCircle2, 
  Building2, Percent, Clock, ChevronDown, Coins, Trash2, Plus,
  ListOrdered, DollarSign
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import { ContractConfig, PaymentPattern, PaymentScheduleItem, ManualMode } from './types';
import { calculateSchedule } from './services/calculationService';
import { Sidebar } from './components/Sidebar';
import { StatCard } from './components/StatCard';
import { formatCurrency, toPersianDate, calculateEndDate, jalaaliToGregorian, gregorianToJalaali, PERSIAN_MONTHS } from './utils';

const App: React.FC = () => {
  // --- State ---
  const [config, setConfig] = useState<ContractConfig>({
    siteName: '',
    contractNumber: '',
    baseAmount: undefined, // Initial empty state for placeholder
    startDate: new Date().toISOString().split('T')[0],
    durationYears: 5,
    durationMonths: 0,
    pattern: PaymentPattern.FIXED_PERCENTAGE,
    paymentFrequencyMonths: 1,
    fixedRate: 15,
    delayedYears: 2,
    delayedRateAfter: 20,
    manualMode: ManualMode.PERCENTAGE,
    variableRates: [10, 15, 20, 25, 25],
    variableAmounts: [], // Will hold fixed amounts for year 2+
    steps: [
      { durationYears: 2, increasePercentage: 0 }, // Step 1: 2 years, Base
      { durationYears: 2, increasePercentage: 20 }, // Step 2: Next 2 years, 20% UP
      { durationYears: 1, increasePercentage: 15 }, // Step 3: Last 1 year, 15% UP
    ]
  });

  const [schedule, setSchedule] = useState<PaymentScheduleItem[]>([]);
  const [jalaliDate, setJalaliDate] = useState({ jy: 1403, jm: 1, jd: 1 });

  // --- Effects ---
  useEffect(() => {
    const d = new Date(config.startDate);
    const j = gregorianToJalaali(d.getFullYear(), d.getMonth() + 1, d.getDate());
    setJalaliDate(j);
  }, []); 

  useEffect(() => {
    const calc = calculateSchedule(config);
    setSchedule(calc);
  }, [config]);

  // --- Handlers ---
  const handleInputChange = (field: keyof ContractConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleVariableRateChange = (index: number, value: number) => {
    const newRates = [...config.variableRates];
    newRates[index] = value;
    setConfig(prev => ({ ...prev, variableRates: newRates }));
  };

  const handleVariableAmountChange = (index: number, value: string) => {
    const rawValue = value.replace(/,/g, '').replace(/\D/g, '');
    const numValue = rawValue ? parseInt(rawValue, 10) : undefined;
    const newAmounts = [...config.variableAmounts];
    newAmounts[index] = numValue;
    setConfig(prev => ({ ...prev, variableAmounts: newAmounts }));
  };

  const handleBaseAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, '').replace(/\D/g, '');
    const numValue = rawValue ? parseInt(rawValue, 10) : undefined;
    handleInputChange('baseAmount', numValue);
  };

  const handleJalaliChange = (field: 'jy' | 'jm' | 'jd', value: number) => {
    const newJalali = { ...jalaliDate, [field]: value };
    setJalaliDate(newJalali);
    const g = jalaaliToGregorian(newJalali.jy, newJalali.jm, newJalali.jd);
    const isoDate = `${g.gy}-${String(g.gm).padStart(2, '0')}-${String(g.gd).padStart(2, '0')}`;
    handleInputChange('startDate', isoDate);
  };

  // Step Handlers
  const addStep = () => {
    setConfig(prev => ({
      ...prev,
      steps: [...prev.steps, { durationYears: 1, increasePercentage: 10 }]
    }));
  };

  const removeStep = (index: number) => {
    if (config.steps.length > 1) {
      const newSteps = config.steps.filter((_, i) => i !== index);
      setConfig(prev => ({ ...prev, steps: newSteps }));
    }
  };

  const updateStep = (index: number, field: 'durationYears' | 'increasePercentage', value: number) => {
    const newSteps = [...config.steps];
    newSteps[index] = { ...newSteps[index], [field]: value };
    setConfig(prev => ({ ...prev, steps: newSteps }));
  };

  // --- Computed Stats ---
  const totalContractValue = useMemo(() => schedule.reduce((sum, item) => sum + item.payableAmount, 0), [schedule]);
  const endDate = useMemo(() => calculateEndDate(config.startDate, config.durationYears, config.durationMonths), [config.startDate, config.durationYears, config.durationMonths]);

  const getFrequencyLabel = (freq: number) => {
    switch(freq) {
      case 1: return 'ماهانه';
      case 3: return 'سه ماهه (فصلی)';
      case 6: return 'شش ماهه (نیم‌سال)';
      case 12: return 'سالانه';
      default: return 'سایر';
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-row-reverse" dir="rtl">
      
      <Sidebar />

      <main className="flex-1 lg:mr-72 p-6 lg:p-10 transition-all duration-300">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3 tracking-tight">
              <div className="bg-primary-100 p-2.5 rounded-xl text-primary-600">
                <Calculator size={28} strokeWidth={2.5} />
              </div>
              محاسبه‌گر قرارداد
            </h1>
            <p className="text-gray-500 text-sm mt-2 font-medium pr-1">مدیریت هوشمند تعهدات مالی و ساختار پرداخت سایت‌ها</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
             <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition shadow-sm font-bold text-sm">
                <Save size={18} />
                پیش‌نویس
             </button>
             <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition shadow-lg shadow-primary-500/20 font-bold text-sm">
                <CheckCircle2 size={18} />
                ثبت نهایی
             </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard 
            title="ارزش کل قرارداد (برآورد)" 
            value={`${formatCurrency(totalContractValue)}`}
            unit="ریال"
            icon={<Coins size={22} />}
            colorClass="bg-white ring-1 ring-black/5"
            iconBg="bg-amber-50 text-amber-600"
          />
           <StatCard 
            title="تاریخ اتمام قرارداد" 
            value={toPersianDate(endDate)}
            icon={<Calendar size={22} />}
            colorClass="bg-white ring-1 ring-black/5"
            iconBg="bg-blue-50 text-blue-600"
          />
           <StatCard 
            title="تعداد دوره‌های مالی" 
            value={schedule.length.toString()}
            unit="دوره"
            icon={<TrendingUp size={22} />}
            colorClass="bg-white ring-1 ring-black/5"
            iconBg="bg-emerald-50 text-emerald-600"
          />
           <StatCard 
            title="مبلغ پایه اولیه" 
            value={`${formatCurrency(config.baseAmount || 0)}`}
            unit="ریال"
            icon={<Building2 size={22} />}
            colorClass="bg-white ring-1 ring-black/5"
            iconBg="bg-purple-50 text-purple-600"
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Inputs (Configuration) */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Base Info Card */}
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 lg:p-7">
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                <div className="w-1 h-6 bg-primary-500 rounded-full"></div>
                اطلاعات پایه قرارداد
              </h3>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">نام سایت / کد سایت</label>
                  <div className="relative group">
                    <input 
                      type="text" 
                      className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl px-4 pl-10 py-3 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all placeholder:text-gray-400"
                      placeholder="مثال: BTS-Tehran-204"
                      value={config.siteName}
                      onChange={(e) => handleInputChange('siteName', e.target.value)}
                    />
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                  </div>
                </div>

                <div>
                   <label className="block text-sm font-bold text-gray-700 mb-2">تاریخ شروع (شمسی)</label>
                   <div className="grid grid-cols-3 gap-2" dir="ltr">
                      <input 
                         type="number" 
                         min="1300" max="1500"
                         className="bg-gray-50 border border-gray-200 rounded-xl px-2 py-3 text-center text-sm font-bold text-gray-800 focus:bg-white focus:border-primary-500 outline-none"
                         value={jalaliDate.jy}
                         onChange={(e) => handleJalaliChange('jy', Number(e.target.value))}
                         placeholder="سال"
                      />
                      <select 
                         className="bg-gray-50 border border-gray-200 rounded-xl px-1 py-3 text-center text-sm font-bold text-gray-800 focus:bg-white focus:border-primary-500 outline-none"
                         value={jalaliDate.jm}
                         onChange={(e) => handleJalaliChange('jm', Number(e.target.value))}
                         dir="rtl"
                      >
                         {PERSIAN_MONTHS.map((m, i) => (
                           <option key={i} value={i + 1}>{m}</option>
                         ))}
                      </select>
                      <input 
                         type="number" 
                         min="1" max="31"
                         className="bg-gray-50 border border-gray-200 rounded-xl px-2 py-3 text-center text-sm font-bold text-gray-800 focus:bg-white focus:border-primary-500 outline-none"
                         value={jalaliDate.jd}
                         onChange={(e) => handleJalaliChange('jd', Number(e.target.value))}
                         placeholder="روز"
                      />
                   </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">مبلغ پایه (ریال)</label>
                    <div className="relative">
                    <input 
                        type="text" 
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl px-4 py-3 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all dir-ltr text-left tracking-wider pl-16"
                        placeholder="مثال: 1,200,000,000"
                        value={config.baseAmount ? config.baseAmount.toLocaleString('en-US') : ''}
                        onChange={handleBaseAmountChange}
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <span className="text-[10px] font-black bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded border border-gray-300">ریال</span>
                    </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">دوره پرداخت</label>
                    <div className="relative">
                      <select 
                        className="w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-xl px-3 py-3 text-sm font-medium focus:bg-white focus:border-primary-500 outline-none appearance-none"
                        value={config.paymentFrequencyMonths}
                        onChange={(e) => handleInputChange('paymentFrequencyMonths', Number(e.target.value))}
                      >
                        <option value={1}>ماهانه</option>
                        <option value={3}>سه ماهه</option>
                        <option value={6}>شش ماهه</option>
                        <option value={12}>سالانه</option>
                      </select>
                      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">مدت قرارداد</label>
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                            <input 
                                type="number" min="1" max="20"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2 py-3 text-center font-bold focus:bg-white focus:border-primary-500 outline-none"
                                value={config.durationYears}
                                onChange={(e) => handleInputChange('durationYears', Number(e.target.value))}
                            />
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">سال</span>
                        </div>
                        <div className="relative flex-1">
                            <input 
                                type="number" min="0" max="11"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-2 py-3 text-center font-bold focus:bg-white focus:border-primary-500 outline-none"
                                value={config.durationMonths}
                                onChange={(e) => handleInputChange('durationMonths', Number(e.target.value))}
                            />
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">ماه</span>
                        </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Pattern Card */}
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 lg:p-7 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-1.5 h-full bg-primary-500 transition-all duration-300 group-hover:w-2"></div>
              <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Percent size={20} className="text-primary-600" />
                الگوی افزایش اجاره
              </h3>
              
              <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1.5 rounded-xl mb-6">
                <button 
                    onClick={() => handleInputChange('pattern', PaymentPattern.FIXED_PERCENTAGE)}
                    className={`py-2.5 text-xs font-bold rounded-lg transition-all duration-200 flex flex-col items-center gap-1 ${config.pattern === PaymentPattern.FIXED_PERCENTAGE ? 'bg-white text-primary-700 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-gray-200/50 hover:text-gray-700'}`}
                >
                    <span>ثابت سالانه</span>
                </button>
                <button 
                    onClick={() => handleInputChange('pattern', PaymentPattern.DELAYED_INCREASE)}
                    className={`py-2.5 text-xs font-bold rounded-lg transition-all duration-200 flex flex-col items-center gap-1 ${config.pattern === PaymentPattern.DELAYED_INCREASE ? 'bg-white text-primary-700 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-gray-200/50 hover:text-gray-700'}`}
                >
                    <span>دارای پیش پرداخت</span>
                </button>
                <button 
                    onClick={() => handleInputChange('pattern', PaymentPattern.STEP_INCREASE)}
                    className={`py-2.5 text-xs font-bold rounded-lg transition-all duration-200 flex flex-col items-center gap-1 ${config.pattern === PaymentPattern.STEP_INCREASE ? 'bg-white text-primary-700 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-gray-200/50 hover:text-gray-700'}`}
                >
                    <span>پلکانی (چند ساله)</span>
                </button>
                <button 
                    onClick={() => handleInputChange('pattern', PaymentPattern.MANUAL_VARIABLE)}
                    className={`py-2.5 text-xs font-bold rounded-lg transition-all duration-200 flex flex-col items-center gap-1 ${config.pattern === PaymentPattern.MANUAL_VARIABLE ? 'bg-white text-primary-700 shadow-sm ring-1 ring-black/5' : 'text-gray-500 hover:bg-gray-200/50 hover:text-gray-700'}`}
                >
                    <span>دستی متغیر</span>
                </button>
              </div>

              {/* Dynamic Inputs based on Pattern */}
              <div className="space-y-4 min-h-[140px]">
                
                {config.pattern === PaymentPattern.FIXED_PERCENTAGE && (
                  <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <label className="block text-sm font-bold text-gray-700 mb-3">درصد افزایش سالانه (ثابت)</label>
                    <div className="relative group">
                      <input 
                        type="number" 
                        className="w-full bg-white border-2 border-primary-100 rounded-xl pl-12 pr-4 py-4 text-xl font-black text-gray-800 focus:ring-4 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all shadow-sm"
                        value={config.fixedRate}
                        onChange={(e) => handleInputChange('fixedRate', Number(e.target.value))}
                      />
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-primary-50 text-primary-600 font-bold px-2 py-1 rounded text-sm">
                        %
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-3 leading-relaxed flex items-start gap-1.5">
                      <div className="bg-primary-50 text-primary-600 rounded-full p-0.5 mt-0.5"><AlertCircle size={10} /></div>
                      هر سال نسبت به سال قبل <span className="font-bold text-gray-800">{config.fixedRate} درصد</span> به مبلغ پایه اضافه می‌شود.
                    </p>
                  </div>
                )}

                {config.pattern === PaymentPattern.DELAYED_INCREASE && (
                   <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-5">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">تعداد سال‌های پیش‌پرداخت/تنفس</label>
                        <div className="relative">
                            <input 
                                type="number" min="1"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-800 focus:bg-white focus:border-primary-500 outline-none transition-all"
                                value={config.delayedYears}
                                onChange={(e) => handleInputChange('delayedYears', Number(e.target.value))}
                            />
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs text-gray-400">سال بدون افزایش</span>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">درصد افزایش پس از دوره</label>
                        <div className="relative">
                            <input 
                                type="number" 
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 pl-12 font-bold text-gray-800 focus:bg-white focus:border-primary-500 outline-none transition-all"
                                value={config.delayedRateAfter}
                                onChange={(e) => handleInputChange('delayedRateAfter', Number(e.target.value))}
                            />
                            <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-gray-200 text-gray-600 font-bold px-1.5 py-0.5 rounded text-xs">
                              %
                            </div>
                        </div>
                      </div>
                   </div>
                )}

                {config.pattern === PaymentPattern.STEP_INCREASE && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-bold text-gray-500">تعریف پله‌های زمانی قرارداد:</p>
                        </div>
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 custom-scrollbar">
                           {config.steps.map((step, idx) => (
                             <div key={idx} className="bg-gray-50 border border-gray-200 rounded-xl p-3 relative group/item hover:bg-white hover:shadow-sm transition-all">
                                <div className="flex items-center gap-2 mb-2">
                                   <div className="bg-primary-100 text-primary-700 text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full">{idx + 1}</div>
                                   <span className="text-xs font-bold text-gray-700">پله {idx + 1}</span>
                                   {config.steps.length > 1 && (
                                     <button onClick={() => removeStep(idx)} className="mr-auto text-gray-300 hover:text-red-500 transition-colors">
                                       <Trash2 size={14} />
                                     </button>
                                   )}
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                   <div>
                                     <label className="text-[10px] font-bold text-gray-400 block mb-1">مدت (سال)</label>
                                     <input 
                                       type="number" min="1"
                                       className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm font-bold text-gray-800 focus:border-primary-500 outline-none"
                                       value={step.durationYears}
                                       onChange={(e) => updateStep(idx, 'durationYears', Number(e.target.value))}
                                     />
                                   </div>
                                   <div>
                                     <label className="text-[10px] font-bold text-gray-400 block mb-1">افزایش (%)</label>
                                     <div className="relative">
                                      <input 
                                        type="number"
                                        className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-sm font-bold text-gray-800 focus:border-primary-500 outline-none pl-6"
                                        value={step.increasePercentage}
                                        onChange={(e) => updateStep(idx, 'increasePercentage', Number(e.target.value))}
                                      />
                                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-[10px]">%</span>
                                     </div>
                                   </div>
                                </div>
                                <div className="text-[10px] text-gray-400 mt-2 font-medium">
                                  {idx === 0 ? 'مبلغ پایه اعمال می‌شود' : `افزایش نسبت به پله ${idx}`}
                                </div>
                             </div>
                           ))}
                           <button 
                             onClick={addStep}
                             className="w-full py-2 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-xs font-bold hover:border-primary-400 hover:text-primary-500 transition-all flex items-center justify-center gap-1"
                           >
                             <Plus size={14} />
                             افزودن پله جدید
                           </button>
                        </div>
                    </div>
                )}

                {config.pattern === PaymentPattern.MANUAL_VARIABLE && (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                         {/* Toggle Tabs */}
                         <div className="flex bg-gray-50 rounded-lg p-1 mb-4">
                            <button
                              onClick={() => handleInputChange('manualMode', ManualMode.PERCENTAGE)}
                              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${config.manualMode === ManualMode.PERCENTAGE ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                درصد افزایش
                            </button>
                            <button
                              onClick={() => handleInputChange('manualMode', ManualMode.FIXED_AMOUNT)}
                              className={`flex-1 py-1.5 text-[10px] font-bold rounded-md transition-all ${config.manualMode === ManualMode.FIXED_AMOUNT ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                مبلغ مقطوع
                            </button>
                         </div>

                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-bold text-gray-500">
                                {config.manualMode === ManualMode.PERCENTAGE ? 'تعیین درصد برای هر سال:' : 'تعیین مبلغ سالانه (ریال):'}
                            </p>
                        </div>
                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                            {Array.from({ length: config.durationYears - 1 }).map((_, idx) => (
                                <div key={idx} className="flex items-center gap-3 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                    <span className="text-sm font-bold text-primary-700 w-16 bg-primary-50 py-1 px-2 rounded text-center">سال {idx + 2}</span>
                                    
                                    {config.manualMode === ManualMode.PERCENTAGE ? (
                                        <div className="relative flex-1">
                                            <input 
                                                type="number"
                                                className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm font-bold text-gray-800 focus:border-primary-500 outline-none text-left pl-8"
                                                value={config.variableRates[idx] || 0}
                                                onChange={(e) => handleVariableRateChange(idx, Number(e.target.value))}
                                            />
                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-bold">%</span>
                                        </div>
                                    ) : (
                                        <div className="relative flex-1">
                                            <input 
                                                type="text"
                                                className="w-full bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm font-bold text-gray-800 focus:border-primary-500 outline-none text-left pl-10 tracking-wider"
                                                value={config.variableAmounts[idx] ? config.variableAmounts[idx]?.toLocaleString('en-US') : ''}
                                                onChange={(e) => handleVariableAmountChange(idx, e.target.value)}
                                                placeholder={config.baseAmount ? config.baseAmount.toLocaleString() : '0'}
                                            />
                                            <div className="absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none">
                                                <span className="text-[9px] font-black text-gray-400">ریال</span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Output (Table & Chart) */}
          <div className="xl:col-span-8 space-y-6">
            
            {/* Chart Section */}
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 p-6 lg:p-8">
                 <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">روند رشد هزینه‌ها</h3>
                        <p className="text-sm text-gray-400 mt-1">نمودار تغییرات مبلغ پرداختی در طول دوره قرارداد</p>
                    </div>
                 </div>
                 <div className="h-[320px] w-full" dir="ltr">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={schedule} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorPayment" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis 
                                dataKey="periodIndex" 
                                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}} 
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                                tickFormatter={(val) => `سال ${val}`}
                            />
                            <YAxis 
                                tickFormatter={(val) => `${(val / 1000000).toFixed(0)} M`}
                                tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 500}}
                                tickLine={false}
                                axisLine={false}
                                dx={-10}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', padding: '12px', fontFamily: 'Vazirmatn' }}
                                formatter={(value: number) => [
                                    <span className="font-bold text-gray-800 ml-2">{formatCurrency(value)} ریال</span>, 
                                    <span className="text-gray-500 text-sm">مبلغ دوره</span>
                                ]}
                                labelStyle={{ color: '#64748b', marginBottom: '8px', fontSize: '12px' }}
                                labelFormatter={(label) => `سال ${label}`}
                                cursor={{ stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '4 4' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="payableAmount" 
                                stroke="#6366f1" 
                                strokeWidth={4}
                                fillOpacity={1} 
                                fill="url(#colorPayment)" 
                                activeDot={{ r: 6, strokeWidth: 0, fill: '#4f46e5' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                 </div>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-2xl shadow-soft border border-gray-100 overflow-hidden">
                <div className="px-6 lg:px-8 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                        <Clock size={20} className="text-primary-500" />
                        جدول اقساط و تعهدات
                    </h3>
                    <div className="flex items-center gap-3">
                        <div className="text-xs font-bold text-primary-600 bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-100">
                             دوره پرداخت: {getFrequencyLabel(config.paymentFrequencyMonths)}
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-right text-sm">
                        <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4 whitespace-nowrap">سال</th>
                                <th className="px-6 py-4 whitespace-nowrap w-[240px]">بازه زمانی</th>
                                <th className="px-6 py-4 whitespace-nowrap">رشد</th>
                                <th className="px-6 py-4 whitespace-nowrap">جمع کل دوره (ریال)</th>
                                <th className="px-6 py-4 whitespace-nowrap text-left pl-8 bg-primary-50/30 text-primary-700">مبلغ هر قسط (ریال)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {schedule.map((item, index) => (
                                <tr key={index} className={`group transition-colors ${item.isPartial ? 'bg-amber-50/30 hover:bg-amber-50/60' : 'hover:bg-gray-50/80'} ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${item.isPartial ? 'bg-amber-100 text-amber-700' : 'bg-primary-100 text-primary-700'}`}>
                                                {item.periodIndex}
                                            </div>
                                            {item.isPartial && <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-md">ناقص</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-gray-700 font-bold tracking-tight text-xs bg-gray-100 px-2 py-1 rounded-md" dir="ltr">
                                           {toPersianDate(item.startDate)} - {toPersianDate(item.endDate)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {item.appliedRate !== 0 ? (
                                            <div className={`flex items-center gap-1 px-2 py-1 rounded-lg w-fit ${item.appliedRate > 0 ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                                                <TrendingUp size={12} className={item.appliedRate < 0 ? 'rotate-180' : ''} />
                                                <span className="text-xs font-bold">{Math.abs(item.appliedRate).toFixed(1)}%</span>
                                            </div>
                                        ) : (
                                            <div className="text-gray-400 text-xs font-medium px-2">—</div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 font-black tracking-tight text-base">
                                        {formatCurrency(item.payableAmount)}
                                    </td>
                                    <td className="px-6 py-4 text-left pl-8 bg-primary-50/10">
                                        <div className="flex flex-col items-end">
                                            <span className={`font-black tracking-tight text-lg ${item.isPartial ? 'text-amber-600' : 'text-primary-700'}`}>
                                                {formatCurrency(item.installmentAmount)}
                                            </span>
                                            <span className="text-[10px] text-gray-400 mt-1">
                                                {item.installmentCount} قسط {getFrequencyLabel(config.paymentFrequencyMonths)}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot className="bg-primary-50/50 border-t-2 border-primary-100">
                            <tr>
                                <td colSpan={3} className="px-6 py-5 text-right font-bold text-gray-700">جمع کل ارزش قرارداد</td>
                                <td colSpan={2} className="px-6 py-5 text-left pl-8 text-primary-800 text-xl font-black tracking-tight">
                                    {formatCurrency(totalContractValue)} <span className="text-sm font-medium text-primary-600 align-middle">ریال</span>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;