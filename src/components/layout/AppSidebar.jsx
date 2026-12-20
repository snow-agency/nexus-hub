import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useProject } from '../../context/ProjectContext.jsx';
import { useChat } from '../../context/ChatContext.jsx';
import {
  Briefcase,
  Coins,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Plus,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Button } from '../ui/Button.jsx';

const navigationItems = [
  { label: "Vue d'ensemble", icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Mon projet', icon: Briefcase, to: '/project' },
  { label: 'Organisation', icon: Layers, to: '/organization' },
  { label: 'Finance', icon: Coins, to: '/finance' },
  { label: 'Stratégie', icon: Target, to: '/strategy' },
  { label: 'Équipe', icon: Users, to: '/team' },
  { label: 'Performance', icon: TrendingUp, to: '/performance' },
  { label: 'Réseau', icon: Globe, to: '/network' },
];

const PHASE_LABELS = {
  IDEE_VALIDATION: 'Idée · Validation',
  LANCEMENT: 'Lancement',
  CROISSANCE: 'Croissance',
};

/** Contenu du menu, partagé par la barre latérale et le tiroir mobile. */
export function SidebarContent({ onNavigate }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { currentProject } = useProject();
  const { openChat } = useChat();

  function handleLogout() {
    logout();
    navigate('/auth', { replace: true });
  }

  function handleOpenChat() {
    onNavigate?.();
    openChat();
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-dark text-base font-bold text-white">
            N
          </div>
          <div>
            <p className="text-base font-extrabold leading-tight text-gray-900">Nexus Hub</p>
            <p className="text-[11px] text-gray-500">Votre cap entrepreneurial</p>
          </div>
        </div>

        <div className="space-y-1 pt-2">
          <p className="text-[11px] font-medium text-gray-400">Projet actif</p>
          <h2 className="text-lg font-extrabold leading-tight text-gray-900">
            {currentProject?.name ?? '—'}
          </h2>
          <p className="text-xs text-gray-500">
            {[currentProject?.sector, currentProject?.country].filter(Boolean).join(' · ')}
          </p>
          {currentProject && (
            <div className="pt-2">
              <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
                Phase · {PHASE_LABELS[currentProject.phase] ?? currentProject.phase}
              </span>
            </div>
          )}
          <Link
            className="inline-flex items-center gap-1 pt-2 text-xs font-semibold text-primary hover:underline"
            onClick={onNavigate}
            to="/onboarding"
          >
            <Plus aria-hidden="true" size={14} /> Nouveau projet
          </Link>
        </div>

        <nav aria-label="Navigation principale" className="space-y-1 pt-2">
          {navigationItems.map(({ label, icon, to }) => {
            const Icon = icon;
            return (
              <NavLink
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors ${
                    isActive
                      ? 'bg-dark font-semibold text-white'
                      : 'font-medium text-gray-600 hover:bg-black/5'
                  }`
                }
                key={to}
                onClick={onNavigate}
                to={to}
              >
                <Icon aria-hidden="true" size={18} />
                {label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3">
        <div className="space-y-3 rounded-2xl bg-dark p-5 text-white">
          <p className="text-[11px] text-gray-400">Besoin d'un éclairage ?</p>
          <p className="text-sm font-extrabold leading-snug">Demandez à votre copilote.</p>
          <Button
            onClick={handleOpenChat}
            type="button"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-xs font-bold text-black hover:bg-accent-hover"
          >
            <MessageCircle size={15} /> Discuter
          </Button>
        </div>

        <button
          className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-medium text-gray-600 transition-colors hover:bg-black/5"
          onClick={handleLogout}
          type="button"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </div>
    </>
  );
}

export function AppSidebar() {
  return (
    <aside className="hidden w-64 flex-shrink-0 flex-col justify-between border-r border-gray-300/70 pr-6 lg:flex">
      <SidebarContent />
    </aside>
  );
}
