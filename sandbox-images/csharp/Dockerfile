FROM mcr.microsoft.com/dotnet/sdk:8.0

RUN useradd --create-home --uid 1000 --shell /usr/sbin/nologin runner

# Pre-create a project template + restored dependencies inside the image
# so user submissions only need a "dotnet run --no-restore".
WORKDIR /home/runner/template
RUN dotnet new console -n app -o . --force \
    && dotnet restore \
    && dotnet build -c Release --no-restore \
    && rm -f Program.cs \
    && chown -R runner:runner /home/runner

WORKDIR /home/runner/work
COPY run.sh /usr/local/bin/run.sh
RUN chmod +x /usr/local/bin/run.sh && chown -R runner:runner /home/runner/work

USER runner
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1
ENV DOTNET_NOLOGO=1
ENV DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1

ENTRYPOINT ["/usr/local/bin/run.sh"]
