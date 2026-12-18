import { CheckCircle2, AlertTriangle, X, Trash2 } from 'lucide-react';
import { useFeedback, dismissToast, answerConfirm } from '@/feedback.js';
import { Modal } from '@/pages/shared.jsx';

const cancel = () => answerConfirm(false);

// Uygulamada bir kez yerleştirilir; toast'ları ve silme onay penceresini gösterir.
export function FeedbackHost() {
  const { toasts, confirm } = useFeedback();
  return (
    <>
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'error' ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
            <span>{t.message}</span>
            <button className="icon-btn" onClick={() => dismissToast(t.id)} aria-label="Bildirimi kapat"><X size={14} /></button>
          </div>
        ))}
      </div>

      {confirm && (
        <Modal title={confirm.title} onClose={cancel}>
          <p className="confirm-text">{confirm.message}</p>
          <div className="modal-actions">
            <button type="button" className="ghost" onClick={cancel} autoFocus>Vazgeç</button>
            <button type="button" className="danger" onClick={() => answerConfirm(true)}><Trash2 size={15} /> {confirm.confirmLabel}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
