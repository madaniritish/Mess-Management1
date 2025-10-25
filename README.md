# Mess Management System

A comprehensive full-stack application for managing mess attendance, menu, announcements, and feedback using QR code scanning technology.

## 🚀 Features

### Core Features
- **QR Code Based Attendance**: Students generate QR codes for entry/exit tracking
- **Real-time Headcount Dashboard**: Live monitoring of mess occupancy
- **Menu Management**: Admin can manage daily menus for each meal session
- **Announcements System**: Post and manage announcements for students and staff
- **Feedback System**: Students can submit feedback with admin responses
- **Role-based Access**: Different interfaces for students, staff, and admins

### Technical Features
- **JWT Authentication**: Secure login with role-based access control
- **Real-time Updates**: Dashboard polls for live data every 10 seconds
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Cross-platform**: Web app (React) and Mobile app (React Native)
- **Location-based**: QR codes include location data for verification

## 🏗️ Architecture

### Backend (Node.js/Express/MongoDB)
- **Authentication**: JWT-based auth with role management
- **QR Code Generation**: Location-aware QR tokens with expiration
- **Attendance Tracking**: Entry/exit with geolocation verification
- **Real-time Stats**: Live headcount and session statistics
- **Menu Management**: CRUD operations for daily menus
- **Announcements**: Priority-based announcement system
- **Feedback System**: Student feedback with admin responses

### Frontend
- **Web App (React)**: Admin dashboard and student interface
- **Mobile App (React Native)**: Student-focused mobile experience
- **Real-time Updates**: Polling for live data
- **Role-based Navigation**: Different views for different user types

## 📁 Project Structure

```
Mess-Management-System/
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Authentication middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── utils/           # Utility functions
│   ├── app.js           # Express app configuration
│   └── server.js        # Server entry point
├── frontend/
│   ├── web/             # React web application
│   │   ├── src/
│   │   │   ├── api/     # API service functions
│   │   │   ├── components/ # Reusable components
│   │   │   ├── context/ # React context (auth)
│   │   │   └── pages/   # Page components
│   │   └── package.json
│   └── app/             # React Native mobile app
│       ├── api/         # API service functions
│       ├── context/      # React context (auth)
│       ├── navigation/   # Navigation configuration
│       ├── screens/      # Screen components
│       └── package.json
└── package.json         # Root package.json
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- npm or yarn
- For mobile app: Expo CLI

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Mess-Management-System
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install web app dependencies
cd frontend/web
npm install

# Install mobile app dependencies
cd ../app
npm install

# Go back to root
cd ../..
```

### 3. Environment Setup

Create a `.env` file in the root directory:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/mess-management

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
QR_TOKEN_EXPIRES_IN=5m

# Server Configuration
PORT=5000
NODE_ENV=development
```

### 4. Database Setup
Make sure MongoDB is running on your system:
```bash
# Start MongoDB (if not already running)
mongod
```

### 5. Backend Setup
```bash
# Start the backend server
npm run dev
# or
npm start
```

The backend will run on `http://localhost:5000`

### 6. Web App Setup
```bash
cd frontend/web

# Create environment file
cp env.example .env

# Update the API URL in .env
VITE_API_URL=http://localhost:5000/api

# Start the web app
npm run dev
```

The web app will run on `http://localhost:5173`

### 7. Mobile App Setup
```bash
cd frontend/app

# Update the API URL in api/config.js
# Change the API_BASE_URL to: 'http://localhost:5000/api'

# Start the mobile app
npm start
# or
expo start
```

## 🔧 Configuration

### API Configuration
The API base URL is configured in:
- **Web App**: `frontend/web/src/api/config.js`
- **Mobile App**: `frontend/app/api/config.js`

Make sure to update these URLs to point to your backend server.

### Database Models
- **User**: Student, staff, and admin accounts
- **Attendance**: Entry/exit records with location data
- **Menu**: Daily menu items for each meal session
- **Announcement**: Priority-based announcements
- **Feedback**: Student feedback with admin responses

## 🚀 Running the Application

### Development Mode

1. **Start Backend**:
   ```bash
   npm run dev
   ```

2. **Start Web App**:
   ```bash
   cd frontend/web
   npm run dev
   ```

3. **Start Mobile App**:
   ```bash
   cd frontend/app
   npm start
   ```

### Production Mode

1. **Build Web App**:
   ```bash
   cd frontend/web
   npm run build
   ```

2. **Start Backend**:
   ```bash
   npm start
   ```

## 📱 Usage

### For Students
1. **Login**: Use your student credentials
2. **Generate QR Code**: Tap "Generate QR" and show to staff
3. **View Menu**: Check today's menu for each meal
4. **Read Announcements**: Stay updated with latest news
5. **Submit Feedback**: Rate and comment on mess experience

### For Staff/Admin
1. **Login**: Use your staff/admin credentials
2. **Scan QR Codes**: Use the QR scanner to mark attendance
3. **Manage Menu**: Add/edit daily menu items
4. **Post Announcements**: Create and manage announcements
5. **View Feedback**: Respond to student feedback
6. **Monitor Dashboard**: View real-time headcount and statistics

## 🔐 Authentication

### User Roles
- **Student**: Can generate QR codes, view menu, submit feedback
- **Staff**: Can scan QR codes, manage basic operations
- **Admin**: Full access to all features and management

### Security Features
- JWT-based authentication
- Role-based access control
- Location verification for QR codes
- Secure token storage (localStorage for web, SecureStore for mobile)

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile

### Attendance
- `POST /api/attendance/scan` - Scan QR code (staff only)
- `POST /api/attendance/exit` - Mark exit (student only)
- `GET /api/attendance/stats` - Get headcount statistics
- `GET /api/attendance/records` - Get attendance records

### QR Code
- `POST /api/qr/generate` - Generate QR token (student only)

### Menu
- `GET /api/menu` - Get menu items
- `POST /api/menu` - Create menu (admin/staff)
- `PUT /api/menu/:id` - Update menu (admin/staff)
- `DELETE /api/menu/:id` - Delete menu (admin/staff)

### Announcements
- `GET /api/announcements` - Get announcements
- `POST /api/announcements` - Create announcement (admin/staff)
- `PUT /api/announcements/:id` - Update announcement (admin/staff)
- `DELETE /api/announcements/:id` - Delete announcement (admin/staff)

### Feedback
- `GET /api/feedback` - Get all feedback (admin/staff)
- `POST /api/feedback` - Submit feedback (student)
- `GET /api/feedback/my-feedback` - Get student's feedback
- `PUT /api/feedback/:id/respond` - Respond to feedback (admin/staff)

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check connection string in `.env`

2. **API Connection Issues**:
   - Verify API URL in frontend config files
   - Check if backend is running on correct port

3. **QR Code Generation Fails**:
   - Ensure location permissions are granted
   - Check if backend is accessible

4. **Authentication Issues**:
   - Clear browser storage/localStorage
   - Check JWT secret configuration

### Development Tips

1. **Hot Reload**: Both web and mobile apps support hot reload
2. **API Testing**: Use tools like Postman to test API endpoints
3. **Database**: Use MongoDB Compass for database management
4. **Logs**: Check console logs for debugging information

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

---

**Note**: Make sure to update the API URLs in the configuration files to match your deployment environment.
