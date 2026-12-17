FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends clamav clamav-daemon clamav-freshclam python3 ca-certificates && rm -rf /var/lib/apt/lists/*
RUN freshclam --stdout
COPY clamd.conf /etc/chimwemwe-clamd.conf
COPY server.py /app/server.py
EXPOSE 8080
CMD ["python3", "/app/server.py"]
