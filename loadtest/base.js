// kb2-red-baseline.js
import http from 'k6/http';
import { sleep, check } from 'k6';

const TARGET_URL = __ENV.URL;

export const options = {
  stages: [
    { duration: '2m', target: 50  },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '1m', target: 0   },
  ],
  thresholds: {
    http_req_duration: ['p(99)<500'],
    http_req_failed:   ['rate<0.01'],
  },
};

export default function () {
  const res = http.get(`${TARGET_URL}`);
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}
