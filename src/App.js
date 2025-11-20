import React, { useState, useEffect } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import FileUpload from './components/FileUpload';
import SummaryModal from './components/SummaryModal';
import OverwriteConfirmModal from './components/OverwriteConfirmModal';
import { uploadAPI } from './services/api';
import { APP_CONFIG } from './utils/constants';
import 'react-toastify/dist/ReactToastify.css';
import './styles/App.css';

function App() {
  const [uploadResult, setUploadResult] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [showOverwriteConfirm, setShowOverwriteConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check backend health on component mount
  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    try {
      await uploadAPI.healthCheck();
    } catch (error) {
      toast.error('Backend service is unavailable. Please make sure the server is running.');
    }
  };

  const handleUploadComplete = (result) => {
    setUploadResult(result);
    
    if (result.duplicates && result.duplicates.length > 0) {
      setShowOverwriteConfirm(true);
      toast.info(`Found ${result.duplicates.length} duplicate records. Please review.`);
    } else {
      setShowSummary(true);
      toast.success('File processed successfully! All records are new.');
    }
  };

  const handleOverwriteConfirm = async (duplicatesToUpdate) => {
    setIsLoading(true);
    try {
      const result = await uploadAPI.confirmUpload({
        newPersons: uploadResult.newPersons,
        duplicatesToUpdate: duplicatesToUpdate
      });

      setUploadResult(prev => ({ 
        ...prev, 
        finalResult: result 
      }));
      
      setShowOverwriteConfirm(false);
      setShowSummary(true);
      
      toast.success(`Successfully processed ${result.results.inserted + result.results.updated} records!`);
    } catch (error) {
      toast.error(`Failed to process data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOverwriteCancel = () => {
    setShowOverwriteConfirm(false);
    setUploadResult(null);
    toast.info('Upload cancelled.');
  };

  const handleSummaryClose = () => {
    setShowSummary(false);
    setUploadResult(null);
  };

  return (
    <div className="App">
      <div className="app-container">
        <header className="app-header">
          <div className="header-content">
            <h1>{APP_CONFIG.name}</h1>
            <p>Upload and manage XML files with person data</p>
          </div>
        </header>

        <main className="app-main">
          <div className="upload-section">
            <FileUpload onUploadComplete={handleUploadComplete} />
          </div>
        </main>

        {showSummary && uploadResult && (
          <SummaryModal 
            result={uploadResult}
            onClose={handleSummaryClose}
          />
        )}

        {showOverwriteConfirm && uploadResult && (
          <OverwriteConfirmModal
            duplicates={uploadResult.duplicates}
            onConfirm={handleOverwriteConfirm}
            onCancel={handleOverwriteCancel}
          />
        )}

        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />

        {isLoading && (
          <div className="global-loading">
            <div className="loading-spinner"></div>
            <span>Processing data...</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;