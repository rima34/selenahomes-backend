import CryptoJS from 'crypto-js';

import config from '../config/config.js';
import logger from './logger.js';

export const encrypt = (data: string, secretKey: string = config.secretKey): string => {
  const ciphertext = CryptoJS.AES.encrypt(data, secretKey).toString();
  return encodeURIComponent(ciphertext);
};

export const decrypt = (
  ciphertext: string,
  secretKey: string = config.secretKey
): string => {
  try {
    const decodedCiphertext = decodeURIComponent(ciphertext);
    const bytes = CryptoJS.AES.decrypt(decodedCiphertext, secretKey);
    const originalData = bytes.toString(CryptoJS.enc.Utf8);
    return originalData;
  } catch (error) {
    logger.error('Decryption failed:', error);
    return '';
  }
};
