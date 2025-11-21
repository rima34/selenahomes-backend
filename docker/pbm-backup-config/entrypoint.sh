#!/bin/bash

echo export $(env | grep -E 'PBM_MONGODB_URI=' | sed 's/=\(.*\)/="\1"/') > /etc/default/pbm-cron

pbm config --file /config/percona-config.yaml.template

chown -R mongodb /backups

crond

exec su -s /bin/bash mongodb -c "pbm-agent"
