// Basit, bağımlılıksız adres çubuğu yönlendirmesi: #/sayfa/alt
// Örnekler: #/sessions, #/rooms/gitar, #/people/teachers
// Sayfa yenilense de aynı ekranda kalınır, tarayıcının geri/ileri tuşları çalışır, linkler paylaşılabilir.
import { useEffect, useState } from 'react';

const parse = () => {
  const [page = '', sub = ''] = window.location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  return { page, sub };
};

export function useHashRoute() {
  const [route, setRoute] = useState(parse);

  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // Yeni bir geçmiş kaydı ekler; hashchange olayı route'u günceller.
  const navigate = (page, sub = '') => {
    const hash = `#/${[page, sub].filter(Boolean).map(encodeURIComponent).join('/')}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  };

  return [route, navigate];
}
