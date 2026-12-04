const MAX_INT64 = 9223372036854775807n;

export function parseAmountToMinorUnits(value) {
  const normalized = value.trim().replace(',', '.');
  if (normalized.length > 20 || !/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;

  const [wholeUnits, fractionalUnits = ''] = normalized.split('.');
  const amount = BigInt(wholeUnits) * 100n + BigInt(fractionalUnits.padEnd(2, '0'));
  if (amount <= 0n || amount > MAX_INT64) return null;

  return amount.toString();
}

export function formatMinorUnits(value) {
  let amount;
  if (typeof value === 'bigint') {
    amount = value;
  } else if (typeof value === 'number') {
    if (!Number.isSafeInteger(value)) {
      throw new RangeError('El importe recibido no es un entero seguro');
    }
    amount = BigInt(value);
  } else if (typeof value === 'string' && /^-?\d+$/.test(value)) {
    amount = BigInt(value);
  } else {
    throw new TypeError('El importe debe ser una cadena entera de unidades menores');
  }

  const negative = amount < 0n;
  const absoluteAmount = negative ? -amount : amount;
  const wholeUnits = absoluteAmount / 100n;
  const fractionalUnits = (absoluteAmount % 100n).toString().padStart(2, '0');
  const formattedWholeUnits = new Intl.NumberFormat('es-CO').format(wholeUnits);

  return `${negative ? '-' : ''}$${formattedWholeUnits},${fractionalUnits} COP`;
}
