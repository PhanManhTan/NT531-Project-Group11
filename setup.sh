#!/bin/bash

APP_NS="demo"
OBS_NS="lgtm"

# Tạo namespace
kubectl create ns $APP_NS --dry-run=client -o yaml | kubectl apply -f -
kubectl create ns $OBS_NS --dry-run=client -o yaml | kubectl apply -f -

# Update repo
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo add grafana https://grafana.github.io/helm-charts
helm repo update

echo "--- Đang cài đặt các Backend (Loki, Tempo, Mimir) ---"
helm upgrade --install loki grafana/loki -n $OBS_NS -f values/loki.yaml
helm upgrade --install tempo grafana/tempo -n $OBS_NS -f values/tempo.yaml
helm upgrade --install mimir grafana/mimir-distributed -n $OBS_NS -f values/mimir.yaml

# Đợi các thành phần quan trọng sẵn sàng trước khi cài Grafana và Demo
echo "--- Đang chờ các Backend sẵn sàng (Max 5 phút) ---"
kubectl wait --namespace $OBS_NS \
  --for=condition=ready pod \
  -l app.kubernetes.io/name=tempo \
  --timeout=300s

# Cài đặt Grafana
echo "--- Đang cài đặt Grafana ---"
helm upgrade --install grafana grafana/grafana -n $OBS_NS -f values/grafana.yaml

# Cuối cùng mới cài Demo
echo "--- Đang cài đặt OTEL Demo ---"
helm upgrade --install otel-demo open-telemetry/opentelemetry-demo -n $APP_NS -f values/otel-demo.yaml

echo "--- Hoàn tất! Kiểm tra trạng thái bằng lệnh: kubectl get pods -n $OBS_NS ---"
