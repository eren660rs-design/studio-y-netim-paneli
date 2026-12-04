import Sidebar from "../components/Sidebar.jsx";
import Toolbar from "../components/Toolbar.jsx";
import AppFooter from "../components/AppFooter.jsx";

/* tool bar başlığın içeriğini üretir. başlığın menüye ve ana içeriğine göre konumu ise lyout sorumluluğu dur.
import satırları görünür sırayı aşşağıdaki jsx kodları belirler 
*/

export default function DashboardLayout({ children }) {
  return (
    <div className="dashboard panel-layout">
      <Sidebar />
      <div className="panel-body">
        <Toolbar />
        <main>
          {children}
        </main>
        <AppFooter />
      </div>
    </div>
  );
}