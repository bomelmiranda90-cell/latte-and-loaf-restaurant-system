FROM node:22-alpine AS domain
WORKDIR /app
ARG SERVICE
COPY microservices/common.mjs ./microservices/common.mjs
COPY microservices/${SERVICE}.mjs ./microservices/service.mjs
USER node
CMD ["node","microservices/service.mjs"]

FROM node:22-alpine AS web
WORKDIR /app
COPY microservices/static.mjs ./microservices/static.mjs
COPY ["Kiosk", "./Kiosk"]
COPY ["Cashier POS", "./Cashier POS"]
COPY ["Kitchen View", "./Kitchen View"]
COPY ["Customer Order View", "./Customer Order View"]
COPY ["shared", "./shared"]
USER node
CMD ["node","microservices/static.mjs"]
