"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {Activity, Loader2} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {getAuthSession, getUser, saveAuthSession, signIn, signUp, updateUser, User} from "@/lib/db";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [checking, setChecking] = useState(true);
  const [isRegister, setIsRegister] = useState(false);

  useEffect(() => {
    const session = getAuthSession();
    if (session) {
      router.replace("/");
    } else {
      setChecking(false);
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    console.log("Submitting:", isRegister ? "register" : "login", username);

    const result = isRegister
      ? await signUp(username, password)
      : await signIn(username, password);

    console.log("Result:", result);

    // Handle email confirmation required
    if ((result as any).needsEmailConfirmation) {
      setSuccessMsg((result as any).message || "注册成功！请前往邮箱确认验证邮件");
      setLoading(false);
      return;
    }

    if (result.success) {
      // Get current user from Supabase
      const {data: {user}} = await (await import("@/lib/supabase")).supabase.auth.getUser();
      console.log("User:", user);
      
      if (user) {
        let userProfile = await getUser(user.id);
        console.log("Profile:", userProfile);
        
        // If no profile, create basic one (for new registrations)
        if (!userProfile && isRegister) {
          userProfile = {
            id: user.id,
            username: username.split("@")[0] as any,
            password: "",
            createdAt: Date.now(),
            updatedAt: Date.now(),
          } as any;
          await updateUser(userProfile as User);
        }
        
        if (userProfile) {
          saveAuthSession({...userProfile, username: username.split("@")[0]});
          router.replace("/");
        } else {
          setError("获取用户信息失败，请重试");
        }
      }
    } else {
      setError(result.error || (isRegister ? "注册失败" : "账号或密码错误"));
    }
    setLoading(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">ca化疗血常规追踪</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label>邮箱</Label>
            <Input
              type="email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="your@email.com"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label>密码</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码至少6位"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {successMsg && <p className="text-sm text-emerald-600">{successMsg}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
            {isRegister ? "注册" : "登录"}
          </Button>
        </form>

        <button
          type="button"
          className="mt-4 w-full text-center text-sm text-indigo-600 hover:text-indigo-700"
          onClick={() => { setIsRegister(!isRegister); setError(""); setSuccessMsg(""); }}
        >
          {isRegister ? "已有账号？去登录" : "没有账号？去注册"}
        </button>
      </div>
    </div>
  );
}
