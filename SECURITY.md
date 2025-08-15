# 🔐 Kanban Lite Güvenlik Kılavuzu

## Şifreleme ve Veri Güvenliği

### ✅ Eklenen Güvenlik Özellikleri

#### 🗄️ **Database Şifreleme**
- **AES-256** algoritması ile JSON database şifreleme
- **Environment variable** ile encryption key yönetimi
- **Otomatik migration** plain JSON'dan encrypted formata
- **Dosya izinleri** kısıtlama (owner read/write only)

#### 🔑 **Key Management**
- JWT token şifreleme
- Database encryption key
- Güçlü key validasyonu
- Production uyarıları

#### 🛡️ **Güvenlik Kontrolleri**
- Startup'da güvenlik validasyonu
- Zayıf key tespiti
- Environment variable kontrolleri
- Güvenlik raporlama

## Kurulum ve Yapılandırma

### 1. Environment Variables (.env)

```bash
# JWT Configuration
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# Database Encryption Key (32+ karakterli güçlü key)
DB_ENCRYPTION_KEY=your-secure-database-encryption-key-change-in-production

# Server Configuration
PORT=5000
NODE_ENV=production
```

### 2. Güçlü Key Oluşturma

```bash
# Terminal'de güçlü key oluşturun:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Database Migration

Mevcut plain JSON database'inizi şifreli hale getirmek için:

```bash
cd backend
npm run migrate-db
```

## Production Güvenlik Önlemleri

### 🔒 **Gerekli Adımlar**

1. **Environment Variables**
   - Güçlü, unique JWT_SECRET (min 32 karakter)
   - Güçlü, unique DB_ENCRYPTION_KEY (min 32 karakter)
   - NODE_ENV=production set edin

2. **File Permissions**
   ```bash
   chmod 600 backend/db/database.json.enc
   chmod 600 backend/.env
   ```

3. **Firewall Configuration**
   - Sadece gerekli portları açın (80, 443, backend port)
   - Database dosyalarına web erişimi engelleyin

4. **HTTPS**
   - SSL certificate kullanın
   - HTTP'den HTTPS'e redirect

5. **Backup Strategy**
   - Şifreli database dosyalarını düzenli backup alın
   - Backup'ları güvenli yerlerde saklayın

### ⚠️ **Güvenlik Uyarıları**

#### Yapmamanız Gerekenler:
- ❌ Environment variables'ı code'a hard-code etmeyin
- ❌ Encryption key'leri version control'e commit etmeyin  
- ❌ Default/example key'leri production'da kullanmayın
- ❌ Database dosyalarını public olarak servis etmeyin

#### Yapmanız Gerekenler:
- ✅ Güçlü, unique key'ler kullanın
- ✅ Regular key rotation yapın
- ✅ Dosya izinlerini kısıtlayın
- ✅ HTTPS kullanın
- ✅ Regular security audit yapın

## Güvenlik Monitoring

### Development Endpoints
```bash
GET /api/health           # Sistem durumu
GET /api/security-report  # Güvenlik raporu (sadece dev)
```

### Log Monitoring
```bash
# Güvenlik eventlerini takip edin:
grep "Security" logs/*
grep "Encryption" logs/*
grep "Authentication" logs/*
```

## Disaster Recovery

### Database Recovery
```bash
# Backup'tan restore:
cp database.json.backup.enc db/database.json.enc

# Key değişikliği durumunda:
npm run migrate-db
```

### Key Rotation
1. Yeni key oluşturun
2. .env dosyasını güncelleyin
3. Database'i yeniden encrypt edin
4. Eski key'leri güvenli şekilde silin

## Compliance

Bu güvenlik implementasyonu şu standartları karşılar:
- **AES-256** encryption (industry standard)
- **PBKDF2** key derivation
- **JWT** secure authentication
- **File permission** access control
- **Environment isolation**

## Support

Güvenlik sorunları için:
- Immediately update environment variables
- Check file permissions
- Review security logs
- Contact system administrator

---

**Not**: Bu kılavuz development ve small-scale production kullanım içindir. Enterprise düzeyde kullanım için ek güvenlik önlemleri gerekebilir.
