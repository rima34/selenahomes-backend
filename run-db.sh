#!/bin/bash
set -e # Exit on error

if [[ "$#" -lt 1 ]]; then
    echo "Usage: $0 [start|destroy] [service-name] [env-file]"
    exit 1
fi

ACTION="$1"
SERVICE_NAME=""
ENV_FILE=".env" # Default to .env if not provided

# Check number of arguments and deduce which type of argument was provided
if [[ "$#" -eq 2 ]]; then
    if [[ "$2" == .env.* ]]; then
        ENV_FILE="$2"
    else
        SERVICE_NAME="$2"
    fi
elif [[ "$#" -eq 3 ]]; then
    SERVICE_NAME="$2"
    ENV_FILE="$3"
fi

# Check if the environment file exists
if [[ ! -f "$ENV_FILE" ]]; then
    echo "Environment file '$ENV_FILE' not found!"
    exit 1
fi

if [[ "$ACTION" == "start" ]]; then
    if [[ -n "$SERVICE_NAME" ]]; then
        docker stop "$SERVICE_NAME" && docker rm "$SERVICE_NAME"
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.db.yml up "$SERVICE_NAME" -d --build --force-recreate "$SERVICE_NAME"
    else
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.db.yml down
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.db.yml up -d --build --force-recreate
    fi

elif [[ "$ACTION" == "start-ci" ]]; then
    if [[ -n "$SERVICE_NAME" ]]; then
        docker stop "$SERVICE_NAME" && docker rm "$SERVICE_NAME"
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.ci.yml up "$SERVICE_NAME" -d --build --force-recreate "$SERVICE_NAME"
    else
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.ci.yml down
        docker compose --env-file "$ENV_FILE" -f docker/docker-compose.ci.yml up -d --build --force-recreate
    fi

elif [[ "$ACTION" == "destroy" ]]; then
    docker compose --env-file "$ENV_FILE" -f docker/docker-compose.db.yml down
else
    echo "Usage: $0 [start|start-ci|destroy] [service-name] [env-file]"
    exit 1
fi
