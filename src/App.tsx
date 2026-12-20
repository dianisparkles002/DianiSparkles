import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { RooftopPage } from './pages/RooftopPage';
import { RoomsPage } from './pages/RoomsPage';
import { EventsPage } from './pages/EventsPage';
import { GalleryPage } from './pages/GalleryPage';
import { CarWashPage } from './pages/CarWashPage';
import { ContactPage } from './pages/ContactPage';
import { CateringPage } from './pages/CateringPage';
import { AdminPage } from './pages/AdminPage';

const AppRouter: React.FC = () => {
  const { path } = useApp();

  if (path === '/admin') {
    return (
      <Layout>
        <AdminPage />
      </Layout>
    );
  }

  let page: React.ReactNode;
  if (path === '/menu') page = <MenuPage />;
  else if (path === '/rooftop') page = <RooftopPage />;
  else if (path === '/rooms') page = <RoomsPage />;
  else if (path === '/events') page = <EventsPage />;
  else if (path === '/gallery') page = <GalleryPage />;
  else if (path === '/car-wash') page = <CarWashPage />;
  else if (path === '/contact') page = <ContactPage />;
  else if (path === '/catering' || path.startsWith('/catering/')) {
    page = <CateringPage />;
  } else {
    page = <HomePage />;
  }

  return <Layout>{page}</Layout>;
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
