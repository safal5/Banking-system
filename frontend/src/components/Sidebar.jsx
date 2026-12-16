import { ArrowLeftRight, LogOut, ShieldCheck, Wallet } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Sidebar({ user, busy, onLogout, onLogoutAll }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#home">
        <BrandMark />
        <span>ABC BANK</span>
      </a>
      <div className="workspace-label">PERSONAL BANKING</div>
      <nav>
        <a className="nav-link active" href="#overview"><Wallet size={18} /> Overview</a>
        <a className="nav-link" href="#transfer"><ArrowLeftRight size={18} /> Send money</a>
      </nav>
      <div className="sidebar-bottom">
        <div className="security-note">
          <span><ShieldCheck size={17} /></span>
          <div><strong>Your money, in balance</strong><small>Secure account services</small></div>
        </div>
        {user && <>
          <button className="logout-button" onClick={onLogout} disabled={busy}><LogOut size={16} /> Sign out</button>
          <button className="logout-button" onClick={onLogoutAll} disabled={busy}><LogOut size={16} /> Sign out all devices</button>
        </>}
      </div>
    </aside>
  );
}
