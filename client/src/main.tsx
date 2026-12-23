import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { queryClient } from "./lib/queryClient";
import { ClerkProvider, useAuth } from "@clerk/react";
import { shadcn } from "@clerk/ui/themes";
import "@clerk/ui/themes/shadcn.css";
import App from "./App";
import "./index.css";

// A Clerk account change must never reuse another user's cached papers or chats.
function ClerkSessionBoundary() {
  const { isLoaded, userId, sessionId } = useAuth();
  const identity = isLoaded ? (userId ? userId + ":" + sessionId : "signed-out") : null;
  const [readyIdentity, setReadyIdentity] = useState<string | null>(null);
  useEffect(() => {
    if (!identity) return;
    let active = true;
    void queryClient.cancelQueries().then(() => {
      if (!active) return;
      queryClient.clear();
      setReadyIdentity(identity);
    });
    return () => { active = false; };
  }, [identity]);
  if (!identity || readyIdentity !== identity) return null;
  return <App key={identity} />;
}

const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const root = createRoot(document.getElementById("root")!);
if (key) {
  root.render(<ClerkProvider publishableKey={key} appearance={{ theme: shadcn }} afterSignOutUrl="/"><ClerkSessionBoundary /></ClerkProvider>);
} else if (import.meta.env.VITE_AUTH_PROVIDER === "clerk" || import.meta.env.VITE_STORAGE_PROVIDER === "vercel_blob") {
  root.render(<main className="p-8">PaperLens sign-in is not configured. Contact the administrator.</main>);
} else {
  root.render(<App />);
}
