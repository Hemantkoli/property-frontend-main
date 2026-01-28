import React from 'react';
import ExpenseSection from '../components/construction/ExpenseSection';
import IncomeSection from '../components/construction/IncomeSection';
import ReportsSection from '../components/construction/ReportsSection';

const ConstructionManagement = ({ activeSection: defaultActiveSection }) => {
  const activeSection = defaultActiveSection || 'expenses';

  const renderContent = () => {
    switch (activeSection) {
      case 'expenses':
        return <ExpenseSection />;
      case 'income':
        return <IncomeSection />;
      case 'reports':
        return <ReportsSection />;
      default:
        return <ExpenseSection />;
    }
  };

  return (
    <div className="w-full bg-gray-50">
      {renderContent()}
    </div>
  );
};

export default ConstructionManagement;