# Build context: this directory plus the monorepo's yarn.lock.
# deploy/deploy.sh and the root cloudbuild.yaml both copy it in.
FROM node:26.15.1 AS build

RUN npm install --global corepack@0.37.0 && corepack enable

WORKDIR /app

# The monorepo's .yarnrc.yml is not in the build context
ENV YARN_NODE_LINKER=node-modules

COPY package.json yarn.lock ./
# This standalone package must adapt the copied monorepo lockfile.
RUN yarn install --no-immutable

COPY tsconfig.json tsconfig.build.json ./
COPY src src
RUN yarn build && yarn workspaces focus --production

FROM node:26.15.1-slim

ENV NODE_ENV=production
WORKDIR /app

COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist

USER node

CMD ["node", "dist/index.js"]
