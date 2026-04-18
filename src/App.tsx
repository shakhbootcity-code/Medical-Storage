/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider } from './store';
import { Layout } from './components/Layout';
import { Chat } from './components/Chat';
import { Dashboard } from './components/Dashboard';
import { EntriesTable, DispensesTable } from './components/Tables';
import { Settings } from './components/Settings';
import { InventoryReview } from './components/InventoryReview';

function MainContent() {
  const [activeTab, setActiveTab] = useState('chat');

  const renderContent = () => {
    switch (activeTab) {
      case 'chat':
        return <Chat />;
      case 'dashboard':
        return <Dashboard />;
      case 'entries':
        return <EntriesTable />;
      case 'dispenses':
        return <DispensesTable />;
      case 'inventory-review':
        return <InventoryReview />;
      case 'settings':
        return <Settings />;
      default:
        return <Chat />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

