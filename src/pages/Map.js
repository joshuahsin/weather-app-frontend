import { useEffect, useRef, useState } from 'react';
import { GoogleGenAI } from "@google/genai";

const Map = () => {
    /*const ai = new GoogleGenAI({
        apiKey: "AIzaSyCGhP9nCUnA9gap0qdjJzrTQFGQZveGUIQ"
    });*/

    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const [locations, setLocations] = useState([]);
    const [selectedAttractions, setSelectedAttractions] = useState([]);
    const [showItinerary, setShowItinerary] = useState(false);
    const [draggedIndex, setDraggedIndex] = useState(null);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [loadingStep, setLoadingStep] = useState('');

    async function getRecommendations(forecastData, location) {
        // Start loading process
        setLoadingProgress(10);
        setLoadingStep('Analyzing weather data...');
        console.log("forecastData",forecastData);
        console.log(typeof forecastData);
        // Extract today's weather patterns from the 5-day forecast
        const today = new Date().toDateString();
        const todayForecasts = forecastData.filter(item => {
            const itemDate = new Date(item.dt * 1000).toDateString();
            return itemDate === today;
        });
        
        setLoadingProgress(25);
        setLoadingStep('Creating weather summary...');
        
        // Create a summary of today's weather
        const weatherSummary = {
            today: today,
            forecasts: todayForecasts.map(item => (
                {
                    time: new Date(item.dt * 1000).toLocaleTimeString(),
                    temp: item.main.temp,
                    description: item.weather[0].description,
                    humidity: item.main.humidity,
                    windSpeed: item.wind.speed,
                    precipitation: item.weather.rain
                }
            ))
        };
        
        //setLoadingProgress(40);
        //setLoadingStep('Generating AI prompt...');

        setLoadingProgress(60);
        setLoadingStep('AI is analyzing and generating recommendations...');

        try {
            //setLoadingProgress(80);
            //setLoadingStep('Processing AI response...');
            
            /*let responseText = response.text;
            
            // Clean up the response if it contains markdown formatting
            if (responseText.includes('```json')) {
                responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
            }
            if (responseText.includes('```')) {
                responseText = responseText.replace(/```\n?/g, '');
            }
            
            // Trim whitespace
            responseText = responseText.trim();
            
            console.log('Raw AI response:', responseText);
            
            setLoadingProgress(90);
            setLoadingStep('Finalizing attractions...');
            
            const parsedLocations = JSON.parse(responseText);
            setLocations(parsedLocations);
            
            setLoadingProgress(100);
            setLoadingStep('Attractions loaded successfully!');*/

            fetch(`http://localhost:3001/api/ai/recommendations`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        context: {weather: weatherSummary, location: location}
                    })
                })
                .then(response => response.json())
                .then(data => {
                    setLocations(data.data.recommendations);
                    setLoadingProgress(100);
                    setLoadingStep('Attractions loaded successfully!');
                    // Clear loading after a short delay
                    setTimeout(() => {
                        setLoadingProgress(0);
                        setLoadingStep('');
                    }, 1000);
                })
                .catch((error) => {
                    console.error('Error fetching recommendations:', error);
                    setLoadingProgress(0);
                    setLocations([]);
                });
            
            
        } catch (error) {
            console.error('Error parsing AI response:', error);
            setLoadingStep('Error loading attractions');
            setLoadingProgress(0);
            // Set empty array as fallback
            setLocations([]);
        }
    }

    // Function to export itinerary as PDF
    const exportItinerary = () => {
        if (selectedAttractions.length === 0) {
            alert('Please select attractions to export your itinerary.');
            return;
        }

        // Create a new window for PDF generation
        const printWindow = window.open('', '_blank');
        
        // Get current date and time
        const now = new Date();
        const dateString = now.toLocaleDateString();
        const timeString = now.toLocaleTimeString();
        
        // Create the HTML content for the PDF
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Travel Itinerary</title>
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
                    .header p {
                        color: #6c757d;
                        margin: 5px 0;
                        font-size: 14px;
                    }
                    .itinerary-item {
                        margin-bottom: 25px;
                        padding: 20px;
                        border: 1px solid #dee2e6;
                        border-radius: 8px;
                        background-color: #f8f9fa;
                        page-break-inside: avoid;
                    }
                    .item-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 15px;
                    }
                    .item-title {
                        font-size: 18px;
                        font-weight: bold;
                        color: #333;
                        margin: 0;
                    }
                    .item-type {
                        background-color: #4ECDC4;
                        color: white;
                        padding: 4px 12px;
                        border-radius: 12px;
                        font-size: 12px;
                        font-weight: bold;
                    }
                    .item-details {
                        margin: 8px 0;
                        font-size: 14px;
                    }
                    .weather-appropriate {
                        color: #28a745;
                        font-weight: bold;
                    }
                    .weather-inappropriate {
                        color: #dc3545;
                        font-weight: bold;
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
                        .itinerary-item { page-break-inside: avoid; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>🗺️ Travel Itinerary</h1>
                    <p>Generated on ${dateString} at ${timeString}</p>
                    <p>Total Attractions: ${selectedAttractions.length}</p>
                </div>
                
                ${selectedAttractions.map((index, itineraryIndex) => {
                    const location = locations[index];
                    return `
                        <div class="itinerary-item">
                            <div class="item-header">
                                <h3 class="item-title">${itineraryIndex + 1}. 🏛️ ${location.name}</h3>
                                <span class="item-type">🏷️ ${location.type}</span>
                            </div>
                            <div class="item-details">
                                <p><strong>💡 Why visit:</strong> ${location.reason}</p>
                                <p><strong>⏰ Best time:</strong> ${location.best_time_to_visit}</p>
                                <p><strong>🌤️ Weather appropriate:</strong> 
                                    <span class="${location.weather_appropriate ? 'weather-appropriate' : 'weather-inappropriate'}">
                                        ${location.weather_appropriate ? 'Yes' : 'No'}
                                    </span>
                                </p>
                            </div>
                        </div>
                    `;
                }).join('')}
                
                <div class="footer">
                    <p>Generated by Weather App - Your personalized travel companion</p>
                    <p>Enjoy your trip! 🌟</p>
                </div>
            </body>
            </html>
        `;
        
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        // Wait for content to load, then print
        printWindow.onload = function() {
            printWindow.print();
            printWindow.close();
        };
    };

    // Function to export itinerary as text file
    const exportItineraryAsText = () => {
        if (selectedAttractions.length === 0) {
            alert('Please select attractions to export your itinerary.');
            return;
        }

        // Get current date and time
        const now = new Date();
        const dateString = now.toLocaleDateString();
        const timeString = now.toLocaleTimeString();
        
        // Create the text content
        let textContent = `🗺️ TRAVEL ITINERARY\n`;
        textContent += `Generated on ${dateString} at ${timeString}\n`;
        textContent += `Total Attractions: ${selectedAttractions.length}\n`;
        textContent += `\n${'='.repeat(50)}\n\n`;
        
        selectedAttractions.forEach((index, itineraryIndex) => {
            const location = locations[index];
            textContent += `${itineraryIndex + 1}. 🏛️ ${location.name}\n`;
            textContent += `   🏷️ Type: ${location.type}\n`;
            textContent += `   💡 Why visit: ${location.reason}\n`;
            textContent += `   ⏰ Best time: ${location.best_time_to_visit}\n`;
            textContent += `   🌤️ Weather appropriate: ${location.weather_appropriate ? 'Yes' : 'No'}\n`;
            textContent += `\n`;
        });
        
        textContent += `\n${'='.repeat(50)}\n`;
        textContent += `Generated by Weather App - Your personalized travel companion\n`;
        textContent += `Enjoy your trip! 🌟\n`;
        
        // Create and download the text file
        const blob = new Blob([textContent], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `travel-itinerary-${dateString.replace(/\//g, '-')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    // Function to share itinerary via email
    const shareViaEmail = () => {
        if (selectedAttractions.length === 0) {
            alert('Please select attractions to share your itinerary.');
            return;
        }

        // Get current date and time
        const now = new Date();
        const dateString = now.toLocaleDateString();
        const timeString = now.toLocaleTimeString();
        
        // Create email content
        let emailBody = `🗺️ TRAVEL ITINERARY\n\n`;
        emailBody += `Generated on ${dateString} at ${timeString}\n`;
        emailBody += `Total Attractions: ${selectedAttractions.length}\n\n`;
        emailBody += `${'='.repeat(50)}\n\n`;
        
        selectedAttractions.forEach((index, itineraryIndex) => {
            const location = locations[index];
            emailBody += `${itineraryIndex + 1}. 🏛️ ${location.name}\n`;
            emailBody += `   🏷️ Type: ${location.type}\n`;
            emailBody += `   💡 Why visit: ${location.reason}\n`;
            emailBody += `   ⏰ Best time: ${location.best_time_to_visit}\n`;
            emailBody += `   🌤️ Weather appropriate: ${location.weather_appropriate ? 'Yes' : 'No'}\n\n`;
        });
        
        emailBody += `\n${'='.repeat(50)}\n`;
        emailBody += `Generated by Weather App - Your personalized travel companion\n`;
        emailBody += `Enjoy your trip! 🌟\n\n`;
        emailBody += `---\n`;
        emailBody += `This itinerary was created using our weather-aware travel planning app.`;
        
        // Create email subject
        const emailSubject = `Travel Itinerary - ${selectedAttractions.length} Attractions`;
        
        // Create mailto link
        const mailtoLink = `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;
        
        // Open default email client
        window.open(mailtoLink, '_blank');
    };

    // Function to share itinerary via Facebook Messenger
    const shareViaFacebook = () => {
        if (selectedAttractions.length === 0) {
            alert('Please select attractions to share your itinerary.');
            return;
        }

        // Get current date and time
        const now = new Date();
        const dateString = now.toLocaleDateString();
        const timeString = now.toLocaleTimeString();
        
        // Create Messenger share content
        let shareText = `🗺️ Travel Itinerary\n\n`;
        shareText += `Generated on ${dateString} at ${timeString}\n`;
        shareText += `Total Attractions: ${selectedAttractions.length}\n\n`;
        
        // Add all attractions for detailed sharing
        selectedAttractions.forEach((index, itineraryIndex) => {
            const location = locations[index];
            shareText += `${itineraryIndex + 1}. 🏛️ ${location.name}\n`;
            shareText += `   🏷️ Type: ${location.type}\n`;
            shareText += `   💡 Why visit: ${location.reason}\n`;
            shareText += `   ⏰ Best time: ${location.best_time_to_visit}\n`;
            shareText += `   🌤️ Weather appropriate: ${location.weather_appropriate ? 'Yes' : 'No'}\n\n`;
        });
        
        shareText += `🌤️ Generated by Weather App - Your personalized travel companion\n`;
        shareText += `Enjoy your trip! 🌟`;
        
        // Create the share content as a text that can be copied
        const shareContent = shareText;
        
        // Show a modal or alert with the content and options
        const userChoice = window.confirm(
            `Share your itinerary via Facebook Messenger?\n\n` +
            `The itinerary content will be copied to your clipboard.\n` +
            `You can then paste it directly into Facebook Messenger.\n\n` +
            `Click OK to copy the content to clipboard, then open Messenger.`
        );
        
        if (userChoice) {
            // Copy content to clipboard
            navigator.clipboard.writeText(shareContent).then(() => {
                alert(
                    `✅ Itinerary copied to clipboard!\n\n` +
                    `📋 Content copied:\n` +
                    `🗺️ Travel Itinerary with ${selectedAttractions.length} attractions\n\n` +
                    `📱 Next steps:\n` +
                    `1. Open Facebook Messenger\n` +
                    `2. Start a new conversation or open an existing one\n` +
                    `3. Paste the content (Ctrl+V or Cmd+V)\n` +
                    `4. Send your itinerary!\n\n` +
                    `The content is ready to paste in Messenger!`
                );
                
                // Optionally, try to open Messenger if possible
                try {
                    // Try to open Messenger web or app
                    window.open('https://www.messenger.com', '_blank');
                } catch (error) {
                    console.log('Could not open Messenger automatically');
                }
            }).catch(err => {
                console.error('Failed to copy to clipboard:', err);
                alert(
                    `📋 Itinerary content:\n\n${shareContent}\n\n` +
                    `Please copy this content manually and paste it into Facebook Messenger.`
                );
            });
        }
    };

    useEffect(() => {
        // Initialize the map when component mounts
        const initMap = () => {
            // Default center coordinates (will be updated with user's location)
            let defaultCenter = { lat: 40.7128, lng: -74.0060 }; // Fallback to NYC
            
            // Get user's current location
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(
                    (position) => {
                        // Update center with user's location
                        fetch(`http://localhost:3001/api/weather/forecast?lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
                            .then(response => response.json())
                            .then(data => {
                                getRecommendations(data.data.forecast, {lat: position.coords.latitude, lon: position.coords.longitude});
                            })
                            .catch(error => {
                                console.error('Error fetching weather data:', error);
                            });
                        defaultCenter = {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        
                        // Create map instance with user's location
                        const map = new window.google.maps.Map(mapRef.current, {
                            center: defaultCenter,
                            zoom: 11,
                            mapTypeId: window.google.maps.MapTypeId.ROADMAP,
                            streetViewControl: false,
                            styles: [
                                {
                                    featureType: "all",
                                    elementType: "geometry",
                                    stylers: [{ color: "#f5f5f5" }]
                                },
                                {
                                    featureType: "water",
                                    elementType: "geometry",
                                    stylers: [{ color: "#a2daf2" }]
                                },
                                {
                                    featureType: "road",
                                    elementType: "geometry",
                                    stylers: [{ color: "#ffffff" }]
                                },
                                {
                                    featureType: "poi.park",
                                    elementType: "geometry",
                                    stylers: [{ color: "#90EE90" }] // Light green
                                }
                            ]
                        });
                        mapInstanceRef.current = map;

                        // Fetch cloud data for the area
                        fetchCloudData(defaultCenter, map);

                        // Add a colored marker at user's location
                        new window.google.maps.Marker({
                            position: defaultCenter,
                            map: map,
                            title: "Your Location",
                            icon: {
                                path: window.google.maps.SymbolPath.CIRCLE,
                                scale: 10,
                                fillColor: "#FF6B6B",
                                fillOpacity: 0.8,
                                strokeColor: "#FFFFFF",
                                strokeWeight: 2
                            }
                        });


                    },
                    () => {
                        console.log("Unable to retrieve location, using default");
                        // Use default center if geolocation fails
                        createMapWithCenter(defaultCenter);
                    }
                );
            } else {
                console.log("Geolocation not supported, using default");
                // Use default center if geolocation not supported
                createMapWithCenter(defaultCenter);
            }

            // Function to create map with specified center
            function createMapWithCenter(center) {
                const map = new window.google.maps.Map(mapRef.current, {
                    center: center,
                    zoom: 10,
                    mapTypeId: window.google.maps.MapTypeId.ROADMAP,
                    styles: [
                        {
                            featureType: "all",
                            elementType: "geometry",
                            stylers: [{ color: "#f5f5f5" }]
                        },
                        {
                            featureType: "water",
                            elementType: "geometry",
                            stylers: [{ color: "#a2daf2" }]
                        },
                        {
                            featureType: "road",
                            elementType: "geometry",
                            stylers: [{ color: "#ffffff" }]
                        },
                        {
                            featureType: "poi.park",
                            elementType: "geometry",
                            stylers: [{ color: "#90EE90" }] // Light green
                        }
                    ]
                });
                mapInstanceRef.current = map;

                // Fetch cloud data for the area
                fetchCloudData(center, map);

                // Add a colored marker at the center
                new window.google.maps.Marker({
                    position: center,
                    map: map,
                    title: "Default Location",
                    icon: {
                        path: window.google.maps.SymbolPath.CIRCLE,
                        scale: 10,
                        fillColor: "#FF6B6B",
                        fillOpacity: 0.8,
                        strokeColor: "#FFFFFF",
                        strokeWeight: 2
                    }
                });
            }

            // Function to fetch cloud data from OpenWeather API
            function fetchCloudData(center, map) {
                //const apiKey = 'c0c74ef8c6161ab2a5bacffaac11ea1d'; // Your OpenWeather API key
                
                // Fetch current weather data for the center point
                fetch(`http://localhost:3001/api/weather/current?lat=${center.lat}&lon=${center.lng}`)
                    .then(response => response.json())
                    .then(data => {
                        console.log('Weather data:', data);
                        const weather = data.data.weather;
                        const wind = data.data.wind;
                        
                        // Display cloud coverage information
                        const cloudCoverage = weather.cloud_coverage || 0;
                        const weatherDescription = weather.description || 'Unknown';
                        
                        // Create cloud coverage overlay with full weather data
                        createCloudOverlay(center, cloudCoverage, weatherDescription, data.data, map);
                    })
                    .catch(error => {
                        console.error('Error fetching weather data:', error);
                    });
            }

            // Function to create cloud coverage overlay
            function createCloudOverlay(center, cloudCoverage, weatherDescription, weatherData, map) {
                let overlayColor = '#87CEEB'; // Default blue
                let strokeColor = '#5DADE2';

                // Color coding for cloud coverage
                if (cloudCoverage < 25) {
                    overlayColor = '#87CEEB'; // Light blue - clear
                    strokeColor = '#5DADE2';
                } else if (cloudCoverage < 50) {
                    overlayColor = '#B0C4DE'; // Light steel blue - scattered
                    strokeColor = '#5DADE2';
                } else if (cloudCoverage < 75) {
                    overlayColor = '#C0C0C0'; // Silver - broken
                    strokeColor = '#5DADE2';
                } else {
                    overlayColor = '#708090'; // Slate gray - overcast
                    strokeColor = '#5DADE2';
                }
                
                // Create the cloud coverage circle
                const cloudCircle = new window.google.maps.Circle({
                    strokeColor: strokeColor,
                    strokeOpacity: 0.8,
                    strokeWeight: 3,
                    fillColor: overlayColor,
                    fillOpacity: 0.4,
                    map: map,
                    center: center,
                    radius: 10000, // 10km radius
                    clickable: true
                });
                
                console.log(weatherData);
                console.log(cloudCoverage);
                console.log(weatherDescription);

                // Add info window with comprehensive weather data
                const temp = Math.round(weatherData.weather.temp || 0);
                const humidity = weatherData.weather.humidity || 0;
                const precipitation = weatherData.weather.rain;
                
                console.log(temp);
                console.log(humidity);
                console.log(precipitation);
                
                // Get weather emoji based on conditions
                const getWeatherEmoji = (description) => {
                    const desc = description.toLowerCase();
                    if (desc.includes('rain')) return '🌧️';
                    if (desc.includes('snow')) return '❄️';
                    if (desc.includes('cloud')) return '☁️';
                    if (desc.includes('clear') || desc.includes('sun')) return '☀️';
                    if (desc.includes('thunder')) return '⛈️';
                    if (desc.includes('fog') || desc.includes('mist')) return '🌫️';
                    return '🌤️'; // default
                };
                
                const weatherEmoji = getWeatherEmoji(weatherDescription);
                
                const infoWindow = new window.google.maps.InfoWindow({
                    content: `
                        <div style="padding: 5px; min-width: 220px; font-family: Arial, sans-serif; margin: 0; line-height: 1.2;">
                            <h3 style="margin: 0 0 8px 0; color: #333; font-size: 26px; text-align: center; padding: 0;">
                                ${weatherEmoji} ${weatherDescription}
                            </h3>
                            <div style="margin: 4px 0; padding: 0;">
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #333;">
                                    🌡️ <strong>Temperature:</strong> <span style="color: #e74c3c; font-weight: bold;">${temp}°F</span>
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #333;">
                                    💧 <strong>Precipitation:</strong> <span style="color: #3498db; font-weight: bold;">${precipitation} inches</span>
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #444;">
                                    💨 <strong>Humidity:</strong> ${humidity}%
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #444;">
                                    ☁️ <strong>Cloud Coverage:</strong> ${cloudCoverage}%
                                </p>
                            </div>
                        </div>
                    `
                });
                
                // Add click listener directly to the cloud circle
                cloudCircle.addListener('click', (event) => {
                    infoWindow.setPosition(event.latLng);
                    infoWindow.open(map);
                });
            }
            





        };

        // Check if Google Maps API is loaded
        if (window.google && window.google.maps) {
            initMap();
        } else {
            // If not loaded, wait for it
            const checkGoogleMaps = setInterval(() => {
                if (window.google && window.google.maps) {
                    clearInterval(checkGoogleMaps);
                    initMap();
                }
            }, 100);
        }
    }, []);

    // Separate useEffect to handle location markers when locations change
    useEffect(() => {
        if (locations.length > 0 && window.google && window.google.maps && mapInstanceRef.current) {
            const map = mapInstanceRef.current;
            
            // Clear existing markers (optional - you can remove this if you want to keep old markers)
            // For now, we'll just add new markers
            
            // Add points of interest markers
            locations.forEach(location => {
                const marker = new window.google.maps.Marker({
                    position: { lat: location.lat, lng: location.lng },
                    map: map,
                    title: location.name,
                    icon: {
                        path: window.google.maps.SymbolPath.CIRCLE,
                        scale: 8,
                        fillColor: location.weather_appropriate ? "#4ECDC4" : "#FF6B6B",
                        fillOpacity: 0.8,
                        strokeColor: "#FFFFFF",
                        strokeWeight: 2
                    }
                });

                // Create info window for the marker
                const infoWindow = new window.google.maps.InfoWindow({
                    content: `
                        <div style="padding: 5px; min-width: 220px; font-family: Arial, sans-serif; margin: 0; line-height: 1.2;">
                            <h3 style="margin: 0 0 8px 0; color: #333; font-size: 23px; text-align: center; padding: 0;">
                                🏛️ ${location.name}
                            </h3>
                            <div style="margin: 4px 0; padding: 0;">
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #333;">
                                    🏷️ <strong>Type:</strong> <span style="background-color: ${location.weather_appropriate ? '#4ECDC4' : '#FF6B6B'}; color: white; padding: 2px 6px; border-radius: 8px; font-size: 11px; font-weight: bold;">${location.type}</span>
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #444;">
                                    💡 <strong>Why visit:</strong> ${location.reason}
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #444;">
                                    🌤️ <strong>Weather appropriate:</strong> 
                                    <span style="color: ${location.weather_appropriate ? '#28a745' : '#dc3545'}; font-weight: bold;">
                                        ${location.weather_appropriate ? 'Yes' : 'No'}
                                    </span>
                                </p>
                                <p style="margin: 3px 0; padding: 0; font-size: 14px; color: #444;">
                                    ⏰ <strong>Best time:</strong> ${location.best_time_to_visit}
                                </p>
                            </div>
                        </div>
                    `
                });

                // Add click listener to marker
                marker.addListener('click', () => {
                    infoWindow.open(map, marker);
                });
            });
        }
    }, [locations]);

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
                    Attractions Near Me
                </h1>
                <p style={{
                    fontSize: "1.2em",
                    color: "black",
                    marginBottom: "30px",
                    textAlign: "center"
                }}>
                    Get a list of attractions near you based on your location and current weather (Powered by Gemini AI)
                </p>
                
                {/* Loading Bar */}
                {loadingProgress > 0 && (
                    <div style={{
                        width: "90%",
                        maxWidth: "1200px",
                        margin: "15px auto",
                        padding: "15px",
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
                                🎯 Loading Attractions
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
                            marginBottom: "10px",
                            position: "relative"
                        }}>
                            <div style={{
                                width: `${loadingProgress}%`,
                                height: "100%",
                                backgroundColor: "#4ECDC4",
                                borderRadius: "4px",
                                transition: "width 0.3s ease",
                                boxShadow: "0 2px 4px rgba(78, 205, 196, 0.3)",
                                position: "absolute",
                                left: "0",
                                top: "0"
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
                <div style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    padding: "10px",
                    minHeight: "70vh"
                }}>
                    <div style={{
                        width: "90%",
                        maxWidth: "1200px",
                        height: "600px",
                        borderRadius: "12px",
                        overflow: "hidden",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                        border: "2px solid #dee2e6"
                    }}>
                        <div 
                            ref={mapRef} 
                            style={{
                                width: "100%",
                                height: "100%"
                            }}
                        />
                    </div>
                </div>
                <div style={{
                    marginTop: "35px",
                    padding: "15px",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "12px",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                    border: "2px solid #dee2e6",
                    maxWidth: "1200px",
                    width: "90%"
                }}>
                    <h2 style={{
                        margin: "0 0 20px 0",
                        color: "#212529",
                        fontSize: "1.8em",
                        fontWeight: "bold",
                        textAlign: "center",
                        borderBottom: "2px solid #dee2e6",
                        paddingBottom: "10px"
                    }}>
                        🎯 Recommended Attractions
                    </h2>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                        gap: "20px"
                    }}>
                        {locations.map((location, index) => (
                            <div key={index} style={{
                                backgroundColor: "white",
                                padding: "15px",
                                borderRadius: "8px",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                border: selectedAttractions.includes(index) ? "2px solid #4ECDC4" : "1px solid #dee2e6",
                                transition: "transform 0.2s ease",
                                cursor: "pointer",
                                transform: selectedAttractions.includes(index) ? "scale(1.02)" : "scale(1)"
                            }}
                            onClick={() => {
                                if (selectedAttractions.includes(index)) {
                                    setSelectedAttractions(selectedAttractions.filter(i => i !== index));
                                } else {
                                    setSelectedAttractions([...selectedAttractions, index]);
                                }
                            }}>
                                <div style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    marginBottom: "10px"
                                }}>
                                    <h3 style={{
                                        margin: "0",
                                        color: "#333",
                                        fontSize: "18px",
                                        fontWeight: "bold",
                                        flex: "1"
                                    }}>
                                        🏛️ {location.name}
                                    </h3>
                                    <div style={{
                                        width: "20px",
                                        height: "20px",
                                        borderRadius: "50%",
                                        backgroundColor: selectedAttractions.includes(index) ? "#4ECDC4" : "#e9ecef",
                                        border: "2px solid #dee2e6",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontSize: "12px",
                                        color: "white",
                                        fontWeight: "bold"
                                    }}>
                                        {selectedAttractions.includes(index) ? "✓" : ""}
                                    </div>
                                </div>
                                <div style={{ marginBottom: "8px" }}>
                                    <span style={{
                                        backgroundColor: location.weather_appropriate ? '#4ECDC4' : '#FF6B6B',
                                        color: "white",
                                        padding: "4px 8px",
                                        borderRadius: "12px",
                                        fontSize: "12px",
                                        fontWeight: "bold"
                                    }}>
                                        🏷️ {location.type}
                                    </span>
                                </div>
                                <p style={{
                                    margin: "8px 0",
                                    color: "#444",
                                    fontSize: "14px",
                                    lineHeight: "1.4"
                                }}>
                                    💡 <strong>Why visit:</strong> {location.reason}
                                </p>
                                <p style={{
                                    margin: "8px 0",
                                    color: "#444",
                                    fontSize: "14px"
                                }}>
                                    🌤️ <strong>Weather appropriate:</strong> 
                                    <span style={{
                                        color: location.weather_appropriate ? '#28a745' : '#dc3545',
                                        fontWeight: "bold"
                                    }}>
                                        {location.weather_appropriate ? 'Yes' : 'No'}
                                    </span>
                                </p>
                                <p style={{
                                    margin: "8px 0",
                                    color: "#444",
                                    fontSize: "14px"
                                }}>
                                    ⏰ <strong>Best time:</strong> {location.best_time_to_visit}
                                </p>
                            </div>
                        ))}
                    </div>
                    
                    {/* Generate Itinerary Button */}
                    {selectedAttractions.length > 0 && (
                        <div style={{
                            textAlign: "center",
                            marginTop: "20px"
                        }}>
                            <button
                                onClick={() => setShowItinerary(!showItinerary)}
                                style={{
                                    padding: "12px 24px",
                                    backgroundColor: "#4ECDC4",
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
                                🗺️ {showItinerary ? "Hide" : "Generate"} Itinerary ({selectedAttractions.length} selected)
                            </button>
                        </div>
                    )}
                    
                    {/* Itinerary Display */}
                    {showItinerary && selectedAttractions.length > 0 && (
                        <div style={{
                            marginTop: "20px",
                            padding: "15px",
                            backgroundColor: "white",
                            borderRadius: "12px",
                            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                            border: "2px solid #dee2e6"
                        }}>
                            <h3 style={{
                                margin: "0 0 20px 0",
                                color: "#212529",
                                fontSize: "1.5em",
                                fontWeight: "bold",
                                textAlign: "center",
                                borderBottom: "2px solid #dee2e6",
                                paddingBottom: "10px"
                            }}>
                                🗺️ Your Travel Itinerary
                            </h3>
                            <p style={{
                                margin: "0 0 15px 0",
                                color: "#6c757d",
                                fontSize: "14px",
                                textAlign: "center",
                                fontStyle: "italic"
                            }}>
                                💡 Drag and drop items to reorder your itinerary
                            </p>
                            <div style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "15px"
                            }}>
                                {selectedAttractions.map((index, itineraryIndex) => {
                                    const location = locations[index];
                                    return (
                                        <div 
                                            key={itineraryIndex} 
                                            draggable
                                            onDragStart={(e) => {
                                                setDraggedIndex(itineraryIndex);
                                                e.dataTransfer.setData("text/plain", itineraryIndex.toString());
                                            }}
                                            onDragOver={(e) => {
                                                e.preventDefault();
                                                e.dataTransfer.dropEffect = "move";
                                            }}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const draggedIndex = parseInt(e.dataTransfer.getData("text/plain"));
                                                if (draggedIndex !== itineraryIndex) {
                                                    const newOrder = [...selectedAttractions];
                                                    const [draggedItem] = newOrder.splice(draggedIndex, 1);
                                                    newOrder.splice(itineraryIndex, 0, draggedItem);
                                                    setSelectedAttractions(newOrder);
                                                }
                                                setDraggedIndex(null);
                                            }}
                                            onDragEnd={() => {
                                                setDraggedIndex(null);
                                            }}
                                            style={{
                                                padding: "15px",
                                                backgroundColor: "#f8f9fa",
                                                borderRadius: "8px",
                                                border: draggedIndex === itineraryIndex ? "2px dashed #4ECDC4" : "1px solid #dee2e6",
                                                cursor: "grab",
                                                opacity: draggedIndex === itineraryIndex ? 0.6 : 1,
                                                transform: draggedIndex === itineraryIndex ? "scale(0.98)" : "none",
                                                transition: "all 0.2s ease",
                                                position: "relative"
                                            }}
                                        >
                                            <div style={{
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                                marginBottom: "10px"
                                            }}>
                                                <div style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "10px"
                                                }}>
                                                    <div style={{
                                                        cursor: "grab",
                                                        fontSize: "18px",
                                                        color: "#6c757d",
                                                        userSelect: "none"
                                                    }}>
                                                        ⋮⋮
                                                    </div>
                                                    <h4 style={{
                                                        margin: "0",
                                                        color: "#333",
                                                        fontSize: "16px",
                                                        fontWeight: "bold"
                                                    }}>
                                                        {itineraryIndex + 1}. 🏛️ {location.name}
                                                    </h4>
                                                </div>
                                                <span style={{
                                                    backgroundColor: location.weather_appropriate ? '#4ECDC4' : '#FF6B6B',
                                                    color: "white",
                                                    padding: "4px 8px",
                                                    borderRadius: "12px",
                                                    fontSize: "12px",
                                                    fontWeight: "bold"
                                                }}>
                                                    🏷️ {location.type}
                                                </span>
                                            </div>
                                            <p style={{
                                                margin: "5px 0",
                                                color: "#444",
                                                fontSize: "14px"
                                            }}>
                                                💡 <strong>Why visit:</strong> {location.reason}
                                            </p>
                                            <p style={{
                                                margin: "5px 0",
                                                color: "#444",
                                                fontSize: "14px"
                                            }}>
                                                ⏰ <strong>Best time:</strong> {location.best_time_to_visit}
                                            </p>
                                            <p style={{
                                                margin: "5px 0",
                                                color: "#444",
                                                fontSize: "14px"
                                            }}>
                                                🌤️ <strong>Weather appropriate:</strong> 
                                                <span style={{
                                                    color: location.weather_appropriate ? '#28a745' : '#dc3545',
                                                    fontWeight: "bold"
                                                }}>
                                                    {location.weather_appropriate ? 'Yes' : 'No'}
                                                </span>
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                            
                            {/* Export Itinerary Button */}
                            <div style={{
                                textAlign: "center",
                                marginTop: "20px",
                                paddingTop: "20px",
                                borderTop: "2px solid #dee2e6"
                            }}>
                                <button
                                    onClick={() => exportItinerary()}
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
                                        transition: "all 0.3s ease",
                                        marginRight: "10px"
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
                                <button
                                    onClick={() => exportItineraryAsText()}
                                    style={{
                                        padding: "12px 24px",
                                        backgroundColor: "#17a2b8",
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
                                    📝 Export as Text
                                </button>
                            </div>
                            
                            {/* Share Itinerary Options */}
                            <div style={{
                                textAlign: "center",
                                marginTop: "20px",
                                paddingTop: "20px",
                                borderTop: "2px solid #dee2e6"
                            }}>
                                <h4 style={{
                                    margin: "0 0 15px 0",
                                    color: "#212529",
                                    fontSize: "1.2em",
                                    fontWeight: "bold"
                                }}>
                                    📤 Share Your Itinerary
                                </h4>
                                <div style={{
                                    display: "flex",
                                    justifyContent: "center",
                                    gap: "15px",
                                    flexWrap: "wrap"
                                }}>
                                    <button
                                        onClick={() => shareViaEmail()}
                                        style={{
                                            padding: "12px 24px",
                                            backgroundColor: "#007bff",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "8px",
                                            fontSize: "16px",
                                            fontWeight: "bold",
                                            cursor: "pointer",
                                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                                            transition: "all 0.3s ease",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px"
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
                                        📧 Share via Email
                                    </button>
                                    <button
                                        onClick={() => shareViaFacebook()}
                                        style={{
                                            padding: "12px 24px",
                                            backgroundColor: "#4267B2",
                                            color: "white",
                                            border: "none",
                                            borderRadius: "8px",
                                            fontSize: "16px",
                                            fontWeight: "bold",
                                            cursor: "pointer",
                                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                                            transition: "all 0.3s ease",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "8px"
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
                                        💬 Share via Facebook Messenger
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </center>
        </div>
    );
};

export default Map;
