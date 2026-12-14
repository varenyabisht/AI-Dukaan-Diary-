// PLANS: what is free and what needs the ₹99 plan.
export const PLANS = { free: { price: 0, features: ['voice', 'sales', 'udhaar', 'demand'] },
  pro: { price: 99, features: ['voice', 'sales', 'udhaar', 'demand', 'restockTips', 'reportShare', 'udhaarReminders'] } };
export const canUse = (S, feature) => PLANS[S.pro ? 'pro' : 'free'].features.includes(feature);
