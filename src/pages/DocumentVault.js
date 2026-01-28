import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import {
  Upload,
  Download,
  Search,
  Filter,
  FolderPlus,
  FileText,
  Shield,
  Eye,
  Trash2,
  Edit,
  User,
  File,
  Image,
  Archive,
  Lock,
  Cloud,
  X
} from 'lucide-react';

const DocumentVault = () => {
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocType, setSelectedDocType] = useState('all');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [newClientData, setNewClientData] = useState({
    name: '',
    mobile: '',
    email: ''
  });
  const [editDocData, setEditDocData] = useState({
    originalName: '',
    documentType: 'other'
  });

  const { t } = useLanguage();

  // Background login function
  const performBackgroundLogin = useCallback(async () => {
    try {
      const response = await fetch('https://property-backend-new.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          username: 'admin',
          password: 'admin@123'
        })
      });

      if (response.ok) {
        const data = await response.json();
        return data.token;
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('Background login error:', error);
      return null;
    }
  }, []);

  // Helper function to get auth headers
  const getAuthHeaders = useCallback(() => {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    const token = localStorage.getItem('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    return headers;
  }, []);

  // Enhanced API call with auth retry
  const apiCallWithAuth = useCallback(async (url, options = {}) => {
    let headers = getAuthHeaders();
    
    // For FormData, don't set Content-Type
    if (options.body instanceof FormData) {
      headers = { ...headers };
      delete headers['Content-Type'];
    }

    try {
      let response = await fetch(url, {
        ...options,
        headers: { ...headers, ...options.headers }
      });

      // If unauthorized, try background login
      if (response.status === 401) {
        console.log('Token expired, attempting background login...');
        const newToken = await performBackgroundLogin();
        
        if (newToken) {
          localStorage.setItem('token', newToken);
          
          // Update headers with new token
          const newHeaders = getAuthHeaders();
          if (options.body instanceof FormData) {
            delete newHeaders['Content-Type'];
          }
          
          // Retry the request with new token
          response = await fetch(url, {
            ...options,
            headers: { ...newHeaders, ...options.headers }
          });
        }
      }

      return response;
    } catch (error) {
      console.error('API call error:', error);
      throw error;
    }
  }, [getAuthHeaders, performBackgroundLogin]);

  // Document types
  const documentTypes = [
    { id: 'aadhaar', labelKey: 'doc_aadhaar', icon: FileText, color: 'blue' },
    { id: 'pan', labelKey: 'doc_pan', icon: FileText, color: 'green' },
    { id: 'seven_twelve', labelKey: 'doc_7_12', icon: Archive, color: 'orange' },
    { id: 'layout_map', labelKey: 'doc_layout_map', icon: Image, color: 'purple' },
    { id: 'property_card', labelKey: 'doc_property_card', icon: FileText, color: 'red' },
    { id: 'agreement', labelKey: 'doc_agreement', icon: FileText, color: 'indigo' },
    { id: 'other', labelKey: 'doc_other', icon: File, color: 'gray' }
  ];

  // Sample data
  useEffect(() => {
    // Fetch clients from API
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClient) {
      fetchDocuments(selectedClient.id);
    }
  }, [selectedClient]);

  const fetchClients = async () => {
    try {
      const response = await apiCallWithAuth('https://property-backend-new.onrender.com/api/documents/clients');

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setClients(data.clients);
        } else {
          throw new Error(data.message || 'Failed to fetch clients');
        }
      } else {
        console.error('Failed to fetch clients');
        // Fallback to sample data for development
        const sampleClients = [
          {
            id: 'CLT001',
            name: 'Rajesh Sharma',
            mobile: '9876543210',
            email: 'rajesh@email.com',
            documentsCount: 5,
            lastUpload: '2024-11-10'
          },
          {
            id: 'CLT002',
            name: 'Priya Patil',
            mobile: '8765432109',
            email: 'priya@email.com',
            documentsCount: 3,
            lastUpload: '2024-11-08'
          },
          {
            id: 'CLT003',
            name: 'Amit Kumar',
            mobile: '7654321098',
            email: 'amit@email.com',
            documentsCount: 7,
            lastUpload: '2024-11-12'
          }
        ];
        setClients(sampleClients);
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
      // Fallback to sample data
      const sampleClients = [
        {
          id: 'CLT001',
          name: 'Rajesh Sharma',
          mobile: '9876543210',
          email: 'rajesh@email.com',
          documentsCount: 5,
          lastUpload: '2024-11-10'
        }
      ];
      setClients(sampleClients);
    }
  };

  const fetchDocuments = async (clientId) => {
    try {
      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/clients/${clientId}/documents`);

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDocuments(data.documents);
        } else {
          throw new Error(data.message || 'Failed to fetch documents');
        }
      } else {
        console.error('Failed to fetch documents');
        // Fallback to sample data
        const sampleDocs = [
          {
            id: 'DOC001',
            clientId: clientId,
            fileName: 'aadhaar_rajesh.pdf',
            originalName: 'Aadhaar Card - Rajesh Sharma.pdf',
            type: 'aadhaar',
            size: '2.3 MB',
            uploadDate: '2024-11-10',
            uploadedBy: 'Admin',
            isSecure: true,
            cloudBackup: true
          }
        ];
        setDocuments(sampleDocs);
      }
    } catch (error) {
      console.error('Error fetching documents:', error);
      setDocuments([]);
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      
      // Add files to formData
      Array.from(files).forEach((file, index) => {
        formData.append('files', file);
      });
      
      formData.append('documentType', selectedDocType);

      // Simulate upload progress
      const uploadInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(uploadInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/clients/${selectedClient.id}/documents`, {
        method: 'POST',
        body: formData
      });

      clearInterval(uploadInterval);
      setUploadProgress(100);

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert(`${data.documents.length} document(s) uploaded successfully!`);
          setShowUploadModal(false);
          fetchDocuments(selectedClient.id);
          fetchClients(); // Refresh client list to update document count
        } else {
          throw new Error(data.message || 'Upload failed');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }

    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + error.message);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleCreateClient = async (clientData) => {
    try {
      const response = await apiCallWithAuth('https://property-backend-new.onrender.com/api/documents/clients', {
        method: 'POST',
        body: JSON.stringify(clientData)
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert('Client created successfully!');
          setShowNewClientModal(false);
          fetchClients(); // Refresh client list
        } else {
          throw new Error(data.message || 'Failed to create client');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create client');
      }

    } catch (error) {
      console.error('Error creating client:', error);
      alert('Failed to create client: ' + error.message);
    }
  };

  const handleDownloadDocument = async (documentId, fileName) => {
    try {
      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/documents/${documentId}/download`);

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        throw new Error('Download failed');
      }

    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Failed to download document: ' + error.message);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    if (!window.confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/documents/${documentId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert('Document deleted successfully!');
          fetchDocuments(selectedClient.id);
          fetchClients(); // Refresh client list to update document count
        } else {
          throw new Error(data.message || 'Delete failed');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Delete failed');
      }

    } catch (error) {
      console.error('Error deleting document:', error);
      alert('Failed to delete document: ' + error.message);
    }
  };

  const handleEditDocument = (document) => {
    setEditingDocument(document);
    setEditDocData({
      originalName: document.originalName,
      documentType: document.type || document.documentType || 'other'
    });
    setShowEditModal(true);
  };

  const handleUpdateDocument = async () => {
    if (!editingDocument) return;

    try {
      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/documents/${editingDocument.id || editingDocument._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          originalName: editDocData.originalName,
          documentType: editDocData.documentType
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          alert('Document updated successfully!');
          setShowEditModal(false);
          fetchDocuments(selectedClient.id);
        } else {
          throw new Error(data.message || 'Update failed');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Update failed');
      }

    } catch (error) {
      console.error('Error updating document:', error);
      alert('Failed to update document: ' + error.message);
    }
  };

  const handleViewDocument = async (documentId, fileName) => {
    try {
      const response = await apiCallWithAuth(`https://property-backend-new.onrender.com/api/documents/documents/${documentId}/view`);

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        
        // Open in new window
        const newWindow = window.open(url, '_blank');
        if (!newWindow) {
          // If popup blocked, fallback to download
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          alert('Document opened as download (popup blocked)');
        }
        
        // Cleanup after some time
        setTimeout(() => window.URL.revokeObjectURL(url), 10000);
      } else {
        throw new Error('View failed');
      }

    } catch (error) {
      console.error('Error viewing document:', error);
      alert('Failed to view document: ' + error.message);
    }
  };

  const getDocumentTypeInfo = (type) => {
    return documentTypes.find(dt => dt.id === type) || documentTypes[documentTypes.length - 1];
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.mobile.includes(searchTerm) ||
    client.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-xl mr-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">🔒 {t('documentVault')}</h1>
                <p className="text-gray-600 mt-1">{t('documentVaultDesc')}</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowNewClientModal(true)}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <FolderPlus className="h-5 w-5 mr-2" />
                {t('newClient')}
              </button>
              {selectedClient && (
                <button
                  onClick={() => setShowUploadModal(true)}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  {t('uploadDocument')}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Clients List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">👥 {t('clientsLabel')}</h2>
                  <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
                    {clients.length}
                  </span>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t('searchClientsPlaceholder')}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              
              <div className="max-h-96 overflow-y-auto">
                {filteredClients.map((client) => (
                  <div
                    key={client.id}
                    onClick={() => setSelectedClient(client)}
                    className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                      selectedClient?.id === client.id
                        ? 'bg-blue-50 border-l-4 border-l-blue-500'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{client.name}</h3>
                        <p className="text-sm text-gray-600">ID: {client.id}</p>
                        <p className="text-sm text-gray-600">📱 {client.mobile}</p>
                      </div>
                      <div className="text-right">
                        <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                          {client.documentsCount} docs
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          Last: {new Date(client.lastUpload).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Documents Area */}
          <div className="lg:col-span-2">
            {selectedClient ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                {/* Client Header */}
                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-semibold text-gray-900">
                        📁 {selectedClient.name}'s {t('documentVault')}
                      </h2>
                      <p className="text-gray-600 mt-1">Client ID: {selectedClient.id}</p>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="flex items-center bg-white px-3 py-1 rounded-full">
                        <Cloud className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-gray-700">Cloud Backup</span>
                      </div>
                      <div className="flex items-center bg-white px-3 py-1 rounded-full">
                        <Lock className="h-4 w-4 text-red-500 mr-1" />
                        <span className="text-gray-700">Encrypted</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Document Filter */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center space-x-4">
                    <Filter className="h-5 w-5 text-gray-400" />
                    <select
                      value={selectedDocType}
                      onChange={(e) => setSelectedDocType(e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">{t('allDocumentTypes')}</option>
                      {documentTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {t(type.labelKey)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Documents List */}
                <div className="p-6">
                  {documents.length > 0 ? (
                    <div className="grid gap-4">
                      {documents.map((doc) => {
                        const docType = getDocumentTypeInfo(doc.type);
                        const IconComponent = docType.icon;
                        
                        return (
                          <div
                            key={doc.id}
                            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <div className={`p-2 rounded-lg bg-${docType.color}-100`}>
                                  <IconComponent className={`h-6 w-6 text-${docType.color}-600`} />
                                </div>
                                <div>
                                  <h3 className="font-medium text-gray-900">{doc.originalName}</h3>
                                  <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                                    <span>📄 {t(docType.labelKey)}</span>
                                    <span>📊 {doc.size}</span>
                                    <span>📅 {new Date(doc.uploadDate).toLocaleDateString('en-IN')}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                {doc.isSecure && <Lock className="h-4 w-4 text-red-500" title="Encrypted" />}
                                {doc.cloudBackup && <Cloud className="h-4 w-4 text-green-500" title="Cloud Backup" />}
                                <button
                                  onClick={() => handleViewDocument(doc.id, doc.originalName)}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="View Document"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDownloadDocument(doc.id, doc.originalName)}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Download"
                                >
                                  <Download className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleEditDocument(doc)}
                                  className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                                  title="Edit Document"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteDocument(doc.id)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noDocumentsYet')}</h3>
                      <p className="text-gray-600 mb-6">{t('uploadDocsStart')}</p>
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Upload className="h-5 w-5 mr-2" />
                        {t('uploadFirstDocument')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Client</h3>
                <p className="text-gray-600">Choose a client from the left to view their documents.</p>
              </div>
            )}
          </div>
        </div>

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">{t('uploadDocumentsTitle')}</h3>
                <p className="text-gray-600 mt-1">{t('forClient') || `for ${selectedClient?.name}`}</p>
              </div>
              
              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('documentTypeLabel')}
                  </label>
                  <select
                    value={selectedDocType}
                    onChange={(e) => setSelectedDocType(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {documentTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {t(type.labelKey)}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('fileInput').click()}
                >
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">{t('dragDropHint')}</p>
                  <p className="text-sm text-gray-500">{t('fileSupportHint')}</p>
                  <input
                    id="fileInput"
                    type="file"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFileUpload(e.target.files);
                      }
                    }}
                  />
                </div>
                
                {isUploading && (
                  <div className="mt-4">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">Uploading... {uploadProgress}%</p>
                  </div>
                )}
              </div>
              
              <div className="p-6 border-t border-gray-200 flex space-x-3">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  disabled={isUploading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                >
                  {isUploading ? 'Uploading...' : 'Upload'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Document Modal */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Edit Document</h3>
                <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-gray-700">
                  <X />
                </button>
              </div>
              <div className="p-6">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">File Name</label>
                  <input
                    type="text"
                    value={editDocData.originalName}
                    onChange={(e) => setEditDocData({...editDocData, originalName: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('documentTypeLabel')}</label>
                  <select
                    value={editDocData.documentType}
                    onChange={(e) => setEditDocData({...editDocData, documentType: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    {documentTypes.map(dt => (
                      <option key={dt.id} value={dt.id}>{t(dt.labelKey)}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 flex space-x-3">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateDocument}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* New Client Modal */}
        {showNewClientModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Add New Client</h3>
                <p className="text-gray-600 mt-1">Create a new client folder</p>
              </div>
              
              <div className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Client Name *
                      </label>
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={newClientData.name}
                        onChange={(e) => setNewClientData({...newClientData, name: e.target.value})}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        placeholder="10-digit mobile number"
                        value={newClientData.mobile}
                        onChange={(e) => setNewClientData({...newClientData, mobile: e.target.value})}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        pattern="[0-9]{10}"
                        maxLength="10"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="client@email.com"
                        value={newClientData.email}
                        onChange={(e) => setNewClientData({...newClientData, email: e.target.value})}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
              </div>
              
              <div className="p-6 border-t border-gray-200 flex space-x-3">
                <button
                  onClick={() => {
                    setShowNewClientModal(false);
                    setNewClientData({ name: '', mobile: '', email: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (newClientData.name && newClientData.mobile) {
                      handleCreateClient(newClientData);
                    } else {
                      alert('Please fill in required fields (Name and Mobile)');
                    }
                  }}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Create Client
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentVault;