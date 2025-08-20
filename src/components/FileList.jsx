import { useState } from 'react';
import './FileList.css';

const FileList = ({ files, token, onFileDeleted, publicFolders = [] }) => {
  const [shareLinks, setShareLinks] = useState({});
  const [loadingShare, setLoadingShare] = useState({});
  const [showPublicOptions, setShowPublicOptions] = useState({});
  const [selectedPublicFolder, setSelectedPublicFolder] = useState({});
  const [loadingPublic, setLoadingPublic] = useState({});

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const createShareLink = async (fileId) => {
    setLoadingShare(prev => ({ ...prev, [fileId]: true }));

    try {
      const response = await fetch(`/api/share/${fileId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setShareLinks(prev => ({ ...prev, [fileId]: data.shareUrl }));
      }
    } catch (error) {
      console.error('Error creating share link:', error);
    } finally {
      setLoadingShare(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const downloadFile = async (fileId, filename) => {
    try {
      const response = await fetch(`/api/download/${fileId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        console.error('Download failed:', response.status);
      }
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const deleteFile = async (fileId) => {
    if (!confirm('Are you sure you want to delete this file?')) return;

    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        onFileDeleted(fileId);
        setShareLinks(prev => {
          const newLinks = { ...prev };
          delete newLinks[fileId];
          return newLinks;
        });
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  };

  const togglePublicOptions = (fileId) => {
    setShowPublicOptions(prev => ({
      ...prev,
      [fileId]: !prev[fileId]
    }));
  };

  const makeFilePublic = async (fileId) => {
    setLoadingPublic(prev => ({ ...prev, [fileId]: true }));

    try {
      const response = await fetch(`/api/files/${fileId}/make-public`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          publicFolderId: selectedPublicFolder[fileId] || null
        }),
      });

      if (response.ok) {
        // Refresh the file list to show updated public status
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to make file public');
      }
    } catch (error) {
      console.error('Error making file public:', error);
      alert('Failed to make file public');
    } finally {
      setLoadingPublic(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const makeFilePrivate = async (fileId) => {
    if (!confirm('Are you sure you want to remove this file from public sharing?')) return;

    setLoadingPublic(prev => ({ ...prev, [fileId]: true }));

    try {
      const response = await fetch(`/api/files/${fileId}/make-private`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refresh the file list to show updated public status
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to make file private');
      }
    } catch (error) {
      console.error('Error making file private:', error);
      alert('Failed to make file private');
    } finally {
      setLoadingPublic(prev => ({ ...prev, [fileId]: false }));
    }
  };

  const getFolderPath = (folderId) => {
    if (!folderId || !publicFolders) return '';
    
    const buildPath = (id, path = []) => {
      const folder = publicFolders.find(f => f.id === id);
      if (!folder) return path;
      
      path.unshift(folder.name);
      if (folder.parent_folder_id) {
        return buildPath(folder.parent_folder_id, path);
      }
      return path;
    };
    
    return buildPath(folderId).join(' > ');
  };

  if (files.length === 0) {
    return (
      <div className="no-files">
        <p>No files uploaded yet. Upload your first file above!</p>
      </div>
    );
  }

  return (
    <div className="file-list">
      {files.map((file) => (
        <div key={file.id} className="file-item">
          <div className="file-info">
            <div className="file-icon">📄</div>
            <div className="file-details">
              <h3 className="file-name">{file.original_name}</h3>
              <p className="file-meta">
                {formatFileSize(file.file_size)} • {formatDate(file.upload_date)}
                {file.is_public && (
                  <span className="public-badge">
                    • Public{file.public_folder_id && publicFolders.find(f => f.id === file.public_folder_id) && 
                    ` (${getFolderPath(file.public_folder_id) || publicFolders.find(f => f.id === file.public_folder_id).name})`}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="file-actions">
            <button
              onClick={() => downloadFile(file.id, file.original_name)}
              className="action-btn download-btn"
            >
              Download
            </button>

            <button
              onClick={() => createShareLink(file.id)}
              className="action-btn share-btn"
              disabled={loadingShare[file.id]}
            >
              {loadingShare[file.id] ? 'Creating...' : 'Share'}
            </button>

            {file.is_public ? (
              <button
                onClick={() => makeFilePrivate(file.id)}
                className="action-btn private-btn"
                disabled={loadingPublic[file.id]}
              >
                {loadingPublic[file.id] ? 'Processing...' : 'Make Private'}
              </button>
            ) : (
              <button
                onClick={() => togglePublicOptions(file.id)}
                className="action-btn public-btn"
                disabled={loadingPublic[file.id]}
              >
                Make Public
              </button>
            )}

            <button
              onClick={() => deleteFile(file.id)}
              className="action-btn delete-btn"
            >
              Delete
            </button>
          </div>

          {shareLinks[file.id] && (
            <div className="share-link">
              <input
                type="text"
                value={shareLinks[file.id]}
                readOnly
                className="share-url"
              />
              <button
                onClick={() => copyToClipboard(shareLinks[file.id])}
                className="copy-btn"
              >
                Copy
              </button>
            </div>
          )}

          {showPublicOptions[file.id] && !file.is_public && (
            <div className="public-options">
              <h4>Make File Public</h4>
              <div className="folder-select">
                <label>Select Public Folder (optional):</label>
                <select
                  value={selectedPublicFolder[file.id] || ''}
                  onChange={(e) => setSelectedPublicFolder(prev => ({
                    ...prev,
                    [file.id]: e.target.value || null
                  }))}
                >
                  <option value="">General Public Area</option>
                  {publicFolders.map((folder) => {
                    const path = getFolderPath(folder.id);
                    return (
                      <option key={folder.id} value={folder.id}>
                        {path || folder.name}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="public-actions">
                <button
                  onClick={() => makeFilePublic(file.id)}
                  className="action-btn confirm-btn"
                  disabled={loadingPublic[file.id]}
                >
                  {loadingPublic[file.id] ? 'Processing...' : 'Confirm'}
                </button>
                <button
                  onClick={() => togglePublicOptions(file.id)}
                  className="action-btn cancel-btn"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default FileList;