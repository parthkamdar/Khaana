import { NavigationBar } from '@/components/navigation-bar'

interface Props {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: Props) {
  return (
    <div className="min-h-screen pb-20">
      {children}
      <NavigationBar />
    </div>
  )
}
