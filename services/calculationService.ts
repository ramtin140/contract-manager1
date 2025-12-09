
import { ContractConfig, PaymentPattern, PaymentScheduleItem, ManualMode } from '../types';

export const calculateSchedule = (config: ContractConfig): PaymentScheduleItem[] => {
  const schedule: PaymentScheduleItem[] = [];
  // Handle undefined baseAmount gracefully
  const initialBaseAmount = config.baseAmount || 0;
  
  const totalMonths = (config.durationYears * 12) + config.durationMonths;
  let currentMonthCursor = 0;
  let currentAnnualBase = initialBaseAmount;
  let periodCounter = 1;
  const startDateObj = new Date(config.startDate);

  // Variables for Step Calculation
  let stepCursor = 0; // Which step are we currently in?
  let yearsSpentInCurrentStep = 0;
  
  // To handle compounding correctly in steps:
  // Step 1 (2 years, 0%): Amt, Amt
  // Step 2 (2 years, 20%): Amt*1.2, Amt*1.2
  // We need to know when we *enter* a new step to apply the increase to the *previous step's* amount.

  while (currentMonthCursor < totalMonths) {
    const remainingMonths = totalMonths - currentMonthCursor;
    const durationMonths = remainingMonths >= 12 ? 12 : remainingMonths;
    const isPartial = durationMonths < 12;

    let appliedRate = 0;

    // Logic per pattern
    switch (config.pattern) {
      case PaymentPattern.FIXED_PERCENTAGE:
        if (periodCounter > 1) {
          appliedRate = config.fixedRate;
          currentAnnualBase = currentAnnualBase * (1 + (appliedRate / 100));
        }
        break;

      case PaymentPattern.DELAYED_INCREASE:
        if (periodCounter > config.delayedYears) {
          // If we just exited the delayed period or are in subsequent years
          // Usually delayed increase implies: Year 1-N: Base. Year N+1: Base + X%. Year N+2: (Base+X%) + X% ? 
          // OR does it mean Year N+1 gets X% increase and then fixed?
          // Based on "contract yearly increase", usually it compounds every year after delay.
          appliedRate = config.delayedRateAfter;
          currentAnnualBase = currentAnnualBase * (1 + (appliedRate / 100));
        }
        break;

      case PaymentPattern.MANUAL_VARIABLE:
        if (periodCounter > 1) {
          if (config.manualMode === ManualMode.FIXED_AMOUNT) {
             // Year 1 is Base Amount.
             // Year 2 corresponds to variableAmounts[0]
             const amountIndex = periodCounter - 2;
             const targetAmount = config.variableAmounts[amountIndex];
             
             if (targetAmount !== undefined && targetAmount !== null) {
                // Calculate implied rate for display
                if (currentAnnualBase > 0) {
                  appliedRate = ((targetAmount - currentAnnualBase) / currentAnnualBase) * 100;
                }
                currentAnnualBase = targetAmount;
             } else {
               // If undefined, usually means keep previous year amount (0% increase)
               appliedRate = 0;
             }
          } else {
             // PERCENTAGE MODE
             const rateIndex = periodCounter - 2;
             appliedRate = (config.variableRates[rateIndex] !== undefined) ? config.variableRates[rateIndex] : 0;
             currentAnnualBase = currentAnnualBase * (1 + (appliedRate / 100));
          }
        }
        break;

      case PaymentPattern.STEP_INCREASE:
        // Identify which step configuration applies to the current periodCounter
        // Steps are like: [{dur: 2, rate: 0}, {dur: 2, rate: 20}, {dur: 1, rate: 10}]
        
        const currentStepConfig = config.steps[stepCursor];
        
        // If we have a config for this step
        if (currentStepConfig) {
          // If this is the VERY FIRST year of the step, we check if we need to apply increase
          // BUT, for the first step (index 0), we usually don't apply increase on the base amount unless specified.
          // Usually Step 1 rate is 0 (base).
          
          if (yearsSpentInCurrentStep === 0 && stepCursor > 0) {
             // We just entered a new step (and it's not the first one).
             // Apply the increase percentage of this step to the previous amount.
             appliedRate = currentStepConfig.increasePercentage;
             currentAnnualBase = currentAnnualBase * (1 + (appliedRate / 100));
          } else if (yearsSpentInCurrentStep === 0 && stepCursor === 0) {
             // First year of first step. 
             // If user set a rate for step 1, should we apply it? Usually Step 1 is base.
             // Let's assume Step 1 rate is ignored or treated as 0 for the base year start.
             appliedRate = 0;
          } else {
             // We are inside a step (e.g. year 2 of a 2-year step).
             // Amount stays same as last year (FLAT within the step).
             appliedRate = 0; 
          }

          yearsSpentInCurrentStep++;

          // Check if we need to advance step cursor for NEXT loop
          if (yearsSpentInCurrentStep >= currentStepConfig.durationYears) {
            stepCursor++;
            yearsSpentInCurrentStep = 0;
          }
        } else {
          // Ran out of steps but contract continues? 
          // Option A: Keep last amount (Flat).
          // Option B: Continue last rate?
          // Let's assume Flat (0% increase) if steps are undefined.
          appliedRate = 0;
        }
        break;
    }

    const payableAmount = (currentAnnualBase / 12) * durationMonths;
    const freqMonths = config.paymentFrequencyMonths || 12; 
    const numberOfInstallments = durationMonths / freqMonths;
    const installmentAmount = payableAmount / (numberOfInstallments > 0 ? numberOfInstallments : 1);

    const periodStartDate = new Date(startDateObj);
    periodStartDate.setMonth(startDateObj.getMonth() + currentMonthCursor);
    
    const periodEndDate = new Date(periodStartDate);
    periodEndDate.setMonth(periodStartDate.getMonth() + durationMonths);
    periodEndDate.setDate(periodEndDate.getDate() - 1);

    schedule.push({
      periodIndex: periodCounter,
      startDate: periodStartDate.toISOString().split('T')[0],
      endDate: periodEndDate.toISOString().split('T')[0],
      isPartial,
      durationMonths,
      baseAnnualAmount: currentAnnualBase,
      appliedRate, // Note: For Step Increase, this shows the rate applied at the *change*, otherwise 0
      payableAmount,
      installmentAmount,
      installmentCount: Math.ceil(numberOfInstallments)
    });

    currentMonthCursor += durationMonths;
    periodCounter++;
  }

  return schedule;
};