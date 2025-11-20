import React from 'react';

const SummaryModal = ({ result, onClose }) => {
  const finalResults = result.finalResult?.results;
  const hasErrors = finalResults?.errors && finalResults.errors.length > 0;

  const getStatusIcon = (type) => {
    const icons = {
      success: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
      warning: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
      error: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="10" />
          <line x1="15" y1="9" x2="9" y2="15" />
          <line x1="9" y1="9" x2="15" y2="15" />
        </svg>
      )
    };
    return icons[type];
  };

  return (
    <div className="modal-overlay">
      <div className="modal summary-modal">
        <div className="modal-header">
          <h2>Upload Complete</h2>
          <p>Your XML file has been processed successfully.</p>
        </div>

        <div className="modal-content">
          {/* Initial Analysis */}
          <div className="summary-section">
            <h3>File Analysis</h3>
            <div className="stats-grid">
              <div className="stat-item total">
                <div className="stat-value">{result.summary.total}</div>
                <div className="stat-label">Total Records</div>
              </div>
              <div className="stat-item valid">
                <div className="stat-value">{result.summary.valid}</div>
                <div className="stat-label">Valid Records</div>
              </div>
              <div className="stat-item new">
                <div className="stat-value">{result.summary.new}</div>
                <div className="stat-label">New Records</div>
              </div>
              <div className="stat-item duplicates">
                <div className="stat-value">{result.summary.duplicates}</div>
                <div className="stat-label">Duplicates</div>
              </div>
            </div>
          </div>

          {/* Database Operation Results */}
          {finalResults && (
            <div className="summary-section">
              <h3>Database Operations</h3>
              <div className="operation-results">
                <div className="result-item success">
                  <span className="result-icon">{getStatusIcon('success')}</span>
                  <span className="result-text">
                    <strong>{finalResults.inserted}</strong> records inserted
                  </span>
                </div>
                <div className="result-item success">
                  <span className="result-icon">{getStatusIcon('success')}</span>
                  <span className="result-text">
                    <strong>{finalResults.updated}</strong> records updated
                  </span>
                </div>
              </div>

              {hasErrors && (
                <div className="errors-section">
                  <h4>Errors Encountered</h4>
                  <div className="errors-list">
                    {finalResults.errors.map((error, index) => (
                      <div key={index} className="error-item">
                        <span className="error-icon">{getStatusIcon('error')}</span>
                        <span className="error-text">{error}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Validation Errors */}
          {result.validationErrors && result.validationErrors.length > 0 && (
            <div className="summary-section">
              <h3>Validation Warnings</h3>
              <div className="warnings-list">
                {result.validationErrors.map((validationError, index) => (
                  <div key={index} className="warning-item">
                    <span className="warning-icon">{getStatusIcon('warning')}</span>
                    <div className="warning-content">
                      <div className="warning-text">
                        {validationError.person.givenName} {validationError.person.familyName}
                      </div>
                      <div className="warning-details">
                        {validationError.errors.join(', ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="btn btn-primary">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default SummaryModal;