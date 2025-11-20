import React, { useState, useRef } from 'react';
import { uploadAPI } from '../services/api';
import { APP_CONFIG, UPLOAD_STATUS, MESSAGES } from '../utils/constants';

const FileUpload = ({ onUploadComplete }) => {
  const [uploadStatus, setUploadStatus] = useState(UPLOAD_STATUS.IDLE);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    if (file.size > APP_CONFIG.maxFileSize) {
      throw new Error(MESSAGES.FILE_TOO_LARGE);
    }
    
    if (!APP_CONFIG.allowedFileTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.xml')) {
      throw new Error(MESSAGES.INVALID_FILE_TYPE);
    }
    
    return true;
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    setError('');
    setProgress(0);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    try {
      validateFile(file);
      setSelectedFile(file);
    } catch (validationError) {
      setError(validationError.message);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const inputEvent = {
        target: { files: [file] }
      };
      handleFileSelect(inputEvent);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file first');
      return;
    }

    setUploadStatus(UPLOAD_STATUS.UPLOADING);
    setError('');
    setProgress(0);

    // Simulate progress for better UX
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const formData = new FormData();
      formData.append('xmlFile', selectedFile);

      const result = await uploadAPI.uploadXML(formData);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setTimeout(() => {
        setUploadStatus(UPLOAD_STATUS.SUCCESS);
        onUploadComplete(result);
        setSelectedFile(null);
        setProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 500);

    } catch (error) {
      clearInterval(progressInterval);
      setUploadStatus(UPLOAD_STATUS.ERROR);
      setError(error.message);
      setProgress(0);
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
    setError('');
    setProgress(0);
    setUploadStatus(UPLOAD_STATUS.IDLE);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="file-upload-container">
      <div 
        className={`upload-area ${selectedFile ? 'has-file' : ''} ${error ? 'has-error' : ''}`}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          id="xmlFile"
          accept=".xml,text/xml"
          onChange={handleFileSelect}
          disabled={uploadStatus === UPLOAD_STATUS.UPLOADING}
          className="file-input"
        />
        <label htmlFor="xmlFile" className="file-label">
          <div className="upload-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div className="upload-text">
            <strong>Choose an XML file</strong>
            <span>or drag and drop it here</span>
          </div>
          <div className="upload-requirements">
            Maximum file size: {formatFileSize(APP_CONFIG.maxFileSize)}
          </div>
        </label>
      </div>

      {selectedFile && (
        <div className="file-preview">
          <div className="file-info">
            <div className="file-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
            </div>
            <div className="file-details">
              <div className="file-name">{selectedFile.name}</div>
              <div className="file-size">{formatFileSize(selectedFile.size)}</div>
            </div>
            <button 
              onClick={handleCancel}
              className="btn-remove"
              disabled={uploadStatus === UPLOAD_STATUS.UPLOADING}
            >
              ×
            </button>
          </div>

          {uploadStatus === UPLOAD_STATUS.UPLOADING && (
            <div className="upload-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <div className="progress-text">{progress}%</div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="error-message">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className="upload-actions">
        <button 
          onClick={handleUpload}
          disabled={!selectedFile || uploadStatus === UPLOAD_STATUS.UPLOADING}
          className={`btn-upload ${uploadStatus === UPLOAD_STATUS.UPLOADING ? 'uploading' : ''}`}
        >
          {uploadStatus === UPLOAD_STATUS.UPLOADING ? (
            <>
              <div className="spinner"></div>
              Uploading...
            </>
          ) : (
            'Upload XML'
          )}
        </button>
      </div>
    </div>
  );
};

export default FileUpload;