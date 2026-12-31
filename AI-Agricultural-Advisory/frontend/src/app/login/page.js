"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Lock } from "lucide-react";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";

import AuthLayout from "../../components/auth/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { loginUser } from "@/services/authApi";

export default function LoginPage() {
    const dispatch = useDispatch();
    const router = useRouter();

    const [formData, setFormData] = useState({
        phone: "",
        password: "",
    });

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
            const response = await loginUser(formData);

            console.log("Login successful:", response);

            // Store access token
            localStorage.setItem(
                "access_token",
                response.access_token
            );

            localStorage.setItem(
                "token_type",
                response.token_type || "bearer"
            );

            setSuccess(
                response?.message || "Login successful!"
            );

            // Redirect to dashboard
            router.push("/dashboard");

        } catch (error) {
            console.error(
                "Login failed:",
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
                    "Login failed. Please check your credentials."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to continue to your agricultural assistant."
            footer={
                <p>
                    Don't have an account?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-green-700 hover:text-green-800"
                    >
                        Create an account
                    </Link>
                </p>
            }
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >

                <Input
                    label="Phone Number"
                    type="tel"
                    placeholder="Enter your phone number"
                    icon={Phone}
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                />

                <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    icon={Lock}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <div className="flex justify-end">
                    <Link
                        href="/forgot-password"
                        className="text-sm font-medium text-green-700 hover:text-green-800"
                    >
                        Forgot password?
                    </Link>
                </div>

                {/* Error */}
                {error && (
                    <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                        {error}
                    </div>
                )}

                {/* Success */}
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
                    {loading
                        ? "Signing in..."
                        : "Sign In"}
                </Button>

            </form>
        </AuthLayout>
    );
}