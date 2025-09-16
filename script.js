// Global değişkenler
let map;
let routingControl = null;
let currentWaypoints = [];
let markers = [];
let routeLine = null;
let realRouteEnabled = false;
let routeMarkers = [];

// Config dosyasından ayarları al
const apiKeys = window.APP_CONFIG.apiKeys;
const defaultStops = window.APP_CONFIG.defaultStops;
const mapConfig = window.APP_CONFIG.map;

// Basit güzergah optimizasyonu

// Harita başlatma
function initMap() {
    map = L.map('map').setView([mapConfig.defaultLat, mapConfig.defaultLng], mapConfig.defaultZoom);

    // OpenStreetMap katmanı
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Varsayılan güzergahı yükle
    loadDefaultRoute();
}

// Varsayılan güzergahı yükle
function loadDefaultRoute() {
    currentWaypoints = defaultStops.slice();
    
    // Varsayılan duraklar için marker ekle
    defaultStops.forEach((stop, index) => {
        addMarker(stop, index + 1);
    });
    
    updateRoute();
    updateStopList();
    updateRouteInfo('Varsayılan İstanbul servis güzergahı yüklendi.');
}

// Marker ekleme
function addMarker(stop, number) {
    const marker = L.marker([stop.lat, stop.lng], {
        icon: L.divIcon({
            className: 'custom-marker',
            html: `<div style="background: #ff6b6b; border: 3px solid white; border-radius: 50%; width: 25px; height: 25px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">${number}</div>`,
            iconSize: [31, 31],
            iconAnchor: [15.5, 15.5]
        })
    }).addTo(map)
    .bindPopup(`
        <div style="text-align: center;">
            <strong style="color: #2c3e50; font-size: 16px;">${stop.name}</strong><br>
            <span style="color: #7f8c8d; font-size: 12px;">Durak #${number}</span><br>
            <div style="margin-top: 8px; font-size: 11px; color: #95a5a6;">
                Lat: ${stop.lat.toFixed(4)}<br>
                Lng: ${stop.lng.toFixed(4)}
            </div>
        </div>
    `);
    
    markers.push(marker);
    return marker;
}

// Durak ekleme fonksiyonu
function addStop() {
    map.on('click', function(e) {
        const newStop = {
            lat: e.latlng.lat,
            lng: e.latlng.lng,
            name: `Durak ${currentWaypoints.length + 1}`
        };
        
        currentWaypoints.push(newStop);
        addMarker(newStop, currentWaypoints.length);
        
        updateRoute();
        updateStopList();
        
        map.off('click');
        
        updateRouteInfo(`✅ ${newStop.name} başarıyla eklendi. Toplam durak: ${currentWaypoints.length}`);
    });
    
    updateRouteInfo('📍 Haritada bir yere tıklayın...');
}

// Güzergahı temizleme
function clearRoute() {
    // Tüm kontrolleri temizle
    if (routingControl) {
        map.removeControl(routingControl);
        routingControl = null;
    }
    
    if (routeLine) {
        map.removeLayer(routeLine);
        routeLine = null;
    }
    
    // Markerları temizle
    markers.forEach(marker => map.removeLayer(marker));
    routeMarkers.forEach(marker => map.removeLayer(marker));
    
    markers = [];
    routeMarkers = [];
    currentWaypoints = [];
    
    updateStopList();
    updateRouteInfo('🗑️ Güzergah temizlendi. Yeni durak ekleyebilirsiniz.');
}

// Gelişmiş güzergah optimizasyonu
function optimizeRoute() {
    if (currentWaypoints.length < 2) {
        alert('⚠️ En az 2 durak gerekli!');
        return;
    }
    
    showLoading();
    
    setTimeout(() => {
        // Nearest Neighbor + 2-opt iyileştirme
        let optimized = nearestNeighborOptimization(currentWaypoints);
        optimized = twoOptOptimization(optimized);
        
        // Eski markerları temizle
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];
        
        // Yeni sırayla durakları güncelle
        currentWaypoints = optimized;
        
        // Yeni markerları ekle
        currentWaypoints.forEach((stop, index) => {
            addMarker(stop, index + 1);
        });
        
        updateRoute();
        updateStopList();
        hideLoading();
        
        updateRouteInfo(`🎯 Güzergah optimize edildi! Duraklar en kısa mesafeye göre sıralandı.`);
    }, 500);
}

// Nearest Neighbor algoritması
function nearestNeighborOptimization(waypoints) {
    const optimized = [waypoints[0]];
    let remaining = waypoints.slice(1);
    
    while (remaining.length > 0) {
        const lastPoint = optimized[optimized.length - 1];
        let closestIndex = 0;
        let closestDistance = getDistance(lastPoint, remaining[0]);
        
        for (let i = 1; i < remaining.length; i++) {
            const distance = getDistance(lastPoint, remaining[i]);
            if (distance < closestDistance) {
                closestDistance = distance;
                closestIndex = i;
            }
        }
        
        optimized.push(remaining[closestIndex]);
        remaining.splice(closestIndex, 1);
    }
    
    return optimized;
}

// 2-opt iyileştirme algoritması
function twoOptOptimization(route) {
    let improved = true;
    let bestRoute = route.slice();
    let bestDistance = calculateTotalDistance(bestRoute);
    
    while (improved) {
        improved = false;
        
        for (let i = 1; i < route.length - 1; i++) {
            for (let j = i + 1; j < route.length; j++) {
                const newRoute = twoOptSwap(route, i, j);
                const newDistance = calculateTotalDistance(newRoute);
                
                if (newDistance < bestDistance) {
                    bestRoute = newRoute.slice();
                    bestDistance = newDistance;
                    improved = true;
                }
            }
        }
        
        route = bestRoute.slice();
    }
    
    return bestRoute;
}

// 2-opt swap işlemi
function twoOptSwap(route, i, j) {
    const newRoute = route.slice();
    newRoute[i] = route[j];
    newRoute[j] = route[i];
    return newRoute;
}

// Toplam mesafe hesaplama
function calculateTotalDistance(waypoints) {
    let totalDistance = 0;
    for (let i = 0; i < waypoints.length - 1; i++) {
        totalDistance += getDistance(waypoints[i], waypoints[i + 1]);
    }
    return totalDistance;
}

// Gerçek yol gösterimi toggle
function toggleRealRoute() {
    realRouteEnabled = !realRouteEnabled;
    const button = event.target;
    
    if (realRouteEnabled) {
        button.textContent = '🚫 Basit Yol';
        button.className = 'btn btn-warning';
        updateRouteInfo('🛣️ Gerçek yollar hesaplanıyor...');
    } else {
        button.textContent = '🛣️ Gerçek Yol Göster';
        button.className = 'btn btn-info';
        updateRouteInfo('📍 Basit çizgi güzergahı gösteriliyor.');
    }
    
    updateRoute();
}

// Güzergahı güncelleme
function updateRoute() {
    if (currentWaypoints.length < 2) {
        if (routeLine) {
            map.removeLayer(routeLine);
            routeLine = null;
        }
        return;
    }
    
    // Eski güzergah çizgisini temizle
    if (routeLine) {
        map.removeLayer(routeLine);
    }
    
    // Route markerları temizle
    routeMarkers.forEach(marker => map.removeLayer(marker));
    routeMarkers = [];
    
    if (realRouteEnabled) {
        calculateRealRoute(currentWaypoints);
    } else {
        drawSimpleRoute(currentWaypoints);
    }
}

// Basit çizgi güzergahı
function drawSimpleRoute(waypoints) {
    const routeCoordinates = waypoints.map(stop => [stop.lat, stop.lng]);
    
    routeLine = L.polyline(routeCoordinates, {
        color: '#ff6b6b',
        weight: 4,
        opacity: 0.8,
        smoothFactor: 1
    }).addTo(map);
    
    // Yön okları ekle
    addDirectionArrows(routeCoordinates);
    
    // Basit mesafe hesaplama
    const totalDistance = calculateTotalDistance(waypoints);
    updateRouteInfo(`📏 Basit Güzergah: ${totalDistance.toFixed(2)} km, ${waypoints.length} durak`);
}

// Gerçek güzergah hesaplama - Birden fazla servis deneme
function calculateRealRoute(waypoints) {
    showLoading();
    updateRouteInfo('🛣️ Gerçek güzergah hesaplanıyor...');
    
    // İlk olarak OpenRouteService dene
    tryOpenRouteService(waypoints)
        .catch(() => {
            console.log('OpenRouteService başarısız, OSRM deneniyor...');
            // OpenRouteService başarısızsa OSRM dene
            tryOSRM(waypoints)
                .catch(() => {
                    console.log('OSRM başarısız, Mapbox deneniyor...');
                    // OSRM başarısızsa Mapbox dene
                    tryMapbox(waypoints)
                        .catch(() => {
                            console.log('Tüm API servisleri başarısız, basit güzergah kullanılıyor...');
                            hideLoading();
                            drawSimpleRoute(waypoints);
                            updateRouteInfo('⚠️ Tüm routing servisleri kullanılamıyor. Basit güzergah gösteriliyor.');
                        });
                });
        });
}

// OpenRouteService API denemesi
function tryOpenRouteService(waypoints) {
    return new Promise((resolve, reject) => {
        const coords = waypoints.map(wp => `${wp.lng},${wp.lat}`).join('|');
        const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKeys.openRouteService}&coordinates=${coords}&profile=driving-car&format=geojson`;
        
        fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.features && data.features.length > 0) {
                const route = data.features[0];
                const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);
                
                // Gerçek güzergah çizgisi
                routeLine = L.polyline(coordinates, {
                    color: '#3498db',
                    weight: 6,
                    opacity: 0.9,
                    smoothFactor: 1
                }).addTo(map);
                
                // Yön okları ekle
                addDirectionArrows(coordinates);
                
                // Detaylı bilgiler
                const distance = (route.properties.summary.distance / 1000).toFixed(2);
                const duration = Math.round(route.properties.summary.duration / 60);
                
                hideLoading();
                updateRouteInfo(`
                    🛣️ OpenRouteService Güzergah<br>
                    📏 Mesafe: ${distance} km<br>
                    ⏱️ Süre: ${duration} dakika<br>
                    🚌 Durak Sayısı: ${waypoints.length}
                `);
                
                resolve(data);
            } else {
                throw new Error('Güzergah verisi bulunamadı');
            }
        })
        .catch(error => {
            console.error('OpenRouteService hatası:', error);
            reject(error);
        });
    });
}

// OSRM API denemesi (ücretsiz ve güvenilir)
function tryOSRM(waypoints) {
    return new Promise((resolve, reject) => {
        const coords = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';');
        const url = `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=polyline`;
        
        fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.routes && data.routes.length > 0) {
                const route = data.routes[0];
                const coordinates = decodePolyline(route.geometry);
                
                // Gerçek güzergah çizgisi
                routeLine = L.polyline(coordinates, {
                    color: '#e74c3c',
                    weight: 6,
                    opacity: 0.9,
                    smoothFactor: 1
                }).addTo(map);
                
                // Yön okları ekle
                addDirectionArrows(coordinates);
                
                // Detaylı bilgiler
                const distance = (route.distance / 1000).toFixed(2);
                const duration = Math.round(route.duration / 60);
                
                hideLoading();
                updateRouteInfo(`
                    🛣️ OSRM Güzergah<br>
                    📏 Mesafe: ${distance} km<br>
                    ⏱️ Süre: ${duration} dakika<br>
                    🚌 Durak Sayısı: ${waypoints.length}
                `);
                
                resolve(data);
            } else {
                throw new Error('OSRM güzergah bulunamadı');
            }
        })
        .catch(error => {
            console.error('OSRM hatası:', error);
            reject(error);
        });
    });
}

// Mapbox API denemesi
function tryMapbox(waypoints) {
    return new Promise((resolve, reject) => {
        const coords = waypoints.map(wp => `${wp.lng},${wp.lat}`).join(';');
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${coords}?geometries=polyline&access_token=${apiKeys.mapbox}`;
        
        fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.routes && data.routes.length > 0) {
                const route = data.routes[0];
                const coordinates = decodePolyline(route.geometry);
                
                // Gerçek güzergah çizgisi
                routeLine = L.polyline(coordinates, {
                    color: '#9b59b6',
                    weight: 6,
                    opacity: 0.9,
                    smoothFactor: 1
                }).addTo(map);
                
                // Yön okları ekle
                addDirectionArrows(coordinates);
                
                // Detaylı bilgiler
                const distance = (route.distance / 1000).toFixed(2);
                const duration = Math.round(route.duration / 60);
                
                hideLoading();
                updateRouteInfo(`
                    🛣️ Mapbox Güzergah<br>
                    📏 Mesafe: ${distance} km<br>
                    ⏱️ Süre: ${duration} dakika<br>
                    🚌 Durak Sayısı: ${waypoints.length}
                `);
                
                resolve(data);
            } else {
                throw new Error('Mapbox güzergah bulunamadı');
            }
        })
        .catch(error => {
            console.error('Mapbox hatası:', error);
            reject(error);
        });
    });
}

// Polyline decode fonksiyonu (OSRM ve Mapbox için)
function decodePolyline(encoded) {
    const poly = [];
    let index = 0;
    const len = encoded.length;
    let lat = 0;
    let lng = 0;

    while (index < len) {
        let b, shift = 0, result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lat += dlat;

        shift = 0;
        result = 0;
        do {
            b = encoded.charCodeAt(index++) - 63;
            result |= (b & 0x1f) << shift;
            shift += 5;
        } while (b >= 0x20);
        const dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
        lng += dlng;

        poly.push([lat / 1e5, lng / 1e5]);
    }
    return poly;
}

// Yön okları ekleme
function addDirectionArrows(coordinates) {
    for (let i = 0; i < coordinates.length - 1; i++) {
        const start = coordinates[i];
        const end = coordinates[i + 1];
        
        // Her 5. koordinatta ok ekle (performans için)
        if (i % 5 === 0) {
            const angle = Math.atan2(end[1] - start[1], end[0] - start[0]) * 180 / Math.PI;
            const midLat = (start[0] + end[0]) / 2;
            const midLng = (start[1] + end[1]) / 2;
            
            const arrowMarker = L.marker([midLat, midLng], {
                icon: L.divIcon({
                    className: 'direction-arrow',
                    html: `<div style="transform: rotate(${angle}deg); font-size: 16px; color: ${realRouteEnabled ? '#3498db' : '#ff6b6b'};">→</div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                })
            }).addTo(map);
            
            routeMarkers.push(arrowMarker);
        }
    }
}

// Durak listesini güncelleme
function updateStopList() {
    const listHtml = currentWaypoints.map((stop, index) => 
        `${index + 1}. ${stop.name}`
    ).join('<br>');
    
    document.getElementById('stopList').innerHTML = 
        currentWaypoints.length > 0 ? listHtml : 'Henüz durak eklenmedi';
}

// Bilgi kutusunu güncelleme
function updateRouteInfo(message) {
    document.getElementById('routeInfo').innerHTML = message;
}

// Loading göster/gizle
function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

// İki nokta arası mesafe hesaplama (Haversine formula)
function getDistance(point1, point2) {
    const R = 6371; // Dünya yarıçapı (km)
    const dLat = (point2.lat - point1.lat) * Math.PI / 180;
    const dLng = (point2.lng - point1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
}

// Debug fonksiyonları
function updateDebugInfo(message) {
    document.getElementById('apiStatus').innerHTML = message;
}

function testAPIs() {
    updateDebugInfo('API servisleri test ediliyor...');
    
    // OSRM test (en güvenilir)
    fetch('https://router.project-osrm.org/route/v1/driving/29.027,40.983;29.015,41.026?overview=full&geometries=polyline')
        .then(response => response.json())
        .then(data => {
            if (data.routes && data.routes.length > 0) {
                updateDebugInfo('✅ OSRM çalışıyor - Gerçek güzergah hazır');
            } else {
                throw new Error('OSRM yanıt vermiyor');
            }
        })
        .catch(() => {
            // OpenRouteService test
            fetch(`https://api.openrouteservice.org/v2/directions/driving-car?api_key=${apiKeys.openRouteService}&coordinates=29.027,40.983|29.015,41.026&profile=driving-car&format=geojson`)
                .then(response => response.json())
                .then(data => {
                    if (data.features && data.features.length > 0) {
                        updateDebugInfo('✅ OpenRouteService çalışıyor - Gerçek güzergah hazır');
                    } else {
                        throw new Error('OpenRouteService yanıt vermiyor');
                    }
                })
                .catch(() => {
                    updateDebugInfo('⚠️ API servisleri kullanılamıyor - Sadece basit güzergah');
                });
        });
}

// Sayfa yüklendiğinde başlat
document.addEventListener('DOMContentLoaded', function() {
    initMap();
    testAPIs(); // API durumunu test et
});

// Hata yönetimi
window.addEventListener('error', function(e) {
    console.error('JavaScript hatası:', e.error);
    updateRouteInfo('⚠️ Bir hata oluştu. Sayfayı yenileyin.');
    updateDebugInfo('❌ JavaScript hatası: ' + e.message);
});
