FROM percona/percona-backup-mongodb:2.5.0

USER root

RUN microdnf install -y cronie gettext && \
 microdnf clean all

COPY ./pbm-backup-config/pbm-backup /etc/cron.d/pbm-backup

COPY ./pbm-backup-config/percona-config.yaml.template /config/percona-config.yaml.template

RUN envsubst < /config/percona-config.yaml.template > /config/percona-config.yaml

RUN chmod 644 /config/percona-config.yaml

RUN touch /var/log/pbm-cleanup.log && \
    touch /var/log/pbm-backup.log && \
    touch /etc/default/pbm-cron && \
    chown mongodb /var/log/pbm-cleanup.log /var/log/pbm-backup.log && \
    chmod 0644 /var/log/pbm-cleanup.log /var/log/pbm-backup.log


RUN chmod 644 /etc/cron.d/pbm-backup /etc/default/pbm-cron && \
    crontab /etc/cron.d/pbm-backup

COPY ./pbm-backup-config/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh
RUN mkdir -p /backups && chown -R mongodb /backups

CMD ["/usr/local/bin/entrypoint.sh"]
