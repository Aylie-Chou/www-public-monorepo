ARG NODE_VERSION=26.15.1

FROM node:${NODE_VERSION}

RUN npm install --global corepack@0.37.0 && corepack enable

ENV APP_DIR=/app
# The standalone build context does not include the monorepo's .yarnrc.yml.
ENV YARN_NODE_LINKER=node-modules

WORKDIR $APP_DIR

COPY . $APP_DIR

# Adapt the copied monorepo lockfile to this standalone package.
RUN yarn install --no-immutable

RUN yarn build

ENV NODE_ENV=production

ENV NODE_OPTIONS="--network-family-autoselection-attempt-timeout=30000"

CMD ["yarn", "start"]
