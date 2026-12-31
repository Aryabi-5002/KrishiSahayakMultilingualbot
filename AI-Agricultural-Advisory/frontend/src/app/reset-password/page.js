"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LockKeyhole,
} from "lucide-react";
import { useRouter } from "next/navigation";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { resetPassword } from "../../services/authApi";

export default function ResetPasswordPage() {
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const userId = sessionStorage.getItem(
      "reset_user_id"
    );
    if (!userId) {
      setError(
        "Password reset session expired. Please start again."
      );
      return;
    }

    if (!newPassword.trim() || !confirmPassword.trim()) {
      setError(
        "Please fill in both password fields."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await resetPassword(
        Number(userId),
        newPassword
      );

      sessionStorage.removeItem(
        "reset_user_id"
      );

      sessionStorage.removeItem(
        "reset_phone"
      );


      router.push("/login");
    } catch (error) {
      setError(
        error.response?.data?.detail ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create a new password"
      subtitle="Choose a strong password that you don't use elsewhere."
      footer={
        <Link
          href="/login"
          className="font-medium text-green-700"
        >
          Back to login
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <Input
          label="New password"
          placeholder="Enter new password"
          type="password"
          icon={LockKeyhole}
          value={newPassword}
          onChange={(e) =>
            setNewPassword(e.target.value)
          }
        />

        <Input
          label="Confirm password"
          placeholder="Confirm new password"
          type="password"
          icon={LockKeyhole}
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(e.target.value)
          }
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
          {loading
            ? "Resetting..."
            : "Reset password"}

          {!loading && <ArrowRight size={18} />}
        </Button>
      </form>
    </AuthLayout>
  );
}