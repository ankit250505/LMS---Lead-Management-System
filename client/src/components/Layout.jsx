import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/leads', label: 'Leads' },
  { to: '/followups', label: 'Follow-ups' },
  { to: '/reports', label: 'Reports' },
];

export default function Layout({ operator, onLogout }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="flex flex-wrap items-center gap-3 bg-slate-900 p-4 text-white md:w-56 md:flex-col md:items-stretch">
        <h1 className="font-bold">Lead Manager</h1>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `rounded px-3 py-2 ${isActive ? 'bg-slate-700' : 'hover:bg-slate-800'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto text-sm md:mt-auto md:ml-0">
          <p className="hidden truncate text-slate-400 md:block">{operator.email}</p>
          <button onClick={onLogout} className="cursor-pointer underline">
            Log out
          </button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
