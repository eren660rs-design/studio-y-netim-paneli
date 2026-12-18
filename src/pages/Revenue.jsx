import { useRef, useState } from 'react';
import { Wallet, Clock3, TrendingUp, CheckCircle2, CircleDashed, PieChart, FileText, Plus, Trash2, Receipt, SearchX } from 'lucide-react';
import { AnimatedCard } from '@/components/AnimatedCard.jsx';
import { AreaChart, HBars } from '@/components/Charts.jsx';
import { Invoice } from '@/components/Invoice.jsx';
import { serviceTypes } from '@/data/studioData.js';
import { Pagination } from '@/components/Pagination.jsx';
import { SearchInput } from '@/components/SearchInput.jsx';
import { SortTh } from '@/components/SortTh.jsx';
import { EmptyRow } from '@/components/EmptyState.jsx';
import { Badge, CsvButton } from './shared.jsx';
import { tl, trDate, today, downloadCSV, confirmDelete, invoiceNo, matches } from '@/utils.js';
import { runAction } from '@/hooks/useApi.js';
import { usePagination } from '@/hooks/usePagination.js';
import { useSort } from '@/hooks/useSort.js';
import { createPayment, updatePaymentStatus, deletePayment } from '@/services';

const SORT = {
  no: invoiceNo,
  date: (p) => `${p.date}-${String(p.no).padStart(6, '0')}`,
  client: (p) => p.client,
  service: (p) => p.service,
  amount: (p) => Number(p.amount),
  paid: (p) => (p.paid ? 1 : 0),
};

// Durum filtresi adres çubuğunda tutulur: #/revenue/bekleyen, #/revenue/odenen
const STATUS = [
  { id: '', label: 'Tümü', test: () => true },
  { id: 'bekleyen', label: 'Bekleyen', test: (p) => !p.paid },
  { id: 'odenen', label: 'Ödenen', test: (p) => p.paid },
];

export function Revenue({ payments, setPayments, students, monthlyRevenue, currentMonth, sub, goPage }) {
  const [q, setQ] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [invoice, setInvoice] = useState(null);
  const empty = { client: students[0]?.name ?? '', service: serviceTypes[0], amount: '', date: today() };
  const [form, setForm] = useState(empty);
  const formRef = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const status = STATUS.find((s) => s.id === sub) ?? STATUS[0];
  const setStatus = (id) => goPage('revenue', id);

  const paid = payments.filter((p) => p.paid).reduce((s, p) => s + p.amount, 0);
  const pendingList = payments.filter((p) => !p.paid);
  const pending = pendingList.reduce((s, p) => s + p.amount, 0);
  const last = monthlyRevenue.at(-1) ?? { month: '', total: 0 };
  const total6 = monthlyRevenue.reduce((s, m) => s + m.total, 0);
  const byService = serviceTypes
    .map((name) => ({ name, total: payments.filter((p) => p.service === name).reduce((s, p) => s + p.amount, 0) }))
    .filter((x) => x.total > 0);

  const filtered = payments.filter((p) => status.test(p)
    && (!from || p.date.slice(0, 10) >= from)
    && (!to || p.date.slice(0, 10) <= to)
    && matches(q, invoiceNo(p), trDate(p.date), p.client, p.service, p.paid ? 'Ödendi' : 'Bekliyor'));
  const { sorted, sort, toggle, sortKey } = useSort(filtered, SORT, { key: 'date', dir: 'desc' });
  const { items, pager } = usePagination(sorted, { resetKey: `${status.id}|${from}|${to}|${q}|${sortKey}` });
  const th = (label, k) => <SortTh label={label} k={k} sort={sort} toggle={toggle} />;
  const filterActive = q.trim() || from || to || status.id;
  const clearFilters = () => { setQ(''); setFrom(''); setTo(''); setStatus(''); };

  const add = async (e) => {
    e.preventDefault();
    if (!form.client || !(Number(form.amount) > 0)) return;
    const { ok, data: created } = await runAction(() => createPayment(form), `${form.client} için ${tl(form.amount)} ödeme eklendi`);
    if (!ok) return;
    setPayments((list) => [...list, created]);
    setForm(empty);
  };
  const toggleStatus = async (p) => {
    const { ok } = await runAction(() => updatePaymentStatus(p.id, !p.paid), `${invoiceNo(p)} ${p.paid ? 'bekliyor' : 'ödendi'} olarak işaretlendi`);
    if (ok) setPayments((list) => list.map((x) => (x.id === p.id ? { ...x, paid: !p.paid } : x)));
  };
  const remove = async (p) => {
    if (!(await confirmDelete(`${invoiceNo(p)} numaralı kayıt`))) return;
    const { ok } = await runAction(() => deletePayment(p.id), `${invoiceNo(p)} silindi`);
    if (ok) setPayments((list) => list.filter((x) => x.id !== p.id));
  };

  const exportCsv = () => downloadCSV('odemeler', sorted, [
    { label: 'Fatura No', get: invoiceNo }, { label: 'Tarih', get: (p) => trDate(p.date) },
    { label: 'Müşteri', key: 'client' }, { label: 'Hizmet', key: 'service' },
    { label: 'Tutar (TL)', get: (p) => p.amount.toLocaleString('tr-TR') },
    { label: 'Durum', get: (p) => (p.paid ? 'Ödendi' : 'Bekliyor') },
  ]);

  return (
    <>
      <section className="cards three">
        <AnimatedCard icon={Wallet} value={tl(last.total)} label={`${last.month} geliri`} hint={`6 ay toplam ${tl(total6)} · ${currentMonth.month} şimdiye kadar ${tl(currentMonth.total)}`} />
        <AnimatedCard icon={CheckCircle2} value={tl(paid)} label="Tahsil edilen" hint={`${payments.length - pendingList.length} ödeme · listele`} onClick={() => setStatus('odenen')} />
        <AnimatedCard icon={Clock3} value={tl(pending)} label="Bekleyen ödeme" hint={`${pendingList.length} ödeme · listele`} onClick={() => setStatus('bekleyen')} />
      </section>

      <div className="split">
        <section className="panel">
          <div className="panel-head"><h2><TrendingUp size={17} /> Gelir Trendi</h2><small>Son 6 ay</small></div>
          <AreaChart data={monthlyRevenue} x="month" y="total" format={tl} height={240} label="Gelir trendi, son 6 ay" />
        </section>
        <section className="panel">
          <div className="panel-head"><h2><PieChart size={17} /> Hizmete Göre</h2><small>Kayıtlı ödemeler</small></div>
          <HBars data={byService} label="name" value="total" format={tl} />
        </section>
      </div>

      <form className="panel form" onSubmit={add} ref={formRef}>
        <select value={form.client} onChange={set('client')} aria-label="Müşteri">{students.map((s) => <option key={s.id}>{s.name}</option>)}</select>
        <select value={form.service} onChange={set('service')} aria-label="Hizmet">{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select>
        <input type="number" min="1" placeholder="Tutar (KDV dahil)" value={form.amount} onChange={set('amount')} required aria-label="Tutar" />
        <input type="date" value={form.date} onChange={set('date')} required aria-label="Tarih" />
        <button className="primary"><Plus size={16} /> Ödeme ekle</button>
      </form>

      <section className="panel table-wrap" id="odemeler">
        <div className="panel-head">
          <h2><FileText size={17} /> Ödemeler & Faturalar <small>{sorted.length}</small></h2>
          <div className="panel-tools">
            <SearchInput value={q} onChange={setQ} placeholder="Müşteri, fatura no veya durum ara" />
            <CsvButton onClick={exportCsv} />
          </div>
        </div>
        <div className="filter-row">
          <div className="tabs" role="group" aria-label="Ödeme durumu">
            {STATUS.map((s) => (
              <button key={s.id} type="button" className={status.id === s.id ? 'active' : ''} aria-pressed={status.id === s.id} onClick={() => setStatus(s.id)}>
                {s.label} ({payments.filter(s.test).length})
              </button>
            ))}
          </div>
          <label className="date-range">
            <span>Tarih</span>
            <input type="date" className="filter-input" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="Başlangıç tarihi" />
            <span aria-hidden>–</span>
            <input type="date" className="filter-input" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="Bitiş tarihi" />
          </label>
          {filterActive && <button type="button" className="ghost sm" onClick={clearFilters}>Filtreleri temizle</button>}
        </div>
        <table className="responsive">
          <thead><tr>{th('Fatura No', 'no')}{th('Tarih', 'date')}{th('Müşteri', 'client')}{th('Hizmet', 'service')}{th('Tutar', 'amount')}{th('Durum', 'paid')}<th><span className="sr-only">İşlemler</span></th></tr></thead>
          <tbody>
            {payments.length === 0 && <EmptyRow colSpan={7} icon={Receipt} title="Henüz ödeme kaydı yok" text="Seans eklerken ödeme kaydı açabilir ya da yukarıdaki formu kullanabilirsin." action={{ label: 'Ödeme ekle', onClick: () => formRef.current?.querySelector('select')?.focus() }} />}
            {payments.length > 0 && sorted.length === 0 && <EmptyRow colSpan={7} icon={SearchX} title="Bu filtrelere uyan kayıt yok" text="Durum, tarih ya da arama filtresini değiştirmeyi dene." action={{ label: 'Filtreleri temizle', onClick: clearFilters }} />}
            {items.map((p) => (
              <tr key={p.id}>
                <td className="mono" data-label="Fatura No">{invoiceNo(p)}</td>
                <td className="mono" data-label="Tarih">{trDate(p.date)}</td>
                <td data-label="Müşteri"><strong>{p.client}</strong></td>
                <td data-label="Hizmet"><Badge type={p.service} /></td>
                <td data-label="Tutar">{tl(p.amount)}</td>
                <td data-label="Durum">
                  <button className={`status ${p.paid ? 'ok' : 'wait'}`} onClick={() => toggleStatus(p)}>
                    {p.paid ? <CheckCircle2 size={14} /> : <CircleDashed size={14} />}
                    {p.paid ? 'Ödendi' : 'Bekliyor'}
                  </button>
                </td>
                <td className="actions-cell">
                  <div className="row-actions">
                    <button className="ghost sm" onClick={() => setInvoice(p)}><FileText size={14} /> Fatura</button>
                    <button className="icon-btn" aria-label={`${invoiceNo(p)} faturasını sil`} onClick={() => remove(p)}><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination {...pager} />
      </section>

      {invoice && <Invoice payment={invoice} onClose={() => setInvoice(null)} />}
    </>
  );
}
