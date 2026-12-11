// Servis fonksiyonlarını React içinde kullanmak için yardımcılar.
import { useCallback, useEffect, useState } from 'react';

// Sayfa açılınca veriyi çeker; sayfa kapanırsa istek iptal edilir.
// fetcher modül seviyesinde tanımlı olmalı (her render'da yeni fonksiyon verilirse sürekli istek atar).
export function useApi(fetcher, initial) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    fetcher({ signal: ctrl.signal })
      .then((result) => { setData(result); setError(null); })
      .catch((e) => { if (e.name !== 'AbortError') setError(e); })
      .finally(() => { if (!ctrl.signal.aborted) setLoading(false); });
    return () => ctrl.abort();
  }, [fetcher, tick]);

  const reload = useCallback(() => { setLoading(true); setTick((t) => t + 1); }, []);

  return { data, setData, loading, error, reload };
}

// Ekleme / güncelleme / silme isteklerini çalıştırır; hata olursa kullanıcıya gösterir.
// Kullanım: const { ok, data } = await runAction(() => createStudent(form));
export async function runAction(fn) {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    window.alert(e.message || 'İşlem başarısız oldu.');
    return { ok: false, data: null };
  }
}
