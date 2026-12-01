# Signup Feature - Create Account Implementation

## Overview
A complete account creation flow has been implemented for the Victory Bible Store with the following capabilities:

### Features Implemented

#### 1. **Backend API Enhancements**
- **Updated Database Schema** (`api/prisma/schema.prisma`):
  - Added `firstName` and `lastName` fields to the `Customer` model (replacing generic `name`)
  - Added `email` field to the `Customer` model
  - Added `firstName`, `lastName`, and `email` fields to `CustomerOtp` model to store registration data

- **Database Migrations**:
  - `20261201150531_add_first_name_last_name_to_customer` - Added firstName and lastName to Customer
  - `20261201150622_add_registration_fields_to_otp` - Added registration fields to OTP

- **Updated DTOs** (`api/src/customer/customer.dto.ts`):
  - `CustomerOtpRequestDto` - Accepts optional firstName, lastName, email for registration
  - `CustomerOtpVerifyDto` - Accepts optional firstName, lastName, email for verification
  - `CustomerRegistrationDto` - New dedicated registration DTO

- **Updated Service** (`api/src/customer/customer.service.ts`):
  - `requestOtp()` - Now accepts and stores firstName, lastName, email
  - `verifyOtp()` - Now accepts firstName, lastName, email and stores them on customer creation

- **Updated Controller** (`api/src/customer/customer.controller.ts`):
  - `/customer/otp` - Now passes registration data to service
  - `/customer/otp/verify` - Now passes registration data to service
  - `/customer/me` - Now returns firstName, lastName, email in response

- **Updated Guard** (`api/src/customer/customer.guard.ts`):
  - `CustomerRequest` type now includes firstName, lastName, email fields
  - Updated customer select query to include new fields

#### 2. **Frontend Components**

- **New Signup Page** (`app/signup/page.tsx`):
  - Dedicated page for account creation at `/signup`
  - Proper metadata and SEO

- **New Signup Form Component** (`components/signup-form.tsx`):
  - **Form Fields**:
    - First Name (required)
    - Last Name (required)
    - Email (required)
    - Phone Number (required)
    - Password (minimum 12 characters, required)
    - Confirm Password (required)

  - **Features**:
    - Form validation with user-friendly error messages
    - Two-step registration:
      1. Submit form → Send OTP to phone
      2. Enter 6-digit OTP code → Verify and create account
    - OTP countdown timer (shows time remaining)
    - Ability to resend code
    - Ability to change details if needed
    - Auto-redirect to account page on successful registration
    - Success message with 2-second delay before redirect

  - **API Integration**:
    - Uses `/customer/otp` endpoint to request verification code
    - Uses `/customer/otp/verify` endpoint to verify code and create account
    - Proper error handling and user feedback

#### 3. **Updated Existing Components**

- **Customer Account Component** (`components/customer-account.tsx`):
  - Updated to display customer's firstName and lastName instead of phone in greeting
  - Shows email if available
  - Maintains backward compatibility with existing login flow

### API Endpoints

#### POST `/api/v1/customer/otp`
**Request Body**:
```json
{
  "phone": "9876543210",
  "purpose": "register",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com"
}
```

**Response**:
```json
{
  "challenge": "uuid-string",
  "expiresAt": "2026-12-01T20:45:00.000Z"
}
```

#### POST `/api/v1/customer/otp/verify`
**Request Body**:
```json
{
  "challenge": "uuid-string",
  "code": "123456",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com"
}
```

**Response**:
```json
{
  "status": "ok"
}
```
Sets `victory_customer_session` cookie with JWT token.

#### GET `/api/v1/customer/me`
**Response**:
```json
{
  "phone": "+919876543210",
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com"
}
```

### User Flow

1. User navigates to `/signup`
2. Enters: First Name, Last Name, Email, Phone, Password (min 12 chars), Confirm Password
3. Clicks "Send verification code"
4. API sends SMS OTP to phone number
5. User enters 6-digit code
6. API verifies code and creates account with all information
7. User is logged in and redirected to `/account`
8. Account page displays user's name and email

### Security Features

- **Password Requirements**: Minimum 12 characters, up to 128 characters (UTF-8 up to 72 bytes)
- **Phone Validation**: Supports Indian numbers (auto-formats +91 prefix) and international formats
- **OTP Security**: 
  - 6-digit one-time password
  - 5-minute expiration
  - Maximum 5 attempts
  - 1-minute cooldown between requests
- **Rate Limiting**: 
  - OTP request: 5 requests per 60 seconds
  - OTP verify: 10 requests per 60 seconds
- **Session Management**: JWT token with 8-hour expiration

### Environment Notes

**For Production**:
- Configure Twilio SMS service with environment variables:
  - `TWILIO_ACCOUNT_SID`
  - `TWILIO_AUTH_TOKEN`
  - `TWILIO_MESSAGING_SERVICE_SID`

**For Development/Testing**:
- SMS service not configured - API will return 503 error
- For testing, you can mock the SMS sending or directly verify OTP in database

### Files Modified

1. `api/prisma/schema.prisma` - Database schema updates
2. `api/src/customer/customer.dto.ts` - DTO updates
3. `api/src/customer/customer.service.ts` - Service logic
4. `api/src/customer/customer.controller.ts` - Controller endpoints
5. `api/src/customer/customer.guard.ts` - Type definitions
6. `components/customer-account.tsx` - Display updates
7. `components/signup-form.tsx` - New component (created)
8. `app/signup/page.tsx` - New page (created)

### Next Steps

1. **Configure SMS Service**: Set up Twilio account and add credentials to `.env`
2. **Add Email Verification**: Optionally add email verification step
3. **Profile Management**: Add page for users to update their profile
4. **Password Reset**: Add password reset functionality via OTP
5. **Email Notifications**: Send confirmation emails on registration
