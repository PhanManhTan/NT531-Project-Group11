// kb4-v2.js
import http from 'k6/http';
import { check } from 'k6';

const TARGET_URL = __ENV.URL;

export const options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '2m', target: 300 },
    { duration: '2m', target: 500 },
    { duration: '2m', target: 700 },
    { duration: '2m', target: 0   },
  ],
  thresholds: {
    http_req_duration: ['p(99)<2000'],
    http_req_failed:   ['rate<0.05'],
  },
};

export default function () {
  const res = http.get(`${TARGET_URL}`, { timeout: '10s' });
  check(res, {
    'status 200':       (r) => r.status === 200,
    'duration < 500ms': (r) => r.timings.duration < 500,
  });
}
