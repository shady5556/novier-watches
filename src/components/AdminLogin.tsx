import React, { useState } from "react";
import { Lock, User, ShieldAlert } from "lucide-react";

interface AdminLoginProps {
  onLoginSuccess: (token: string, username: string) => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorStatus, setErrorStatus] = useState<string>("");

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setErrorStatus("All administration credentials are compulsory.");
      return;
    }

    setLoading(true);
    setErrorStatus("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Administrative validation refused.");
      }

      // Trigger success callback
      onLoginSuccess(data.token, data.username);
    } catch (err: any) {
      setErrorStatus(err.message || "Failed to reach Geneva secure verification servers.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6 py-12 bg-black text-white" id="admin-login-area">
      {/* Decorative center radial background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.04)_0%,transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-md bg-[#09090A] border border-[#D4AF37]/30 p-8 sm:p-10 relative z-10 shadow-[0_20px_50px_rgba(212,175,55,0.08)]">
        {/* Brand Signpost */}
        <div className="text-center mb-8">
          <div className="text-[#D4AF37] font-mono text-[10px] tracking-[0.4em] uppercase mb-1.5">
            ⚜ SECURE CORE GATEWAY ⚜
          </div>
          <h2 className="text-xl font-serif tracking-widest uppercase text-white">
            Novier Administration
          </h2>
          <div className="w-10 h-[1px] bg-[#D4AF37] mx-auto mt-3 opacity-60" />
        </div>

        {errorStatus && (
          <div className="mb-6 p-4 bg-red-950/20 border border-red-500/20 text-red-400 text-xs font-mono flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{errorStatus}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-5">
          {/* Username Input */}
          <div>
            <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-2">
              Management ID
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <User className="w-4 h-4 text-[#D4AF37]/60" />
              </span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. shady"
                className="w-full pl-10 pr-4 py-3 bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs tracking-wider focus:outline-none transition-colors rounded-none font-mono"
                id="admin-username-input"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-[10px] tracking-widest uppercase text-gray-400 font-mono mb-2">
              Vault Passphrase
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-500">
                <Lock className="w-4 h-4 text-[#D4AF37]/60" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter administration password"
                className="w-full pl-10 pr-4 py-3 bg-[#111113] border border-white/10 hover:border-white/20 focus:border-[#D4AF37] text-white text-xs tracking-wider focus:outline-none transition-colors rounded-none font-mono"
                id="admin-password-input"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 mt-6 text-center font-sans text-xs tracking-[0.2em] font-medium uppercase rounded-none transition-all duration-300 cursor-pointer ${
              loading
                ? "bg-white/5 border border-white/10 text-gray-500 cursor-wait"
                : "bg-gradient-to-r from-amber-300 to-amber-500 hover:from-amber-400 hover:to-amber-500 text-black font-semibold shadow-[0_4px_15px_rgba(212,175,55,0.15)]"
            }`}
            id="admin-login-submit-btn"
          >
            {loading ? "Validating Clearence..." : "Access Control panel"}
          </button>
        </form>


      </div>
    </div>
  );
}
