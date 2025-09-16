# 🚌 Servis Güzergahı - OpenSource Proje

Modern web teknolojileri kullanarak geliştirilmiş servis güzergah planlama uygulaması.

## ✨ Özellikler

- 🗺️ İnteraktif harita (Leaflet.js)
- 📍 Durak ekleme/silme
- 🛣️ Gerçek yol güzergahları (OpenRouteService, OSRM, Mapbox)
- 🎯 Güzergah optimizasyonu
- 📱 Responsive tasarım
- 🌐 Çoklu API desteği

## 🚀 Kurulum

1. Projeyi klonlayın:
```bash
git clone https://github.com/kullaniciadi/servis-route-planner.git
cd maps
```

2. API keylerinizi alın:
   - [OpenRouteService](https://openrouteservice.org/) - Ücretsiz
   - [Mapbox](https://www.mapbox.com/) - Ücretsiz tier
   - [OSRM](https://project-osrm.org/) - Tamamen ücretsiz

3. API keylerinizi script.js dosyasına ekleyin:
```javascript
const apiKeys = {
    openRouteService: "your_key_here",
    mapbox: "your_key_here"
};
```

4. index.html dosyasını tarayıcıda açın

## 📁 Dosya Yapısı

```
maps/
├── index.html          # Ana HTML dosyası
├── styles.css          # CSS stilleri
├── script.js           # JavaScript kodu
├── .gitignore          # Git ignore dosyası
└── README.md           # Bu dosya
```

## 🔧 API Key Kurulumu

### OpenRouteService
1. [OpenRouteService](https://openrouteservice.org/dev/#/signup) hesabı oluşturun
2. API key'inizi alın
3. script.js dosyasında `openRouteService` değerini güncelleyin

### Mapbox (İsteğe bağlı)
1. [Mapbox](https://account.mapbox.com/auth/signup/) hesabı oluşturun
2. Access token alın
3. script.js dosyasında `mapbox` değerini güncelleyin

### OSRM (Varsayılan - API key gerektirmez)
- Tamamen ücretsiz ve güvenilir
- Otomatik olarak kullanılır

## 🎮 Kullanım

1. **Durak Ekle:** "📍 Durak Ekle" butonuna tıklayıp haritada bir yere tıklayın
2. **Güzergah Optimize Et:** "🎯 Güzergahı Optimize Et" ile en kısa mesafeye göre sıralama
3. **Gerçek Yollar:** "🛣️ Gerçek Yol Göster" ile gerçek navigasyon güzergahları
4. **Temizle:** "🗑️ Güzergahı Temizle" ile sıfırlama

## 🛠️ Teknolojiler

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Harita:** Leaflet.js
- **Routing:** OpenRouteService, OSRM, Mapbox
- **Optimizasyon:** Nearest Neighbor, 2-Opt algoritmaları



