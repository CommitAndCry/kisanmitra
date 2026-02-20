import Sidebar from './Sidebar'

/** Layout wrapper for all authenticated pages. */
export default function Layout({ children }) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
            <Sidebar />
            <main style={{ flex: 1, overflow: 'auto' }}>
                {children}
            </main>
        </div>
    )
}
