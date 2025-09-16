// Konfigürasyon template dosyası
// Bu dosyayı config.js olarak kopyalayın ve gerçek API keylerinizi ekleyin

window.APP_CONFIG = {
    apiKeys: {
        openRouteService: "YOUR_OPENROUTESERVICE_API_KEY_HERE",
        mapbox: "YOUR_MAPBOX_API_KEY_HERE"
    },
    
    map: {
        defaultLat: 41.0082,
        defaultLng: 28.9784,
        defaultZoom: 11
    },
    
    defaultStops: [
        { lat: 40.983, lng: 29.027, name: 'Kadıköy' },
        { lat: 41.026, lng: 29.015, name: 'Üsküdar' },
        { lat: 41.043, lng: 29.009, name: 'Beşiktaş' },
        { lat: 41.112, lng: 29.020, name: 'Maslak' }
    ]
};
