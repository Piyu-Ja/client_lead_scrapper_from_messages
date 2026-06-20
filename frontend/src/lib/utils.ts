export const formatWhatsAppNumber = (id: string | undefined): string => {
  if (!id) return '';
  
  // 1. Strip the WhatsApp internal suffix
  let clean = id.replace(/@(c\.us|g\.us)$/, '');
  
  // 2. Ensure it starts with a '+'
  if (!clean.startsWith('+')) {
    clean = '+' + clean;
  }
  
  // 3. Mask the middle digits for privacy in demo videos
  // Example: +447710173736 -> +4477 **** 3736
  if (clean.length > 8) {
    const start = clean.slice(0, 5);
    const end = clean.slice(-4);
    return `${start} **** ${end}`;
  }
  
  return clean;
};
