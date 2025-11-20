export const APP_CONFIG = {
    name: process.env.REACT_APP_APP_NAME || 'XML Upload Manager',
    maxFileSize: process.env.REACT_APP_UPLOAD_MAX_SIZE || 5 * 1024 * 1024, // 5MB in bytes
    allowedFileTypes: ['.xml', 'text/xml'],
  };
  
  export const UPLOAD_STATUS = {
    IDLE: 'idle',
    UPLOADING: 'uploading',
    SUCCESS: 'success',
    ERROR: 'error',
  };
  
  export const MESSAGES = {
    FILE_TOO_LARGE: `File size must be less than ${APP_CONFIG.maxFileSize / 1024 / 1024}MB`,
    INVALID_FILE_TYPE: 'Please select a valid XML file',
    UPLOAD_SUCCESS: 'File uploaded successfully',
    UPLOAD_ERROR: 'Failed to upload file',
    CONFIRM_SUCCESS: 'Data processed successfully',
    CONFIRM_ERROR: 'Failed to process data',
  };