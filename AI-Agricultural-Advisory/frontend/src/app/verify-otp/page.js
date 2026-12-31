"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import Button from "../../components/common/Button";
import { verifyOTP } from "@/services/authApi";

export default function VerifyOTPPage() {
  const router = useRouter();

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;

    setOtp(newOtp);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const otpValue = otp.join("");

    if (otpValue.length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setLoading(true);
    setSuccess("");
    setError("");

    try {
      const response = await verifyOTP(otpValue);

      console.log("OTP verified successfully:", response);

      setSuccess(
        response?.message || "OTP verified successfully!"
      );

      
      router.push("/dashboard");

    } catch (error) {
      console.error(
        "OTP verification failed:",
        error.response?.data || error
      );

      const detail = error.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setError(
          detail || "Invalid OTP. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your phone"
      subtitle="We've sent a verification code to your registered phone number."
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-2 font-medium text-green-700"
        >
          <ArrowLeft size={15} />
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="text-center">

        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-700">
          <ShieldCheck size={32} />
        </div>

        <p className="mb-7 text-sm text-slate-500">
          Enter the 6-digit OTP sent to your phone.
        </p>

        <div className="flex justify-center gap-2">
          {otp.map((value, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={value}
              onChange={(e) =>
                handleChange(index, e.target.value)
              }
              className="h-12 w-11 rounded-xl border border-slate-200 text-center text-lg font-bold text-slate-900 outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
            />
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <Button
          type="submit"
          className="mt-7 w-full"
          disabled={loading}
        >
          {loading ? (
            "Verifying..."
          ) : (
            <>
              Verify OTP
              <ArrowRight size={18} />
            </>
          )}
        </Button>

        <button
          type="button"
          className="mt-5 text-sm font-semibold text-green-700"
        >
          Resend OTP
        </button>

      </form>
    </AuthLayout>
  );
}