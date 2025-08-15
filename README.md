# Kanban Lite

Modern ve kullanıcı dostu bir Kanban uygulaması. React frontend ve Node.js backend ile geliştirilmiştir.

## Özellikler

### 🔐 Kullanıcı Sistemi
- Kullanıcı kayıt ve giriş işlemleri
- JWT tabanlı kimlik doğrulama
- Güvenli şifre saklama (bcrypt)

### 📋 Proje Yönetimi
- Proje oluşturma ve listeleme
- Projeye üye ekleme
- Proje durumu yönetimi (Aktif, Kapalı, Arşivlenmiş)
- Proje filtreleri (durum bazlı)
- Çoklu proje desteği

### 🎯 Kanban Özellikleri
- 3 sütunlu Kanban board (To Do, In Progress, Done)
- Sürükle-bırak ile görev taşıma
- Görev ekleme, düzenleme, silme
- Görev atama sistemi (kullanıcılara)
- Öncelik seviyeleri (Düşük, Orta, Yüksek)
- Son teslim tarihi belirleme
- Alt görev (todo) sistemi
- Görev açıklamaları
- Gelişmiş filtreleme (atanan kişi, durum, öncelik)

## Teknoloji Stack

### Backend
- Node.js + Express
- JSON File Database (SQLite benzeri fonksiyonalite)
- JWT authentication
- bcrypt şifreleme
- CORS desteği

### Frontend
- React 18
- Vite build tool
- React Router DOM
- @hello-pangea/dnd (drag & drop)
- Axios (HTTP client)

## Kurulum

### Gereksinimler
- Node.js 16+ 
- npm

### Kurulum Adımları

1. **Backend Kurulumu**
```bash
cd backend
npm install
```

2. **Frontend Kurulumu**
```bash
cd frontend
npm install
```

## Çalıştırma

### Backend (Port: 5000)
```bash
cd backend
npm start
# veya geliştirme modu için:
npm run dev
```

### Frontend (Port: 3000)
```bash
cd frontend
npm run dev
```

Tarayıcıda `http://localhost:3000` adresine giderek uygulamaya erişebilirsiniz.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Kullanıcı kaydı
- `POST /api/auth/login` - Kullanıcı girişi

### Projects
- `GET /api/projects` - Kullanıcının projelerini listele (query: status)
- `POST /api/projects` - Yeni proje oluştur
- `GET /api/projects/:id` - Proje detayları
- `POST /api/projects/:id/members` - Projeye üye ekle
- `GET /api/projects/:id/members` - Proje üyelerini listele
- `PATCH /api/projects/:id/status` - Proje durumunu güncelle

### Tasks
- `GET /api/tasks/project/:projectId` - Proje görevlerini listele (query: assignedTo, status, priority)
- `POST /api/tasks/project/:projectId` - Yeni görev oluştur
- `PUT /api/tasks/:taskId` - Görevi güncelle
- `DELETE /api/tasks/:taskId` - Görevi sil

### Todos (Alt Görevler)
- `GET /api/tasks/:taskId/todos` - Görev alt görevlerini listele
- `POST /api/tasks/:taskId/todos` - Alt görev ekle
- `PUT /api/tasks/todos/:todoId` - Alt görevi güncelle
- `DELETE /api/tasks/todos/:todoId` - Alt görevi sil

## Veritabanı Şeması

### JSON File Structure
- **users**: Kullanıcı bilgileri (id, name, passwordHash, createdAt)
- **projects**: Proje bilgileri (id, name, ownerId, status, archivedAt, createdAt)
- **project_members**: Proje üyelikleri (id, projectId, userId, addedAt)
- **tasks**: Görevler (id, projectId, title, description, status, assignedTo, priority, dueDate, createdAt, updatedAt)
- **task_todos**: Alt görevler (id, taskId, text, completed, createdAt, updatedAt)

## Yeni Özellikler

### 🎯 Proje Yönetimi
- **Proje Durumları**: Aktif, Kapalı, Arşivlenmiş
- **Durum Filtreleri**: Proje listesinde durum bazlı filtreleme
- **Arşivleme**: Projeler güvenli şekilde arşivlenebilir

### 👥 Görev Yönetimi
- **Kullanıcı Atama**: Görevler belirli kullanıcılara atanabilir
- **Öncelik Seviyeleri**: Düşük, Orta, Yüksek öncelik
- **Son Teslim Tarihi**: Görevlere tarih atanabilir
- **Gelişmiş Filtreleme**: Atanan kişi, durum, öncelik bazlı filtreler

### 🎨 Kullanıcı Arayüzü
- **Filter Paneli**: Görevleri filtrelemek için yan panel
- **Öncelik Rozetleri**: Görsel öncelik göstergeleri
- **Modal Pencereler**: Gelişmiş görev ekleme/düzenleme
- **Durum Yönetimi**: Proje durumu yönetim arayüzü

## Kullanım

1. **Kayıt Ol / Giriş Yap**: İlk olarak hesap oluşturun veya mevcut hesabınızla giriş yapın
2. **Proje Oluştur**: "Yeni Proje" butonuyla proje oluşturun
3. **Üye Ekle**: Proje sahibi olarak diğer kullanıcıları projeye davet edin
4. **Görev Yönetimi**: Kanban board'da görevler oluşturun ve sürükleyerek sütunlar arası taşıyın
5. **Alt Görevler**: Her göreve detaylı alt görevler ekleyin

## Güvenlik

- Şifreler bcrypt ile hashlenmiş olarak saklanır
- JWT token'lar ile güvenli API erişimi
- CORS koruması
- SQL injection koruması

## 🔐 Güvenlik Özellikleri

### Database Şifreleme
- **AES-256** algoritması ile JSON database şifreleme
- Environment variable ile encryption key yönetimi
- Otomatik migration plain JSON'dan encrypted formata
- Dosya izinleri kısıtlama

### Authentication
- JWT token tabanlı kimlik doğrulama
- bcrypt ile şifre hashleme
- Güvenli session yönetimi

### Production Güvenlik
- Güçlü key validasyonu
- Environment variable kontrolleri
- HTTPS desteği
- Güvenlik monitoring

**Detaylı güvenlik bilgileri için**: [SECURITY.md](SECURITY.md)

## Geliştirme

Geliştirme modunda çalıştırmak için:

```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

## Lisans

MIT License
