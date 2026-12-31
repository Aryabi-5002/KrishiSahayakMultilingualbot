
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import { useRouter } from "next/navigation";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { forgotPassword } from "../../services/authApi";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    try {
      setLoading(true);

      const data = await forgotPassword(phone);

      // Store temporary reset user ID
      sessionStorage.setItem(
        "reset_phone",
         phone
      );

      router.push("/verify-otp-password");

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your registered phone number and we'll help you recover your account."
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
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <Input
          label="Phone number"
          placeholder="Enter your registered phone"
          type="tel"
          icon={Phone}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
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
          {loading ? "Sending..." : "Continue"}
          {!loading && <ArrowRight size={18} />}
        </Button>
      </form>
    </AuthLayout>
  );
}
