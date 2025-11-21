import 'dotenv/config';

import Joi from 'joi';

const envVarsSchema = Joi.object()
  .keys({
    NODE_ENV: Joi.string().valid('production', 'development', 'test').required(),
    PORT: Joi.number().default(3000),
    DEFAULT_SUPER_ADMIN_EMAIL: Joi.string()
      .required()
      .description('Default super admin user email'),
    DEFAULT_SUPER_ADMIN_PASSWORD: Joi.string()
      .required()
      .description('Default super admin user password'),
    DEFAULT_ADMIN_EMAIL: Joi.string().required().description('Default admin user email'),
    DEFAULT_ADMIN_PASSWORD: Joi.string()
      .required()
      .description('Default admin user password'),
    DB_USERNAME: Joi.string().required().description('Mongo DB username'),
    DB_PASSWORD: Joi.string().required().description('Mongo DB password'),
    DB_PORT: Joi.string().required().description('Mongo DB port'),
    DB_HOST: Joi.string().required().description('Mongo DB host'),
    DB_NAME: Joi.string().required().description('Mongo DB name'),
    JWT_SECRET: Joi.string().required().description('JWT secret key'),
    JWT_ACCESS_EXPIRATION_MINUTES: Joi.number()
      .default(30)
      .description('minutes after which access tokens expire'),
    JWT_REFRESH_EXPIRATION_DAYS: Joi.number()
      .default(30)
      .description('days after which refresh tokens expire'),
    JWT_RESET_PASSWORD_EXPIRATION_MINUTES: Joi.number()
      .default(10)
      .description('minutes after which reset password token expires'),
    JWT_VERIFY_EMAIL_EXPIRATION_MINUTES: Joi.number()
      .default(10)
      .description('minutes after which verify email token expires'),
    SMTP_HOST: Joi.string().description('server that will send the emails'),
    SMTP_PORT: Joi.number().description('port to connect to the email server'),
    SMTP_USERNAME: Joi.string().description('username for email server'),
    SMTP_PASSWORD: Joi.string().description('password for email server'),
    EMAIL_FROM: Joi.string().description('the from field in the emails sent by the app'),
    CLIENT_URL: Joi.string().required().description('Client url'),
    CORS_URL: Joi.string().required().description('CORS URL'),
    MINIO_ENDPOINT: Joi.string().required().description('MinIO server endpoint'),
    MINIO_PORT: Joi.number().default(9000).description('MinIO server port'),
    MINIO_ACCESS_KEY: Joi.string().required().description('MinIO access key'),
    MINIO_SECRET_KEY: Joi.string().required().description('MinIO secret key'),
    MINIO_USE_SSL: Joi.boolean().default(false).description('MinIO use SSL'),
    MINIO_BUCKET: Joi.string().required().description('MinIO bucket name'),
  })
  .unknown();

const { value: envVars, error } = envVarsSchema
  .prefs({ errors: { label: 'key' } })
  .validate(process.env);

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  thirdPartyDB: {
    host: envVars.THIRDPARTY_DATABASE_HOST,
    user: envVars.THIRDPARTY_DATABASE_USER,
    password: envVars.THIRDPARTY_DATABASE_PASSWORD,
    database: envVars.THIRDPARTY_DATABASE_NAME,
    connectionLimit: envVars.THIRDPARTY_DATABASE_CONNECTION_LIMIT,
    reconnectionDelay: envVars.THIRDPARTY_DATABASE_RECONNECTION_DELAY * 1000,
    port: envVars.THIRDPARTY_DATABASE_PORT,
    waitForConnections: true,
    decimalNumbers: true,
  },
  users: {
    defaultSuperAdminUser: {
      email: envVars.DEFAULT_SUPER_ADMIN_EMAIL,
      password: envVars.DEFAULT_SUPER_ADMIN_PASSWORD,
    },
    defaultAdminUser: {
      email: envVars.DEFAULT_ADMIN_EMAIL,
      password: envVars.DEFAULT_ADMIN_PASSWORD,
    },
  },
  mongoose: {
    url: `mongodb://${envVars.DB_USERNAME}:${envVars.DB_PASSWORD}@${envVars.DB_HOST}:${
      envVars.DB_PORT
    }/${
      envVars.NODE_ENV === 'test' ? 'test' : `${envVars.DB_NAME}`
    }?authSource=admin&replicaSet=rs0&directConnection=true`,

    options: {
      useCreateIndex: true,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  jwt: {
    secret: envVars.JWT_SECRET,
    accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
    refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    resetPasswordExpirationMinutes: envVars.JWT_RESET_PASSWORD_EXPIRATION_MINUTES,
    verifyEmailExpirationMinutes: envVars.JWT_VERIFY_EMAIL_EXPIRATION_MINUTES,
    cookieOptions: {
      httpOnly: true,
      secure: envVars.NODE_ENV === 'production',
      signed: true,
    },
  },
  email: {
    smtp: {
      host: envVars.SMTP_HOST,
      port: envVars.SMTP_PORT,
      auth: {
        user: envVars.SMTP_USERNAME,
        pass: envVars.SMTP_PASSWORD,
      },
    },
    from: envVars.EMAIL_FROM,
  },
  otp: {
    length: 10,
    expiry: 10,
    digitsOnly: true,
  },
  clientUrl: envVars.CLIENT_URL,
  maxFileSize: envVars.MAX_FILE_SIZE,
  bodyLimit: envVars.BODY_SIZE_LIMIT,
  maxImageSize: envVars.MAX_IMAGE_SIZE,
  secretKey: envVars.SECRET_KEY,
  secretKeyThirdParty: envVars.SECRET_KEY_THIRD_PARTY,
  corsUrl: envVars.CORS_URL,
  minio: {
    endpoint: envVars.MINIO_ENDPOINT,
    port: envVars.MINIO_PORT,
    accessKey: envVars.MINIO_ACCESS_KEY,
    secretKey: envVars.MINIO_SECRET_KEY,
    useSSL: envVars.MINIO_USE_SSL,
    bucketName: envVars.MINIO_BUCKET,
  },
};

export default config;
