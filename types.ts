
export enum PaymentPattern {
  FIXED_PERCENTAGE = 'FIXED_PERCENTAGE',
  DELAYED_INCREASE = 'DELAYED_INCREASE', // e.g., first 2 years 0%, then 5%
  MANUAL_VARIABLE = 'MANUAL_VARIABLE', // Custom per year
  STEP_INCREASE = 'STEP_INCREASE', // Block/Step based (e.g., 2 years fixed, next 2 years +20%)
}

export enum PaymentFrequency {
  MONTHLY = 1,
  QUARTERLY = 3,
  SEMI_ANNUAL = 6,
  ANNUAL = 12
}

export enum ManualMode {
  PERCENTAGE = 'PERCENTAGE',
  FIXED_AMOUNT = 'FIXED_AMOUNT'
}

export interface StepConfig {
  durationYears: number;
  increasePercentage: number;
}

export interface ContractConfig {
  siteName: string;
  contractNumber: string;
  baseAmount: number | undefined; // Changed to allow empty state for placeholder
  startDate: string; // YYYY-MM-DD (Gregorian stored)
  durationYears: number;
  durationMonths: number;
  pattern: PaymentPattern;
  paymentFrequencyMonths: number; // 1, 3, 6, 12
  
  // Pattern specific configs
  fixedRate: number; // For FIXED_PERCENTAGE
  delayedYears: number; // For DELAYED_INCREASE
  delayedRateAfter: number; // For DELAYED_INCREASE
  
  // Manual Variable Configs
  manualMode: ManualMode; // PERCENTAGE or FIXED_AMOUNT
  variableRates: number[]; // For MANUAL_VARIABLE (index 0 = year 2 increase)
  variableAmounts: (number | undefined)[]; // For MANUAL_VARIABLE FIXED_AMOUNT (index 0 = year 2 amount)
  
  steps: StepConfig[]; // For STEP_INCREASE
}

export interface PaymentScheduleItem {
  periodIndex: number; // 1, 2, 3...
  startDate: string;
  endDate: string;
  isPartial: boolean; // If it's a broken period (months < 12)
  durationMonths: number;
  baseAnnualAmount: number; // What the full year would be
  appliedRate: number; // The % increase applied to get here
  payableAmount: number; // The actual amount to pay (pro-rated if partial)
  installmentAmount: number; // Amount per payment (based on frequency)
  installmentCount: number; // Number of payments in this period
}