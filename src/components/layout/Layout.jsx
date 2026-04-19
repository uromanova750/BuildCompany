import { Outlet } from 'react-router-dom'
import { OrderRequestProvider } from '../../context/OrderRequestProvider.jsx'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  return (
    <OrderRequestProvider>
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-amber-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
      >
        Перейти до основного вмісту
      </a>
      <Header />
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        <Outlet />
      </main>
      <Footer />
    </div>
    </OrderRequestProvider>
  )
}
