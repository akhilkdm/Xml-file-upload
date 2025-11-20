import React, { useState } from 'react';

const OverwriteConfirmModal = ({ duplicates, onConfirm, onCancel }) => {
  const [selectedDuplicates, setSelectedDuplicates] = useState(
    duplicates.map(dup => dup.existingId)
  );

  const toggleDuplicate = (existingId) => {
    setSelectedDuplicates(prev =>
      prev.includes(existingId)
        ? prev.filter(id => id !== existingId)
        : [...prev, existingId]
    );
  };

  const toggleAll = () => {
    if (selectedDuplicates.length === duplicates.length) {
      setSelectedDuplicates([]);
    } else {
      setSelectedDuplicates(duplicates.map(dup => dup.existingId));
    }
  };

  const handleConfirm = () => {
    const duplicatesToUpdate = duplicates.filter(dup =>
      selectedDuplicates.includes(dup.existingId)
    );
    onConfirm(duplicatesToUpdate);
  };

  const getUpdateCount = () => {
    return selectedDuplicates.length;
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2>Duplicate Records Found</h2>
          <p>
            We found {duplicates.length} record(s) that already exist in the database. 
            Please select which records you want to update:
          </p>
        </div>

        <div className="modal-content">
          <div className="duplicates-section">
            <div className="section-header">
              <div className="select-all">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedDuplicates.length === duplicates.length}
                    onChange={toggleAll}
                    className="checkbox-input"
                  />
                  <span className="checkbox-custom"></span>
                  Select All ({duplicates.length} records)
                </label>
              </div>
              <div className="selected-count">
                {getUpdateCount()} selected for update
              </div>
            </div>

            <div className="duplicates-list">
              {duplicates.map((duplicate, index) => (
                <div key={duplicate.existingId} className="duplicate-item">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedDuplicates.includes(duplicate.existingId)}
                      onChange={() => toggleDuplicate(duplicate.existingId)}
                      className="checkbox-input"
                    />
                    <span className="checkbox-custom"></span>
                    <div className="duplicate-content">
                      <div className="duplicate-header">
                        <strong>{duplicate.givenName} {duplicate.familyName}</strong>
                        {duplicate.email && (
                          <span className="email">({duplicate.email})</span>
                        )}
                      </div>
                      <div className="duplicate-details">
                        <div className="detail-row">
                          <span className="detail-label">Existing:</span>
                          <span className="detail-value">
                            {duplicate.existingRecord.organisation || 'No organisation'}
                          </span>
                        </div>
                        <div className="detail-row">
                          <span className="detail-label">New:</span>
                          <span className="detail-value new">
                            {duplicate.organisation || 'No organisation'}
                          </span>
                        </div>
                        {duplicate.IFId && (
                          <div className="detail-row">
                            <span className="detail-label">IFId:</span>
                            <span className="detail-value">{duplicate.IFId}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button onClick={onCancel} className="btn btn-secondary">
            Cancel Upload
          </button>
          <button 
            onClick={handleConfirm} 
            className="btn btn-primary"
            disabled={getUpdateCount() === 0}
          >
            Update Selected Records ({getUpdateCount()})
          </button>
        </div>
      </div>
    </div>
  );
};

export default OverwriteConfirmModal;