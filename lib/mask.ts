// We mask passports and NIDs in pasted text before the model sees it; rules never
// need them. Wallets and phones stay in the document because R01 reads them, but are
// partly masked in the displayed text and the known-flags list (see lib/privacy.ts). These patterns are Bangladesh-centric and will
// miss foreign ID formats. Owner: Adeel.

/** Returns text with BD passport numbers replaced; other formats are untouched. */
export function maskPassports(text: string): string {
  return text.replace(/\b([A-Z]{1,2})[- ]?(\d{6,8})\b/g, (_m, p1: string) => `${p1}•••••••`);
}

/** Returns text with standalone 10/13/17-digit NIDs masked, leaving phone numbers alone. */
export function maskNid(text: string): string {
  return text.replace(/(^|\D)(\d{10}|\d{13}|\d{17})(\D|$)/g, (_m, a: string, n: string, b: string) =>
    `${a}${n.slice(0, 2)}••••••${n.slice(-2)}${b}`
  );
}

/** Returns text with BD mobile numbers partly masked. */
export function maskPhone11(text: string): string {
  return text.replace(/\b01[3-9]\d{8}\b/g, (m) => `${m.slice(0, 3)}••••${m.slice(-2)}`);
}

/** Returns text safe to show: IDs fully masked, phones partly masked. */
export function maskForDisplay(text: string): string {
  return maskPhone11(maskNid(maskPassports(text)));
}

/** Returns a partly masked identifier for storage and logs. */
export function maskIdentifier(id: string): string {
  if (/^01[3-9]\d{8}$/.test(id)) return maskPhone11(id);
  if (/^[A-Z]{1,2}\d{6,8}$/i.test(id)) return `${id.slice(0, 2)}•••••••`;
  return id;
}

/** Returns the unique BD mobile-like numbers found in free text. */
export function extractWalletNumbers(text: string): string[] {
  const compact = text.replace(/[-\s]/g, "");
  const matches = compact.match(/01[3-9]\d{8}/g) || [];
  return Array.from(new Set(matches));
}
