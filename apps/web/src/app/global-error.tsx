"use client";

import { useEffect } from "react";

// Catches errors thrown by the root layout itself (rare, but without this a
// crash there produces a fully blank, unrecoverable page). Must render its
// own <html>/<body> since it replaces the root layout when active.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ maxWidth: 380, textAlign: "center" }}>
            <h1 style={{ fontSize: "1.125rem", fontWeight: 600 }}>Something went wrong</h1>
            <p style={{ marginTop: 8, fontSize: "0.875rem", color: "#666" }}>
              An unexpected error occurred while loading the app. Please try again.
            </p>
            <button
              onClick={() => reset()}
              style={{
                marginTop: 16,
                padding: "8px 16px",
                borderRadius: 8,
                background: "#111",
                color: "#fff",
                fontSize: "0.875rem",
                fontWeight: 500,
              }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
