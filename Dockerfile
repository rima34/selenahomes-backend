FROM node:18-alpine AS base

WORKDIR /usr/src/app

COPY package.json yarn.lock tsconfig.json ecosystem.config.json ./

RUN yarn install --frozen-lockfile

COPY . .

RUN yarn compile

FROM base AS dev

EXPOSE 3000

CMD ["yarn", "dev"]

FROM base AS prod

ENV NODE_ENV=production

WORKDIR /usr/src/app

COPY package.json yarn.lock ecosystem.config.json ./

RUN yarn install --production --pure-lockfile

COPY --from=base /usr/src/app/dist ./dist

EXPOSE 3030

CMD ["yarn", "start"]
