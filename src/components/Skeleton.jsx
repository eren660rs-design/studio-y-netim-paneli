// Veri gelene kadar sayfanın kabaca şeklini gösteren yer tutucular.
export const SkeletonBlock = ({ h = 16, w = '100%' }) => <span className="skeleton" style={{ height: h, width: w }} />;

export function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-label="Yükleniyor">
      <span className="sr-only">Yükleniyor…</span>
      <div className="cards">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="panel skeleton-card"><SkeletonBlock w="45%" h={12} /><SkeletonBlock w="60%" h={26} /><SkeletonBlock w="80%" h={10} /></div>
        ))}
      </div>
      <div className="panel skeleton-card">
        <SkeletonBlock w="30%" h={14} />
        {[0, 1, 2, 3, 4].map((i) => <SkeletonBlock key={i} h={34} />)}
      </div>
    </div>
  );
}
