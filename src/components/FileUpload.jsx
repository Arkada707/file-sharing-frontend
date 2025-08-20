import { useState } from 'react';
import './FileUpload.css';

const FileUpload = ({ token, onFileUploaded, isPublic = false, publicFolderId = null, publicFolders = [] }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [isPublicUpload, setIsPublicUpload] = useState(isPublic);
  const [selectedPublicFolder, setSelectedPublicFolder] = useState(publicFolderId);

  const handleFileUpload = async (file) => {
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('isPublic', isPublicUpload);
    if (selectedPublicFolder) {
      formData.append('publicFolderId', selectedPublicFolder);
    }

    try {
      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = (e.loaded / e.total) * 100;
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          onFileUploaded(response);
          setUploadProgress(0);
        } else {
          console.error('Upload failed');
        }
        setUploading(false);
      });

      xhr.addEventListener('error', () => {
        console.error('Upload error');
        setUploading(false);
        setUploadProgress(0);
      });

      xhr.open('POST', '/api/upload');
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.send(formData);
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      files.forEach(file => handleFileUpload(file));
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file) {
        handleFileUpload(file);
      }
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFolderPath = (folderId, folders) => {
    if (!folderId || !folders) return '';
    
    const buildPath = (id, path = []) => {
      const folder = folders.find(f => f.id === id);
      if (!folder) return path;
      
      path.unshift(folder.name);
      if (folder.parent_folder_id) {
        return buildPath(folder.parent_folder_id, path);
      }
      return path;
    };
    
    return buildPath(folderId).join(' > ');
  };

  return (
    <div className="file-upload">
      <div
        className={`upload-zone ${dragOver ? 'drag-over' : ''} ${uploading ? 'uploading' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {uploading ? (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <p>Uploading... {Math.round(uploadProgress)}%</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">📁</div>
            <h3>Drop files/folders here or click to browse</h3>
            <p>Up to 500GB per file</p>
            
            {!isPublic && (
              <div className="upload-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={isPublicUpload}
                    onChange={(e) => setIsPublicUpload(e.target.checked)}
                  />
                  Make this upload public
                </label>
                
                {isPublicUpload && publicFolders.length > 0 && (
                  <div className="folder-select">
                    <label>Upload to public folder (optional):</label>
                    <select
                      value={selectedPublicFolder || ''}
                      onChange={(e) => setSelectedPublicFolder(e.target.value || null)}
                    >
                      <option value="">General Public Area</option>
                      {publicFolders.map((folder) => {
                        const path = getFolderPath(folder.id, publicFolders);
                        return (
                          <option key={folder.id} value={folder.id}>
                            {path || folder.name}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>
            )}
            
            <div className="upload-buttons">
              <label className="upload-btn">
                Select Files
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="file-input"
                  disabled={uploading}
                  multiple
                />
              </label>
              <label className="upload-btn">
                Select Folder
                <input
                  type="file"
                  onChange={handleFileSelect}
                  className="file-input"
                  disabled={uploading}
                  webkitdirectory=""
                />
              </label>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FileUpload;