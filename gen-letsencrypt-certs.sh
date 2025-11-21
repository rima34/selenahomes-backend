#!/bin/bash

# CD into the script directory assuming it's in the same directory as the .env and docker compose files
cd "$(dirname "$0")"

if ! docker compose version > /dev/null 2>&1; then
  echo 'Error: docker compose is not installed.' >&2
  exit 1
fi

# LOAD ENV vars
if [ -f .env ]; then
    echo "Loading env vars"
    source .env
else
    echo ".env file not found!"
    exit 1
fi

default_domains="frontend-domaine,backend-domaine"

loaded_domains=${LENCR_DOMAINS:-default_domains}

# Split the domain names string
IFS=',' read -r -a domain_names <<< "$loaded_domains"

rsa_key_size=${LENCR_KEY_SIZE:-4096}
data_path=${LENCR_DATA_PATH:-"./certbot"}
email=${LENCR_EMAIL:-"ala.hamadi@algorleap.com"} # Adding a valid address is strongly recommended
staging=${LENCR_STAGING:-0} # Set to 1 if you're testing your setup to avoid hitting request limits
cron_line=${LENCR_CRON_LINE:-"1 1 1 */2 * /home/ubuntu/selenahomes-backend/gen-letsencrypt-certs.sh >> /home/ubuntu/selenahomes-backend/letsencrypt-certs-cron.log 2>&1"} # Define the cron job line

# Check if the cron job already exists
sudo crontab -l | grep -qF "$cron_line"

# If the cron job does not exist, add it
if [ $? -ne 0 ]; then
    # Add the cron job
    (sudo crontab -l; echo "$cron_line") | sudo crontab -
    echo "Cron job added."
else
    echo "Cron job already exists."
fi

Invalid_paths=("/" "$HOME" "$(eval echo ~$USER)" "$(eval echo ~)" "$(pwd)")

if [ -n "$data_path" ]; then
  for path in "${Invalid_paths[@]}"; do
    if [ "$data_path" == "$path" ]; then
      echo "Error: Invalid or unsafe path specified." >&2
      exit 1
    fi
  done
  sudo rm -rf "$data_path"/*
else
  echo "Error: data_path is not specified." >&2
  exit 1
fi

for domains in "${domain_names[@]}"; do
 if [ ! -e "$data_path/conf/options-ssl-nginx.conf" ] || [ ! -e "$data_path/conf/ssl-dhparams.pem" ]; then
    echo "### Downloading recommended TLS parameters ..."
    mkdir -p "$data_path/conf"
    curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot-nginx/certbot_nginx/_internal/tls_configs/options-ssl-nginx.conf > "$data_path/conf/options-ssl-nginx.conf"
    curl -s https://raw.githubusercontent.com/certbot/certbot/master/certbot/certbot/ssl-dhparams.pem > "$data_path/conf/ssl-dhparams.pem"
    echo
  fi

  echo "### Creating dummy certificate for $domains ..."
  path="/etc/letsencrypt/live/$domains"
  mkdir -p "$data_path/conf/live/$domains"
  docker compose --env-file ./.env -f docker/docker-compose.prod.yml -f docker/docker-compose.certbot.yml run --rm --entrypoint "\
    openssl req -x509 -nodes -newkey rsa:$rsa_key_size -days 1\
      -keyout '$path/privkey.pem' \
      -out '$path/fullchain.pem' \
      -subj '/CN=localhost'" certbot
  echo
done

  echo "### Starting nginx ..."
  docker compose --env-file ./.env -f docker/docker-compose.prod.yml -f docker/docker-compose.certbot.yml  up --force-recreate -d nginx
  echo

#Geneate certificates for each service
for domains in "${domain_names[@]}"; do

  echo "### Deleting dummy certificate for $domains ..."
  docker compose  --env-file ./.env -f docker/docker-compose.prod.yml -f docker/docker-compose.certbot.yml run --rm --entrypoint "\
    rm -Rf /etc/letsencrypt/live/$domains && \
    rm -Rf /etc/letsencrypt/archive/$domains && \
    rm -Rf /etc/letsencrypt/renewal/$domains.conf" certbot
  echo

  echo "### Requesting Let's Encrypt certificate for $domains ..."
  
  #Join $domains to -d args
  domain_args=""
  for domain in "${domains[@]}"; do
    domain_args=" $domain_args -d $domain"
  done

  # Select appropriate email arg
  case "$email" in
    "") email_arg="--register-unsafely-without-email" ;;
    *) email_arg="--email $email" ;;
  esac

  # Enable staging mode if needed
  if [ $staging != "0" ]; then staging_arg="--staging"; fi

  docker compose  --env-file ./.env -f docker/docker-compose.prod.yml -f docker/docker-compose.certbot.yml run --rm --entrypoint "\
    certbot certonly -v --cert-name $domains --webroot -w /var/www/certbot \
      $staging_arg \
      $email_arg \
      $domain_args \
      --rsa-key-size $rsa_key_size \
      --quiet \
      --agree-tos \
      --force-renewal" certbot
      # --quiet \ matansech to remove verbose mode 
  echo

  echo "### Reloading nginx ..."
  docker compose exec nginx nginx -s reload

done
