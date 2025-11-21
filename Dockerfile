FROM node:18-alpine AS base

WORKDIR /usr/src/app

COPY package.json yarn.lock tsconfig.json ecosystem.config.json ./

RUN yarn install --frozen-lockfile

COPY . .
COPY .env ./

RUN yarn compile

# Development Stage
FROM base AS dev

EXPOSE 3000

CMD ["yarn", "dev"]

# Production Stage
FROM base AS prod

ENV NODE_ENV=production

WORKDIR /usr/src/app

COPY package.json yarn.lock ecosystem.config.json ./

  
RUN yarn install --production --pure-lockfile

COPY --from=base /usr/src/app/dist ./dist
COPY .env ./

EXPOSE 3030

CMD ["yarn", "start"]
