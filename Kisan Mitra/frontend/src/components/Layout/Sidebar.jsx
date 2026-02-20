import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUser } from '../../context/UserContext'
import { useLanguage, LANGUAGES } from '../../context/LanguageContext'
import { useTranslation } from '../../hooks/useTranslation'
import { LayoutDashboard, BookOpen, MessageCircle, FileText, ListChecks, ShieldCheck, LogOut, Leaf, BarChart2 } from 'lucide-react'
import NotificationBell from '../NotificationBell'

const navLinks = [
    { to: '/dashboard', icon: LayoutDashboard, key: 'dashboard' },
    { to: '/schemes', icon: BookOpen, key: 'schemes' },
    { to: '/chat', icon: MessageCircle, key: 'chat' },
    { to: '/documents', icon: FileText, key: 'documents' },
    { to: '/action-plan', icon: ListChecks, key: 'action_plan' },
    { to: '/benefit', icon: BarChart2, key: 'benefit_calc', label: '💰 Benefits' },
]

export default function Sidebar() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const { user, profile, eligibleSchemes, logout } = useUser()
    const { language, setLanguage, LANGUAGES: LANGS } = useLanguage()
    const { t } = useTranslation()

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    return (
        <aside className="sidebar flex flex-col" style={{ minHeight: '100vh' }}>
            {/* Logo */}
            <div style={{ padding: '20px 16px 12px', borderBottom: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 36, height: 36, background: '#16a34a', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Leaf size={20} color="white" />
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#16a34a' }}>Kisan Mitra</div>
                        <div style={{ fontSize: '.7rem', color: '#6b7280' }}>Rural Scheme Guide</div>
                    </div>
                    <NotificationBell />
                </div>
            </div>

            {/* User info */}
            {profile && (
                <div style={{ padding: '12px 16px', background: '#f0fdf4', margin: '10px 10px 0', borderRadius: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: '.85rem', color: '#15803d' }}>{profile.name}</div>
                    <div style={{ fontSize: '.72rem', color: '#6b7280' }}>{profile.state} · {profile.occupation}</div>
                    {user?.email && user.id !== 'demo' && (
                        <div style={{ fontSize: '.68rem', color: '#9ca3af', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email}</div>
                    )}
                    {user?.id === 'demo' && (
                        <span style={{ fontSize: '.68rem', background: '#fef3c7', color: '#b45309', padding: '1px 6px', borderRadius: 4, fontWeight: 700 }}>DEMO</span>
                    )}
                    <div style={{ fontSize: '.72rem', color: '#16a34a', fontWeight: 600, marginTop: 4 }}>
                        ✅ {eligibleSchemes.length} eligible schemes
                    </div>
                </div>
            )}

            {/* Nav links */}
            <nav style={{ padding: '10px 10px', flex: 1 }}>
                {navLinks.map(({ to, icon: Icon, key, label }) => (
                    <Link key={to} to={to} className={`sidebar-link ${pathname === to ? 'active' : ''}`} style={{ marginBottom: 2 }}>
                        <Icon size={18} />
                        <span>{label || t(key)}</span>
                    </Link>
                ))}
            </nav>

            {/* Language switcher */}
            <div style={{ padding: '12px 16px', borderTop: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: '.72rem', color: '#9ca3af', marginBottom: 6, fontWeight: 600 }}>LANGUAGE</div>
                <div style={{ display: 'flex', gap: 6 }}>
                    {Object.values(LANGS).map(l => (
                        <button key={l.code} onClick={() => setLanguage(l.code)}
                            style={{
                                padding: '4px 10px', borderRadius: 6, fontSize: '.75rem', fontWeight: 700, cursor: 'pointer',
                                border: language === l.code ? '1.5px solid #16a34a' : '1.5px solid #e5e7eb',
                                background: language === l.code ? '#dcfce7' : 'white',
                                color: language === l.code ? '#15803d' : '#6b7280'
                            }}>
                            {l.short}
                        </button>
                    ))}
                </div>
            </div>

            {/* Logout */}
            <button onClick={handleLogout} className="sidebar-link" style={{ margin: '0 10px 12px', color: '#ef4444' }}>
                <LogOut size={16} />
                <span>{t('logout')}</span>
            </button>
        </aside>
    )
}