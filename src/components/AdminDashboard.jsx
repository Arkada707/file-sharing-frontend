import { useState, useEffect } from 'react';
import PublicDashboard from './PublicDashboard';
import './AdminDashboard.css';

const AdminDashboard = ({ token, onLogout }) => {
  const [users, setUsers] = useState([]);
  const [publicFolders, setPublicFolders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCreateFolderForm, setShowCreateFolderForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewMode, setViewMode] = useState('admin'); // 'admin' or 'user'
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'user'
  });
  const [folderFormData, setFolderFormData] = useState({
    name: '',
    description: '',
    parentFolderId: ''
  });

  useEffect(() => {
    fetchUsers();
    fetchPublicFolders();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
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
        setPublicFolders(data.allFolders || data); // Handle both old and new API response
      }
    } catch (error) {
      console.error('Error fetching public folders:', error);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchUsers();
        setShowCreateForm(false);
        setFormData({ username: '', password: '', role: 'user' });
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to create user');
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchUsers();
        setEditingUser(null);
        setFormData({ username: '', password: '', role: 'user' });
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their files.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await fetchUsers();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete user');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Failed to delete user');
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/public-folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(folderFormData),
      });

      if (response.ok) {
        await fetchPublicFolders();
        setShowCreateFolderForm(false);
        setFolderFormData({ name: '', description: '' });
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create folder');
      }
    } catch (error) {
      console.error('Error creating folder:', error);
      alert('Failed to create folder');
    }
  };

  const handleDeleteFolder = async (folderId) => {
    if (!confirm('Are you sure you want to delete this public folder? Files will be moved to general public area.')) {
      return;
    }

    try {
      const response = await fetch(`/api/public-folders/${folderId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        await fetchPublicFolders();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to delete folder');
      }
    } catch (error) {
      console.error('Error deleting folder:', error);
      alert('Failed to delete folder');
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      role: user.role
    });
    setShowCreateForm(false);
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setShowCreateForm(false);
    setShowCreateFolderForm(false);
    setFormData({ username: '', password: '', role: 'user' });
    setFolderFormData({ name: '', description: '', parentFolderId: '' });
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

  const getFolderPath = (folderId) => {
    if (!folderId) return '';
    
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

  if (viewMode === 'user') {
    return (
      <div className="admin-dashboard">
        <header className="admin-header">
          <h1>Public Sharing (User View)</h1>
          <div className="header-actions">
            <button onClick={() => setViewMode('admin')} className="view-toggle-btn">
              Admin View
            </button>
            <button onClick={onLogout} className="logout-btn">Logout</button>
          </div>
        </header>
        <PublicDashboard token={token} />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <div className="header-actions">
          <button onClick={() => setViewMode('user')} className="view-toggle-btn">
            User View
          </button>
          <button onClick={onLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-controls">
          <h2>User Management</h2>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="create-btn"
            disabled={showCreateForm || editingUser}
          >
            Create New User
          </button>
        </div>

        <div className="admin-controls">
          <h2>Public Folder Management</h2>
          <button 
            onClick={() => setShowCreateFolderForm(true)}
            className="create-btn"
            disabled={showCreateFolderForm || editingUser}
          >
            Create Public Folder
          </button>
        </div>

        {(showCreateForm || editingUser) && (
          <div className="user-form">
            <h3>{editingUser ? 'Edit User' : 'Create New User'}</h3>
            <form onSubmit={editingUser ? handleUpdateUser : handleCreateUser}>
              <div className="form-group">
                <label>Username:</label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password {editingUser && '(leave blank to keep current)'}:</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required={!editingUser}
                />
              </div>
              <div className="form-group">
                <label>Role:</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  {editingUser ? 'Update User' : 'Create User'}
                </button>
                <button type="button" onClick={cancelEdit} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {showCreateFolderForm && (
          <div className="user-form">
            <h3>Create Public Folder</h3>
            <form onSubmit={handleCreateFolder}>
              <div className="form-group">
                <label>Folder Name:</label>
                <input
                  type="text"
                  value={folderFormData.name}
                  onChange={(e) => setFolderFormData({ ...folderFormData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Parent Folder (optional):</label>
                <select
                  value={folderFormData.parentFolderId}
                  onChange={(e) => setFolderFormData({ ...folderFormData, parentFolderId: e.target.value })}
                >
                  <option value="">Root Level</option>
                  {publicFolders.map((folder) => (
                    <option key={folder.id} value={folder.id}>
                      {getFolderPath(folder.id) || folder.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Description (optional):</label>
                <textarea
                  value={folderFormData.description}
                  onChange={(e) => setFolderFormData({ ...folderFormData, description: e.target.value })}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="submit-btn">
                  Create Folder
                </button>
                <button type="button" onClick={cancelEdit} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="users-section">
          <h3>All Users</h3>
          {loading ? (
            <div className="loading">Loading users...</div>
          ) : (
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td>{user.username}</td>
                      <td>
                        <span className={`role-badge ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{formatDate(user.created_at)}</td>
                      <td>
                        <div className="user-actions">
                          <button
                            onClick={() => startEdit(user)}
                            className="edit-btn"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="delete-btn"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="users-section">
          <h3>Public Folders</h3>
          <div className="folder-list">
            {publicFolders.map((folder) => (
              <div key={folder.id} className="folder-item">
                <div className="folder-info">
                  <div className="folder-icon">📁</div>
                  <div className="folder-details">
                    <h4>
                      {getFolderPath(folder.parent_folder_id) && (
                        <span className="folder-path">{getFolderPath(folder.parent_folder_id)} {' > '} </span>
                      )}
                      {folder.name}
                    </h4>
                    <p>{folder.description || 'No description'}</p>
                    <small>Created by {folder.created_by_name} on {formatDate(folder.created_at)}</small>
                  </div>
                </div>
                <div className="folder-actions">
                  <button
                    onClick={() => handleDeleteFolder(folder.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;