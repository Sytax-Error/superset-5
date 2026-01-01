export const toCanonicalKey = (value: any = ''): string => {
  const str = String(value || ''); // ensures string type
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z]/g, '');
};

const GEO_ALIASES: Record<string, string> = {
  orissa: 'odisha',
  uttaranchal: 'uttarakhand',
  leh: 'ladakh',

  // Andaman & Nicobar Islands districts
  andamanandnicobarislands: 'andamanandnicobar',
  southandamans: 'andamanandnicobar',
  northandaman: 'andamanandnicobar',
  middleandaman: 'andamanandnicobar',
  southandaman: 'andamanandnicobar',

  // Dadra & Nagar Haveli / Daman & Diu
  dadra: 'thedadraandnagarhavelianddamananddiu',
  daman: 'thedadraandnagarhavelianddamananddiu',
  diu: 'thedadraandnagarhavelianddamananddiu',
  pondicherry: 'puducherry',
  dadranagarhaveli: 'dadranagarhavelianddamananddiu',
  damananddiu: 'dadranagarhavelianddamananddiu',
  northdistrict: 'sikkim',
};

export const resolveKey = (value = ''): string => {
  const key = toCanonicalKey(value);
  return GEO_ALIASES[key] || key;
};
