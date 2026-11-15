// Auth API Service for RYPP Backend (All Endpoints)
// 1. POST /api/v1/auth/login
// 2. POST /api/v1/auth/register
// 3. GET  /api/v1/auth/me
// 4. POST /api/v1/auth/refresh
// 5. POST /api/v1/auth/logout
// 6. POST /api/v1/auth/forgot-password
// 7. POST /api/v1/auth/reset-password
// 8. PUT  /api/v1/auth/me (Update profile)
// 9. POST /api/v1/auth/change-password
// 10. POST /api/v1/auth/send-otp
// 11. POST /api/v1/auth/verify-otp

import {
  apiClient,
  clearStoredToken,
  getStoredRefreshToken,
  getStoredToken,
  setStoredRefreshToken,
  setStoredToken,
  ApiError,
} from "./client";
import type {
  AuthResponse,
  ChangePasswordRequest,
  GenericMessageResponse,
  LoginCredentials,
  RegisterData,
  ResetPasswordRequest,
  UpdateProfileRequest,
  UserProfile,
  VerifyResetOtpRequest,
} from "./types";

export const authApi = {
  /**
   * API 1: Authenticate user with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const payload = {
      username: credentials.email,
      email: credentials.email,
      password: credentials.password,
    };

    const candidatePaths = [
      "api/v1/auth/login",
      "auth/login",
      "api/v1/auth/token",
      "auth/token",
      "token",
    ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      try {
        const res = await apiClient<AuthResponse>(path, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        if (res && (res.access_token || (res as any).token)) {
          const token = res.access_token || (res as any).token;
          setStoredToken(token);
          if (res.refresh_token) {
            setStoredRefreshToken(res.refresh_token);
          }
          return {
            ...res,
            access_token: token,
          };
        }
        return res;
      } catch (err: any) {
        lastError = err;

        // If FastAPI expects application/x-www-form-urlencoded (OAuth2 standard)
        if (err.status === 422 || err.status === 415) {
          try {
            const formBody = new URLSearchParams();
            formBody.append("username", credentials.email);
            formBody.append("password", credentials.password);

            const formRes = await apiClient<AuthResponse>(path, {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
              },
              body: formBody.toString(),
            });

            if (formRes && (formRes.access_token || (formRes as any).token)) {
              const token = formRes.access_token || (formRes as any).token;
              setStoredToken(token);
              if (formRes.refresh_token) {
                setStoredRefreshToken(formRes.refresh_token);
              }
              return {
                ...formRes,
                access_token: token,
              };
            }
            return formRes;
          } catch (formErr) {
            lastError = formErr;
          }
        }

        if (err.status !== 404 && err.status !== 0) {
          throw err;
        }
      }
    }

    throw lastError || new ApiError("Failed to login on all auth endpoints", 500);
  },

  /**
   * API 2: Register a new user account
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const candidatePaths = [
      "api/v1/auth/register",
      "auth/register",
      "api/v1/auth/signup",
      "auth/signup",
    ];

    const payloadVariants = [
      { name: data.name, email: data.email, password: data.password, phone: data.phone },
      { full_name: data.name, email: data.email, password: data.password, mobile: data.phone },
      { name: data.name, username: data.email, email: data.email, password: data.password, phone: data.phone },
      { email: data.email, password: data.password, phone: data.phone },
    ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      for (const payload of payloadVariants) {
        try {
          const res = await apiClient<AuthResponse>(path, {
            method: "POST",
            body: JSON.stringify(payload),
          });

          if (res) {
            const token = res.access_token || (res as any).token || (res as any).data?.access_token;
            if (token) {
              setStoredToken(token);
              if (res.refresh_token) {
                setStoredRefreshToken(res.refresh_token);
              }
              return {
                ...res,
                access_token: token,
              };
            }
            return {
              ...res,
              requires_verification: true,
              email: data.email,
              phone: data.phone,
            };
          }
        } catch (err: any) {
          lastError = err;
          if (err.status !== 404 && err.status !== 422 && err.status !== 405 && err.status !== 0) {
            throw err;
          }
        }
      }
    }

    throw lastError || new ApiError("Failed to register on all auth endpoints", 500);
  },

  /**
   * API 3: Fetch current authenticated user's profile
   */
  async getMe(): Promise<UserProfile> {
    const candidatePaths = [
      "api/v1/auth/me",
      "auth/me",
      "api/v1/users/me",
      "users/me",
    ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      try {
        const profile = await apiClient<UserProfile>(path, {
          method: "GET",
        });
        if (profile) return profile;
      } catch (err: any) {
        lastError = err;
        if (err.status !== 404 && err.status !== 0) {
          throw err;
        }
      }
    }

    throw lastError || new ApiError("Failed to retrieve profile on me endpoints", 500);
  },

  /**
   * API 4: Refresh Access Token
   * Endpoint: POST /api/v1/auth/refresh
   */
  async refreshToken(customRefreshToken?: string): Promise<AuthResponse> {
    const token = customRefreshToken || getStoredRefreshToken() || getStoredToken();
    const candidatePaths = [
      "api/v1/auth/refresh",
      "auth/refresh",
      "api/v1/auth/refresh-token",
      "auth/refresh-token",
    ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      try {
        const res = await apiClient<AuthResponse>(path, {
          method: "POST",
          body: JSON.stringify({ refresh_token: token }),
        });

        if (res && (res.access_token || (res as any).token)) {
          const newToken = res.access_token || (res as any).token;
          setStoredToken(newToken);
          if (res.refresh_token) {
            setStoredRefreshToken(res.refresh_token);
          }
          return { ...res, access_token: newToken };
        }
        return res;
      } catch (err: any) {
        lastError = err;
        if (err.status !== 404 && err.status !== 0) {
          throw err;
        }
      }
    }

    throw lastError || new ApiError("Failed to refresh token", 500);
  },

  /**
   * API 5: Server-side Logout
   * Endpoint: POST /api/v1/auth/logout
   */
  async logoutServer(): Promise<GenericMessageResponse> {
    const candidatePaths = ["api/v1/auth/logout", "auth/logout"];
    let result: GenericMessageResponse = { message: "Logged out locally" };

    for (const path of candidatePaths) {
      try {
        result = await apiClient<GenericMessageResponse>(path, {
          method: "POST",
        });
        break;
      } catch {
        // Continue and clear locally anyway
      }
    }

    clearStoredToken();
    return result;
  },

  /**
   * API 6: Forgot Password Request
   * Endpoint: POST /api/v1/auth/forgot-password
   */
  async forgotPassword(email: string): Promise<GenericMessageResponse> {
    return apiClient<GenericMessageResponse>("api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  /**
   * API 6b: Verify the password reset OTP
   * Endpoint: POST /api/v1/auth/verify-reset-otp
   */
  async verifyResetOtp(data: VerifyResetOtpRequest): Promise<GenericMessageResponse> {
    return apiClient<GenericMessageResponse>("api/v1/auth/verify-reset-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * API 7: Set a new password (after the reset OTP has been verified)
   * Endpoint: POST /api/v1/auth/reset-password
   */
  async resetPassword(data: ResetPasswordRequest): Promise<GenericMessageResponse> {
    return apiClient<GenericMessageResponse>("api/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  /**
   * API 8: Update User Profile
   * Endpoint: PUT /api/v1/auth/me or PATCH /api/v1/auth/me
   */
  async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
    const candidatePaths = [
      "api/v1/auth/me",
      "auth/me",
      "api/v1/users/me",
      "users/me",
    ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      try {
        return await apiClient<UserProfile>(path, {
          method: "PUT",
          body: JSON.stringify(data),
        });
      } catch (err: any) {
        if (err.status === 405) {
          // If PUT not allowed, try PATCH
          try {
            return await apiClient<UserProfile>(path, {
              method: "PATCH",
              body: JSON.stringify(data),
            });
          } catch (patchErr) {
            lastError = patchErr;
          }
        } else {
          lastError = err;
        }

        if (err.status !== 404 && err.status !== 0) {
          throw err;
        }
      }
    }

    throw lastError || new ApiError("Failed to update profile", 500);
  },

  /**
   * API 9: Change Password (Authenticated)
   * Endpoint: POST /api/v1/auth/change-password
   */
  async changePassword(data: ChangePasswordRequest): Promise<GenericMessageResponse> {
    return apiClient<GenericMessageResponse>("api/v1/users/change-password", {
      method: "PUT",
      body: JSON.stringify({
        old_password: data.current_password,
        new_password: data.new_password,
      }),
    });
  },

  /**
   * API 10: Send OTP to Mobile Number or Email (Gmail, etc.)
   * Endpoint: POST /api/v1/auth/send-otp
   */
  async sendOtp(
    target: string | { phone?: string; email?: string; identifier?: string; type?: "email" | "phone" | "mobile" },
    typeOverride?: "email" | "phone" | "mobile"
  ): Promise<GenericMessageResponse> {
    let email: string | undefined;
    let phone: string | undefined;
    let identifier: string | undefined;

    if (typeof target === "string") {
      if (target.includes("@")) {
        email = target.trim();
        identifier = email;
      } else {
        phone = target.trim();
        identifier = phone;
      }
    } else {
      email = target.email?.trim();
      phone = target.phone?.trim();
      identifier = target.identifier?.trim() || email || phone;
    }

    const isEmail = typeOverride === "email" || (Boolean(email) && !phone) || (identifier ? identifier.includes("@") : false);

    const candidatePaths = isEmail
      ? [
          "api/v1/auth/send-otp",
          "auth/send-otp",
          "api/v1/auth/send-email-otp",
          "auth/send-email-otp",
          "api/v1/auth/otp/send",
          "auth/otp/send",
          "api/v1/auth/resend-otp",
          "auth/resend-otp",
        ]
      : [
          "api/v1/auth/send-otp",
          "auth/send-otp",
          "api/v1/auth/otp/send",
          "auth/otp/send",
          "api/v1/auth/resend-otp",
          "auth/resend-otp",
        ];

    // Payload variations to ensure compatibility with any FastAPI schema
    const payloadVariants: Record<string, any>[] = isEmail
      ? [
          { email: identifier || email },
          { identifier: identifier || email, type: "email" },
          { email: identifier || email, channel: "email" },
          { username: identifier || email },
        ]
      : [
          { phone: identifier || phone },
          { mobile: identifier || phone },
          { phone_number: identifier || phone },
          { identifier: identifier || phone, type: "mobile" },
          { phone: identifier || phone, channel: "sms" },
        ];

    let lastError: any = null;

    for (const path of candidatePaths) {
      for (const payload of payloadVariants) {
        try {
          const res = await apiClient<GenericMessageResponse>(path, {
            method: "POST",
            body: JSON.stringify(payload),
          });
          if (res) {
            return {
              message: res.message || `Verification OTP sent to ${identifier || (isEmail ? "your email" : "your phone")}`,
              success: true,
            };
          }
        } catch (err: any) {
          lastError = err;
          // If status is 422 (validation error on field name) or 404 (endpoint not found), try next variant
          if (err.status !== 404 && err.status !== 422 && err.status !== 405 && err.status !== 0) {
            throw err;
          }
        }
      }
    }

    throw lastError || new ApiError(`Failed to send OTP to ${identifier || "recipient"}`, 500);
  },

  /**
   * API 11: Verify OTP (Email or Mobile) & Authenticate
   * Endpoint: POST /api/v1/auth/verify-otp
   */
  async verifyOtp(
    target: string | { phone?: string; email?: string; identifier?: string; otp: string },
    otpParam?: string
  ): Promise<AuthResponse> {
    let email: string | undefined;
    let phone: string | undefined;
    let identifier: string | undefined;
    let otp = "";

    if (typeof target === "string") {
      otp = (otpParam || "").trim();
      if (target.includes("@")) {
        email = target.trim();
        identifier = email;
      } else {
        phone = target.trim();
        identifier = phone;
      }
    } else {
      otp = (target.otp || "").trim();
      email = target.email?.trim();
      phone = target.phone?.trim();
      identifier = target.identifier?.trim() || email || phone;
    }

    const isEmail = (Boolean(email) && !phone) || (identifier ? identifier.includes("@") : false);

    const candidatePaths = isEmail
      ? [
          "api/v1/auth/verify-otp",
          "auth/verify-otp",
          "api/v1/auth/verify-email",
          "auth/verify-email",
          "api/v1/auth/verify-email-otp",
          "auth/verify-email-otp",
          "api/v1/auth/email/verify",
          "auth/email/verify",
          "api/v1/auth/otp/verify",
          "auth/otp/verify",
          "api/v1/auth/verify",
          "auth/verify",
        ]
      : [
          "api/v1/auth/verify-otp",
          "auth/verify-otp",
          "api/v1/auth/verify-phone",
          "auth/verify-phone",
          "api/v1/auth/otp/verify",
          "auth/otp/verify",
          "api/v1/auth/verify",
          "auth/verify",
        ];

    // Payload variations for email or phone OTP verification schemas
    const payloadVariants: Record<string, any>[] = isEmail
      ? [
          { email: identifier || email, otp },
          { email: identifier || email, code: otp },
          { email: identifier || email, otp_code: otp },
          { identifier: identifier || email, otp },
          { token: otp, email: identifier || email },
          { otp, email: identifier || email },
        ]
      : [
          { phone: identifier || phone, otp },
          { mobile: identifier || phone, otp },
          { phone_number: identifier || phone, otp },
          { phone: identifier || phone, code: otp },
          { identifier: identifier || phone, otp },
          { otp, phone: identifier || phone },
        ];

    // If both email and phone are known, also try composite payloads
    if (email && phone) {
      payloadVariants.unshift(
        { email, phone, otp },
        { email, otp },
        { phone, otp }
      );
    }

    let lastError: any = null;

    for (const path of candidatePaths) {
      for (const payload of payloadVariants) {
        try {
          const res = await apiClient<AuthResponse>(path, {
            method: "POST",
            body: JSON.stringify(payload),
          });

          if (res) {
            const token = res.access_token || (res as any).token || (res as any).data?.access_token;
            if (token) {
              setStoredToken(token);
              if (res.refresh_token) {
                setStoredRefreshToken(res.refresh_token);
              }
              return {
                ...res,
                access_token: token,
              };
            }
            return res;
          }
        } catch (err: any) {
          lastError = err;
          if (err.status !== 404 && err.status !== 422 && err.status !== 405 && err.status !== 0) {
            throw err;
          }
        }
      }
    }

    throw lastError || new ApiError("Failed to verify OTP code. Please check the code and try again.", 400);
  },

  /**
   * Clear local session tokens
   */
  logout(): void {
    clearStoredToken();
  },

  /**
   * Check if token currently exists in storage
   */
  hasToken(): boolean {
    return Boolean(getStoredToken());
  },
};
