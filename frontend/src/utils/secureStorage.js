import CryptoJS from 'crypto-js';

class SecureStorage {
  constructor() {
    this.secretKey = this.generateKey();
  }

  generateKey() {
    // Generate a key from user-specific data + app secret
    const userSpecific = localStorage.getItem('user_id') || 'anonymous';
    const appSecret = 'finance-tracker-secret-2024'; // Change this in production
    return CryptoJS.SHA256(userSpecific + appSecret).toString();
  }

  setItem(key, data) {
    try {
      const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), this.secretKey).toString();
      localStorage.setItem(key, encrypted);
      return true;
    } catch (error) {
      console.error('Encryption failed:', error);
      return false;
    }
  }

  getItem(key) {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      
      const bytes = CryptoJS.AES.decrypt(encrypted, this.secretKey);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      
      if (!decrypted) {
        this.clear(); // Clear data if tampering detected
        return null;
      }
      
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Decryption failed - possible tampering:', error);
      this.clear();
      return null;
    }
  }

  removeItem(key) {
    localStorage.removeItem(key);
  }

  clear() {
    // Only clear app-specific data, preserve auth token
    const token = localStorage.getItem('auth_token');
    localStorage.clear();
    if (token) {
      localStorage.setItem('auth_token', token);
    }
  }

  // Special method for sensitive data
  setSensitive(key, data, customKey = null) {
    const encryptionKey = customKey || this.secretKey;
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), encryptionKey).toString();
    localStorage.setItem(key, encrypted);
  }

  getSensitive(key, customKey = null) {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;
      
      const decryptionKey = customKey || this.secretKey;
      const bytes = CryptoJS.AES.decrypt(encrypted, decryptionKey);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      
      return decrypted ? JSON.parse(decrypted) : null;
    } catch (error) {
      return null;
    }
  }
}

// Create singleton instance
const secureStorage = new SecureStorage();

export default secureStorage;