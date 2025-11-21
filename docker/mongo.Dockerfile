FROM mongo:7.0.9

COPY  ./mongo-config/mongo-keys/mongo-keyfile  /etc/mongo-keyfile 
RUN chmod 400 /etc/mongo-keyfile 
RUN chown mongodb:mongodb /etc/mongo-keyfile 
COPY ./mongo-config/init-script.sh /docker-entrypoint-initdb.d/init.sh
