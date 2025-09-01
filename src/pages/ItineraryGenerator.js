import { useEffect, useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const ItineraryGenerator = () => {
    const ai = new GoogleGenAI({
        apiKey: "AIzaSyCGhP9nCUnA9gap0qdjJzrTQFGQZveGUIQ"
    });

    const [userLocation, setUserLocation] = useState(null);
    const [weatherData, setWeatherData] = useState(null);
    const [itinerary, setItinerary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState('');
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [error, setError] = useState(null);

    // Get user's current location
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => {
                    setError('Unable to get your location. Please enable location services.');
                }
            );
        } else {
            setError('Geolocation is not supported by your browser.');
        }
    }, []);

    // Fetch weather data when location is available
    useEffect(() => {
        if (userLocation) {
            fetchWeatherData();
        }
    }, [userLocation]);

    const fetchWeatherData = async () => {
        try {
            setLoadingStep('Fetching current weather data...');
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?lat=${userLocation.lat}&lon=${userLocation.lng}&appid=c0c74ef8c6161ab2a5bacffaac11ea1d&units=imperial`
            );
            const data = await response.json();
            setWeatherData(data);
        } catch (error) {
            setError('Failed to fetch weather data.');
        }
    };

    const generateItinerary = async () => {
        if (!userLocation || !weatherData) {
            setError('Location and weather data are required to generate an itinerary.');
            return;
        }

        setLoading(true);
        setLoadingProgress(0);
        setError(null);

        try {
            setLoadingProgress(10);
            setLoadingStep('Analyzing weather conditions...');

            // Get current time and day
            const now = new Date();
            const currentTime = now.toLocaleTimeString();
            const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' });
            const currentHour = now.getHours();

            setLoadingProgress(25);
            setLoadingStep('Preparing AI prompt...');

            // Create detailed weather summary
            const weatherSummary = {
                temperature: Math.round(weatherData.main.temp),
                feels_like: Math.round(weatherData.main.feels_like),
                humidity: weatherData.main.humidity,
                description: weatherData.weather[0].description,
                wind_speed: weatherData.wind.speed,
                visibility: weatherData.visibility / 1000, // Convert to km
                pressure: weatherData.main.pressure,
                sunrise: new Date(weatherData.sys.sunrise * 1000).toLocaleTimeString(),
                sunset: new Date(weatherData.sys.sunset * 1000).toLocaleTimeString(),
                current_time: currentTime,
                current_day: currentDay,
                current_hour: currentHour
            };

            setLoadingProgress(40);
            setLoadingStep('Generating AI prompt...');

            const prompt = `Create a detailed, personalized travel itinerary for someone currently at coordinates ${userLocation.lat}, ${userLocation.lng} on ${currentDay} at ${currentTime}.

Current Weather Conditions:
- Temperature: ${weatherSummary.temperature}°F (feels like ${weatherSummary.feels_like}°F)
- Weather: ${weatherSummary.description}
- Humidity: ${weatherSummary.humidity}%
- Wind Speed: ${weatherSummary.wind_speed} mph
- Visibility: ${weatherSummary.visibility} km
- Sunrise: ${weatherSummary.sunrise}
- Sunset: ${weatherSummary.sunset}

Requirements:
1. Create a full-day itinerary (morning, afternoon, evening, night) appropriate for the current weather
2. Include 8-12 activities/attractions that are weather-appropriate
3. Consider the current time and remaining daylight hours
4. Mix indoor and outdoor activities based on weather conditions
5. Include practical details like travel time, costs, and tips
6. Suggest local restaurants, cafes, and food options
7. Include cultural, historical, and entertainment options
8. Consider accessibility and family-friendly options

Return ONLY a valid JSON object with this structure:
{
  "itinerary_title": "string",
  "weather_summary": "string",
  "recommendations": "string",
  "morning": [
    {
      "time": "string",
      "activity": "string",
      "location": "string",
      "description": "string",
      "duration": "string",
      "cost": "string",
      "weather_appropriate": "boolean",
      "tips": "string"
    }
  ],
  "afternoon": [...],
  "evening": [...],
  "night": [...],
  "total_estimated_cost": "string",
  "packing_suggestions": ["string"],
  "emergency_contacts": ["string"]
}

Do not include any markdown formatting, code blocks, or additional text. Just the raw JSON object.`;

            setLoadingProgress(60);
            setLoadingStep('AI is generating your personalized itinerary...');

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt
            });

            setLoadingProgress(80);
            setLoadingStep('Processing AI response...');

            let responseText = response.text;

            // Clean up the response if it contains markdown formatting
            if (responseText.includes('```json')) {
                responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            }
            if (responseText.includes('```')) {
                responseText = responseText.replace(/```\n?/g, '');
            }

            responseText = responseText.trim();
            console.log('Raw AI response:', responseText);

            setLoadingProgress(90);
            setLoadingStep('Finalizing itinerary...');

            const parsedItinerary = JSON.parse(responseText);
            setItinerary(parsedItinerary);

            setLoadingProgress(100);
            setLoadingStep('Itinerary generated successfully!');

            setTimeout(() => {
                setLoadingProgress(0);
                setLoadingStep('');
            }, 1000);

        } catch (error) {
            console.error('Error generating itinerary:', error);
            setError('Failed to generate itinerary. Please try again.');
            setLoadingProgress(0);
            setLoadingStep('');
        } finally {
            setLoading(false);
        }
    };

    const exportItinerary = () => {
        if (!itinerary) return;

        const printWindow = window.open('', '_blank');
        const now = new Date();
        const dateString = now.toLocaleDateString();
        const timeString = now.toLocaleTimeString();

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>${itinerary.itinerary_title}</title>
                <style>
                    body {
                        font-family: Arial, sans-serif;
                        margin: 40px;
                        line-height: 1.6;
                        color: #333;
                    }
                    .header {
                        text-align: center;
                        border-bottom: 3px solid #4ECDC4;
                        padding-bottom: 20px;
                        margin-bottom: 30px;
                    }
                    .header h1 {
                        color: #212529;
                        margin: 0;
                        font-size: 2.5em;
                    }
                    .weather-summary {
                        background-color: #f8f9fa;
                        padding: 15px;
                        border-radius: 8px;
                        margin: 20px 0;
                        border-left: 4px solid #4ECDC4;
                    }
                    .time-section {
                        margin-bottom: 30px;
                        page-break-inside: avoid;
                    }
                    .time-section h2 {
                        color: #4ECDC4;
                        border-bottom: 2px solid #4ECDC4;
                        padding-bottom: 10px;
                    }
                    .activity {
                        margin-bottom: 20px;
                        padding: 15px;
                        border: 1px solid #dee2e6;
                        border-radius: 8px;
                        background-color: #f8f9fa;
                    }
                    .activity-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 10px;
                    }
                    .activity-time {
                        font-weight: bold;
                        color: #4ECDC4;
                    }
                    .activity-cost {
                        background-color: #28a745;
                        color: white;
                        padding: 4px 8px;
                        border-radius: 12px;
                        font-size: 12px;
                        font-weight: bold;
                    }
                    .activity-title {
                        font-size: 18px;
                        font-weight: bold;
                        margin: 0;
                    }
                    .activity-location {
                        color: #6c757d;
                        font-style: italic;
                        margin: 5px 0;
                    }
                    .activity-description {
                        margin: 10px 0;
                    }
                    .activity-tips {
                        background-color: #fff3cd;
                        border: 1px solid #ffeaa7;
                        padding: 10px;
                        border-radius: 5px;
                        margin-top: 10px;
                    }
                    .summary-section {
                        background-color: #e9ecef;
                        padding: 20px;
                        border-radius: 8px;
                        margin: 20px 0;
                    }
                    .footer {
                        margin-top: 40px;
                        text-align: center;
                        color: #6c757d;
                        font-size: 12px;
                        border-top: 1px solid #dee2e6;
                        padding-top: 20px;
                    }
                    @media print {
                        body { margin: 20px; }
                        .time-section { page-break-inside: avoid; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🗺️ ${itinerary.itinerary_title}</h1>
                    <p>Generated on ${dateString} at ${timeString}</p>
                </div>
                
                <div class="weather-summary">
                    <h3>🌤️ Weather Summary</h3>
                    <p>${itinerary.weather_summary}</p>
                    <p><strong>Recommendations:</strong> ${itinerary.recommendations}</p>
                </div>

                ${['morning', 'afternoon', 'evening', 'night'].map(timeOfDay => {
                    if (itinerary[timeOfDay] && itinerary[timeOfDay].length > 0) {
                        return `
                            <div class="time-section">
                                <h2>${timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1)}</h2>
                                ${itinerary[timeOfDay].map(activity => `
                                    <div class="activity">
                                        <div class="activity-header">
                                            <span class="activity-time">${activity.time}</span>
                                            <span class="activity-cost">${activity.cost}</span>
                                        </div>
                                        <h3 class="activity-title">${activity.activity}</h3>
                                        <p class="activity-location">📍 ${activity.location}</p>
                                        <p class="activity-description">${activity.description}</p>
                                        <p><strong>Duration:</strong> ${activity.duration}</p>
                                        <p><strong>Weather Appropriate:</strong> ${activity.weather_appropriate ? '✅ Yes' : '❌ No'}</p>
                                        ${activity.tips ? `<div class="activity-tips"><strong>💡 Tips:</strong> ${activity.tips}</div>` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        `;
                    }
                    return '';
                }).join('')}

                <div class="summary-section">
                    <h3>💰 Cost Summary</h3>
                    <p><strong>Total Estimated Cost:</strong> ${itinerary.total_estimated_cost}</p>
                    
                    <h3>🎒 Packing Suggestions</h3>
                    <ul>
                        ${itinerary.packing_suggestions.map(item => `<li>${item}</li>`).join('')}
                    </ul>
                    
                    <h3>📞 Emergency Contacts</h3>
                    <ul>
                        ${itinerary.emergency_contacts.map(contact => `<li>${contact}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="footer">
                    <p>Generated by Weather App - Your personalized travel companion</p>
                    <p>Enjoy your trip! 🌟</p>
                </div>
            </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.onload = function() {
            printWindow.print();
            printWindow.close();
        };
    };

    return (
        <div className="App" style={{ paddingBottom: "50px" }}>
            <center>
                <h1 style={{
                    fontSize: "2.5em",
                    fontWeight: "bold",
                    color: "#212529",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
                    marginBottom: "10px",
                    textAlign: "center"
                }}>
                    🗺️ AI Travel Itinerary Generator
                </h1>
                <p style={{
                    fontSize: "1.2em",
                    color: "#6c757d",
                    marginBottom: "30px",
                    textAlign: "center"
                }}>
                    Get a personalized day itinerary based on your location and current weather
                </p>

                {/* Error Display */}
                {error && (
                    <div style={{
                        width: "90%",
                        maxWidth: "800px",
                        margin: "20px auto",
                        padding: "20px",
                        backgroundColor: "#f8d7da",
                        color: "#721c24",
                        borderRadius: "12px",
                        border: "2px solid #f5c6cb"
                    }}>
                        <h3 style={{ margin: "0 0 10px 0" }}>⚠️ Error</h3>
                        <p style={{ margin: 0 }}>{error}</p>
                    </div>
                )}

                {/* Location and Weather Status */}
                {userLocation && weatherData && (
                    <div style={{
                        width: "90%",
                        maxWidth: "800px",
                        margin: "20px auto",
                        padding: "20px",
                        backgroundColor: "white",
                        borderRadius: "12px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                        border: "2px solid #dee2e6"
                    }}>
                        <h3 style={{
                            margin: "0 0 15px 0",
                            color: "#212529",
                            textAlign: "center"
                        }}>
                            📍 Current Location & Weather
                        </h3>
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                            gap: "15px"
                        }}>
                            <div style={{
                                padding: "15px",
                                backgroundColor: "#f8f9fa",
                                borderRadius: "8px",
                                textAlign: "center"
                            }}>
                                <h4 style={{ margin: "0 0 5px 0", color: "#4ECDC4" }}>📍 Location</h4>
                                <p style={{ margin: 0, fontSize: "14px" }}>
                                    Lat: {userLocation.lat.toFixed(4)}<br />
                                    Lng: {userLocation.lng.toFixed(4)}
                                </p>
                            </div>
                            <div style={{
                                padding: "15px",
                                backgroundColor: "#f8f9fa",
                                borderRadius: "8px",
                                textAlign: "center"
                            }}>
                                <h4 style={{ margin: "0 0 5px 0", color: "#4ECDC4" }}>🌡️ Temperature</h4>
                                <p style={{ margin: 0, fontSize: "14px" }}>
                                    {Math.round(weatherData.main.temp)}°F<br />
                                    Feels like {Math.round(weatherData.main.feels_like)}°F
                                </p>
                            </div>
                            <div style={{
                                padding: "15px",
                                backgroundColor: "#f8f9fa",
                                borderRadius: "8px",
                                textAlign: "center"
                            }}>
                                <h4 style={{ margin: "0 0 5px 0", color: "#4ECDC4" }}>🌤️ Weather</h4>
                                <p style={{ margin: 0, fontSize: "14px" }}>
                                    {weatherData.weather[0].description}<br />
                                    Humidity: {weatherData.main.humidity}%
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Generate Button */}
                {userLocation && weatherData && !itinerary && (
                    <div style={{
                        textAlign: "center",
                        margin: "30px 0"
                    }}>
                        <button
                            onClick={generateItinerary}
                            disabled={loading}
                            style={{
                                padding: "15px 30px",
                                backgroundColor: loading ? "#6c757d" : "#4ECDC4",
                                color: "white",
                                border: "none",
                                borderRadius: "8px",
                                fontSize: "18px",
                                fontWeight: "bold",
                                cursor: loading ? "not-allowed" : "pointer",
                                boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
                                transition: "all 0.3s ease"
                            }}
                            onMouseEnter={(e) => {
                                if (!loading) {
                                    e.target.style.transform = "scale(1.05)";
                                    e.target.style.boxShadow = "0 6px 25px rgba(0,0,0,0.3)";
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!loading) {
                                    e.target.style.transform = "scale(1)";
                                    e.target.style.boxShadow = "0 4px 20px rgba(0,0,0,0.2)";
                                }
                            }}
                        >
                            {loading ? "🔄 Generating..." : "🚀 Generate My Itinerary"}
                        </button>
                    </div>
                )}

                {/* Loading Bar */}
                {loading && (
                    <div style={{
                        width: "90%",
                        maxWidth: "800px",
                        margin: "20px auto",
                        padding: "20px",
                        backgroundColor: "white",
                        borderRadius: "12px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                        border: "2px solid #dee2e6"
                    }}>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            marginBottom: "10px"
                        }}>
                            <span style={{
                                fontSize: "16px",
                                fontWeight: "bold",
                                color: "#333"
                            }}>
                                🎯 Generating Your Itinerary
                            </span>
                            <span style={{
                                fontSize: "14px",
                                color: "#666"
                            }}>
                                {loadingProgress}%
                            </span>
                        </div>
                        
                        <div style={{
                            width: "100%",
                            height: "8px",
                            backgroundColor: "#e9ecef",
                            borderRadius: "4px",
                            overflow: "hidden",
                            marginBottom: "10px"
                        }}>
                            <div style={{
                                width: `${loadingProgress}%`,
                                height: "100%",
                                backgroundColor: "#4ECDC4",
                                borderRadius: "4px",
                                transition: "width 0.3s ease"
                            }} />
                        </div>
                        
                        <div style={{
                            fontSize: "14px",
                            color: "#666",
                            textAlign: "center",
                            fontStyle: "italic"
                        }}>
                            {loadingStep}
                        </div>
                    </div>
                )}

                {/* Generated Itinerary */}
                {itinerary && (
                    <div style={{
                        width: "90%",
                        maxWidth: "1000px",
                        margin: "20px auto"
                    }}>
                        {/* Itinerary Header */}
                        <div style={{
                            backgroundColor: "white",
                            padding: "30px",
                            borderRadius: "12px",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                            border: "2px solid #dee2e6",
                            marginBottom: "20px"
                        }}>
                            <h2 style={{
                                margin: "0 0 15px 0",
                                color: "#212529",
                                textAlign: "center",
                                fontSize: "2em"
                            }}>
                                🗺️ {itinerary.itinerary_title}
                            </h2>
                            
                            <div style={{
                                backgroundColor: "#f8f9fa",
                                padding: "20px",
                                borderRadius: "8px",
                                marginBottom: "20px",
                                borderLeft: "4px solid #4ECDC4"
                            }}>
                                <h3 style={{ margin: "0 0 10px 0", color: "#4ECDC4" }}>
                                    🌤️ Weather Summary
                                </h3>
                                <p style={{ margin: "0 0 10px 0" }}>{itinerary.weather_summary}</p>
                                <p style={{ margin: 0, fontWeight: "bold" }}>
                                    💡 Recommendations: {itinerary.recommendations}
                                </p>
                            </div>

                            <div style={{ textAlign: "center" }}>
                                <button
                                    onClick={exportItinerary}
                                    style={{
                                        padding: "12px 24px",
                                        backgroundColor: "#28a745",
                                        color: "white",
                                        border: "none",
                                        borderRadius: "8px",
                                        fontSize: "16px",
                                        fontWeight: "bold",
                                        cursor: "pointer",
                                        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                                        transition: "all 0.3s ease"
                                    }}
                                    onMouseEnter={(e) => {
                                        e.target.style.transform = "scale(1.05)";
                                        e.target.style.boxShadow = "0 4px 8px rgba(0,0,0,0.3)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.target.style.transform = "scale(1)";
                                        e.target.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
                                    }}
                                >
                                    📄 Export as PDF
                                </button>
                            </div>
                        </div>

                        {/* Itinerary Sections */}
                        {['morning', 'afternoon', 'evening', 'night'].map(timeOfDay => {
                            if (itinerary[timeOfDay] && itinerary[timeOfDay].length > 0) {
                                return (
                                    <div key={timeOfDay} style={{
                                        backgroundColor: "white",
                                        padding: "30px",
                                        borderRadius: "12px",
                                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                                        border: "2px solid #dee2e6",
                                        marginBottom: "20px"
                                    }}>
                                        <h3 style={{
                                            margin: "0 0 20px 0",
                                            color: "#4ECDC4",
                                            borderBottom: "2px solid #4ECDC4",
                                            paddingBottom: "10px",
                                            fontSize: "1.5em"
                                        }}>
                                            {timeOfDay.charAt(0).toUpperCase() + timeOfDay.slice(1)}
                                        </h3>
                                        
                                        <div style={{
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "20px"
                                        }}>
                                            {itinerary[timeOfDay].map((activity, index) => (
                                                <div key={index} style={{
                                                    padding: "20px",
                                                    backgroundColor: "#f8f9fa",
                                                    borderRadius: "8px",
                                                    border: "1px solid #dee2e6"
                                                }}>
                                                    <div style={{
                                                        display: "flex",
                                                        justifyContent: "space-between",
                                                        alignItems: "center",
                                                        marginBottom: "10px"
                                                    }}>
                                                        <span style={{
                                                            fontWeight: "bold",
                                                            color: "#4ECDC4",
                                                            fontSize: "16px"
                                                        }}>
                                                            {activity.time}
                                                        </span>
                                                        <span style={{
                                                            backgroundColor: "#28a745",
                                                            color: "white",
                                                            padding: "4px 12px",
                                                            borderRadius: "12px",
                                                            fontSize: "12px",
                                                            fontWeight: "bold"
                                                        }}>
                                                            {activity.cost}
                                                        </span>
                                                    </div>
                                                    
                                                    <h4 style={{
                                                        margin: "0 0 5px 0",
                                                        color: "#333",
                                                        fontSize: "18px"
                                                    }}>
                                                        {activity.activity}
                                                    </h4>
                                                    
                                                    <p style={{
                                                        margin: "0 0 10px 0",
                                                        color: "#6c757d",
                                                        fontStyle: "italic"
                                                    }}>
                                                        📍 {activity.location}
                                                    </p>
                                                    
                                                    <p style={{
                                                        margin: "0 0 10px 0",
                                                        lineHeight: "1.6"
                                                    }}>
                                                        {activity.description}
                                                    </p>
                                                    
                                                    <div style={{
                                                        display: "flex",
                                                        gap: "20px",
                                                        marginBottom: "10px"
                                                    }}>
                                                        <span><strong>⏱️ Duration:</strong> {activity.duration}</span>
                                                        <span><strong>🌤️ Weather:</strong> {activity.weather_appropriate ? '✅ Appropriate' : '❌ Not Ideal'}</span>
                                                    </div>
                                                    
                                                    {activity.tips && (
                                                        <div style={{
                                                            backgroundColor: "#fff3cd",
                                                            border: "1px solid #ffeaa7",
                                                            padding: "10px",
                                                            borderRadius: "5px",
                                                            marginTop: "10px"
                                                        }}>
                                                            <strong>💡 Tips:</strong> {activity.tips}
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }
                            return null;
                        })}

                        {/* Summary Section */}
                        <div style={{
                            backgroundColor: "white",
                            padding: "30px",
                            borderRadius: "12px",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                            border: "2px solid #dee2e6"
                        }}>
                            <h3 style={{
                                margin: "0 0 20px 0",
                                color: "#212529",
                                textAlign: "center"
                            }}>
                                📋 Trip Summary
                            </h3>
                            
                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                                gap: "20px"
                            }}>
                                <div style={{
                                    padding: "20px",
                                    backgroundColor: "#f8f9fa",
                                    borderRadius: "8px"
                                }}>
                                    <h4 style={{ margin: "0 0 15px 0", color: "#4ECDC4" }}>
                                        💰 Cost Summary
                                    </h4>
                                    <p style={{ margin: 0, fontSize: "18px", fontWeight: "bold" }}>
                                        {itinerary.total_estimated_cost}
                                    </p>
                                </div>
                                
                                <div style={{
                                    padding: "20px",
                                    backgroundColor: "#f8f9fa",
                                    borderRadius: "8px"
                                }}>
                                    <h4 style={{ margin: "0 0 15px 0", color: "#4ECDC4" }}>
                                        🎒 Packing Suggestions
                                    </h4>
                                    <ul style={{ margin: 0, paddingLeft: "20px" }}>
                                        {itinerary.packing_suggestions.map((item, index) => (
                                            <li key={index} style={{ marginBottom: "5px" }}>{item}</li>
                                        ))}
                                    </ul>
                                </div>
                                
                                <div style={{
                                    padding: "20px",
                                    backgroundColor: "#f8f9fa",
                                    borderRadius: "8px"
                                }}>
                                    <h4 style={{ margin: "0 0 15px 0", color: "#4ECDC4" }}>
                                        📞 Emergency Contacts
                                    </h4>
                                    <ul style={{ margin: 0, paddingLeft: "20px" }}>
                                        {itinerary.emergency_contacts.map((contact, index) => (
                                            <li key={index} style={{ marginBottom: "5px" }}>{contact}</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </center>
        </div>
    );
};

export default ItineraryGenerator;
