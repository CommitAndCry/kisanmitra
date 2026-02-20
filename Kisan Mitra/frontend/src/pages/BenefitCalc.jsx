import Layout from '../components/Layout/Navbar'
import { useUser } from '../context/UserContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { TrendingUp, Unlock, FileText, Award, ChevronRight } from 'lucide-react'

const GREEN = '#16a34a'
const GREENS = ['#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0']

// Custom tooltip for bar chart
function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) return null
    const d = payload[0].payload
    return (
        <div style={{ background: 'white', border: '1.5px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', boxShadow: '0 4px 16px rgba(0,0,0,.1)', maxWidth: 220 }}>
            <div style={{ fontWeight: 700, fontSize: '.82rem', color: '#111827', marginBottom: 4, lineHeight: 1.3 }}>{d.fullName}</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: GREEN }}>₹{d.amount.toLocaleString('en-IN')}</div>
            <div style={{ fontSize: '.72rem', color: '#6b7280' }}>per year</div>
        </div>
    )
}

export default function BenefitCalc() {
    const { eligibleSchemes, partialSchemes, totalBenefit, eligibilityResults } = useUser()

    // ── Bar chart data ───────────────────────────────────────────────────────
    const chartData = [...eligibleSchemes]
        .sort((a, b) => b.benefit_amount - a.benefit_amount)
        .map(s => ({
            name: s.scheme_name.length > 16 ? s.scheme_name.slice(0, 16) + '…' : s.scheme_name,
            fullName: s.scheme_name,
            amount: s.benefit_amount,
        }))

    // ── Unlock potential: group partials by their top failure reason ──────────
    const unlockGroups = {}
    partialSchemes.forEach(s => {
        const reason = s.failure_reasons?.[0] || 'Other requirement'
        if (!unlockGroups[reason]) unlockGroups[reason] = { reason, schemes: [], totalBenefit: 0 }
        unlockGroups[reason].schemes.push(s.scheme_name)
        unlockGroups[reason].totalBenefit += s.benefit_amount || 0
    })
    const topUnlocks = Object.values(unlockGroups)
        .sort((a, b) => b.totalBenefit - a.totalBenefit)
        .slice(0, 4)

    // ── Document bundle insight ──────────────────────────────────────────────
    const allDocsYouHave = new Set()
    eligibleSchemes.forEach(s => s.documents_you_have?.forEach(d => allDocsYouHave.add(d.label)))
    const docCount = allDocsYouHave.size

    // ── Comparison ───────────────────────────────────────────────────────────
    const avgFarmerBenefit = 6000
    const multiplier = totalBenefit > 0 ? Math.round(totalBenefit / avgFarmerBenefit) : 0
    const totalSchemes = eligibilityResults.length

    return (
        <Layout>
            <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>

                {/* ── Header ──────────────────────────────────────────────── */}
                <div style={{ marginBottom: 28 }}>
                    <h1 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: 6 }}>
                        💰 Benefit Calculator
                    </h1>
                    <p style={{ color: '#6b7280', fontSize: '.9rem' }}>
                        Your detailed financial analysis across all {totalSchemes} schemes
                    </p>
                </div>

                {/* ── Top KPI cards ────────────────────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
                    {[
                        { emoji: '✅', label: 'Eligible Schemes', value: eligibleSchemes.length, sub: `of ${totalSchemes} total`, color: '#f0fdf4', border: '#86efac' },
                        { emoji: '💰', label: 'Total Annual Benefit', value: `₹${totalBenefit.toLocaleString('en-IN')}`, sub: 'per year', color: '#f0fdf4', border: '#86efac' },
                        { emoji: '📈', label: 'vs. Average Farmer', value: `${multiplier}x more`, sub: 'avg. farmer gets ₹6,000', color: '#eff6ff', border: '#bfdbfe' },
                        { emoji: '🟡', label: 'Almost Eligible', value: partialSchemes.length, sub: 'unlock with small changes', color: '#fffbeb', border: '#fde68a' },
                    ].map(card => (
                        <div key={card.label} className="card" style={{ padding: '18px 20px', background: card.color, border: `1.5px solid ${card.border}` }}>
                            <div style={{ fontSize: '1.4rem', marginBottom: 6 }}>{card.emoji}</div>
                            <div style={{ fontWeight: 800, fontSize: '1.3rem', color: '#111827' }}>{card.value}</div>
                            <div style={{ fontWeight: 600, fontSize: '.75rem', color: '#6b7280', marginTop: 2 }}>{card.label}</div>
                            <div style={{ fontSize: '.7rem', color: '#9ca3af', marginTop: 2 }}>{card.sub}</div>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 24, marginBottom: 24 }}>

                    {/* ── Bar Chart ───────────────────────────────────────── */}
                    <div className="card" style={{ padding: 24 }}>
                        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <TrendingUp size={18} color={GREEN} /> Benefit Breakdown by Scheme
                        </div>
                        {chartData.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 0', color: '#9ca3af' }}>
                                <div style={{ fontSize: '2rem', marginBottom: 10 }}>📊</div>
                                <p>Complete your profile to see your benefit breakdown</p>
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height={Math.max(chartData.length * 42, 200)}>
                                <BarChart data={chartData} layout="vertical" margin={{ left: 4, right: 40, top: 0, bottom: 0 }}>
                                    <XAxis type="number" hide />
                                    <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 11, fill: '#374151' }} />
                                    <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0fdf4' }} />
                                    <Bar dataKey="amount" radius={[0, 6, 6, 0]} maxBarSize={28}>
                                        {chartData.map((_, i) => (
                                            <Cell key={i} fill={GREENS[i % GREENS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>

                    {/* ── Right column ─────────────────────────────────────── */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                        {/* 5-year projection */}
                        <div className="card" style={{ padding: 20, background: '#eff6ff', border: '1.5px solid #bfdbfe' }}>
                            <div style={{ fontWeight: 700, fontSize: '.95rem', marginBottom: 14, color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <TrendingUp size={16} /> 5-Year Cumulative Projection
                            </div>
                            {[1, 2, 3, 5].map(yr => (
                                <div key={yr} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #bfdbfe' }}>
                                    <span style={{ color: '#374151', fontSize: '.88rem', fontWeight: 600 }}>Year {yr}</span>
                                    <span style={{ fontWeight: 800, color: '#1d4ed8', fontSize: '.95rem' }}>
                                        ₹{(totalBenefit * yr).toLocaleString('en-IN')}
                                    </span>
                                </div>
                            ))}
                            <div style={{ marginTop: 10, fontSize: '.72rem', color: '#6b7280' }}>
                                * Assumes all eligible schemes renewed annually
                            </div>
                        </div>

                        {/* Doc bundle insight */}
                        <div className="card" style={{ padding: 20, background: '#f0fdf4', border: '1.5px solid #86efac' }}>
                            <div style={{ fontWeight: 700, fontSize: '.95rem', marginBottom: 10, color: '#15803d', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <FileText size={16} /> Document Bundle Insight
                            </div>
                            {docCount > 0 ? (
                                <>
                                    <div style={{ fontWeight: 800, fontSize: '1.3rem', color: GREEN }}>{docCount} documents</div>
                                    <div style={{ fontSize: '.82rem', color: '#166534', marginTop: 4 }}>
                                        cover all {eligibleSchemes.length} eligible schemes
                                    </div>
                                    <div style={{ marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                        {[...allDocsYouHave].slice(0, 5).map(d => (
                                            <span key={d} className="badge badge-green" style={{ fontSize: '.7rem' }}>✅ {d}</span>
                                        ))}
                                        {allDocsYouHave.size > 5 && <span className="badge badge-green" style={{ fontSize: '.7rem' }}>+{allDocsYouHave.size - 5} more</span>}
                                    </div>
                                </>
                            ) : (
                                <div style={{ fontSize: '.85rem', color: '#6b7280' }}>Complete onboarding to see your document analysis</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Unlock potential ─────────────────────────────────────── */}
                {topUnlocks.length > 0 && (
                    <div className="card" style={{ padding: 24 }}>
                        <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Unlock size={18} color="#f59e0b" /> Unlock More Benefits — Small Changes, Big Impact
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                            {topUnlocks.map((u, i) => (
                                <div key={i} style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 10, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                                    <div style={{ width: 32, height: 32, background: '#f59e0b', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <Award size={16} color="white" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, fontSize: '.82rem', color: '#92400e', lineHeight: 1.3 }}>{u.reason}</div>
                                        <div style={{ fontWeight: 800, fontSize: '1rem', color: '#b45309', marginTop: 4 }}>
                                            +₹{u.totalBenefit.toLocaleString('en-IN')}/yr
                                        </div>
                                        <div style={{ fontSize: '.72rem', color: '#9ca3af', marginTop: 4 }}>
                                            Unlocks {u.schemes.length} scheme{u.schemes.length > 1 ? 's' : ''}: {u.schemes.slice(0, 2).join(', ')}{u.schemes.length > 2 ? ` +${u.schemes.length - 2} more` : ''}
                                        </div>
                                    </div>
                                    <ChevronRight size={14} color="#d97706" style={{ marginTop: 2, flexShrink: 0 }} />
                                </div>
                            ))}
                        </div>
                        {partialSchemes.length > 0 && (
                            <div style={{ marginTop: 14, padding: '10px 16px', background: '#f0fdf4', borderRadius: 8, fontSize: '.82rem', color: '#166534', fontWeight: 600 }}>
                                🎯 If you unlock all {partialSchemes.length} partial schemes, you could earn an additional <b>₹{partialSchemes.reduce((s, r) => s + (r.benefit_amount || 0), 0).toLocaleString('en-IN')}/yr</b> on top of your current ₹{totalBenefit.toLocaleString('en-IN')}/yr
                            </div>
                        )}
                    </div>
                )}

                {/* ── Empty state ───────────────────────────────────────────── */}
                {eligibleSchemes.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '80px 0', color: '#9ca3af' }}>
                        <div style={{ fontSize: '3rem', marginBottom: 14 }}>💰</div>
                        <h2 style={{ color: '#374151', marginBottom: 8 }}>No eligible schemes yet</h2>
                        <p>Complete your profile in Onboarding to see your full benefit analysis.</p>
                    </div>
                )}
            </div>
        </Layout>
    )
}
