import React from 'react'
import { Suspense } from 'react'
import ChatList from './MessagesClient'
import AuthCallback from '@/components/AuthCallback'

export default function MessagesPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <AuthCallback />
      <ChatList />
    </Suspense>
  )
}

