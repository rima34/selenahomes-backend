import './i18n.js';

import bodyParser from 'body-parser';
import compression from 'compression';
import type { CorsOptions } from 'cors';
import cors from 'cors';
import type { Express } from 'express';
import express from 'express';
import ExpressMongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import httpStatus from 'http-status';
import i18next from 'i18next';
import * as i18nextMiddleware from 'i18next-http-middleware';
import passport from 'passport';
import xss from 'xss-clean';

import config from './config/config.js';
import { errorConverter, errorHandler } from './middleware/error.js';
import authLimiter from './middleware/rateLimiter.js';
import routes from './routes/index.js';
import ApiError from './utils/ApiError.js';
import morgan from './utils/morgan.js';
import jwtStrategy from './utils/passport.js';

const app: Express = express();

if (config.env !== 'test') {
  app.use(morgan.successHandler);
  app.use(morgan.errorHandler);
}

// convertImageToBase64File('at_logo_icon.png');

// set security HTTP headers
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: 'cross-origin' }));

// enable cors
const corsOptions: CorsOptions = {
  origin: config.corsUrl,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],
  credentials: true,
  maxAge: 86400,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions) as any);

// parse json request body
app.use(express.json({ limit: config.bodyLimit }));

// parse urlencoded request body
app.use(express.urlencoded({ extended: true }));

// sanitize request data
app.use(xss());
app.use(ExpressMongoSanitize());

// gzip compression
app.use(compression() as any);

// i18n configuration
app.use(i18nextMiddleware.handle(i18next));

// jwt authentication
app.use(passport.initialize() as any);
passport.use('jwt', jwtStrategy);

// limit repeated failed requests to auth endpoints
if (config.env === 'production') {
  app.use('/auth', authLimiter as any);
}

app.use(bodyParser.json({ limit: config.bodyLimit }));
app.use(bodyParser.urlencoded({ limit: config.bodyLimit, extended: true }));
app.use('/files', express.static('files'));

// api routes
app.use('/', routes);

// send back a 404 error for any unknown api request
app.use((_req, _res, next) => {
  next(new ApiError(httpStatus.NOT_FOUND, 'Not found'));
});

// convert error to ApiError, if needed
app.use(errorConverter);

// handle error
app.use(errorHandler);

export default app;
