import config from '../config/config.js';

export const xorEncrypt = (text) => {
  let encrypted = '';
  for (let i = 0; i < text.length; i += 1) {
    encrypted += String.fromCharCode(
      // eslint-disable-next-line no-bitwise
      text.charCodeAt(i) ^ config.secretKey.charCodeAt(i % config.secretKey.length)
    );
  }
  return btoa(encrypted); // Convert to base64 to ensure safe transmission
};

export const xorDecrypt = (encryptedText) => {
  const encrypted = atob(encryptedText); // Convert from base64
  let decrypted = '';
  for (let i = 0; i < encrypted.length; i += 1) {
    decrypted += String.fromCharCode(
      // eslint-disable-next-line no-bitwise
      encrypted.charCodeAt(i) ^ config.secretKey.charCodeAt(i % config.secretKey.length)
    );
  }
  return decrypted;
};
