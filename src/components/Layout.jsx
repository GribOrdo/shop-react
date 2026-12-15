import { Suspense, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'

const currentYear = new Date().getFullYear()

function Layout() {
    const { pathname } = useLocation()
    useEffect(() => { window.scrollTo(0, 0) }, [pathname])
    return (
        <>
            <Header />
            <main className="page-main">
                <Suspense fallback={<p className="empty">Загрузка страницы…</p>}>
                    <Outlet />
                </Suspense>
            </main>
        <Footer shopName="ТехноМаркет" year={currentYear} />
        </>
    )
}

export default Layout
