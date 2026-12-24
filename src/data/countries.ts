export type Country = { name: string; flag: string; code: string; sample: string };

/** `sample` is the made-up number filled in by "Use a sample number". */
export const countries: Country[] = [
  { name: 'Algeria', flag: '🇩🇿', code: '+213', sample: '550 000 123' },
  { name: 'Canada', flag: '🇨🇦', code: '+1', sample: '204 555 0123' },
  { name: 'Egypt', flag: '🇪🇬', code: '+20', sample: '100 000 0123' },
  { name: 'France', flag: '🇫🇷', code: '+33', sample: '6 00 00 01 23' },
  { name: 'Germany', flag: '🇩🇪', code: '+49', sample: '150 0000123' },
  { name: 'Japan', flag: '🇯🇵', code: '+81', sample: '90 0000 0123' },
  { name: 'Jordan', flag: '🇯🇴', code: '+962', sample: '7 9000 0123' },
  { name: 'Morocco', flag: '🇲🇦', code: '+212', sample: '600 000 123' },
  { name: 'Palestine', flag: '🇵🇸', code: '+970', sample: '599 000 123' },
  { name: 'Qatar', flag: '🇶🇦', code: '+974', sample: '3300 0123' },
  { name: 'Saudi Arabia', flag: '🇸🇦', code: '+966', sample: '50 000 0123' },
  { name: 'Turkey', flag: '🇹🇷', code: '+90', sample: '500 000 01 23' },
  { name: 'United Arab Emirates', flag: '🇦🇪', code: '+971', sample: '50 000 0123' },
  { name: 'United Kingdom', flag: '🇬🇧', code: '+44', sample: '7700 900123' },
  { name: 'United States', flag: '🇺🇸', code: '+1', sample: '202 555 0123' },
];

export const defaultCountry = countries.find((c) => c.name === 'Palestine')!;
