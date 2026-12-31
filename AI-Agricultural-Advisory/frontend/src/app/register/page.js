
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  User,
  LockKeyhole,
} from "lucide-react";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

import { registerUser, sendOTP } from "@/services/authApi";

export default function RegisterPage() {

  const [formData, setFormData] = useState({
    phone: "",
    email: "",
    name: "",
    preferred_language: "en",
    state: "",
    district: "",
    password: "",
  });

  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  setLoading(true);
  setSuccess("");
  setError("");

  try {
    const response = await registerUser(formData);

    console.log("Registration successful:", response);

    // Store token returned by backend
    localStorage.setItem(
      "access_token",
      response.access_token
    );

    localStorage.setItem(
      "token_type",
      response.token_type || "bearer"
    );

    setSuccess(
      response?.message || "Account created successfully!"
    );
    await sendOTP();



    router.push("/verify-otp");

  } catch (error) {

    console.error(
      "Registration failed:",
      error.response?.data || error
    );

    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      setError(
        detail
          .map((item) => item.msg)
          .join(", ")
      );
    } else {
      setError(
        detail ||
        "Registration failed. Please try again."
      );
    }

  } finally {
    setLoading(false);
  }
};

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Krishi Sahayak and get personalized agricultural guidance."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-green-700 hover:text-green-800"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        className="space-y-4"
        onSubmit={handleSubmit}
      >

        <Input
          label="Full name"
          placeholder="Enter your full name"
          icon={User}
          name="name"
          value={formData.name}
          onChange={handleChange}
        />

        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="Phone number"
            placeholder="Phone"
            type="tel"
            icon={Phone}
            name="phone"
            value={formData.phone}
            onChange={handleChange}
          />

          <Input
            label="Email address"
            placeholder="Email"
            type="email"
            icon={Mail}
            name="email"
            value={formData.email}
            onChange={handleChange}
          />

        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          <Input
            label="State"
            placeholder="West Bengal"
            icon={MapPin}
            name="state"
            value={formData.state}
            onChange={handleChange}
          />

          <Input
            label="District"
            placeholder="District"
            name="district"
            value={formData.district}
            onChange={handleChange}
          />

        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Preferred language
          </label>

          <select
            name="preferred_language"
            value={formData.preferred_language}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
          >
            <option value="en">English</option>
            <option value="bn">Bengali</option>
            <option value="hi">Hindi</option>
            <option value="ta">Tamil</option>
            <option value="te">Telugu</option>
          </select>
        </div>

        <Input
          label="Password"
          placeholder="Create a strong password"
          type="password"
          icon={LockKeyhole}
          name="password"
          value={formData.password}
          onChange={handleChange}
        />

        {error && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={loading}
        >
          {loading ? (
            "Creating account..."
          ) : (
            <>
              Create account
              <ArrowRight size={18} />
            </>
          )}
        </Button>

      </form>
    </AuthLayout>
  );
}
