// ============================================================
// Privacy helpers — masking before display/logging.
//
// Design note (Adeel): wallet/phone numbers are KEPT for fraud
// detection (rule R01 depends on them) but masked everywhere we
// display or log text. Passport and NID numbers are masked even
// before the LLM call, because they are never needed for the rules.
// ============================================================

/** Mask Bangladeshi passport numbers: BX1234567 -> BX••••••• */
export function maskPassports(text: string): string {
  return text.replace(/\b([A-Z]{1,2})[- ]?(\d{6,8})\b/g, (_m, p1: string) => `${p1}•••••••`);
}

/** Mask NIDs (10 / 13 / 17 digits standalone) — but NOT 11-digit phone/wallet numbers. */
export function maskNid(text: string): string {
  return text.replace(/(^|\D)(\d{10}|\d{13}|\d{17})(\D|$)/g, (_m, a: string, n: string, b: string) =>
    `${a}${n.slice(0, 2)}••••••${n.slice(-2)}${b}`
  );
}

/** Show only first 3 + last 2 digits of an 11-digit mobile/wallet number. */
export function maskPhone11(text: string): string {
  return text.replace(/\b01[3-9]\d{8}\b/g, (m) => `${m.slice(0, 3)}••••${m.slice(-2)}`);
}

/** For display + logs: passports/NIDs fully masked, phones partially masked. */
export function maskForDisplay(text: string): string {
  return maskPhone11(maskNid(maskPassports(text)));
}

/** For storage/logging of numbers that identify reports: partial mask. */
export function maskIdentifier(id: string): string {
  if (/^01[3-9]\d{8}$/.test(id)) return maskPhone11(id);
  if (/^[A-Z]{1,2}\d{6,8}$/i.test(id)) return `${id.slice(0, 2)}•••••••`;
  return id;
}

/** Collect wallet-like numbers (11-digit BD mobile) from free text. */
export function extractWalletNumbers(text: string): string[] {
  const compact = text.replace(/[-\s]/g, "");
  const matches = compact.match(/01[3-9]\d{8}/g) || [];
  return Array.from(new Set(matches));
}
