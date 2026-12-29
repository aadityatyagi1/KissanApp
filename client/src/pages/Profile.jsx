import { useForm } from "react-hook-form";
import { useState } from "react";
import api, { errMsg } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { ErrorBox } from "../components/ui";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      fullName: user.fullName, phone: user.phone || "", state: user.state || "",
      district: user.district || "", village: user.village || "", bio: user.bio || "",
      experienceYears: user.experienceYears ?? "", preferredLanguage: user.preferredLanguage,
      phoneVisible: user.privacy?.phoneVisible, profilePublic: user.privacy?.profilePublic,
    },
  });

  const onSubmit = async (d) => {
    try {
      setError(""); setMsg("");
      const body = {
        fullName: d.fullName, state: d.state, district: d.district, village: d.village,
        bio: d.bio, preferredLanguage: d.preferredLanguage,
        privacy: { phoneVisible: d.phoneVisible, profilePublic: d.profilePublic },
      };
      if (d.phone) body.phone = d.phone;
      if (d.experienceYears !== "") body.experienceYears = Number(d.experienceYears);
      const res = await api.put("/users/me", body);
      setUser(res.data.data);
      setMsg("Profile saved ✔");
    } catch (e) { setError(errMsg(e)); }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("photo", file);
    try {
      const res = await api.post("/users/me/photo", fd);
      setUser({ ...user, photoUrl: res.data.data.photoUrl });
    } catch (err) { setError(errMsg(err)); }
  };

  const base = import.meta.env.VITE_API_URL.replace("/api", "");
  const input = "w-full border rounded p-2";

  return (
    <div className="max-w-2xl bg-white p-5 rounded-xl shadow">
      <h2 className="text-xl font-bold mb-4">My Profile</h2>
      <div className="flex items-center gap-4 mb-4">
        <img src={user.photoUrl ? `${base}/${user.photoUrl}` : "https://placehold.co/80x80?text=Photo"}
          alt="Profile" className="h-20 w-20 rounded-full object-cover" />
        <label className="text-sm text-leaf-700 underline cursor-pointer">
          Change photo
          <input type="file" accept="image/*" className="hidden" onChange={uploadPhoto} />
        </label>
      </div>

      <ErrorBox message={error} />
      {msg && <div role="status" className="bg-green-50 text-green-700 p-2 rounded text-sm mb-2">{msg}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div><label htmlFor="fullName">Full name</label><input id="fullName" className={input} {...register("fullName")} /></div>
        <div><label htmlFor="phone">Phone</label><input id="phone" className={input} {...register("phone")} /></div>
        <div><label htmlFor="state">State</label><input id="state" className={input} {...register("state")} /></div>
        <div><label htmlFor="district">District</label><input id="district" className={input} {...register("district")} /></div>
        <div><label htmlFor="village">Village (private)</label><input id="village" className={input} {...register("village")} /></div>
        <div><label htmlFor="exp">Farming experience (years)</label><input id="exp" type="number" className={input} {...register("experienceYears")} /></div>
        <div>
          <label htmlFor="lang">Language</label>
          <select id="lang" className={input} {...register("preferredLanguage")}>
            <option value="en">English</option><option value="hi">हिन्दी</option>
          </select>
        </div>
        <div className="sm:col-span-2"><label htmlFor="bio">Bio</label><textarea id="bio" rows={3} className={input} {...register("bio")} /></div>
        <label className="flex gap-2 items-center"><input type="checkbox" {...register("phoneVisible")} /> Show my phone number publicly</label>
        <label className="flex gap-2 items-center"><input type="checkbox" {...register("profilePublic")} /> Public profile</label>
        <button disabled={isSubmitting} className="sm:col-span-2 bg-leaf-600 hover:bg-leaf-700 text-white p-2 rounded disabled:opacity-50">Save</button>
      </form>
    </div>
  );
}