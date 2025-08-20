import { useState, useEffect } from 'react';
import FileUpload from './FileUpload';
import FileList from './FileList';
import PublicDashboard from './PublicDashboard';
import './Dashboard.css';

const Dashboard = ({ user, token, onLogout }) => {
  const [files, setFiles] = useState([]);
  const [publicFolders, setPublicFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPublicSharing, setShowPublicSharing] = useState(false);

  useEffect(() => {
    fetchFiles();
    fetchPublicFolders();
  }, []);

  const fetchFiles = async () => {
    try {
      const response = await fetch('/api/files', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setFiles(data);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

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
      }
    } catch (error) {
      console.error('Error fetching public folders:', error);
    }
  };

  const handleFileUploaded = (newFile) => {
    fetchFiles();
    fetchPublicFolders();
  };

  const handleFileDeleted = (fileId) => {
    setFiles(files.filter(file => file.id !== fileId));
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>{showPublicSharing ? 'Public Sharing' : 'File Sharing Dashboard'}</h1>
        <div className="user-info">
          <span>Welcome, {user?.username}</span>
          <button 
            onClick={() => setShowPublicSharing(!showPublicSharing)} 
            className="toggle-btn"
          >
            {showPublicSharing ? 'My Files' : 'Public Sharing'}
          </button>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {showPublicSharing ? (
        <PublicDashboard token={token} />
      ) : (
        <main className="dashboard-main">
          <div className="upload-section">
            <FileUpload 
              token={token} 
              onFileUploaded={handleFileUploaded} 
              publicFolders={publicFolders}
            />
          </div>

          <div className="files-section">
            <h2>Your Files</h2>
            {loading ? (
              <div className="loading">Loading files...</div>
            ) : (
              <FileList 
                files={files} 
                token={token} 
                onFileDeleted={handleFileDeleted}
                publicFolders={publicFolders}
              />
            )}
          </div>
        </main>
      )}
    </div>
  );
};

export default Dashboard;