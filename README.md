# 🌤️ Weather App Frontend

A modern React-based weather application with AI-powered travel recommendations, featuring a secure backend API architecture.

## 🏗️ Architecture

This project now uses a **client-server architecture** with:

- **Frontend**: React.js application (port 3000)
- **Backend**: Java Spring Boot server (port 8080)
- **External APIs**: OpenWeather API, Google Gemini AI, Geolocation API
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
- Claude AI for intelligent attraction recommendations and itinerary generation
- Context-aware travel planning
- Weather-appropriate activity suggestions

### 🛡️ Security Features
- **API Key Protection**: Keys stored in environment variables
- **Input Validation**: All coordinates and inputs validated
- **CORS Protection**: Configurable cross-origin settings
- **Rate Limiting**: Built-in request limiting
- **Error Handling**: Comprehensive error management

## 🔮 Future Enhancements

- [ ] User authentication and saved itineraries
- [ ] Real-time weather alerts
- [ ] Integration with calendar apps
- [ ] Social sharing improvements
- [ ] Mobile app development
- [ ] Advanced weather analytics
