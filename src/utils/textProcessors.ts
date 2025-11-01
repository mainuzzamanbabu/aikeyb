/**
 * Check if text should be processed
 */
export function shouldProcessText(text: string): boolean {
  // Minimum length for processing
  if (text.length < 3) return false;
  
  // Ignore if only numbers
  if (/^\d+$/.test(text)) return false;
  
  // Ignore if only special characters
  if (/^[^\w\s]+$/.test(text)) return false;
  
  // Ignore URLs
  if (/^https?:\/\//.test(text)) return false;
  
  return true;
}

/**
 * Extract words from text for prediction
 */
export function extractWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2);
}

/**
 * Get context before cursor
 */
export function getContextBefore(text: string, cursorPosition: number, wordCount: number = 5): string {
  const beforeCursor = text.substring(0, cursorPosition);
  const words = beforeCursor.trim().split(/\s+/);
  return words.slice(-wordCount).join(' ');
}

/**
 * Get context after cursor
 */
export function getContextAfter(text: string, cursorPosition: number, wordCount: number = 5): string {
  const afterCursor = text.substring(cursorPosition);
  const words = afterCursor.trim().split(/\s+/);
  return words.slice(0, wordCount).join(' ');
}

/**
 * Calculate text similarity (simple Levenshtein distance)
 */
export function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const editDistance = levenshteinDistance(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];
  
  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }
  
  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }
  
  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  
  return matrix[str2.length][str1.length];
}

/**
 * Clean text for processing
 */
export function cleanText(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n');
}

/**
 * Check if text has likely spelling errors (simple heuristic)
 */
export function hasLikelyErrors(text: string): boolean {
  const words = text.split(/\s+/);
  
  // Check for common patterns of typos
  const patterns = [
    /(.)\1{2,}/, // Repeated characters (e.g., "hellooo")
    /[aeiou]{4,}/i, // Too many vowels in a row
    /[bcdfghjklmnpqrstvwxyz]{5,}/i, // Too many consonants in a row
  ];
  
  return words.some(word => 
    patterns.some(pattern => pattern.test(word))
  );
}

/**
 * Truncate text to a maximum length
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Count words in text
 */
export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

/**
 * Count characters excluding spaces
 */
export function countCharacters(text: string): number {
  return text.replace(/\s/g, '').length;
}
