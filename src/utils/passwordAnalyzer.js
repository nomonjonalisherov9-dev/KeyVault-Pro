const COMMON_PASSWORDS = new Set([
  'password', '123456', '12345678', '123456789', '1234567890', 'qwerty', 'qwerty123',
  'admin', 'admin123', 'root', 'toor', 'pass', 'parol', 'parol123', 'uzbekistan',
  'uzbekiston', 'toshkent', 'tashkent', 'samarkand', 'samarqand', 'buxoro', 'salom',
  'salom123', 'iloveyou', 'welcome', 'letmein', 'football', 'dragon', 'master',
  'shadow', 'sunshine', 'princess', 'monkey', 'abc123', '000000', '111111', '222222',
  '654321', '987654321', '1q2w3e4r', '1qaz2wsx', 'zxcvbnm', 'asdfghjkl', '2024',
  '2025', '2026', '20242025', '20252026', 'password1', 'password123', 'qwertyuiop',
]);

const KEYBOARD_PATTERNS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '0987654321',
  'qazwsxedc',
  'йцукенгшщзхъ',
  'фывапролджэ',
  'ячсмитьбю',
];

function hasSequentialRun(str) {
  const lower = str.toLowerCase();
  for (let i = 0; i <= lower.length - 4; i += 1) {
    const c0 = lower.charCodeAt(i);
    const c1 = lower.charCodeAt(i + 1);
    const c2 = lower.charCodeAt(i + 2);
    const c3 = lower.charCodeAt(i + 3);
    const isAlnum = (c) => (c >= 48 && c <= 57) || (c >= 97 && c <= 122);
    if (isAlnum(c0) && isAlnum(c1) && isAlnum(c2) && isAlnum(c3)) {
      if (c1 - c0 === 1 && c2 - c1 === 1 && c3 - c2 === 1) return true;
      if (c0 - c1 === 1 && c1 - c2 === 1 && c2 - c3 === 1) return true;
    }
  }
  return false;
}

function hasKeyboardPattern(str) {
  const lower = str.toLowerCase();
  for (const row of KEYBOARD_PATTERNS) {
    const rev = row.split('').reverse().join('');
    for (let i = 0; i <= row.length - 4; i += 1) {
      const sub = row.slice(i, i + 4);
      const revSub = rev.slice(i, i + 4);
      if (lower.includes(sub) || lower.includes(revSub)) return true;
    }
  }
  return false;
}

function hasRepeatedRun(str) {
  return /(.)\1{2,}/.test(str);
}

function isCommonPassword(str) {
  const lower = str.toLowerCase().trim();
  if (COMMON_PASSWORDS.has(lower)) return true;
  const stripped = lower.replace(/[^a-z0-9]/g, '');
  if (stripped.length >= 4 && COMMON_PASSWORDS.has(stripped)) return true;
  for (const common of COMMON_PASSWORDS) {
    if (common.length >= 6 && lower === common) return true;
  }
  return false;
}

export function formatCrackTime(entropyBits, tStrength) {
  const guessesPerSecond = 1e10;
  const log10Seconds = entropyBits * Math.LOG10E * Math.LN2 - Math.log10(2 * guessesPerSecond);

  if (log10Seconds < 0) return tStrength.instant;
  if (log10Seconds > 16.5) return tStrength.billionsYears;
  if (log10Seconds > 13.5) return tStrength.millionsYears;

  const seconds = Math.pow(10, log10Seconds);
  if (seconds < 1) return tStrength.instant;
  if (seconds < 60) return tStrength.seconds.replace('{n}', Math.max(1, Math.round(seconds)));
  const minutes = seconds / 60;
  if (minutes < 60) return tStrength.minutes.replace('{n}', Math.round(minutes));
  const hours = minutes / 60;
  if (hours < 24) return tStrength.hours.replace('{n}', Math.round(hours));
  const days = hours / 24;
  if (days < 30) return tStrength.days.replace('{n}', Math.round(days));
  const months = days / 30.44;
  if (months < 12) return tStrength.months.replace('{n}', Math.round(months));
  const years = days / 365.25;
  if (years < 100) return tStrength.years.replace('{n}', Math.round(years));
  const centuries = years / 100;
  if (centuries < 10000) return tStrength.centuries.replace('{n}', Math.round(centuries).toLocaleString());
  if (years < 1e9) return tStrength.millionsYears;
  return tStrength.billionsYears;
}

export function analyzePassword(password) {
  if (!password) {
    return {
      score: 0,
      entropy: 0,
      effectiveEntropy: 0,
      levelKey: 'veryWeak',
      color: '#EF4444',
      warnings: [],
      hasUpper: false,
      hasLower: false,
      hasNumbers: false,
      hasSymbols: false,
    };
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumbers = /[0-9]/.test(password);
  const hasSymbols = /[^A-Za-z0-9]/.test(password);

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumbers) poolSize += 10;
  if (hasSymbols) poolSize += 32;
  if (poolSize === 0) poolSize = 26;

  const rawEntropy = password.length * Math.log2(poolSize);
  const uniqueRatio = new Set(password.split('')).size / password.length;

  const warnings = [];
  let penalty = 0;

  if (password.length < 8) {
    warnings.push('tooShort');
    penalty += rawEntropy * 0.2;
  } else if (password.length < 12) {
    warnings.push('short');
    penalty += 6;
  }

  if (!hasUpper) warnings.push('noUpper');
  if (!hasLower) warnings.push('noLower');
  if (!hasNumbers) warnings.push('noNumbers');
  if (!hasSymbols) warnings.push('noSymbols');

  if (hasSequentialRun(password)) {
    warnings.push('sequence');
    penalty += 18;
  }
  if (hasKeyboardPattern(password)) {
    warnings.push('keyboard');
    penalty += 20;
  }
  if (hasRepeatedRun(password)) {
    warnings.push('repeated');
    penalty += 15;
  }
  if (isCommonPassword(password)) {
    warnings.push('common');
    penalty += 60;
  }

  if (uniqueRatio < 0.5 && password.length >= 6) {
    penalty += 14;
  }

  const effectiveEntropy = Math.max(0, rawEntropy - penalty);

  let score = 0;
  let levelKey = 'veryWeak';
  let color = '#EF4444';

  if (effectiveEntropy >= 100 && password.length >= 14) {
    score = 4;
    levelKey = 'unbreakable';
    color = '#06B6D4';
  } else if (effectiveEntropy >= 72) {
    score = 3;
    levelKey = 'strong';
    color = '#10B981';
  } else if (effectiveEntropy >= 48) {
    score = 2;
    levelKey = 'fair';
    color = '#EAB308';
  } else if (effectiveEntropy >= 28) {
    score = 1;
    levelKey = 'weak';
    color = '#F97316';
  }

  return {
    score,
    entropy: Math.round(rawEntropy * 10) / 10,
    effectiveEntropy: Math.round(effectiveEntropy * 10) / 10,
    levelKey,
    color,
    warnings,
    hasUpper,
    hasLower,
    hasNumbers,
    hasSymbols,
  };
}
