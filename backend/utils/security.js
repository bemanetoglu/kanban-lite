const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

class SecurityUtils {
  
  static generateEncryptionKey() {
    return crypto.randomBytes(32).toString('hex');
  }

  static hashData(data, salt = null) {
    if (!salt) salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.pbkdf2Sync(data, salt, 10000, 64, 'sha512').toString('hex');
    return { hash, salt };
  }

  static verifyHash(data, hash, salt) {
    const verifyHash = crypto.pbkdf2Sync(data, salt, 10000, 64, 'sha512').toString('hex');
    return hash === verifyHash;
  }

  static setFilePermissions(filePath) {
    try {
      // Windows için dosya izinlerini kısıtla
      if (process.platform === 'win32') {
        // Owner read/write only
        fs.chmodSync(filePath, 0o600);
      } else {
        // Unix/Linux için
        fs.chmodSync(filePath, 0o600);
      }
      console.log(`✅ File permissions set for: ${filePath}`);
    } catch (error) {
      console.warn(`⚠️ Could not set file permissions: ${error.message}`);
    }
  }

  static validateEnvironment() {
    const requiredVars = ['JWT_SECRET', 'DB_ENCRYPTION_KEY'];
    const missing = [];

    requiredVars.forEach(varName => {
      if (!process.env[varName]) {
        missing.push(varName);
      }
    });

    if (missing.length > 0) {
      console.error('❌ Missing required environment variables:', missing.join(', '));
      console.error('🔧 Please check your .env file');
      return false;
    }

    // Check for default/weak keys
    const weakKeys = [];
    
    if (process.env.JWT_SECRET.includes('your-secret-key') || process.env.JWT_SECRET.length < 32) {
      weakKeys.push('JWT_SECRET');
    }
    
    if (process.env.DB_ENCRYPTION_KEY.includes('default') || process.env.DB_ENCRYPTION_KEY.length < 32) {
      weakKeys.push('DB_ENCRYPTION_KEY');
    }

    if (weakKeys.length > 0) {
      console.warn('⚠️ Weak security keys detected:', weakKeys.join(', '));
      console.warn('🔧 Please use strong, unique keys in production');
    }

    return true;
  }

  static createSecurityReport() {
    const report = {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      security: {
        encryption: 'AES-256',
        hashing: 'bcrypt + PBKDF2',
        jwt: 'HS256',
        database: 'Encrypted JSON'
      },
      recommendations: []
    };

    // Add recommendations based on environment
    if (report.environment === 'production') {
      report.recommendations.push('Use HTTPS only');
      report.recommendations.push('Regular key rotation');
      report.recommendations.push('Monitor database access');
      report.recommendations.push('Enable rate limiting');
    }

    return report;
  }
}

module.exports = SecurityUtils;
