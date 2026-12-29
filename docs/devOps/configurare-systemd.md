# Configurare systemd

Creează pe server fișierul `/etc/systemd/system/subiecte-matematica.service`.
Înlocuiește `deploy-user` cu utilizatorul neprivilegiat care rulează aplicația
și verifică să fie instalat Node.js la `/usr/bin/node`.

```ini
[Unit]
Description=Subiecte Matematica
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=deploy-user
Group=deploy-user
WorkingDirectory=/opt/subiecte-matematica/current
EnvironmentFile=/opt/subiecte-matematica/current/.env
ExecStart=/usr/bin/node /opt/subiecte-matematica/current/dist/server.js
Restart=on-failure
RestartSec=5
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=/opt/subiecte-matematica/shared/logs
SyslogIdentifier=subiecte-matematica

[Install]
WantedBy=multi-user.target
```

După crearea fișierului, rulează `sudo systemctl daemon-reload` și
`sudo systemctl enable subiecte-matematica`. Nu porni serviciul înainte ca
primul release să fie instalat; workflow-ul îl pornește prin `restart`.
Utilizatorii de deploy și ai serviciului trebuie să poată accesa directoarele
și fișierul `.env` descrise în [readme.md](../../readme.md).
