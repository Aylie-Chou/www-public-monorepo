import { Suspense } from 'react'
import Loading from '@/components/page-loading'
import Header from '@/components/header'
import MainContent from '@/components/main-content'

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<Loading />}>
      <Header />
      <MainContent>{children}</MainContent>
    </Suspense>
  )
}
