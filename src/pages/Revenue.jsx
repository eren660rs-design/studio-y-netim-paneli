import { useState } from 'react';
import { Wallet, Clock3, TrendingUp, CheckCircle2, CircleDashed, PieChart, FileText, Plus, Trash2 } from 'lucide-react';
import { AnimatedCard } from '../components/AnimatedCard.jsx';
import { AreaChart, HBars } from '../components/Charts.jsx';
import { Invoice } from '../components/Invoice.jsx';
import { monthlyRevenue, currentMonth, serviceTypes } from '../data/stuidoData.js';
import { Badge, CsvButton } from './shared.jsx';
import { tl, trDate, today, downloadCSV, confirmDelete, invoiceNo } from '../utils.js';

export function Revenue({ payments, setPayments, students }) {
  const [invoice, setInvoice] = useState(null);
  const empty = { client: students[0]?.name ?? '', service: serviceTypes[0], amount: '', date: today() };
  const [form, setForm] = useState(empty);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const paid = payments.filter((p) => p.paid).reduce((s, p) => s + p.amount, 0);
  const pendingList = payments.filter((p) => !p.paid);
  const pending = pendingList.reduce((s, p) => s + p.amount, 0);
  const total6 = monthlyRevenue.reduce((s, m) => s + m.total, 0);
  const byService = serviceTypes
    .map((name) => ({ name, total: payments.filter((p) => p.service === name).reduce((s, p) => s + p.amount, 0) }))
    .filter((x) => x.total > 0);
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date) || b.no - a.no);

  const add = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.client || !(amount > 0)) return;
    const no = Math.max(0, ...payments.map((p) => p.no)) + 1;
    setPayments([...payments, { ...form, amount, id: Date.now(), no, paid: false }]);
    setForm(empty);
  };
  const toggle = (id) => setPayments(payments.map((p) => (p.id === id ? { ...p, paid: !p.paid } : p)));
  const remove = (p) => confirmDelete(`${invoiceNo(p)} numaralı kayıt`) && setPayments(payments.filter((x) => x.id !== p.id));

  const exportCsv = () => downloadCSV('odemeler', sorted, [
    { label: 'Fatura No', get: invoiceNo }, { label: 'Tarih', get: (p) => trDate(p.date) },
    { label: 'Müşteri', key: 'client' }, { label: 'Hizmet', key: 'service' },
    { label: 'Tutar (TL)', get: (p) => p.amount.toLocaleString('tr-TR') },
    { label: 'Durum', get: (p) => (p.paid ? 'Ödendi' : 'Bekliyor') },
  ]);

  return (
    <>
      <section className="cards three">
        <AnimatedCard icon={Wallet} value={tl(monthlyRevenue.at(-1).total)} label={`${monthlyRevenue.at(-1).month} geliri`} hint={`6 ay toplam ${tl(total6)} · ${currentMonth.month} şimdiye kadar ${tl(currentMonth.total)}`} />
        <AnimatedCard icon={CheckCircle2} value={tl(paid)} label="Tahsil edilen" hint={`${payments.length - pendingList.length} ödeme`} />
        <AnimatedCard icon={Clock3} value={tl(pending)} label="Bekleyen ödeme" hint={`${pendingList.length} ödeme`} />
      </section>

      <div className="split">
        <section className="panel">
          <div className="panel-head"><h2><TrendingUp size={17} /> Gelir Trendi</h2><small>Son 6 ay</small></div>
          <AreaChart data={monthlyRevenue} x="month" y="total" format={tl} height={240} />
        </section>
        <section className="panel">
          <div className="panel-head"><h2><PieChart size={17} /> Hizmete Göre</h2><small>Kayıtlı ödemeler</small></div>
          <HBars data={byService} label="name" value="total" format={tl} />
        </section>
      </div>

      <form className="panel form" onSubmit={add}>
        <select value={form.client} onChange={set('client')} aria-label="Müşteri">{students.map((s) => <option key={s.id}>{s.name}</option>)}</select>
        <select value={form.service} onChange={set('service')} aria-label="Hizmet">{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select>
        <input type="number" min="1" placeholder="Tutar (KDV dahil)" value={form.amount} onChange={set('amount')} required />
        <input type="date" value={form.date} onChange={set('date')} required aria-label="Tarih" />
        <button className="primary"><Plus size={16} /> Ödeme ekle</button>
      </form>

      <section className="panel table-wrap">
        <div className="panel-head">
          <h2><FileText size={17} /> Ödemeler & Faturalar</h2>
          <CsvButton onClick={exportCsv} />
        </div>
        <table>
          <thead><tr><th>Fatura No</th><th>Tarih</th><th>Müşteri</th><th>Hizmet</th><th>Tutar</th><th>Durum</th><th /></tr></thead>
          <tbody>
            {sorted.map((p) => (
              <tr key={p.id}>
                <td className="mono">{invoiceNo(p)}</td>
                <td className="mono">{trDate(p.date)}</td>
                <td><strong>{p.client}</strong></td>
                <td><Badge type={p.service} /></td>
                <td>{tl(p.amount)}</td>
                <td>
                  <button className={`status ${p.paid ? 'ok' : 'wait'}`} onClick={() => toggle(p.id)}>
                    {p.paid ? <CheckCircle2 size={14} /> : <CircleDashed size={14} />}
                    {p.paid ? 'Ödendi' : 'Bekliyor'}
                  </button>
                </td>
                <td className="row-actions">
                  <button className="ghost sm" onClick={() => setInvoice(p)}><FileText size={14} /> Fatura</button>
                  <button className="icon-btn" aria-label="Sil" onClick={() => remove(p)}><Trash2 size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {invoice && <Invoice payment={invoice} onClose={() => setInvoice(null)} />}
    </>
  );
}
