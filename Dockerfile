FROM nginx:1.27-alpine

ENV PORT=8080
ENV NGINX_ENVSUBST_FILTER="^PORT$"

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY ["线下导购与竞品走查汇报.html", "/usr/share/nginx/html/index.html"]
COPY presentation-assets/ /usr/share/nginx/html/presentation-assets/

EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
