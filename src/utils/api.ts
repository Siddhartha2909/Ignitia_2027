import type {
  AuthUser,
  BackendRegistration,
  RegistrationSubmissionPayload,
} from '../types/registration';

const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') ||
  (import.meta.env.DEV
    ? '/api'
    : 'https://ignitia-2027-5tso.onrender.com/api');

export class ApiError extends Error {
  status: number;
  errors?: Array<{ field: string; message: string }>;

  constructor(
    message: string,
    status: number,
    errors?: Array<{ field: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
    ...init,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Unexpected response from IGNITIA server.',
  }));

  if (!response.ok || data?.success === false) {
    throw new ApiError(
      data?.message || 'Request failed. Please try again.',
      response.status,
      data?.errors
    );
  }

  return data as T;
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const data = await apiRequest<{ success: true; user: AuthUser }>('/auth/me');
    return data.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function loginAccount(
  email: string,
  password: string
): Promise<AuthUser> {
  const data = await apiRequest<{ success: true; user: AuthUser }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  return data.user;
}

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  college?: string;
}): Promise<AuthUser> {
  await apiRequest<{ success: true; user: AuthUser }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return loginAccount(input.email, input.password);
}

export async function logoutAccount(): Promise<void> {
  await apiRequest<{ success: true }>('/auth/logout', {
    method: 'POST',
  });
}

export async function createDemoRegistration(
  payload: RegistrationSubmissionPayload
): Promise<BackendRegistration> {
  const data = await apiRequest<{
    success: true;
    registration: BackendRegistration;
  }>('/registration', {
    method: 'POST',
    body: JSON.stringify({
      registrationType: payload.registrationType,
      itemId: payload.itemId,
      registrationCategory: payload.registrationCategory,
      participant: payload.participant,
      ...(payload.team
        ? {
            team: {
              teamName: payload.team.teamName,
              totalMembers: payload.team.totalMembers,
              additionalMembers: payload.team.additionalMembers,
            },
          }
        : {}),
    }),
  });

  return data.registration;
}

export interface CreateOrderResponse {
  success: true;
  keyId: string;
  order: {
    id: string;
    amount: number;
    currency: string;
    receipt: string;
  };
  registration: BackendRegistration;
}

export async function createRazorpayOrder(
  registrationId: string
): Promise<CreateOrderResponse> {
  return apiRequest<CreateOrderResponse>('/payment/create-order', {
    method: 'POST',
    body: JSON.stringify({ registrationId }),
  });
}

export interface VerifyPaymentResponse {
  success: true;
  status: 'SUCCESS';
  message: string;
  registration: BackendRegistration;
  payment: {
    orderId: string;
    paymentId: string;
    amount: number;
    currency: string;
    status: 'SUCCESS';
    mode: 'TEST';
    verifiedAt: string;
  };
}

export async function verifyRazorpayPayment(payload: {
  registrationId: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<VerifyPaymentResponse> {
  return apiRequest<VerifyPaymentResponse>('/payment/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function recordRazorpayFailure(payload: {
  registrationId: string;
  razorpay_order_id?: string;
  reason?: string;
  code?: string;
  description?: string;
}): Promise<{
  success: true;
  status: 'FAILED';
  message: string;
  registration: BackendRegistration;
}> {
  return apiRequest('/payment/failure', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
