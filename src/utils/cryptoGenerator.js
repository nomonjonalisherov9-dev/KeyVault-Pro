import { UZBEK_WORDS, ENGLISH_WORDS } from '../data/wordlists';

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const AMBIGUOUS = new Set(['0', 'O', 'o', '1', 'l', 'I', '|']);
const SCRAMBLE_POOL = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*';

export function getSecureRandomInt(max) {
  if (max <= 0) return 0;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - ((maxUint32 + 1) % max);
  const buffer = new Uint32Array(1);
  let value;
  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value > limit);
  return value % max;
}

export function secureShuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = getSecureRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function getRandomScrambleChar() {
  return SCRAMBLE_POOL[getSecureRandomInt(SCRAMBLE_POOL.length)];
}

function filterChars(str, excludeAmbiguous) {
  const unique = Array.from(new Set(str.split('')));
  if (!excludeAmbiguous) return unique;
  return unique.filter((ch) => !AMBIGUOUS.has(ch));
}

export function generateRandomPassword(options) {
  const {
    length = 16,
    uppercase = true,
    lowercase = true,
    numbers = true,
    symbols = true,
    excludeAmbiguous = false,
    noDuplicates = false,
    customSymbols = '!@#$%^&*()-_=+[]{}|;:,.<>?',
  } = options;

  const groups = [];
  if (uppercase) groups.push(filterChars(UPPERCASE, excludeAmbiguous));
  if (lowercase) groups.push(filterChars(LOWERCASE, excludeAmbiguous));
  if (numbers) groups.push(filterChars(NUMBERS, excludeAmbiguous));
  if (symbols && customSymbols.trim().length > 0) {
    const cleanedSymbols = filterChars(customSymbols.replace(/\s/g, ''), excludeAmbiguous);
    if (cleanedSymbols.length > 0) groups.push(cleanedSymbols);
  }

  if (groups.length === 0) {
    groups.push(filterChars(LOWERCASE, excludeAmbiguous));
  }

  const allPool = Array.from(new Set(groups.flat()));
  const targetLength = noDuplicates ? Math.min(length, allPool.length) : length;

  const chosen = [];
  const used = new Set();

  for (const group of groups) {
    if (chosen.length >= targetLength) break;
    const available = noDuplicates ? group.filter((ch) => !used.has(ch)) : group;
    if (available.length > 0) {
      const picked = available[getSecureRandomInt(available.length)];
      chosen.push(picked);
      used.add(picked);
    }
  }

  while (chosen.length < targetLength) {
    const pool = noDuplicates ? allPool.filter((ch) => !used.has(ch)) : allPool;
    if (pool.length === 0) break;
    const picked = pool[getSecureRandomInt(pool.length)];
    chosen.push(picked);
    used.add(picked);
  }

  return secureShuffle(chosen).join('');
}

export function generatePassphrase(options) {
  const {
    wordCount = 4,
    separator = '-',
    dictionary = 'uz',
    capitalize = false,
    includeNumber = true,
    includeSymbol = false,
  } = options;

  const list = dictionary === 'uz' ? UZBEK_WORDS : ENGLISH_WORDS;
  const words = [];
  const usedIndices = new Set();

  for (let i = 0; i < wordCount; i += 1) {
    let idx;
    do {
      idx = getSecureRandomInt(list.length);
    } while (usedIndices.has(idx) && usedIndices.size < list.length);
    usedIndices.add(idx);

    let word = list[idx];
    if (capitalize) {
      word = word.charAt(0).toUpperCase() + word.slice(1);
    }
    words.push(word);
  }

  if (includeNumber) {
    const num = String(100 + getSecureRandomInt(900));
    const insertIdx = getSecureRandomInt(words.length + 1);
    words.splice(insertIdx, 0, num);
  }

  let result = words.join(separator);
  if (includeSymbol) {
    const syms = '!@#$%&*?';
    result += syms[getSecureRandomInt(syms.length)];
  }
  return result;
}

export function generatePin(options) {
  const { length = 6, avoidSequential = true } = options;
  const digits = [];

  for (let i = 0; i < length; i += 1) {
    let candidate;
    let attempts = 0;
    do {
      candidate = getSecureRandomInt(10);
      attempts += 1;
      if (!avoidSequential || attempts > 30) break;
      const prev1 = digits[i - 1];
      const prev2 = digits[i - 2];
      const sameAsPrev = prev1 !== undefined && candidate === prev1;
      const isAsc = prev1 !== undefined && prev2 !== undefined && prev1 - prev2 === 1 && candidate - prev1 === 1;
      const isDesc = prev1 !== undefined && prev2 !== undefined && prev2 - prev1 === 1 && prev1 - candidate === 1;
      if (!sameAsPrev && !isAsc && !isDesc) break;
    } while (true);
    digits.push(candidate);
  }

  return digits.join('');
}

export function generateDeveloperKey(format) {
  if (format === 'uuid') {
    if (typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  if (format === 'hex256') {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }

  if (format === 'base64') {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  const wpaChars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*-_=+';
  let key = '';
  for (let i = 0; i < 32; i += 1) {
    key += wpaChars[getSecureRandomInt(wpaChars.length)];
  }
  return key;
}

export function formatWifiQrPayload({ ssid, password, security = 'WPA', hidden = false }) {
  const escapeWifi = (val) => String(val || '').replace(/([\\;,:"])/g, '\\$1');
  const sec = security === 'nopass' ? 'nopass' : security;
  const passPart = sec === 'nopass' ? '' : `P:${escapeWifi(password)};`;
  const hiddenPart = hidden ? 'H:true;' : '';
  return `WIFI:T:${sec};S:${escapeWifi(ssid)};${passPart}${hiddenPart};`;
}
