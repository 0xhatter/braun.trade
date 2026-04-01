import "./globals.css";
import TerminalRouteDock from "../components/TerminalRouteDock";

export const metadata = {
  title: "Dieter Rams System Interface",
  description: "A Braun-inspired control panel rendered in Next.js.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <TerminalRouteDock />
      </body>
    </html>
  );
}
