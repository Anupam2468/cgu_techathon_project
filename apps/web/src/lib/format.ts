export type MetricUnit = 'INR_CR' | 'PERCENT' | 'COUNT' | 'SCORE' | 'RATIO';

const inIntegerFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inOneDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * Formats an Indian Rupee amount in crores (`en-IN` grouping) or other canonical
 * Integrity Atlas units (`PERCENT`, `COUNT`, `SCORE`, `RATIO`).
 */
export function formatMetricValue(
  value: number,
  unit: MetricUnit,
  options?: { maxDecimals?: number; scoreDenominator?: number; compactLakhCr?: boolean }
): string {
  switch (unit) {
    case 'INR_CR': {
      if (options?.compactLakhCr && Math.abs(value) >= 100000) {
        const lakhCr = value / 100000;
        return `₹${inDecimalFormatter.format(lakhCr)}L cr`;
      }
      const formatted = Number.isInteger(value)
        ? inIntegerFormatter.format(value)
        : inDecimalFormatter.format(value);
      return `₹${formatted} cr`;
    }
    case 'PERCENT': {
      const decimals = options?.maxDecimals ?? (Number.isInteger(value) ? 0 : 2);
      const fmt = new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 0,
        maximumFractionDigits: decimals,
      });
      return `${fmt.format(value)}%`;
    }
    case 'COUNT': {
      return Number.isInteger(value)
        ? inIntegerFormatter.format(value)
        : inDecimalFormatter.format(value);
    }
    case 'SCORE': {
      const denom = options?.scoreDenominator ?? 100;
      const formatted = Number.isInteger(value)
        ? inIntegerFormatter.format(value)
        : inDecimalFormatter.format(value);
      return denom === 1 ? formatted : `${formatted}/${denom}`;
    }
    case 'RATIO': {
      return inDecimalFormatter.format(value);
    }
  }
}

/**
 * Formats any plain integer or decimal in Indian numbering system (`en-IN`).
 */
export function formatIndianNumber(value: number, maxDecimals = 2): string {
  if (Number.isInteger(value) && maxDecimals === 0) {
    return inIntegerFormatter.format(value);
  }
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

/**
 * Converts INR Crores into international billion / trillion scale so non-Indian
 * readers or quick comparisons work seamlessly:
 *   formatInternationalEquivalent(74782) => "₹74,782 cr = ₹747.8 billion"
 */
export function formatInternationalEquivalent(inrCr: number): string {
  const crText = formatMetricValue(inrCr, 'INR_CR');
  const absVal = Math.abs(inrCr);
  // 1 crore = 10 million = 0.01 billion; 1,000 crore = 10 billion
  if (absVal >= 100000) {
    const trillions = inrCr / 100000;
    return `${crText} = ₹${inOneDecimalFormatter.format(trillions)} trillion`;
  }
  if (absVal >= 100) {
    const billions = inrCr / 100;
    return `${crText} = ₹${inOneDecimalFormatter.format(billions)} billion`;
  }
  const millions = inrCr * 10;
  return `${crText} = ₹${inOneDecimalFormatter.format(millions)} million`;
}

/**
 * Converts compact delta strings like "+228%", "-14.5%", "+214% YoY", "flat"
 * into clear spoken text for screen readers (`aria-label`).
 */
export function formatDeltaForScreenReader(delta: string): string {
  const trimmed = delta.trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (lower === 'flat' || lower === '0%' || lower === 'unchanged') {
    return 'unchanged';
  }

  let directionWord = '';
  let remainder = trimmed;

  if (trimmed.startsWith('+') || lower.startsWith('up ')) {
    directionWord = 'up ';
    remainder = trimmed.replace(/^\+\s*/, '').replace(/^up\s+/i, '');
  } else if (trimmed.startsWith('-') || lower.startsWith('down ')) {
    directionWord = 'down ';
    remainder = trimmed.replace(/^-\s*/, '').replace(/^down\s+/i, '');
  }

  const expandedUnits = remainder
    .replace(/%/g, ' percent')
    .replace(/\bYoY\b/gi, 'year over year')
    .replace(/\bpp\b/gi, 'percentage points')
    .replace(/\s+/g, ' ')
    .trim();

  return `${directionWord}${expandedUnits}`.trim();
}
