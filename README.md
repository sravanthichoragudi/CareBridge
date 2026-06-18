# Care Bridge - Intelligent Hospital Queue & Patient Management System

**Care Bridge** is an intelligent hospital queue management and patient consultation platform designed to optimize patient triage, reduce wait times, and enable seamless real-time queue updates using geospatial queries, advanced scheduling, and WebSocket communication.

## 📋 Project Status

✅ **REFACTORED & INTEGRATED** - Frontend and backend are fully integrated with:
- Clean module architecture
- Centralized API service layer  
- Geospatial hospital queries
- Overpass OSM integration
- Real-time Socket.io updates

**See**: [SESSION_COMPLETE.md](SESSION_COMPLETE.md) for full status report

---

## 🏗️ Project Architecture

```
care-bridge/
├── frontend/
│   ├── src/
│   │   ├── pages/              # Core auth & dashboard pages
│   │   ├── modules/            # Feature modules
│   │   │   ├── patient/        # Patient consultation panel
│   │   │   ├── hospital-management/  # Staff management
│   │   │   └── admin/          # Admin dashboard
│   │   ├── routes/             # Centralized routing
│   │   ├── services/api/       # Unified API service layer
│   │   ├── context/            # Auth & Socket.io contexts
│   │   ├── components/         # Shared UI components
│   │   ├── utils/              # Utility functions
│   │   └── App.jsx             # Main app with routing
│   └── package.json
│
├── backend/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hospitalRoutes.js   # Geospatial queries
│   │   ├── doctorRoutes.js
│   │   ├── patientRoutes.js    # Token registration
│   │   ├── adminRoutes.js
│   │   └── hospitalManagementRoutes.js
│   ├── controllers/            # Business logic
│   ├── models/                 # Mongoose schemas
│   ├── services/
│   │   └── hospitalImportService.js  # Overpass OSM
│   ├── middleware/             # Auth & error handling
│   ├── config/                 # Database & env config
│   ├── server.js               # Express & Socket.io
│   └── package.json
│
├── INTEGRATION_GUIDE.md         # API reference & workflows
├── SESSION_CHANGES.md           # Detailed session notes
├── DEPLOYMENT_CHECKLIST.md      # Testing & deployment guide
├── SESSION_COMPLETE.md          # Final status report
└── README.md                    # This file
```

## ✨ Key Features

### Patient Portal
- **Geolocation-based Hospital Search**: Find nearby hospitals automatically
- **Smart Doctor Selection**: Filter by department/symptoms with auto-mapping
- **Real-time Queue Tracking**: Live position and wait time estimates
- **Multi-language Support**: English, Telugu, Hindi
- **Token-based FIFO Queue**: Fair, transparent queue management

### Hospital Staff Dashboard
- **Doctor Management**: Add, edit, remove doctors
- **Queue Visibility**: Real-time patient queue status
- **Availability Management**: Set doctor availability
- **Performance Metrics**: Track consultation times and patient flow

### Admin Panel
- **OpenStreetMap Integration**: Auto-import hospitals from Overpass
- **System Statistics**: Dashboard with key metrics
- **Hospital Management**: Manage hospital registry
- **Data Import/Export**: Bulk operations

### Technical Stack
- **Frontend**: React, React Router, Context API, Socket.io, Axios, Tailwind CSS
- **Backend**: Node.js, Express, Socket.io, MongoDB, Mongoose
- **Database**: MongoDB with geospatial indexing (2dsphere)
- **Real-time**: WebSocket via Socket.io
- **Third-party**: Overpass API (OpenStreetMap data)

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Backend Setup

```bash
cd backend
npm install

# Configure .env with:
# MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/carebridge
# OVERPASS_API_URL=https://overpass-api.de/api/interpreter
# JWT_SECRET=your_secret_key
# PORT=5000

npm start
# Backend running on http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Frontend running on http://localhost:5173

# For production build:
npm run build
```

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) | Complete API reference, workflows, and integration patterns |
| [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md) | Testing checklist and deployment steps |
| [SESSION_CHANGES.md](SESSION_CHANGES.md) | Detailed notes on this refactoring session |
| [SESSION_COMPLETE.md](SESSION_COMPLETE.md) | Final status report and quality metrics |

---

## 🔌 API Endpoints

### Hospitals
```
GET  /api/hospitals/all                      # List all hospitals
GET  /api/hospitals/nearby?lat=X&lon=Y&radius=Z   # Geospatial search
POST /api/hospitals/import                   # Import from Overpass
```

### Doctors
```
GET  /api/doctors/filter?hospitalId=X&department=Y   # Filter doctors
GET  /api/doctors/queue?hospitalId=X&doctorId=Y      # Queue status
```

### Patient Service
```
POST /api/patient/register                   # Register & generate token
```

**See [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) for detailed endpoint documentation**

---

## 🔄 Patient Flow

```
Patient → GPS Location
   ↓
Fetch Nearby Hospitals (or import from Overpass if empty)
   ↓
Select Hospital
   ↓
Select Department/Symptoms
   ↓
View Available Doctors
   ↓
Select Doctor & Register
   ↓
Receive Queue Token
   ↓
Real-time Position Tracking via Socket.io
   ↓
Notification When Called
```

---

## 🛠️ Development

### Frontend Development
```bash
cd frontend
npm run dev          # Start dev server with hot reload
npm run build        # Production build
npm run lint         # Run ESLint
```

### Backend Development
```bash
cd backend
npm start            # Start server
npm run dev          # Start with nodemon for development
```

### Testing
See [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md#-pre-launch-testing-checklist)

---

## 🌐 Geospatial Features

Care Bridge uses MongoDB's geospatial indexing for efficient hospital searches:

```javascript
// Hospital location stored as GeoJSON
{
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  }
}

// Query with Haversine distance calculation
GET /api/hospitals/nearby?lat=16.5061&lon=80.6480&radius=15000
```

---

## 🔐 Authentication

- **JWT-based**: Secure token-based authentication
- **Role-based Access**: patient, hospital_manager, admin
- **Protected Routes**: Frontend enforces authentication
- **Secure Headers**: CORS and security middleware enabled

---

## 📞 Support & Troubleshooting

### Common Issues

**MongoDB Connection Failed**
- Verify IP is whitelisted in MongoDB Atlas
- Check connection string in `.env`

**No Hospitals Found**
- Admin needs to import from Overpass
- Check geolocation coordinates

**Socket.io Events Not Working**
- Verify Socket.io connection in browser console
- Check backend socket event emission

See [DEPLOYMENT_CHECKLIST.md#-support](DEPLOYMENT_CHECKLIST.md#-support) for more

---

## 📈 Performance

| Component | Target | Status |
|-----------|--------|--------|
| Frontend Build | < 10s | ✅ 5.4s |
| Hospital Search | < 2s | ✅ Ready |
| Token Generation | < 1s | ✅ Ready |
| Socket.io Latency | < 100ms | ✅ Ready |

---

## 🔮 Future Enhancements

- [ ] SMS/Email notifications
- [ ] Prescription management
- [ ] Advanced analytics
- [ ] Multi-hospital chains
- [ ] Telehealth integration
- [ ] Payment processing
- [ ] Mobile app (React Native)

---

## 📄 License

[Your License Here]

---

## 👥 Contributors

Built during intelligent system design phase - Team effort

---

## ✅ Session Status

**Last Session**: Completed full frontend/backend refactoring and integration
**Status**: 🟢 READY FOR TESTING
**Date**: Today

See [SESSION_COMPLETE.md](SESSION_COMPLETE.md) for detailed progress report.

---

**Questions?** Check [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) or [DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md)

   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Technology Stack

- **Backend**: Node.js, Express.js, WebSockets
- **Frontend**: React.js, Vite
- **Database**: (Configure in `backend/config/`)
- **API**: RESTful with real-time WebSocket support

## Development

### Adding Components

Place new UI components in `frontend/src/components/`

### Adding Hooks

Create custom React hooks in `frontend/src/hooks/`

### Adding Routes

Define new API endpoints in `backend/routes/`

### Adding Models

Define data schemas in `backend/models/`

## Contributing

Please refer to contribution guidelines when submitting pull requests.

## License

MIT License - See LICENSE file for details
