import { mockDelay } from './apiClient';
import { mockProfile } from '../utils/mockData';

export const authApi = {
  async requestOtp(phone) {
    return mockDelay({
      success: true,
      phone,
      message: 'OTP sent successfully.',
    });
  },
  async verifyOtp(phone, otp) {
    const isValid = otp.length === 4;

    return mockDelay({
      success: isValid,
      token: isValid ? 'mock-jwt-token' : '',
      refreshToken: isValid ? 'mock-refresh-token' : '',
      profile: mockProfile,
      phone,
    });
  },
  async logout() {
    return mockDelay({ success: true });
  },
};
