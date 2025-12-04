import React from "react";
import { Suspense } from "react";
import ChatList from "./MessagesClient";
import AuthCallback from "@/components/AuthCallback";

// In MessagesPage.tsx

export const dynamic = "force-dynamic";

export default function MessagesPage() {
  return (
    <>
      <Suspense fallback={<p>Loading...</p>}>
        <AuthCallback />
      </Suspense>
      <ChatList />
    </>
  );
}
