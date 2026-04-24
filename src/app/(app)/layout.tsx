import Sidebar from '@/components/Sidebar'
import { Toaster } from 'react-hot-toast'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-60 min-h-screen">
        {children}
      </main>
      <Toaster position="top-right" />
    </div>
  )
}
