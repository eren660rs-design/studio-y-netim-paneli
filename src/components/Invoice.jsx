import { Printer, AudioLines } from 'lucide-react';
import { studio, VAT } from '../data/stuidoData.js';
import { Modal } from '../pages/shared.jsx';
import { tl, trDate, invoiceNo } from '../utils.js';


export function Invoice({ payment, onClose }) {
  const net = payment.amount / (1 + VAT);
  const vat = payment.amount - net;
  const money = (n) => tl(Math.round(n * 100) / 100);

  return (
    <Modal title={`Fatura ${invoiceNo(payment)}`} onClose={onClose} wide>
      <div className="invoice" id="invoice">
        <header className="inv-head">
          <div className="inv-brand">
            <span className="logo"><AudioLines size={18} /></span>
            <div>
              <strong>{studio.name}</strong>
              <small>{studio.tagline}</small>
            </div>
          </div>
          <div className="inv-meta">
            <h3>FATURA</h3>
            <small>No: <b>{invoiceNo(payment)}</b></small>
            <small>Tarih: <b>{trDate(payment.date)}</b></small>
            <span className={`status ${payment.paid ? 'ok' : 'wait'}`}>{payment.paid ? 'Ödendi' : 'Ödeme bekleniyor'}</span>
          </div>
        </header>

        <div className="inv-parties">
          <div>
            <small>Düzenleyen</small>
            <strong>{studio.name}</strong>
            <span>{studio.address}</span>
            <span>{studio.phone}</span>
            <span>{studio.taxOffice} · VKN {studio.taxNo}</span>
          </div>
          <div>
            <small>Sayın</small>
            <strong>{payment.client}</strong>
          </div>
        </div>

        <table className="inv-table">
          <thead><tr><th>Açıklama</th><th>Miktar</th><th>Birim fiyat</th><th>Tutar</th></tr></thead>
          <tbody>
            <tr>
              <td>{payment.service} hizmeti{payment.note ? ` — ${payment.note}` : ''}</td>
              <td>1</td>
              <td>{money(net)}</td>
              <td>{money(net)}</td>
            </tr>
          </tbody>
        </table>

        <div className="inv-totals">
          <div><span>Ara toplam</span><span>{money(net)}</span></div>
          <div><span>KDV (%{VAT * 100})</span><span>{money(vat)}</span></div>
          <div className="grand"><span>Genel toplam</span><span>{money(payment.amount)}</span></div>
        </div>

        <footer className="inv-foot"><small>Bu belge {studio.name} yönetim panelinden oluşturulmuştur. Teşekkür ederiz.</small></footer>
      </div>

      <div className="modal-actions no-print">
        <button className="ghost" onClick={onClose}>Kapat</button>
        <button className="primary" onClick={() => window.print()}><Printer size={16} /> Yazdır / PDF kaydet</button>
      </div>
    </Modal>
  );
}
