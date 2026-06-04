# sandbox-images/python — minimal hardened Python runner
FROM python:3.12-slim

# Non-root, no shell access by default.
RUN useradd --no-create-home --uid 1000 --shell /usr/sbin/nologin runner

WORKDIR /sandbox
COPY run.sh /usr/local/bin/run.sh
RUN chmod +x /usr/local/bin/run.sh

USER runner

ENTRYPOINT ["/usr/local/bin/run.sh"]
