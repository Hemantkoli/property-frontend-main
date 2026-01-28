import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  // Load language from localStorage or default to 'english'
  const [language, setLanguage] = useState(() => {
    try {
      const savedLanguage = localStorage.getItem('selectedLanguage');
      console.log('🌐 Loading saved language from localStorage:', savedLanguage);
      return savedLanguage && (savedLanguage === 'english' || savedLanguage === 'marathi') 
        ? savedLanguage 
        : 'english';
    } catch (error) {
      console.warn('⚠️ localStorage not available, using default language:', error);
      return 'english';
    }
  });

  // Save language to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('selectedLanguage', language);
      console.log('💾 Language saved to localStorage:', language);
    } catch (error) {
      console.warn('⚠️ Failed to save language to localStorage:', error);
    }
  }, [language]);

  // Log when component mounts to verify initialization
  useEffect(() => {
    console.log('🚀 LanguageProvider mounted with language:', language);
    console.log('📦 Available languages: english, marathi');
    
    // Verify localStorage is working
    try {
      const testValue = 'test_' + Date.now();
      localStorage.setItem('language_test', testValue);
      const retrieved = localStorage.getItem('language_test');
      localStorage.removeItem('language_test');
      
      if (retrieved === testValue) {
        console.log('✅ localStorage is working properly');
      } else {
        console.warn('⚠️ localStorage test failed');
      }
    } catch (error) {
      console.warn('⚠️ localStorage not available:', error);
    }
  }, []); // Only run on mount - eslint-disable-next-line react-hooks/exhaustive-deps

  const translations = {
    english: {
      // Header
      businessManagement: 'Business Management Dashboard',
      gstin: 'GSTIN',
      location: 'Location',
      
      // Sidebar Navigation
      dashboard: 'Dashboard',
      plotManagement: 'Plot Management',
      constructionManagement: 'Construction Management',
      developmentSiteControl: 'Development Site Control',
      documentVault: 'Document Vault',
      advance: 'Advance',
      documentVaultDesc: 'Secure storage for client documents with cloud backup',
      newClient: 'New Client',
      uploadDocument: 'Upload Document',
      clientsLabel: 'Clients',
      searchClientsPlaceholder: 'Search clients...',
      allDocumentTypes: 'All Document Types',
      noDocumentsYet: 'No Documents Yet',
      uploadDocsStart: 'Upload documents to get started with secure storage.',
      uploadFirstDocument: 'Upload First Document',
      selectAClient: 'Select a Client',
      chooseClientLeft: 'Choose a client from the left to view their documents.',
      uploadDocumentsTitle: 'Upload Documents',
      documentTypeLabel: 'Document Type',
      dragDropHint: 'Drag and drop files here, or click to browse',
      fileSupportHint: 'Supports PDF, JPG, PNG files up to 10MB',
      // Document types
      doc_aadhaar: 'Aadhaar Card',
      doc_pan: 'PAN Card',
      doc_7_12: '7/12 Extract',
      doc_layout_map: 'Layout Map',
      doc_property_card: 'Property Card',
      doc_agreement: 'Agreement',
      doc_other: 'Other Document',
      festivalMessages: 'Festival Messages',
      advanceBookingMemo: 'Advance Booking Memo',
      advanceAgreementMemo: 'Advance Agreement Memo',
      agentCommission: 'Agent Commission',
      gstBilling: 'GST & Billing',
      reminders: 'Reminders',
      investorMessages: 'Investor Messages',
      reports: 'Reports',
      settings: 'Settings',
      logout: 'Logout',
      
      // Dashboard
      welcomeBack: 'Welcome back!',
      companyWelcome: 'SOMANING KOLI – Samarth Developers Pro Pvt. Ltd. Dashboard',
      companyAddress: 'Mahasul Colony, Near PWD Quarters, Jat – 416404',
      propertyManagement: 'Property Management Dashboard',
      totalPlots: 'Total Plots',
      totalBuyers: 'Total Buyers',
      totalAgents: 'Total Agents',
      totalProfit: 'Total Profit',
      advanceIn: 'Advance In',
      advanceOut: 'Advance Out',
      netBalance: 'Net Balance',
      pendingConversions: 'Pending Conversions',
      pendingReminders: 'Pending Reminders',
      recentTransactions: 'Recent Transactions',
      upcomingReminders: 'Upcoming Reminders',
      quickActions: 'Quick Actions',
      addPlot: 'Add Plot',
      addAgent: 'Add Agent',
      generateBill: 'Generate Bill',
      sendMessage: 'Send Message',
      profit: 'Profit',
      outstanding: 'Outstanding',
      refresh: 'Refresh',
      noRecentTransactions: 'No recent transactions found',
      noUpcomingReminders: 'No upcoming reminders',
      type: 'Type',
      customer: 'Customer',
      amount: 'Amount',
      
      // Plot Management
      plotManagementTitle: 'Plot Management',
      plotManagementDesc: 'Manage plot purchases, sales, and transactions',
      addNewPlot: 'Add New Plot',
      plotDetails: 'Plot Details',
      buyerSeller: 'Buyer/Seller',
      pricing: 'Pricing',
      status: 'Status',
      actions: 'Actions',
           
      // Agent Commission
      agentCommissionTitle: 'Agent Commission',
      agentCommissionDesc: 'Manage agent details and commission payments',
      addNewAgent: 'Add New Agent',
      totalCommission: 'Total Commission',
      paidCommission: 'Paid Commission',

      // Employee Module
      employeeModule: 'Employee Module',
      topPerformers: 'Top Performers',
      salaryCalculator: 'Salary Calculator',
      addEmployee: 'Add Employee',
      attendanceGps: 'Attendance (GPS Check-in)',
      attendanceDesc: 'Tap the button to check-in using your device location. This will save latitude, longitude and device info to the backend.',
      checkingIn: 'Checking in...',
      checkInNow: 'Check-in Now',
      refreshTopPerformers: 'Refresh Top Performers',
      lastCheckIn: 'Last Check-in',
      noTopPerformers: 'No data available. This will query /api/employees/top-performers if your backend exposes it.',
      refreshData: 'Refresh Data',
      salaryCalculatorTitle: 'Salary Calculator',
      noEmployeesFound: 'No employees found. Click "Add Employee" to get started.',
      updateEmployee: 'Update Employee',
      
      // Common
      search: 'Search',
      filter: 'Filter',
      export: 'Export',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      submit: 'Submit',
      
      // Plot Management
      plotNumber: 'Plot Number',
      plotArea: 'Plot Area',
      village: 'Village',
      area: 'Area',
      buyerName: 'Buyer Name',
      sellerName: 'Seller Name',
      contactNumber: 'Contact Number',
      plotPrice: 'Plot Price',
      advanceAmount: 'Advance Amount',
      remainingAmount: 'Remaining Amount',
      
      // Agent Management
      agentName: 'Agent Name',
      phoneNumber: 'Phone Number',
      emailAddress: 'Email Address',
      address: 'Address',
      commissionRate: 'Commission Rate',
      totalEarnings: 'Total Earnings',
      
      purchasePrice: 'Purchase Price',
      salePrice: 'Sale Price',
      location: 'Location/Address',
      buyerPhoto: 'Buyer Photo',
      buyerSignature: 'Buyer Signature',
      sellerPhoto: 'Seller Photo',
      sellerSignature: 'Seller Signature',
      plotInformation: 'Plot Information',
      buyerSellerDetails: 'Buyer & Seller Details',
      buyerDocuments: 'Buyer Documents',
      sellerDocuments: 'Seller Documents',
      financialDetails: 'Financial Details',
      
      buyer: 'Buyer',
      seller: 'Seller',
      profit: 'Profit',
      gst: 'GST',
      paymentMode: 'Payment Mode',
      
      town: 'Town',
      village: 'Village',
      selectVillage: 'Select Village/Town',
      
      areaSqFt: 'Area (Sq.ft) *',
      
      savePlot: 'Save Plot',
      
      plotDetails: 'Plot Details',
      plotPhoto: 'Plot Photo',
      villageTown: 'Village/Town',
      
      profitLoss: 'Profit/Loss',
      gstAmount: 'GST Amount',
      transactionDetails: 'Transaction Details',
      
      downloadPdfReceipt: 'Download PDF Receipt',
      
      // GST & Billing
      gstNumber: 'GST Number',
      billNumber: 'Bill Number',
      billDate: 'Bill Date',
      taxableAmount: 'Taxable Amount',
      gstAmount: 'GST Amount',
      totalAmount: 'Total Amount',
      cgst: 'CGST',
      sgst: 'SGST',
      igst: 'IGST',
      
      // Reminders
      reminderDate: 'Reminder Date',
      reminderTime: 'Reminder Time',
      reminderType: 'Reminder Type',
      description: 'Description',
      priority: 'Priority',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      
      // Messages
      subject: 'Subject',
      message: 'Message',
      recipientName: 'Recipient Name',
      sentDate: 'Sent Date',
      messageStatus: 'Message Status',
      sent: 'Sent',
      delivered: 'Delivered',
      read: 'Read',
      
      // Reports
      reportType: 'Report Type',
      dateRange: 'Date Range',
      fromDate: 'From Date',
      toDate: 'To Date',
      generateReport: 'Generate Report',
      downloadReport: 'Download Report',
      
      // Settings
      userSettings: 'User Settings',
      systemSettings: 'System Settings',
      language: 'Language',
      theme: 'Theme',
      notifications: 'Notifications',
      backup: 'Backup',
      restore: 'Restore'      ,
      // Accountant Dashboard
      financeDashboard: 'Finance Dashboard',
      financeDashboardDesc: 'Expense, Income, GST Summary',
      newPayment: 'New Payment',
      gstInvoice: 'GST Invoice',
      salaryCalculation: 'Salary Calculation',
      exportReports: 'Export Reports'      ,
      // Development / Construction
      developerDashboard: 'Developer Dashboard',
      allDevelopmentSites: 'All Development Sites',
      siteOperationDesc: 'Site Operation Management - Track all development expenses and profits',
      expenseTracker: 'Expense Tracker',
      profitLossCharts: 'Profit-Loss Charts',
      workTypeReports: 'Work-Type Reports',
      sitesOverview: 'Sites Overview - Instant Profit/Loss',
      noSitesAdded: 'No sites added yet.',
      goToConstructionMsg: 'Go to Construction Management → Reports & Analytics → Sites Management to add sites.',
      active: 'Active',

      // Engineer Dashboard
      engineerDashboard: 'Engineer Dashboard',
      engineerWelcome: 'Manage site progress, materials, and labour efficiently',
      activeSites: 'Active Sites',
      totalWorkers: 'Total Workers',
      materialsUsed: 'Materials Used',
      pendingTasks: 'Pending Tasks',
      siteProgress: 'Site Progress',
      recentActivities: 'Recent Activities',
      materialRequests: 'Material Requests',
      updateProgress: 'Update Progress',
      addMaterial: 'Add Material',
      labourEntry: 'Labour Entry',
      uploadPhotos: 'Upload Photos',
      noSites: 'No active sites found',
      noRecentActivities: 'No recent activities',
      noMaterialRequests: 'No material requests'
    },
    marathi: {
      // Header
      businessManagement: 'व्यवसाय व्यवस्थापन डॅशबोर्ड',
      gstin: 'जीएसटीआयएन',
      location: 'स्थान',
      
      // Sidebar Navigation
      dashboard: 'डॅशबोर्ड',
      plotManagement: 'प्लॉट व्यवस्थापन',
      constructionManagement: 'बांधकाम व्यवस्थापन',
      developmentSiteControl: 'विकास साइट नियंत्रण',
      documentVault: 'दस्तऐवज संग्रह',
      advance: 'अग्रिम',
      documentVaultDesc: 'ग्राहक दस्तऐवजांसाठी सुरक्षित संग्रह आणि क्लाउड बॅकअप',
      newClient: 'नवीन ग्राहक',
      uploadDocument: 'दस्तऐवज अपलोड करा',
      clientsLabel: 'ग्राहक',
      searchClientsPlaceholder: 'ग्राहक शोधा...',
      allDocumentTypes: 'सर्व दस्तऐवज प्रकार',
      noDocumentsYet: 'अद्याप कोणतेही दस्तऐवज नाहीत',
      uploadDocsStart: 'सुरक्षित संग्रह सुरू करण्यासाठी दस्तऐवज अपलोड करा.',
      uploadFirstDocument: 'पहिले दस्तऐवज अपलोड करा',
      selectAClient: 'ग्राहक निवडा',
      chooseClientLeft: 'त्यांच्या दस्तऐवज पाहण्यासाठी डावीकडील ग्राहक निवडा.',
      uploadDocumentsTitle: 'दस्तऐवज अपलोड करा',
      documentTypeLabel: 'दस्तऐवज प्रकार',
      dragDropHint: 'फाईल ड्रॅग आणि ड्रॉप करा किंवा ब्राउझ करण्यासाठी क्लिक करा',
      fileSupportHint: 'PDF, JPG, PNG फाइल्स 10MB पर्यंत समर्थित आहेत',
      // Document types
      doc_aadhaar: 'आधार कार्ड',
      doc_pan: 'पॅन कार्ड',
      doc_7_12: '7/12 उतारा',
      doc_layout_map: 'लेआउट नकाशा',
      doc_property_card: 'मालमत्तेची कार्ड',
      doc_agreement: 'करार',
      doc_other: 'इतर दस्तऐवज',
      festivalMessages: 'सण संदेश',
      advanceBookingMemo: 'अॅडव्हान्स बुकिंग मेमो',
      advanceAgreementMemo: 'अॅडव्हान्स करार मेमो',
      agentCommission: 'एजंट कमिशन',
      gstBilling: 'जीएसटी आणि बिलिंग',
      reminders: 'स्मरणपत्रे',
      investorMessages: 'गुंतवणूकदार संदेश',
      reports: 'अहवाल',
      settings: 'सेटिंग्ज',
      logout: 'लॉगआउट',
      
      // Dashboard
      welcomeBack: 'परत स्वागत आहे!',
      companyWelcome: 'सोमानिंग कोळी – समर्थ डेव्हलपर्स प्रो प्रा. लि. डॅशबोर्ड',
      companyAddress: 'महसूल कॉलनी, पीडब्ल्यूडी क्वार्टर्सजवळ, जत – ४१६४०४',
      propertyManagement: 'प्रॉपर्टी व्यवस्थापन डॅशबोर्ड',
      totalPlots: 'एकूण प्लॉट',
      totalBuyers: 'एकूण खरेदीदार',
      totalAgents: 'एकूण एजंट',
      totalProfit: 'एकूण नफा',
      advanceIn: 'अग्रिम प्राप्त',
      advanceOut: 'अग्रिम दिलेले',
      netBalance: 'निव्वळ शिल्लक',
      pendingConversions: 'प्रलंबित रूपांतरणे',
      pendingReminders: 'प्रलंबित स्मरणपत्रे',
      recentTransactions: 'अलीकडील व्यवहार',
      upcomingReminders: 'आगामी स्मरणपत्रे',
      quickActions: 'त्वरित क्रिया',
      addPlot: 'प्लॉट जोडा',
      addAgent: 'एजंट जोडा',
      generateBill: 'बिल तयार करा',
      sendMessage: 'संदेश पाठवा',
      profit: 'नफा',
      outstanding: 'थकबाकी',
      refresh: 'रिफ्रेश',
      noRecentTransactions: 'कोणतेही अलीकडील व्यवहार आढळले नाहीत',
      noUpcomingReminders: 'कोणतेही आगामी स्मरणपत्रे नाहीत',
      type: 'प्रकार',
      customer: 'ग्राहक',
      amount: 'रक्कम',
      
      // Plot Management
      plotManagementTitle: 'प्लॉट व्यवस्थापन',
      plotManagementDesc: 'प्लॉट खरेदी, विक्री आणि व्यवहार व्यवस्थापित करा',
      addNewPlot: 'नवीन प्लॉट जोडा',
      plotDetails: 'प्लॉट तपशील',
      buyerSeller: 'खरेदीदार/विक्रेता',
      pricing: 'किंमत',
      status: 'स्थिती',
      actions: 'क्रिया',
      
      // Agent Commission
      agentCommissionTitle: 'एजंट कमिशन',
      agentCommissionDesc: 'एजंट तपशील आणि कमिशन पेमेंट व्यवस्थापित करा',
      addNewAgent: 'नवीन एजंट जोडा',
      totalCommission: 'एकूण कमिशन',
      paidCommission: 'भरलेले कमिशन',

      // Employee Module
      employeeModule: 'कर्मचारी मॉड्यूल',
      topPerformers: 'उत्तम कामगिरी करणारे',
      salaryCalculator: 'पगार गणक',
      addEmployee: 'कर्मचारी जोडा',
      attendanceGps: 'हजेरी (GPS चेक-इन)',
      attendanceDesc: 'आपल्या डिव्हाइस स्थानाचा वापर करून चेक-इन करण्यासाठी बटण दाबा. यामुळे अक्षांश, रेखांश आणि डिव्हाइस माहिती बॅकएंडवर जतन केली जाईल.',
      checkingIn: 'चेक-इन होत आहे...',
      checkInNow: 'आता चेक-इन करा',
      refreshTopPerformers: 'उत्तम कामगिरीचे ताजीकरण',
      lastCheckIn: 'शेवटचे चेक-इन',
      noTopPerformers: 'डेटा उपलब्ध नाही. आपला बॅकएंड `/api/employees/top-performers` एक्सपोज करतोय का ते तपासा.',
      refreshData: 'डेटा ताजेतवाने करा',
      salaryCalculatorTitle: 'पगार गणक',
      noEmployeesFound: 'कोणतेही कर्मचारी आढळले नाहीत. सुरू करण्यासाठी "कर्मचारी जोडा" वर क्लिक करा.',
      updateEmployee: 'कर्मचारी अद्यतनित करा',
      
      // Common
      search: 'शोध',
      filter: 'फिल्टर',
      export: 'निर्यात',
      edit: 'संपादित करा',
      delete: 'हटवा',
      save: 'जतन करा',
      cancel: 'रद्द करा',
      close: 'बंद करा',
      submit: 'सबमिट करा',
      
      // Plot Management
      plotNumber: 'प्लॉट क्रमांक',
      plotArea: 'प्लॉट क्षेत्र',
      village: 'गाव',
      area: 'क्षेत्र',
      buyerName: 'खरेदीदाराचे नाव',
      sellerName: 'विक्रेत्याचे नाव',
      contactNumber: 'संपर्क क्रमांक',
      plotPrice: 'प्लॉट किंमत',
      advanceAmount: 'अग्रिम रक्कम',
      remainingAmount: 'उर्वरित रक्कम',
      
      // Agent Management
      agentName: 'एजंटचे नाव',
      phoneNumber: 'फोन नंबर',
      emailAddress: 'ईमेल पत्ता',
      address: 'पत्ता',
      commissionRate: 'कमिशन दर',
      totalEarnings: 'एकूण कमाई',
      
      purchasePrice: 'खरेदी किंमत',
      salePrice: 'विक्री किंमत',
      location: 'स्थान/पत्ता',
      buyerPhoto: 'खरेदीदार फोटो',
      buyerSignature: 'खरेदीदार सही',
      sellerPhoto: 'विक्रेता फोटो',
      sellerSignature: 'विक्रेता सही',
      plotInformation: 'प्लॉट माहिती',
      buyerSellerDetails: 'खरेदीदार आणि विक्रेता तपशील',
      buyerDocuments: 'खरेदीदार दस्तऐवज',
      sellerDocuments: 'विक्रेता दस्तऐवज',
      financialDetails: 'आर्थिक तपशील',
      
      buyer: 'खरेदीदार',
      seller: 'विक्रेता',
      profit: 'नफा',
      gst: 'जीएसटी',
      paymentMode: 'पेमेंट मोड',
      
      town: 'शहर',
      village: 'गाव',
      selectVillage: 'गाव/शहर निवडा',
      
      areaSqFt: 'क्षेत्र (चौरस फूट) *',
      
      savePlot: 'प्लॉट जतन करा',
      
      plotDetails: 'प्लॉट तपशील',
      plotPhoto: 'प्लॉट फोटो',
      villageTown: 'गाव/शहर',
      
      profitLoss: 'नफा/तोटा',
      gstAmount: 'जीएसटी रक्कम',
      transactionDetails: 'व्यवहार तपशील',
      
      downloadPdfReceipt: 'PDF पावती डाउनलोड करा',
      
      // GST & Billing
      gstNumber: 'जीएसटी क्रमांक',
      billNumber: 'बिल क्रमांक',
      billDate: 'बिल दिनांक',
      taxableAmount: 'करयोग्य रक्कम',
      gstAmount: 'जीएसटी रक्कम',
      totalAmount: 'एकूण रक्कम',
      cgst: 'सीजीएसटी',
      sgst: 'एसजीएसटी',
      igst: 'आयजीएसटी',
      
      // Reminders
      reminderDate: 'स्मरणपत्र दिनांक',
      reminderTime: 'स्मरणपत्र वेळ',
      reminderType: 'स्मरणपत्र प्रकार',
      description: 'वर्णन',
      priority: 'प्राधान्यता',
      high: 'उच्च',
      medium: 'मध्यम',
      low: 'कमी',
      
      // Messages
      subject: 'विषय',
      message: 'संदेश',
      recipientName: 'प्राप्तकर्त्याचे नाव',
      sentDate: 'पाठवण्याची तारीख',
      messageStatus: 'संदेश स्थिती',
      sent: 'पाठवले',
      delivered: 'वितरित',
      read: 'वाचले',
      
      // Reports
      reportType: 'अहवाल प्रकार',
      dateRange: 'दिनांक श्रेणी',
      fromDate: 'पासून दिनांक',
      toDate: 'पर्यंत दिनांक',
      generateReport: 'अहवाल तयार करा',
      downloadReport: 'अहवाल डाउनलोड करा',
      
      // Settings
      userSettings: 'वापरकर्ता सेटिंग्ज',
      systemSettings: 'सिस्टम सेटिंग्ज',
      language: 'भाषा',
      theme: 'थीम',
      notifications: 'सूचना',
      backup: 'बॅकअप',
      restore: 'पुनर्स्थापना'
      ,
      // Development / Construction
      developerDashboard: 'डेव्हलपर डॅशबोर्ड',
      allDevelopmentSites: 'सर्व विकास साइट्स',
      siteOperationDesc: 'साइट ऑपरेशन व्यवस्थापन - सर्व विकास खर्च आणि नफा ट्रॅक करा',
      expenseTracker: 'खर्च ट्रॅकर',
      profitLossCharts: 'नफा-तोटा चार्ट्स',
      workTypeReports: 'काम प्रकार अहवाल',
      sitesOverview: 'साइट्स अवलोकन - त्वरित नफा/तोटा',
      noSitesAdded: 'कोणतीही साइट्स जोडलेली नाहीत.',
      goToConstructionMsg: 'साइट्स जोडण्यासाठी निर्माण व्यवस्थापन → अहवाल व विश्लेषण → साइट व्यवस्थापन येथे जा.',
      active: 'सक्रिय',
      
      // Accountant Dashboard
      financeDashboard: 'वित्त डॅशबोर्ड',
      financeDashboardDesc: 'खर्च, उत्पन्न, जीएसटी सारांश',
      newPayment: 'नवीन पेमेंट',
      gstInvoice: 'जीएसटी चलन',
      salaryCalculation: 'पगार गणना',
      exportReports: 'अहवाल निर्यात करा',

      // Engineer Dashboard
      engineerDashboard: 'इंजिनियर डॅशबोर्ड',
      engineerWelcome: 'साइट प्रगती, साहित्य आणि मजूर कार्यक्षमतेने व्यवस्थापित करा',
      activeSites: 'सक्रिय साइट्स',
      totalWorkers: 'एकूण मजूर',
      materialsUsed: 'वापरलेले साहित्य',
      pendingTasks: 'प्रलंबित कार्ये',
      siteProgress: 'साइट प्रगती',
      recentActivities: 'अलीकडील क्रियाकलाप',
      materialRequests: 'साहित्य विनंत्या',
      updateProgress: 'प्रगती अपडेट करा',
      addMaterial: 'साहित्य जोडा',
      labourEntry: 'मजूर नोंद',
      uploadPhotos: 'फोटो अपलोड करा',
      noSites: 'कोणतीही सक्रिय साइट आढळली नाही',
      noRecentActivities: 'कोणतेही अलीकडील क्रियाकलाप नाहीत',
      noMaterialRequests: 'कोणत्याही साहित्य विनंत्या नाहीत'
    }
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    const newLanguage = language === 'english' ? 'marathi' : 'english';
    console.log('🔄 Toggling language from', language, 'to', newLanguage);
    setLanguage(newLanguage);
  };

  const changeLanguage = (newLanguage) => {
    if (newLanguage === 'english' || newLanguage === 'marathi') {
      console.log('🌐 Changing language to:', newLanguage);
      setLanguage(newLanguage);
    } else {
      console.warn('⚠️ Invalid language:', newLanguage);
    }
  };

  const value = {
    language,
    setLanguage: changeLanguage,
    t,
    toggleLanguage,
    isMarathi: language === 'marathi',
    isEnglish: language === 'english'
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};