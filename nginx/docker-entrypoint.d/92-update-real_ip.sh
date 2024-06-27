#!/bin/sh
# vim:sw=2:ts=2:sts=2:et

set -eu

LC_ALL=C
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

SET_REAL_IP_FROM=""

# split comma separated IP addresses into multiple `set_real_ip xxx;` lines
SET_REAL_IP_FROM="$(echo "${SET_REAL_IP_FROM}" | awk -F, '{for(i=1; i<=NF; i++) printf "set_real_ip_from "$i";\\n"}')"

sed -i.bak -r 's#SET_REAL_IP_FROM#'"${SET_REAL_IP_FROM}"'#' /etc/nginx/security/proxy.conf

#!THIS WILL NOT WORK NEED TO MAKE SERVICE DEPLOYMENT FOR CF
#####################
# Resolve DNS name to IP addresses
#if nslookup cloudflared.redoxforge-webservices-main.svc.cluster.local > /dev/null 2>&1; then
#  SET_REAL_IP_FROM=$(nslookup cloudflared.redoxforge-webservices-main.svc.cluster.local | grep Address | grep -v "#" | awk '{print $2}' | tr '\n' ',' | sed 's/,$//')
#else
#  echo "Failed to resolve DNS for cloudflared.redoxforge-webservices-main.svc.cluster.local"
#  exit 1
#fi

# Check if SET_REAL_IP_FROM is not empty
#if [ -z "$SET_REAL_IP_FROM" ]; then
#  echo "SET_REAL_IP_FROM is empty, exiting."
#  exit 1
#fi

# Split comma separated IP addresses into multiple `set_real_ip xxx;` lines
#SET_REAL_IP_FROM="$(echo "${SET_REAL_IP_FROM}" | awk -F, '{for(i=1; i<=NF; i++) printf "set_real_ip_from "$i";\\n"}')"

# Update the Nginx configuration
#sed -i.bak -r 's#SET_REAL_IP_FROM#'"${SET_REAL_IP_FROM}"'#' /etc/nginx/includes/proxy_backend.conf

#exec "$@"