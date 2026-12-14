/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ScannedBillResult {
  issuer: string;
  amount?: number;
  dueDate?: string;
  issueDate?: string;
  invoiceNumber?: string;
  category?: string;
  suggestedNote?: string;
  confidence: 'high' | 'medium' | 'manual_review_needed';
  detectionMethod: 'gemini_vision' | 'ocr_heuristic' | 'manual';
  rawText?: string;
}

/**
 * Validates file type and size (< 5MB) for attachments.
 */
export function validateAttachment(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Nur Bilder (JPG, PNG, WebP) und PDF-Dokumente sind als Beleg zulässig.',
    };
  }

  if (file.size > MAX_SIZE_BYTES) {
    return {
      valid: false,
      error: `Die Datei ist zu gross (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximale Dateigrösse ist 5 MB.`,
    };
  }

  return { valid: true };
}

/**
 * Converts a file to base64 Data URL.
 */
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Fehler beim Lesen der Beleg-Datei'));
    reader.readAsDataURL(file);
  });
}

/**
 * Heuristic fallback parser when AI is unavailable or offline.
 * Extracts amounts like "CHF 120.00" or Swiss dates.
 */
export function heuristicExtractBill(filename: string, textSnippet?: string): ScannedBillResult {
  const result: ScannedBillResult = {
    issuer: '',
    confidence: 'manual_review_needed',
    detectionMethod: 'ocr_heuristic',
  };

  const combined = `${filename} ${textSnippet || ''}`.toLowerCase();

  // Check known Swiss issuers
  if (combined.includes('serafe')) {
    result.issuer = 'Serafe AG';
    result.category = 'Sonstiges';
    result.amount = 335.00;
  } else if (combined.includes('ewz') || combined.includes('strom')) {
    result.issuer = 'Elektrizitätswerk';
    result.category = 'Miete und Wohnen';
  } else if (combined.includes('swica') || combined.includes('helsana') || combined.includes('sanitas') || combined.includes('css')) {
    result.issuer = combined.includes('swica') ? 'Swica' : combined.includes('helsana') ? 'Helsana' : 'Krankenkasse';
    result.category = 'Versicherungen';
  } else if (combined.includes('swisscom') || combined.includes('sunrise') || combined.includes('salt')) {
    result.issuer = combined.includes('swisscom') ? 'Swisscom' : combined.includes('sunrise') ? 'Sunrise' : 'Salt';
    result.category = 'Handy, Internet und Abos';
  } else if (combined.includes('steuer') || combined.includes('steueramt')) {
    result.issuer = 'Kantonales Steueramt';
    result.category = 'Steuern';
  } else if (combined.includes('zahnarzt')) {
    result.issuer = 'Zahnarztpraxis';
    result.category = 'Gesundheit';
  }

  // Look for amount pattern like CHF 140.50 or 140.50
  const matchAmount = (textSnippet || '').match(/(?:chf|fr\.?)\s*(\d+[\',.]\d{2}|\d+)/i);
  if (matchAmount && matchAmount[1]) {
    const cleaned = matchAmount[1].replace(/'/g, '').replace(',', '.');
    const parsed = parseFloat(cleaned);
    if (!isNaN(parsed) && parsed > 0) {
      result.amount = parsed;
    }
  }

  return result;
}
