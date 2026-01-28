import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Home, 
  Building, 
  Building2,
  Users, 
  FileText, 
  Bell, 
  MessageSquare, 
  BarChart3, 
  Settings, 
  LogOut,
  Menu,
  X,
  Globe,
  ChevronDown,
  ChevronRight,
  DollarSign,
  TrendingUp,
  MapPin,
  Shield,
  Wrench
} from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [constructionMenuOpen, setConstructionMenuOpen] = useState(false);
  const [agentMenuOpen, setAgentMenuOpen] = useState(false);
  const [advanceMenuOpen, setAdvanceMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t, toggleLanguage, language } = useLanguage();
  const location = useLocation();

  const menuItems = [
    { icon: Home, label: t('dashboard'), path: '/dashboard', roles: ['Admin', 'Accountant', 'Agent'] },
    { icon: TrendingUp, label: 'Accountant Dashboard', path: '/accountant-dashboard', roles: ['Accountant'] },
    { icon: TrendingUp, label: 'Agent Dashboard', path: '/agent-dashboard', roles: ['Agent'] },
    { icon: Wrench, label: 'Engineer Dashboard', path: '/engineer-dashboard', roles: ['Engineer'] },
    { icon: Building, label: t('plotManagement'), path: '/plot-management', roles: ['Admin', 'Accountant'] },
    {
      icon: Users,
      label: t('agentCommission'),
      roles: ['Admin', 'Accountant', 'Agent'], // show parent to all; filter submenu per roles
      hasSubmenu: true,
      basePath: '/agent-commission',
      submenu: [
        { icon: Users, label: t('agentCommission'), path: '/agent-commission', roles: ['Admin', 'Accountant'] },
        { icon: Users, label: t('employeeModule'), path: '/employee-module', roles: ['Admin', 'Accountant', 'Agent'] }
      ]
    },
    { icon: FileText, label: t('gstBilling'), path: '/gst-billing', roles: ['Admin', 'Accountant'] },
    { 
      id: 'advance',
      icon: FileText, 
      label: t('advance'), 
      roles: ['Admin', 'Accountant', 'Agent'],
      hasSubmenu: true,
      submenu: [
        { icon: FileText, label: t('advanceBookingMemo'), path: '/advance-booking-memo', roles: ['Admin', 'Accountant', 'Agent'] },
        { icon: FileText, label: t('advanceAgreementMemo'), path: '/advance-agreement-memo', roles: ['Admin', 'Accountant', 'Agent'] }
      ]
    },
    { 
      id: 'construction',
      icon: Building2, 
      label: t('constructionManagement'), 
      roles: ['Admin', 'Accountant', 'Engineer'],
      hasSubmenu: true,
      submenu: [
        { icon: DollarSign, label: t('expenseSection') || 'Expense Section', path: '/construction-management/expenses' },
        { icon: TrendingUp, label: t('incomeSection') || 'Income Section', path: '/construction-management/income' },
        { icon: FileText, label: t('reportsSection') || 'Reports Section', path: '/construction-management/reports' }
      ]
    },
    { icon: MapPin, label: t('developmentSiteControl'), path: '/development-site-control', roles: ['Admin', 'Accountant', 'Engineer'] },
    { icon: Shield, label: t('documentVault'), path: '/document-vault', roles: ['Admin', 'Accountant', 'Agent'] },
    { icon: Bell, label: t('festivalMessages'), path: '/automatic-messages', roles: ['Admin'] },
    { icon: MessageSquare, label: t('investorMessages'), path: '/investor-messages', roles: ['Admin', 'Accountant'] },
    { icon: BarChart3, label: t('reports'), path: '/reports', roles: ['Admin', 'Accountant'] },
    { icon: Settings, label: t('settings'), path: '/settings', roles: ['Admin'] }
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user?.role)
  );

  const handleLogout = () => {
    if (window.confirm(t('logout') + '?')) {
      logout();
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl border-r border-gray-100 transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col`}>
        
        {/* Logo Section */}
        <div className="flex items-center justify-between h-20 px-6 bg-gradient-to-r from-blue-600 to-blue-700 border-b border-blue-800 flex-shrink-0">
          <div className="flex items-center">
            <div className="bg-white/20 p-2 rounded-lg mr-3">
              <Building className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-xl tracking-tight">PropertySuite</h1>
              <p className="text-blue-100 text-sm font-medium">SOMANING KOLI</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white/80 hover:text-white hover:bg-white/20 p-2 rounded-lg transition-colors duration-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 flex flex-col min-h-0">
          <nav className="flex-1 px-3 py-4 overflow-y-auto">
            <div className="space-y-1 pb-4">
              {filteredMenuItems.map((item, index) => {
                if (item.hasSubmenu && item.id === 'construction') {
                  const isConstructionActive = location.pathname.startsWith('/construction-management');
                  return (
                    <div key={index} className="space-y-1">
                      <button
                        onClick={() => setConstructionMenuOpen(!constructionMenuOpen)}
                        className={`flex items-center justify-between w-full px-3 py-2.5 text-base font-medium rounded-lg transition-all duration-200 group ${
                          isConstructionActive
                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' 
                            : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                        }`}
                      >
                        <div className="flex items-center min-w-0 flex-1">
                          <div className={`p-1.5 rounded-lg mr-2.5 flex-shrink-0 ${
                            isConstructionActive 
                              ? 'bg-white/20' 
                              : 'bg-gray-100 group-hover:bg-blue-100'
                          }`}>
                            <item.icon className={`h-4 w-4 ${
                              isConstructionActive 
                                ? 'text-white' 
                                : 'text-gray-600 group-hover:text-blue-600'
                            }`} />
                          </div>
                          <span className="truncate font-medium text-sm">{item.label}</span>
                        </div>
                        <div className={`p-1 rounded flex-shrink-0 ${
                          isConstructionActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-blue-100'
                        }`}>
                          {constructionMenuOpen ? (
                            <ChevronDown className={`h-3 w-3 ${
                              isConstructionActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'
                            }`} />
                          ) : (
                            <ChevronRight className={`h-3 w-3 ${
                              isConstructionActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'
                            }`} />
                          )}
                        </div>
                      </button>
                      
                      {/* Submenu */}
                      {constructionMenuOpen && (
                        <div className="ml-4 space-y-0.5 pb-2 max-h-32 overflow-y-auto">
                          {item.submenu.map((subItem, subIndex) => {
                            const isSubActive = location.pathname === subItem.path;
                            return (
                              <Link
                                key={subIndex}
                                to={subItem.path}
                                className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 group relative ${
                                  isSubActive
                                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500' 
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                                onClick={() => setSidebarOpen(false)}
                              >
                                <div className={`p-0.5 rounded mr-2 flex-shrink-0 ${
                                  isSubActive 
                                    ? 'bg-blue-100' 
                                    : 'bg-gray-100 group-hover:bg-blue-100'
                                }`}>
                                  <subItem.icon className={`h-3 w-3 ${
                                    isSubActive 
                                      ? 'text-blue-600' 
                                      : 'text-gray-500 group-hover:text-blue-600'
                                  }`} />
                                </div>
                                <span className="truncate text-sm">{subItem.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                } else if (item.hasSubmenu && item.label === t('agentCommission')) {
                  const isAgentSectionActive = location.pathname.startsWith('/agent-commission') || location.pathname.startsWith('/employee-module');
                  const allowedSubmenu = item.submenu.filter(si => !si.roles || si.roles.includes(user?.role));
                  return (
                    <div key={index} className="space-y-1">
                      <div className={`flex items-center justify-between w-full px-3 py-2.5 text-base font-medium rounded-lg transition-all duration-200 ${
                        isAgentSectionActive ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                      }`}>
                        <Link
                          to={item.basePath || '/agent-commission'}
                          className="flex items-center min-w-0 flex-1"
                          onClick={() => { setSidebarOpen(false); setAgentMenuOpen(true); }}
                        >
                          <div className={`p-1.5 rounded-lg mr-2.5 flex-shrink-0 ${
                            isAgentSectionActive ? 'bg-white/20' : 'bg-gray-100'
                          }`}>
                            <item.icon className={`h-4 w-4 ${isAgentSectionActive ? 'text-white' : 'text-gray-600'}`} />
                          </div>
                          <span className="truncate font-medium text-sm">{item.label}</span>
                        </Link>
                        <button
                          onClick={() => setAgentMenuOpen(!agentMenuOpen)}
                          className={`p-1 rounded flex-shrink-0 ${isAgentSectionActive ? 'bg-white/20' : 'bg-gray-100 hover:bg-blue-100'}`}
                          aria-label="Toggle Agent submenu"
                        >
                          {agentMenuOpen ? (
                            <ChevronDown className={`h-3 w-3 ${isAgentSectionActive ? 'text-white' : 'text-gray-500'}`} />
                          ) : (
                            <ChevronRight className={`h-3 w-3 ${isAgentSectionActive ? 'text-white' : 'text-gray-500'}`} />
                          )}
                        </button>
                      </div>

                      {agentMenuOpen && (
                        <div className="ml-4 space-y-0.5 pb-2 max-h-32 overflow-y-auto">
                          {allowedSubmenu.map((subItem, subIndex) => {
                            const isSubActive = location.pathname === subItem.path;
                            return (
                              <Link
                                key={subIndex}
                                to={subItem.path}
                                className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 group relative ${
                                  isSubActive ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500' : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                                onClick={() => setSidebarOpen(false)}
                              >
                                <div className={`p-0.5 rounded mr-2 flex-shrink-0 ${isSubActive ? 'bg-blue-100' : 'bg-gray-100 group-hover:bg-blue-100'}`}>
                                  <subItem.icon className={`h-3 w-3 ${isSubActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-blue-600'}`} />
                                </div>
                                <span className="truncate text-sm">{subItem.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                } else if (item.hasSubmenu && item.id === 'advance') {
                  const isAdvanceActive = location.pathname === '/advance-booking-memo' || location.pathname === '/advance-agreement-memo';
                  return (
                    <div key={index} className="space-y-1">
                      <button
                        onClick={() => setAdvanceMenuOpen(!advanceMenuOpen)}
                        className={`flex items-center justify-between w-full px-3 py-2.5 text-base font-medium rounded-lg transition-all duration-200 group ${
                          isAdvanceActive
                            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' 
                            : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                        }`}
                      >
                        <div className="flex items-center min-w-0 flex-1">
                          <div className={`p-1.5 rounded-lg mr-2.5 flex-shrink-0 ${
                            isAdvanceActive 
                              ? 'bg-white/20' 
                              : 'bg-gray-100 group-hover:bg-blue-100'
                          }`}>
                            <item.icon className={`h-4 w-4 ${
                              isAdvanceActive 
                                ? 'text-white' 
                                : 'text-gray-600 group-hover:text-blue-600'
                            }`} />
                          </div>
                          <span className="truncate font-medium text-sm">{item.label}</span>
                        </div>
                        <div className={`p-1 rounded flex-shrink-0 ${
                          isAdvanceActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-blue-100'
                        }`}>
                          {advanceMenuOpen ? (
                            <ChevronDown className={`h-3 w-3 ${
                              isAdvanceActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'
                            }`} />
                          ) : (
                            <ChevronRight className={`h-3 w-3 ${
                              isAdvanceActive ? 'text-white' : 'text-gray-500 group-hover:text-blue-600'
                            }`} />
                          )}
                        </div>
                      </button>
                      
                      {/* Advance Submenu */}
                      {advanceMenuOpen && (
                        <div className="ml-4 space-y-0.5 pb-2 max-h-32 overflow-y-auto">
                          {item.submenu.map((subItem, subIndex) => {
                            const isSubActive = location.pathname === subItem.path;
                            return (
                              <Link
                                key={subIndex}
                                to={subItem.path}
                                className={`flex items-center px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 group relative ${
                                  isSubActive
                                    ? 'bg-blue-50 text-blue-700 border-l-2 border-blue-500' 
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-blue-600'
                                }`}
                                onClick={() => setSidebarOpen(false)}
                              >
                                <div className={`p-0.5 rounded mr-2 flex-shrink-0 ${
                                  isSubActive 
                                    ? 'bg-blue-100' 
                                    : 'bg-gray-100 group-hover:bg-blue-100'
                                }`}>
                                  <subItem.icon className={`h-3 w-3 ${
                                    isSubActive 
                                      ? 'text-blue-600' 
                                      : 'text-gray-500 group-hover:text-blue-600'
                                  }`} />
                                </div>
                                <span className="truncate text-sm">{subItem.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                } else {
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={index}
                      to={item.path}
                      className={`flex items-center px-3 py-2.5 text-base font-medium rounded-lg transition-all duration-200 group relative ${
                        isActive 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' 
                          : 'text-gray-700 hover:bg-gray-50 hover:text-blue-600'
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <div className={`p-1.5 rounded-lg mr-2.5 flex-shrink-0 ${
                        isActive 
                          ? 'bg-white/20' 
                          : 'bg-gray-100 group-hover:bg-blue-100'
                      }`}>
                        <item.icon className={`h-4 w-4 ${
                          isActive 
                            ? 'text-white' 
                            : 'text-gray-600 group-hover:text-blue-600'
                        }`} />
                      </div>
                      <span className="font-medium text-sm truncate">{item.label}</span>
                    </Link>
                  );
                }
              })}
            </div>
          </nav>

          {/* Logout Button */}
          <div className="px-3 py-3 border-t border-gray-100 bg-white flex-shrink-0">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-3 py-2.5 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200 group"
            >
              <div className="p-1.5 rounded-lg mr-2.5 bg-red-100 group-hover:bg-red-200 flex-shrink-0">
                <LogOut className="h-4 w-4 text-red-600" />
              </div>
              <span className="font-medium text-sm">{t('logout')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 backdrop-blur-sm bg-white/95 flex-shrink-0">
          <div className="flex items-center justify-between h-16 px-8">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-900 hover:bg-gray-100 p-2 rounded-lg transition-colors duration-200"
              >
                <Menu className="h-6 w-6" />
              </button>
              <div className="ml-4 lg:ml-0">
                <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                    {t('businessManagement')}
                  </h2>
                  <p className="text-sm text-gray-600 font-medium">{t('propertyManagement')}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-6">
              {/* Language Switcher */}
              <div className="flex items-center">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 border border-gray-200 hover:border-blue-200 font-medium shadow-sm"
                  title={language === 'english' ? 'Switch to Marathi' : 'Switch to English'}
                >
                  <Globe className="h-5 w-5 mr-2" />
                  <span>
                    {language === 'english' ? 'English' : 'मराठी'}
                  </span>
                </button>
              </div>
              
              {/* Company Info */}
              <div className="hidden md:flex items-center space-x-6 text-sm">
                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border">
                  <span className="font-semibold text-gray-700">GSTIN:</span>
                  <span className="ml-2 text-gray-600 font-mono">27DNJPK9124G1ZR</span>
                </div>
                <div className="flex items-center bg-gray-50 px-3 py-2 rounded-lg border">
                  <MapPin className="h-4 w-4 text-gray-600 mr-1" />
                  <span className="font-semibold text-gray-700">Location:</span>
                  <span className="ml-2 text-gray-600">Jat - 416404</span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto bg-gray-50 p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;