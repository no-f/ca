"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import {Camera, LogOut, User} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,} from "@/components/ui/dialog";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";
import {changePassword, clearAuthSession, getAuthSession, getUser, updateUser, User as UserType} from "@/lib/db";

interface Props {
  user?: UserType | null;
  onUpdate?: (user: UserType) => void;
}

export default function UserProfile({ user: propUser, onUpdate }: Props) {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(propUser || null);
  const [open, setOpen] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    if (!propUser) {
      const session = getAuthSession();
      if (session) {
        getUser(session.id).then((u) => {
          if (u) {
            setUser(u);
            setAvatarPreview(u.avatar || "");
          }
        });
      }
    } else {
      setAvatarPreview(propUser.avatar || "");
    }
  }, [propUser]);

  const handleSave = async () => {
    if (user) {
      await updateUser(user);
      onUpdate?.(user);
      setOpen(false);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError("");
    setPasswordSuccess(false);
    if (!user) return;
    if (currentPassword !== user.password) {
      setPasswordError("当前密码错误");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("新密码至少6位");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("两次输入的新密码不一致");
      return;
    }
    await changePassword(user.id, newPassword);
    setUser({ ...user, password: newPassword });
    setPasswordSuccess(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result as string;
        setAvatarPreview(base64);
        setUser((u) => (u ? { ...u, avatar: base64 } : null));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    router.push("/login");
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <button className="flex items-center gap-2 p-1 rounded-full hover:bg-slate-100 transition">
          <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-5 h-5" />
            )}
          </div>
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>个人信息</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="profile" className="mt-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">基本资料</TabsTrigger>
            <TabsTrigger value="password">修改密码</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-2">
              <div className="w-20 h-20 rounded-full bg-slate-100 overflow-hidden">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <User className="w-8 h-8" />
                  </div>
                )}
              </div>
              <label className="flex items-center gap-1 text-sm text-indigo-600 cursor-pointer hover:underline">
                <Camera className="w-4 h-4" />
                更换头像
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>年龄</Label>
                <Input
                  value={user.age || ""}
                  onChange={(e) => setUser({ ...user, age: e.target.value })}
                  placeholder="如: 61岁"
                />
              </div>
              <div className="space-y-1.5">
                <Label>性别</Label>
                <select
                  className="w-full border border-slate-200 rounded-md px-3 py-2 text-sm bg-white"
                  value={user.gender || ""}
                  onChange={(e) => setUser({ ...user, gender: e.target.value })}
                >
                  <option value="">请选择</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>当前方案</Label>
              <Input
                value={user.scheme || ""}
                onChange={(e) => setUser({ ...user, scheme: e.target.value })}
                placeholder="如: 培美曲塞+卡铂"
              />
            </div>

            <div className="space-y-1.5">
              <Label>临床分期</Label>
              <Input
                value={user.stage || ""}
                onChange={(e) => setUser({ ...user, stage: e.target.value })}
                placeholder="如: IIIA期"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
                取消
              </Button>
              <Button onClick={handleSave} className="flex-1">
                保存
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="password" className="space-y-4">
            <div className="space-y-1.5">
              <Label>当前密码</Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="输入当前密码"
              />
            </div>
            <div className="space-y-1.5">
              <Label>新密码</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="至少6位"
              />
            </div>
            <div className="space-y-1.5">
              <Label>确认新密码</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入新密码"
              />
            </div>
            {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
            {passwordSuccess && <p className="text-sm text-emerald-600">密码修改成功</p>}
            <Button onClick={handleChangePassword} className="w-full">
              修改密码
            </Button>
          </TabsContent>
        </Tabs>

        <div className="border-t border-slate-200 pt-4 mt-4">
          <Button variant="destructive" className="w-full" onClick={handleLogout}>
            <LogOut className="w-4 h-4 mr-1" />
            退出登录
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
