import { useState, useEffect } from 'react';
import FileUpload from './FileUpload';
import './PublicDashboard.css';

const PublicDashboard = ({ token }) => {
  const [publicFolders, setPublicFolders] = useState([]);
  const [folderTree, setFolderTree] = useState([]);
  const [publicFiles, setPublicFiles] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [folderFiles, setFolderFiles] = useState([]);
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedFolders, setExpandedFolders] = useState(new Set());

  useEffect(() => {
    fetchPublicFolders();
    fetchPublicFiles();
  }, []);

  const fetchPublicFolders = async () => {
    try {
      const response = await fetch('/api/public-folders', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPublicFolders(data.allFolders || data);
        setFolderTree(data.folders || data);
      }
    } catch (error) {
      console.error('Error fetching public folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicFiles = async () => {
    try {
      const response = await fetch('/api/public-files', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPublicFiles(data);
      }
    } catch (error) {
      console.error('Error fetching public files:', error);
    }
  };

  const fetchFolderFiles = async (folderId) => {
    try {
      const response = await fetch(`/api/public-folders/${folderId}/files`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFolderFiles(data);
      }
    } catch (error) {
      console.error('Error fetching folder files:', error);
    }
  };

  const fetchBreadcrumbs = async (folderId) => {
    try {
      const response = await fetch(`/api/public-folders/${folderId}/path`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const path = await response.json();
        setBreadcrumbs(path);
      }
    } catch (error) {
      console.error('Error fetching breadcrumbs:', error);
      setBreadcrumbs([]);
    }
  };

  const handleFolderClick = (folder) => {
    setSelectedFolder(folder);
    fetchFolderFiles(folder.id);
    fetchBreadcrumbs(folder.id);
  };

  const toggleFolder = (folderId) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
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

  const handleFileUploaded = () => {
    fetchPublicFiles();
    if (selectedFolder) {
      fetchFolderFiles(selectedFolder.id);
    }
  };

  const renderFolderTree = (folders, level = 0) => {
    return folders.map((folder) => (
      <div key={folder.id} className="tree-folder">
        <div 
          className={`folder-item-tree level-${level}`}
          style={{ paddingLeft: `${level * 20}px` }}
        >
          <div className="folder-tree-header">
            {folder.children && folder.children.length > 0 && (
              <button
                className="expand-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFolder(folder.id);
                }}
              >
                {expandedFolders.has(folder.id) ? '▼' : '▶'}
              </button>
            )}
            <div 
              className="folder-tree-content"
              onClick={() => handleFolderClick(folder)}
            >
              <span className="folder-icon">📁</span>
              <span className="folder-name">{folder.name}</span>
            </div>
          </div>
        </div>
        {folder.children && folder.children.length > 0 && expandedFolders.has(folder.id) && (
          <div className="folder-children">
            {renderFolderTree(folder.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  if (selectedFolder) {
    return (
      <div className="public-dashboard">
        <div className="folder-header">
          <button onClick={() => {
            setSelectedFolder(null);
            setBreadcrumbs([]);
          }} className="back-btn">
            ← Back to Public Folders
          </button>
          
          {breadcrumbs.length > 0 && (
            <div className="breadcrumbs">
              <span>Path: </span>
              {breadcrumbs.map((crumb, index) => (
                <span key={crumb.id}>
                  <button
                    className="breadcrumb-btn"
                    onClick={() => handleFolderClick(crumb)}
                  >
                    {crumb.name}
                  </button>
                  {index < breadcrumbs.length - 1 && <span className="separator"> {' > '} </span>}
                </span>
              ))}
            </div>
          )}
          
          <h2>{selectedFolder.name}</h2>
          {selectedFolder.description && <p>{selectedFolder.description}</p>}
        </div>

        <div className="upload-section">
          <h3>Upload to {selectedFolder.name}</h3>
          <FileUpload 
            token={token} 
            onFileUploaded={handleFileUploaded}
            isPublic={true}
            publicFolderId={selectedFolder.id}
          />
        </div>

        <div className="files-section">
          <h3>Files in {selectedFolder.name}</h3>
          {folderFiles.length === 0 ? (
            <div className="no-files">
              <p>No files in this folder yet. Upload the first file!</p>
            </div>
          ) : (
            <div className="file-list">
              {folderFiles.map((file) => (
                <div key={file.id} className="file-item">
                  <div className="file-info">
                    <div className="file-icon">📄</div>
                    <div className="file-details">
                      <h4 className="file-name">{file.original_name}</h4>
                      <p className="file-meta">
                        {formatFileSize(file.file_size)} • {formatDate(file.upload_date)} • by {file.uploaded_by}
                      </p>
                    </div>
                  </div>
                  <div className="file-actions">
                    <button
                      onClick={() => downloadFile(file.id, file.original_name)}
                      className="download-btn"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="public-dashboard">
      <div className="public-header">
        <h2>Public Sharing</h2>
        <p>Share files with everyone or upload to public folders</p>
      </div>

      <div className="public-content">
        <div className="public-upload">
          <h3>Upload Public File</h3>
          <FileUpload 
            token={token} 
            onFileUploaded={handleFileUploaded}
            isPublic={true}
            publicFolders={publicFolders}
          />
        </div>

        {loading ? (
          <div className="loading">Loading...</div>
        ) : (
          <>
            {folderTree.length > 0 && (
              <div className="folders-section">
                <h3>Public Folders</h3>
                <div className="folder-tree">
                  {renderFolderTree(folderTree)}
                </div>
              </div>
            )}

            <div className="files-section">
              <h3>Public Files</h3>
              {publicFiles.length === 0 ? (
                <div className="no-files">
                  <p>No public files yet. Upload the first one!</p>
                </div>
              ) : (
                <div className="file-list">
                  {publicFiles.map((file) => (
                    <div key={file.id} className="file-item">
                      <div className="file-info">
                        <div className="file-icon">📄</div>
                        <div className="file-details">
                          <h4 className="file-name">{file.original_name}</h4>
                          <p className="file-meta">
                            {formatFileSize(file.file_size)} • {formatDate(file.upload_date)} • by {file.uploaded_by}
                          </p>
                        </div>
                      </div>
                      <div className="file-actions">
                        <button
                          onClick={() => downloadFile(file.id, file.original_name)}
                          className="download-btn"
                        >
                          Download
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PublicDashboard;