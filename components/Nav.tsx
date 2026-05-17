'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/report', label: 'Reports' },
  { href: '/tax', label: 'Tax & Write-offs' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/goals', label: 'Goals' },
  { href: '/credit', label: 'Credit' },
]

export default function Nav() {
  const path = usePathname()
  return (
    <nav style={{ position:'fixed',top:0,left:0,right:0,height:60,background:'white',borderBottom:'1px solid var(--border)',display:'flex',alignItems:'center',padding:'0 1.5rem',gap:'1.5rem',zIndex:200,boxShadow:'var(--sh)' }}>
      <div style={{ display:'flex',alignItems:'center',gap:10,flexShrink:0 }}>
        <span style={{ fontSize:16,fontWeight:700,letterSpacing:'.12em' }}>TITAN</span>
        <span style={{ width:1,height:20,background:'var(--border)' }}/>
        <span style={{ fontSize:11,fontWeight:600,color:'var(--accent)',letterSpacing:'.06em' }}>FINANCE OFFICE</span>
      </div>
      <div style={{ display:'flex',gap:2,flex:1,overflowX:'auto' }}>
        {LINKS.map(l => (
          <Link key={l.href} href={l.href} style={{
            fontSize:13,fontWeight:500,padding:'5px 10px',borderRadius:'var(--r)',whiteSpace:'nowrap',
            color: path===l.href ? 'var(--accent)' : 'var(--t2)',
            background: path===l.href ? 'var(--accent-l)' : 'transparent',
          }}>{l.label}</Link>
        ))}
      </div>
      <div style={{ display:'flex',alignItems:'center',gap:6,fontSize:12,fontWeight:600,color:'var(--cleo)',flexShrink:0 }}>
        <span style={{ width:6,height:6,borderRadius:'50%',background:'var(--cleo)' }}/>Live
      </div>
    </nav>
  )
}
