FROM node:18-alpine AS base
WORKDIR /usr/src/app
RUN npm install -g @nestjs/cli

FROM base AS dependencies
COPY package*.json ./
RUN npm install --only=production

FROM base AS build
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine AS production
ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}
WORKDIR /usr/src/app
COPY --from=dependencies /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist
COPY package.json .

COPY --from=build /usr/src/app/src/i18n ./dist/i18n

EXPOSE 3002
CMD ["node", "dist/main"]