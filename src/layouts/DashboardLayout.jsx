import Sidebar from '@/components/Sidebar.jsx';
import Toolbar from '@/components/Toolbar.jsx';
import AppFooter from '@/components/AppFooter.jsx';

/* tool bar başlığın içeriğini üretir. başlığın menüye ve ana içeriğine göre konumu ise lyout sorumluluğu dur.
import satırları görünür sırayı aşşağıdaki jsx kodları belirler 
*/

export default function DashboardLayout({ children, nav, page, title, onSelect, session, onReset, onLogout, theme, onToggleTheme }) {
  return (
    <div className="dashboard panel-layout">
      <Sidebar nav={nav} page={page} onSelect={onSelect} session={session} onReset={onReset} onLogout={onLogout} theme={theme} onToggleTheme={onToggleTheme} />
      <div className="panel-body">
        <Toolbar title={title} />
        <main>
          {children}
        </main>
        <AppFooter />
      </div>
    </div>
  );
}
