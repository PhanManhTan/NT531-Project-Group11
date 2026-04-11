// kb5-spike-hpa.js
import http from 'k6/http';
import { sleep, check } from 'k6';

const TARGET_URL = __ENV.URL;

export const options = {
  stages: [
    { duration: '1m',  target: 50  },  // Baseline — hệ thống ổn định
    { duration: '10s', target: 600 },  // SPIKE đột ngột 2x breakpoint
    { duration: '3m',  target: 600 },  // Duy trì tải cao — HPA trigger ở đây
    { duration: '2m',  target: 50  },  // Recovery — HPA scale down
    { duration: '1m',  target: 0   },  // Cool-down
  ],
  thresholds: {
    http_req_duration: ['p(99)<10000'], // Lỏng vì spike intentional
    http_req_failed:   ['rate<0.50'],   // Chấp nhận 50% error khi spike
  },
};

export default function () {
  const res = http.get(`${TARGET_URL}`, { timeout: '15s' });
  check(res, {
    'status is 200': (r) => r.status === 200,
  });
  sleep(0.5);
}
