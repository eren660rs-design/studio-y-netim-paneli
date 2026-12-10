// Fatura üzerinde görünen stüdyo bilgileri — kendi bilgilerinle değiştir.
export const studio = {
  name: 'Rota Studio',
  tagline: 'Müzik Stüdyosu & Akademi',
  address: 'Moda Cad. No:12, Kadıköy / İstanbul',
  phone: '0216 000 00 00',
  taxOffice: 'Kadıköy V.D.',
  taxNo: '0000000000',
};

export const OPEN_HOURS = 12; // 10:00 - 22:00
export const VAT = 0.2; // %20 KDV

export const rooms = [
  { id: 'gitar', name: 'Gitar Salonu', type: 'Ders', price: 600 },
  { id: 'piyano', name: 'Piyano Salonu', type: 'Ders', price: 600 },
  { id: 'davul', name: 'Davul Salonu', type: 'Prova', price: 500 },
  { id: 'kayit', name: 'Kayıt Stüdyosu', type: 'Kayıt', price: 900 },
];

export const serviceTypes = ['Ders', 'Prova', 'Kayıt', 'Mix'];
export const instrumentKinds = ['Gitar', 'Bas Gitar', 'Piyano', 'Klavye', 'Davul', 'Keman', 'Mikrofon', 'Amfi'];

export const teachers = [
  { id: 1, name: 'Mert Aydın', instrument: 'Gitar', roomId: 'gitar', phone: '0532 000 00 01' },
  { id: 2, name: 'Selin Ak', instrument: 'Piyano', roomId: 'piyano', phone: '0532 000 00 02' },
  { id: 3, name: 'Kaan Er', instrument: 'Davul', roomId: 'davul', phone: '0532 000 00 03' },
  { id: 4, name: 'Deniz Usta', instrument: 'Ses Mühendisi', roomId: 'kayit', phone: '0532 000 00 04' },
];

export const students = [
  { id: 1, name: 'Ada Kaya', instrument: 'Gitar', roomId: 'gitar', phone: '0555 000 00 11', active: true },
  { id: 2, name: 'Can Yıldız', instrument: 'Gitar', roomId: 'gitar', phone: '0555 000 00 12', active: true },
  { id: 3, name: 'Lara Su', instrument: 'Piyano', roomId: 'piyano', phone: '0555 000 00 13', active: true },
  { id: 4, name: 'Ela Demir', instrument: 'Piyano', roomId: 'piyano', phone: '0555 000 00 14', active: true },
  { id: 5, name: 'Efe Tan', instrument: 'Davul', roomId: 'davul', phone: '0555 000 00 15', active: true },
  { id: 6, name: 'Nil Öz', instrument: 'Gitar', roomId: 'gitar', phone: '0555 000 00 16', active: false },
  { id: 7, name: 'Gece Yolcuları', instrument: 'Grup', roomId: 'kayit', phone: '0555 000 00 17', active: true },
  { id: 8, name: 'Neon Kedi', instrument: 'Grup', roomId: 'davul', phone: '0555 000 00 18', active: true },
];

export const instruments = [
  { id: 1, name: 'Yamaha C40 Klasik', kind: 'Gitar', roomId: 'gitar', count: 4, ok: true },
  { id: 2, name: 'Fender Stratocaster', kind: 'Gitar', roomId: 'gitar', count: 2, ok: true },
  { id: 3, name: 'Fender Jazz Bass', kind: 'Bas Gitar', roomId: 'kayit', count: 1, ok: true },
  { id: 4, name: 'Yamaha U1 Duvar Piyanosu', kind: 'Piyano', roomId: 'piyano', count: 1, ok: true },
  { id: 5, name: 'Roland FP-30X', kind: 'Klavye', roomId: 'piyano', count: 2, ok: false },
  { id: 6, name: 'Pearl Export Davul Seti', kind: 'Davul', roomId: 'davul', count: 1, ok: true },
  { id: 7, name: 'Stentor Keman 4/4', kind: 'Keman', roomId: 'piyano', count: 2, ok: true },
  { id: 8, name: 'Neumann U87', kind: 'Mikrofon', roomId: 'kayit', count: 1, ok: true },
  { id: 9, name: 'Shure SM58', kind: 'Mikrofon', roomId: 'davul', count: 3, ok: true },
  { id: 10, name: 'Marshall JCM800', kind: 'Amfi', roomId: 'davul', count: 1, ok: false },
];

export const sessions = [
  { id: 1, time: '10:00', student: 'Ada Kaya', roomId: 'gitar', type: 'Ders', hours: 1, teacher: 'Mert Aydın', price: 600 },
  { id: 2, time: '11:00', student: 'Lara Su', roomId: 'piyano', type: 'Ders', hours: 1, teacher: 'Selin Ak', price: 600 },
  { id: 3, time: '13:00', student: 'Gece Yolcuları', roomId: 'kayit', type: 'Kayıt', hours: 3, teacher: 'Deniz Usta', price: 2700 },
  { id: 4, time: '15:00', student: 'Neon Kedi', roomId: 'davul', type: 'Prova', hours: 2, teacher: '—', price: 1000 },
  { id: 5, time: '17:00', student: 'Can Yıldız', roomId: 'gitar', type: 'Ders', hours: 1, teacher: 'Mert Aydın', price: 600 },
  { id: 6, time: '18:00', student: 'Efe Tan', roomId: 'davul', type: 'Ders', hours: 1, teacher: 'Kaan Er', price: 500 },
];

export const weeklySessions = [
  { day: 'Pzt', count: 5 }, { day: 'Sal', count: 7 }, { day: 'Çar', count: 6 },
  { day: 'Per', count: 8 }, { day: 'Cum', count: 11 }, { day: 'Cmt', count: 13 }, { day: 'Paz', count: 9 },
];

// Tamamlanmış son 6 ay (grafikte gösterilir)
export const monthlyRevenue = [
  { month: 'Haz', total: 48200 },
  { month: 'Tem', total: 41500 },
  { month: 'Ağu', total: 39800 },
  { month: 'Eyl', total: 56300 },
  { month: 'Eki', total: 62900 },
  { month: 'Kas', total: 71400 },
];

// Devam eden ay (henüz bitmedi, grafiğe katılmaz)
export const currentMonth = { month: 'Ara', total: 18600 };

export const payments = [
  { id: 1, no: 1, client: 'Gece Yolcuları', service: 'Kayıt', amount: 7200, date: '2026-11-26', paid: true },
  { id: 2, no: 2, client: 'Neon Kedi', service: 'Prova', amount: 3000, date: '2026-11-25', paid: false },
  { id: 3, no: 3, client: 'Ada Kaya', service: 'Ders', amount: 2400, date: '2026-11-24', paid: true },
  { id: 4, no: 4, client: 'Lara Su', service: 'Ders', amount: 2400, date: '2026-11-20', paid: false },
  { id: 5, no: 5, client: 'Efe Tan', service: 'Ders', amount: 2000, date: '2026-11-19', paid: true },
];
