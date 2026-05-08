import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'OmniTrip AI — Smart Travel Planning Engine',
  description: 'Plan trips dynamically with AI-powered itineraries, real-time adaptive routing, accessibility-first design, and seamless Google service integration.',
  keywords: 'travel planner, AI trip planner, itinerary generator, Google Maps, accessibility travel',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
