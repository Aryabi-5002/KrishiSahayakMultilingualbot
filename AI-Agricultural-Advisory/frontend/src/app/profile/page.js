"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Save,
  User,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

import {
  getUserProfile,
  updateUserProfile,
} from "../../services/userApi";

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    state: "",
    district: "",
    preferred_language: "English",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUserProfile();

        setProfile({
          name: data.name || "",
          phone: data.phone || "",
          state: data.state || "",
          district: data.district || "",
          preferred_language:
            data.preferred_language || "English",
        });
      } catch (err) {
        console.error("Failed to load profile:", err);

        setError(
          err.response?.data?.detail ||
            "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");
      setError("");

      const updatedProfile = await updateUserProfile(profile);

      setProfile({
        name: updatedProfile.name || "",
        phone: updatedProfile.phone || "",
        state: updatedProfile.state || "",
        district: updatedProfile.district || "",
        preferred_language:
          updatedProfile.preferred_language || "English",
      });

      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to update profile:", err);

      setError(
        err.response?.data?.detail ||
          "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Profile
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your personal information and preferences.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="bg-gradient-to-r from-green-800 to-green-700 px-6 py-8 sm:px-8">

            <div className="flex items-center gap-4 text-white">

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-xl font-bold backdrop-blur">
                {profile.name ? (
                  profile.name.charAt(0).toUpperCase()
                ) : (
                  <User size={28} />
                )}
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  {loading
                    ? "Loading..."
                    : profile.name || "User"}
                </h2>

                <p className="text-sm text-green-100">
                  Agricultural assistant user
                </p>
              </div>

            </div>

          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-5 p-6 sm:p-8"
          >

            {loading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Loading profile...
              </div>
            ) : (
              <>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Personal information
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Keep your profile information up to date.
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                  <Input
                    label="Full name"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    icon={User}
                  />

                  <Input
                    label="Phone number"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    type="tel"
                    icon={Phone}
                    disabled

                  />

                </div>

                <div className="grid gap-5 sm:grid-cols-2">

                  <Input
                    label="State"
                    name="state"
                    value={profile.state}
                    onChange={handleChange}
                    placeholder="West Bengal"
                    icon={MapPin}
                  />

                  <Input
                    label="District"
                    name="district"
                    value={profile.district}
                    onChange={handleChange}
                    placeholder="District"
                  />

                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Preferred language
                  </label>

                  <select
                    name="preferred_language"
                    value={profile.preferred_language}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                  >
                    <option value="English">
                      English
                    </option>

                    <option value="Bengali">
                      Bengali
                    </option>

                    <option value="Hindi">
                      Hindi
                    </option>

                    <option value="Tamil">
                      Tamil
                    </option>

                    <option value="Telugu">
                      Telugu
                    </option>
                  </select>
                </div>

                {message && (
                  <div className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                    {message}
                  </div>
                )}

                {error && (
                  <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="flex justify-end border-t border-slate-100 pt-5">

                  <Button
                    type="submit"
                    loading={saving}
                  >
                    <Save size={18} />
                    Save changes
                  </Button>

                </div>
              </>
            )}

          </form>
        </div>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

          <div className="p-6 sm:p-8">

            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-green-700">
                <LockKeyhole size={22} />
              </div>

              <div className="min-w-0 flex-1">

                <h2 className="text-lg font-bold text-slate-900">
                  Security
                </h2>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Manage your account password and security settings.
                </p>

              </div>

            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Change password
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Reset your password securely using OTP verification.
                </p>
              </div>

              <Link
                href="/forgot-password"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus:outline-none focus:ring-4 focus:ring-green-700/20"
              >
                Change password
                <ArrowRight size={17} />
              </Link>

            </div>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}