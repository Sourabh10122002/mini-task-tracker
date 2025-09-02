export const metadata = {
  title: "Mini Task Tracker",
  description: "A minimal full-stack task tracker (Next.js + API routes)"
};

import "./globals.css";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
