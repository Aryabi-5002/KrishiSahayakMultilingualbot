"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { verifyResetOTP } from "../../services/authApi";

export default function VerifyOTPPage() {
  const router = useRouter();

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    // Phone number was stored on forgot-password page
    const phone = sessionStorage.getItem("reset_phone");

    if (!phone) {
      setError(
        "Password reset session expired. Please start again."
      );
      return;
    }

    if (!otp.trim()) {
      setError("Please enter the OTP.");
      return;
    }

    if (otp.trim().length !== 6) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      
      const data = await verifyResetOTP(
        phone,
        otp.trim()
      );

     
      sessionStorage.setItem(
        "reset_user_id",
        String(data.user_id)
      );

      
      router.push("/reset-password");
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Invalid OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify OTP"
      subtitle="Enter the OTP sent to your registered phone number."
      footer={
        <Link
          href="/forgot-password"
          className="inline-flex items-center gap-2 font-medium text-green-700"
        >
          <ArrowLeft size={15} />
          Change phone number
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <Input
          label="OTP"
          placeholder="Enter 6-digit OTP"
          type="text"
          icon={ShieldCheck}
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          maxLength={6}
        />

        {error && (
          <p className="text-sm text-red-600">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify OTP"}
          {!loading && <ArrowRight size={18} />}
        </Button>
      </form>
    </AuthLayout>
  );
}