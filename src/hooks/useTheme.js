// Açık / koyu tema. Seçim localStorage'da tutulur; seçim yoksa sistem ayarı kullanılır.
// İlk boyamada yanıp sönme olmasın diye index.html'deki küçük betik de aynı anahtarı okur.
import { useEffect } from 'react';
import { useStored } from '@/utils.js';

const system = () => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

export function useTheme() {
  const [stored, setStored] = useStored('ms-theme', null);
  const theme = stored ?? system();
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  return [theme, () => setStored(theme === 'dark' ? 'light' : 'dark')];
}
