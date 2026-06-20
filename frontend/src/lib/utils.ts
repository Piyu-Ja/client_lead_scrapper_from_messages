export const formatWhatsAppNumber = (id: string | undefined): string => {
  if (!id) return '';
  return id.replace(/@(c\.us|g\.us)$/, '');
};
