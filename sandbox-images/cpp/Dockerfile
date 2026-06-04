FROM gcc:13

RUN useradd --no-create-home --uid 1000 --shell /usr/sbin/nologin runner

WORKDIR /sandbox
COPY run.sh /usr/local/bin/run.sh
RUN chmod +x /usr/local/bin/run.sh

USER runner

ENTRYPOINT ["/usr/local/bin/run.sh"]
