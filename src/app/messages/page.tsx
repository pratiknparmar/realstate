import React from 'react'
import { Suspense } from 'react'
import ChatList from './MessagesClient'

export default function MessagesPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <ChatList />
    </Suspense>
  )
}

