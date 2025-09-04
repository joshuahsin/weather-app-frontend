# 🌤️ Weather App Frontend

A modern React-based weather application with AI-powered travel recommendations, featuring a secure backend API architecture.

## 🏗️ Architecture

This project now uses a **client-server architecture** with:

- **Frontend**: React.js application (port 3000)
- **Backend**: Node.js/Express API server (port 3001)
- **APIs**: OpenWeather API + Google Gemini AI
- **Security**: API key protection, CORS, input validation

## ✨ Features

### 🌤️ Weather Features
- Real-time weather data for any location
- 5-day weather forecasts
- Weather-aware activity recommendations
- Interactive weather maps with cloud coverage

### 🗺️ Travel Planning
- AI-generated travel itineraries based on weather
- Weather-appropriate activity suggestions
- Export itineraries as PDF or text
- Share via email or Facebook Messenger

### 🤖 AI Integration
- Google Gemini AI for intelligent recommendations
- Context-aware travel planning
- Weather-appropriate activity suggestions
- Personalized itinerary generation

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- OpenWeather API key
- Google Gemini AI API key

### Option 1: Automated Setup (Recommended)
```bash
# On macOS/Linux
./start-dev.sh

# On Windows
start-dev.bat
```

### Option 2: Manual Setup

1. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp env.example .env
   # Edit .env with your API keys
   ```

3. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

4. **Start Frontend (in new terminal)**
   ```bash
   npm start
   ```

## 🔑 API Configuration

Create `backend/.env` file:
```env
PORT=3001
NODE_ENV=development
OPENWEATHER_API_KEY=your_openweather_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
FRONTEND_URL=http://localhost:3000
```

### Getting API Keys

1. **OpenWeather API**: [Sign up here](https://openweathermap.org/api)
2. **Google Gemini AI**: [Get API key here](https://makersuite.google.com/app/apikey)

## 🌐 API Endpoints

### Backend Health
- `GET /health` - Server status

### Weather API
- `GET /api/weather/current?lat={lat}&lon={lon}` - Current weather
- `GET /api/weather/forecast?lat={lat}&lon={lon}` - 5-day forecast

### AI API
- `POST /api/ai/itinerary` - Generate travel itinerary
- `POST /api/ai/recommendations` - Weather-appropriate activities

## 📁 Project Structure

```
weather-app-frontend/
├── src/                    # Frontend React code
│   ├── pages/             # Page components
│   ├── utils/             # Utilities including API client
│   └── ...
├── backend/               # Node.js backend server
│   ├── routes/            # API route handlers
│   ├── server.js          # Main server file
│   └── package.json       # Backend dependencies
├── start-dev.sh           # macOS/Linux startup script
├── start-dev.bat          # Windows startup script
└── README.md              # This file
```

## 🔧 Development

### Frontend Development
```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
```

### Backend Development
```bash
cd backend
npm run dev        # Start with nodemon (auto-reload)
npm start          # Start production server
```

### API Testing
```bash
# Test backend health
curl http://localhost:3001/health

# Test weather API
curl "http://localhost:3001/api/weather/current?lat=40.7128&lon=-74.0060"

# Test AI itinerary generation
curl -X POST "http://localhost:3001/api/ai/itinerary" \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Generate itinerary","context":{"location":{"lat":40.7128,"lng":-74.0060},"weather":{"temperature":75,"description":"sunny"}}}'
```

## 🛡️ Security Features

- **API Key Protection**: Keys stored in environment variables
- **Input Validation**: All coordinates and inputs validated
- **CORS Protection**: Configurable cross-origin settings
- **Rate Limiting**: Built-in request limiting
- **Error Handling**: Comprehensive error management

## 🚀 Deployment

### Frontend Deployment
```bash
npm run build
# Deploy build/ folder to your hosting service
```

### Backend Deployment
1. Set `NODE_ENV=production`
2. Configure production API keys
3. Use process manager (PM2) for production
4. Set up HTTPS and proper CORS origins

### Environment Variables
- `REACT_APP_API_URL`: Backend API URL for production
- `NODE_ENV`: Environment mode
- `PORT`: Server port

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test both frontend and backend
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Troubleshooting

### Common Issues

1. **Backend won't start**
   - Check if port 3001 is available
   - Verify API keys in `.env` file
   - Check Node.js version (16+ required)

2. **Frontend can't connect to backend**
   - Ensure backend is running on port 3001
   - Check CORS configuration
   - Verify `REACT_APP_API_URL` environment variable

3. **API calls failing**
   - Check backend logs for errors
   - Verify API keys are valid
   - Check rate limits

### Getting Help

1. Check the console logs in both frontend and backend
2. Verify all environment variables are set
3. Ensure both servers are running
4. Check the backend health endpoint: `http://localhost:3001/health`

## 🔮 Future Enhancements

- [ ] User authentication and saved itineraries
- [ ] Real-time weather alerts
- [ ] Integration with calendar apps
- [ ] Social sharing improvements
- [ ] Mobile app development
- [ ] Advanced weather analytics
