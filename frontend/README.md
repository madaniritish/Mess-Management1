# Mess Management System - Frontend

This repository contains the frontend applications for the Mess Management System:

- **Web Dashboard** (`/web`) - React web application for mess managers/staff
- **Mobile App** (`/app`) - React Native mobile application for students

## 🚀 Quick Start

### Web Dashboard (React)

```bash
cd frontend/web
npm install
npm run dev
```

The web dashboard will be available at `http://localhost:3000`

### Mobile App (React Native)

```bash
cd frontend/app
npm install
npx expo start
```

## 📱 Features

### Web Dashboard (Manager/Staff)
- **Authentication**: Secure login for staff and admin users
- **QR Scanner**: Scan student QR codes for attendance marking
- **Real-time Dashboard**: Live headcount and attendance statistics
- **Attendance Management**: View and filter attendance records
- **User Management**: View all system users and their roles
- **Analytics**: Charts and trends for attendance data

### Mobile App (Students)
- **Authentication**: Student login with credentials
- **QR Code Generator**: Generate location-based QR codes for attendance
- **Attendance History**: View personal attendance records
- **Profile Management**: View and manage student profile
- **Real-time Updates**: Live attendance status

## 🛠️ Technology Stack

### Web Dashboard
- **React 18** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **React Hot Toast** for notifications
- **Recharts** for data visualization
- **Lucide React** for icons

### Mobile App
- **React Native** with Expo
- **React Native Paper** for UI components
- **React Navigation** for navigation
- **Expo Camera** for QR code scanning
- **Expo Location** for geolocation
- **Expo Secure Store** for secure storage
- **React Native Toast Message** for notifications

## 🔧 Configuration

### Environment Variables

#### Web Dashboard
Create a `.env` file in `/web` directory:
```
VITE_API_URL=http://localhost:5000/api
```

#### Mobile App
The mobile app uses hardcoded API URL. Update `api/config.js` to change the backend URL.

## 📋 API Integration

Both applications integrate with the backend API endpoints:

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user profile

### QR Code Management
- `POST /api/qr/generate` - Generate QR token (students)
- `POST /api/attendance/scan` - Scan QR code (staff)

### Attendance
- `GET /api/attendance/stats` - Get attendance statistics
- `GET /api/attendance/records` - Get attendance records
- `GET /api/attendance/my-records` - Get student's records
- `POST /api/attendance/exit` - Mark exit via geolocation

### Users
- `GET /api/users` - Get all users (staff/admin only)
- `GET /api/users/:id` - Get user by ID

## 🎨 UI/UX Features

### Web Dashboard
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: Automatic theme detection
- **Real-time Updates**: Live data refresh
- **Interactive Charts**: Attendance trends and analytics
- **QR Scanner**: Webcam-based QR code scanning
- **Filtering & Search**: Advanced record filtering

### Mobile App
- **Material Design**: Following Material Design guidelines
- **Offline Support**: Basic offline functionality
- **Location Services**: GPS-based QR code generation
- **Push Notifications**: Real-time updates (configurable)
- **Biometric Security**: Optional fingerprint/face ID
- **Accessibility**: Screen reader and accessibility support

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access**: Different permissions for students, staff, and admin
- **Location Verification**: GPS-based attendance verification
- **Secure Storage**: Encrypted local storage for sensitive data
- **API Rate Limiting**: Protection against abuse
- **Input Validation**: Client and server-side validation

## 📱 Mobile App Permissions

The mobile app requires the following permissions:

- **Camera**: For QR code scanning (if implemented)
- **Location**: For generating location-based QR codes
- **Storage**: For caching data and user preferences

## 🚀 Deployment

### Web Dashboard
```bash
cd frontend/web
npm run build
# Deploy the 'dist' folder to your hosting service
```

### Mobile App
```bash
cd frontend/app
npx expo build:android  # For Android
npx expo build:ios      # For iOS
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For technical support or questions:
- Check the documentation
- Review the API endpoints
- Contact the development team

## 🔄 Updates

### Version 1.0.0
- Initial release
- Basic authentication
- QR code generation and scanning
- Attendance tracking
- User management
- Real-time dashboard

