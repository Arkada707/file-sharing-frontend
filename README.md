# File Sharing Frontend

This repository contains the frontend design files for the file sharing application. It includes all the React components, CSS styles, and configuration files needed to customize the website's appearance and user interface.

## 🎨 Purpose

This repository is specifically for **design customization** and contains only the frontend files. You can:
- Modify CSS styles to change colors, fonts, layouts
- Update React components to change UI structure
- Test design changes locally
- Apply successful changes back to your main application

## 📁 Project Structure

```
src/
├── main.jsx              # Main React entry point
├── App.jsx               # Main application component
├── App.css               # Global application styles
├── index.css             # Base CSS styles
└── components/
    ├── Login.jsx         # Login page component
    ├── Login.css         # Login page styles
    ├── Dashboard.jsx     # User dashboard component
    ├── Dashboard.css     # User dashboard styles
    ├── AdminDashboard.jsx # Admin dashboard component
    ├── AdminDashboard.css # Admin dashboard styles
    ├── PublicDashboard.jsx # Public sharing component
    ├── PublicDashboard.css # Public sharing styles
    ├── FileUpload.jsx    # File upload component
    ├── FileUpload.css    # File upload styles
    ├── FileList.jsx      # File list component
    └── FileList.css      # File list styles
```

## 🚀 Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone this repository:
```bash
git clone https://github.com/Arkada707/file-sharing-frontend.git
cd file-sharing-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and visit `http://localhost:3000`

## 🎨 Key Components

### Login Page (`Login.jsx` + `Login.css`)
- User authentication interface
- Form styling and layout
- Error message display

### Dashboard (`Dashboard.jsx` + `Dashboard.css`)
- Main user interface for file management
- File upload and list sections
- Navigation between private and public sharing

### Admin Dashboard (`AdminDashboard.jsx` + `AdminDashboard.css`)
- Admin interface for user and folder management
- User creation and editing forms
- Public folder management

### Public Dashboard (`PublicDashboard.jsx` + `PublicDashboard.css`)
- Public file sharing interface
- Hierarchical folder tree view
- Breadcrumb navigation

### File Components
- **FileUpload**: Drag-and-drop file upload interface
- **FileList**: Display and management of uploaded files

## 🔧 Customization Tips

### Changing Colors
Most color variables are defined in the CSS files. Look for:
- `background: #color-code`
- `color: #color-code`
- `border-color: #color-code`

### Modifying Layout
- Adjust CSS Grid and Flexbox properties
- Change padding, margins, and sizing
- Modify responsive breakpoints in media queries

### Adding New Styles
1. Add new CSS classes to the relevant `.css` file
2. Apply the classes to JSX elements
3. Test in development mode

## 📱 Responsive Design

The application is designed to work on:
- Desktop computers (1024px+)
- Tablets (768px - 1024px)
- Mobile phones (< 768px)

Media queries are included in each CSS file for responsive behavior.

## 🔄 Applying Changes

After making design changes:

1. Test thoroughly in development mode
2. Build the project: `npm run build`
3. Copy the updated files to your main application
4. Rebuild and restart your main application

## 📋 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎯 Design Features

### Current Design System
- **Colors**: Blue (#007bff), Green (#28a745), Red (#dc3545)
- **Typography**: System fonts with clean hierarchy
- **Layout**: Card-based design with shadows
- **Icons**: Emoji-based icons for simplicity

### Interactive Elements
- Hover effects on buttons and cards
- Loading states for async operations
- Smooth transitions and animations
- Responsive navigation

## ⚠️ Important Notes

- This repository contains ONLY frontend/design files
- No sensitive data, passwords, or backend code included
- API calls use relative paths (will need backend to function)
- For design testing only - not a complete application

## 🤝 Contributing

Feel free to experiment with different designs and layouts. This is your personal design playground!

---

**Happy designing! 🎨**