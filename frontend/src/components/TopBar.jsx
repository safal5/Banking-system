import { ChevronDown, LockKeyhole } from 'lucide-react';

export default function TopBar({ user }) {
  return (
    <header className="topbar">
      <div className="breadcrumb">Personal banking <span>/</span> <strong>Overview</strong></div>
      <div className="top-user">
        {user ? <>
          <span className="avatar">{user.username?.slice(0, 1).toUpperCase()}</span>
          <span className="top-user-name">{user.username}<small>Personal account</small></span>
          <ChevronDown size={15} />
        </> : <span className="secure-label"><LockKeyhole size={14} /> Secure access</span>}
      </div>
    </header>
  );
}
