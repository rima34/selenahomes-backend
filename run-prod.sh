#!/bin/bash
set -e

if [[ "$1" == "start" ]]; then
    if [[ -n "$2" ]]; then
        docker stop "$2" && docker rm "$2"
        docker compose --env-file ./.env -f docker/docker-compose.prod.yml up "$2" -d --build --force-recreate "$2"
    else
        docker compose --env-file ./.env -f docker/docker-compose.prod.yml down
        docker compose --env-file ./.env -f docker/docker-compose.prod.yml up -d --build --force-recreate
    fi

elif [[ "$1" == "destroy" ]]; then
    docker compose --env-file ./.env -f docker/docker-compose.prod.yml down
else
    echo "Usage: $0 [start|destroy|start-ci|destroy-ci] [service-name]"
    exit 1
fi
