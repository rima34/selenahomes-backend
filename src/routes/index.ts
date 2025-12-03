import type { Router } from 'express';
import express from 'express';

import config from '../config/config.js';
import applicationFileRoutes from '../modules/application/file-upload.routes.js';
import applicationRoute from './application.route.js';
import authRoute from './auth.route.js';
import callsRoute from './calls.route.js';
import categoryRoute from './category.route.js';
import contactRoute from './contact.route.js';
import fileRoutes from './file.routes.js';
import jobRoute from './job.route.js';
import propertyRoute from './property.route.js';
import propertyTypeRoute from './property-type.route.js';
import registerRoute from './register.route.js';
import docsRoute from './swagger.route.js';
import userRoute from './user.route.js';

const router = express.Router();

interface IRoute {
  path: string;
  route: Router;
}

const defaultIRoute: IRoute[] = [
  {
    path: '/contact',
    route: contactRoute,
  },
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  {
    path: '/register',
    route: registerRoute,
  },
  {
    path: '/file',
    route: fileRoutes,
  },
  {
    path: '/properties',
    route: propertyRoute,
  },
  {
    path: '/property-types',
    route: propertyTypeRoute,
  },
  {
    path: '/categories',
    route: categoryRoute,
  },
  {
    path: '/jobs',
    route: jobRoute,
  },
  {
    path: '/applications',
    route: applicationRoute,
  },
  {
    path: '/application-files',
    route: applicationFileRoutes,
  },
  {
    path: '/calls',
    route: callsRoute,
  },
];

const devIRoute: IRoute[] = [
  // IRoute available only in development mode
  {
    path: '/docs',
    route: docsRoute,
  },
];

defaultIRoute.forEach((route) => {
  router.use(route.path, route.route);
});

if (config.env === 'development') {
  devIRoute.forEach((route) => {
    router.use(route.path, route.route);
  });
}

export default router;
