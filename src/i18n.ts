import i18next from 'i18next';
import * as i18nextMiddleware from 'i18next-http-middleware';
import Backend from 'i18next-node-fs-backend';

i18next
  .use(Backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    backend: {
      loadPath: 'locale/{{lng}}.json',
    },
    fallbackLng: 'en',
    preload: ['en', 'it'],
    detection: {
      order: ['header'],
      caches: false,
    },
  });
