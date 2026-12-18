// Servis fonksiyonlarını React içinde kullanmak için yardımcılar.
import { useCallback, useEffect, useState } from 'react';
import { toast } from '@/feedback.js';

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

// Ekleme / güncelleme / silme isteklerini çalıştırır; sonucu bildirim (toast) olarak gösterir.
// Kullanım: const { ok, data } = await runAction(() => createStudent(form), 'Öğrenci eklendi');
export async function runAction(fn, successMessage) {
  try {
    const data = await fn();
    if (successMessage) toast(successMessage);
    return { ok: true, data };
  } catch (e) {
    toast(e.message || 'İşlem başarısız oldu.', 'error');
    return { ok: false, data: null };
  }
}
