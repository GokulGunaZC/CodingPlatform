FROM eclipse-temurin:21-jdk-alpine

RUN adduser -D -H -s /sbin/nologin -u 1001 runner

WORKDIR /sandbox
COPY run.sh /usr/local/bin/run.sh
RUN chmod +x /usr/local/bin/run.sh

USER runner

ENTRYPOINT ["/usr/local/bin/run.sh"]
