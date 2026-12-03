/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DemoBanner } from './components/DemoBanner.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { PersonalAssistant } from './components/PersonalAssistant.js';
import { IntegrationModal } from './components/IntegrationModal.js';

import { HomePage } from './pages/HomePage.js';
import { EventsPage } from './pages/EventsPage.js';
import { EventDetailPage } from './pages/EventDetailPage.js';
import { EventRegisterPage } from './pages/EventRegisterPage.js';
import { MembershipPage } from './pages/MembershipPage.js';
import { BusinessListingPage } from './pages/BusinessListingPage.js';
import { ListBusinessPage } from './pages/ListBusinessPage.js';
import { BlogsMediaPage } from './pages/BlogsMediaPage.js';
import { AboutPage } from './pages/AboutPage.js';
import { WaitlistPage } from './pages/WaitlistPage.js';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>('/');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isIntegrationModalOpen, setIsIntegrationModalOpen] = useState(false);

  // Synchronize browser history / back-forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };

    window.addEventListener('popstate', handlePopState);
    setCurrentPath(window.location.pathname || '/');

    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    setCurrentPath(path);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Route matching logic
  const renderCurrentPage = () => {
    // 1. Event Registration: /events/:id/register
    const registerMatch = currentPath.match(/^\/events\/([^/]+)\/register\/?$/);
    if (registerMatch) {
      return (
        <EventRegisterPage
          eventId={registerMatch[1]}
          onNavigate={navigate}
          onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)}
        />
      );
    }

    // 2. Event Detail: /events/:id
    const eventDetailMatch = currentPath.match(/^\/events\/([^/]+)\/?$/);
    if (eventDetailMatch) {
      return (
        <EventDetailPage
          eventId={eventDetailMatch[1]}
          onNavigate={navigate}
        />
      );
    }

    // 3. Static routes
    switch (currentPath) {
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      case '/events':
        return <EventsPage onNavigate={navigate} />;
      case '/membership':
      case '/apply-membership':
        return (
          <MembershipPage
            onNavigate={navigate}
            onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)}
          />
        );
      case '/business-listing':
        return <BusinessListingPage onNavigate={navigate} />;
      case '/list-business':
        return (
          <ListBusinessPage
            onNavigate={navigate}
            onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)}
          />
        );
      case '/blogs':
      case '/media':
        return <BlogsMediaPage onNavigate={navigate} />;
      case '/waitlist':
      case '/join':
      case '/join-community':
        return (
          <WaitlistPage
            onNavigate={navigate}
            onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)}
          />
        );
      case '/':
      default:
        return (
          <HomePage
            onNavigate={navigate}
            onOpenAssistant={() => setIsAssistantOpen(true)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf9f6] text-stone-900 selection:bg-amber-100 selection:text-amber-900">
      
      {/* 1. Unobtrusive Demo Environment Header */}
      <DemoBanner onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)} />

      {/* 2. Top Navigation Bar (3-Zone strict contract) */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenAssistant={() => setIsAssistantOpen(true)}
      />

      {/* 3. Main Page Content View */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* 4. Footer */}
      <Footer
        onNavigate={navigate}
        onOpenIntegrationModal={() => setIsIntegrationModalOpen(true)}
      />

      {/* 5. YBF Personal Concierge (Hero Feature, Fixed Floating Launcher) */}
      <PersonalAssistant
        isOpen={isAssistantOpen}
        onOpen={() => setIsAssistantOpen(true)}
        onClose={() => setIsAssistantOpen(false)}
        onNavigate={navigate}
        currentPath={currentPath}
      />

      {/* 6. Integration Health & API Diagnostics Modal */}
      <IntegrationModal
        isOpen={isIntegrationModalOpen}
        onClose={() => setIsIntegrationModalOpen(false)}
      />

    </div>
  );
}
