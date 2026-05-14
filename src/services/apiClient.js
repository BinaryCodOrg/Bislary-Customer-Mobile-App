import { create } from 'axios';

export const apiClient = create({
  baseURL: 'https://mock.water-loyalty.local/api',
  timeout: 6000,
});

export function mockDelay(payload, delay = 500) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(payload), delay);
  });
}
