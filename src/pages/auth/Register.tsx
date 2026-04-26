import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../../firebase/config";
import { toast } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { Dumbbell, Eye, EyeOff } from "lucide-react";

const schema = z.object({
  displayName: z.string().min(2, { message: "Name must be at least 2 characters" }),
  email: z.string().email({ message: "Invalid email" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});
type FormData = z.infer<typeof schema>;

export default function Register() {
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
      await updateProfile(cred.user, { displayName: data.displayName });
      toast.success("Account created! Please complete onboarding.");
      navigate("/auth/onboarding");
    } catch (e: any) {
      toast.error(e.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(57,255,20,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(57,255,20,0.03)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex items-center gap-3 mb-8 justify-center">
          <div className="w-12 h-12 rounded-xl bg-[#2563EB] flex items-center justify-center">
            <Dumbbell className="w-7 h-7 text-white" />
          </div>
          <span className="font-heading text-4xl text-gray-900 tracking-widest">GYMOS</span>
        </div>

        <div className="bg-[#FFFFFF] border border-[#2563EB]/30 rounded-2xl p-8 shadow-2xl shadow-black">
          <h1 className="font-heading text-3xl text-gray-900 mb-1">Create Account</h1>
          <p className="text-gray-500 text-sm mb-8">Join the GymOS ecosystem today</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-1 block">Full Name</label>
              <input
                {...register("displayName")}
                placeholder="John Doe"
                className="w-full bg-[#F3F4F6] border border-[#E5E7EB] focus:border-[#2563EB] rounded-lg px-4 py-3 text-gray-900 outline-none transition-all placeholder:text-gray-600"
              />
              {errors.displayName && <p className="text-[#FF2D2D] text-xs mt-1">{errors.displayName.message}</p>}
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-1 block">Email</label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                className="w-full bg-[#F3F4F6] border border-[#E5E7EB] focus:border-[#2563EB] rounded-lg px-4 py-3 text-gray-900 outline-none transition-all placeholder:text-gray-600"
              />
              {errors.email && <p className="text-[#FF2D2D] text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-gray-500 mb-1 block">Password</label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  className="w-full bg-[#F3F4F6] border border-[#E5E7EB] focus:border-[#2563EB] rounded-lg px-4 py-3 text-gray-900 outline-none transition-all placeholder:text-gray-600 pr-12"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#2563EB] transition-colors">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-[#FF2D2D] text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2563EB] text-white font-heading text-lg py-3 rounded-lg hover:bg-white transition-all duration-300 disabled:opacity-50 tracking-wider"
            >
              {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/auth/login" className="text-[#2563EB] hover:underline font-medium">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
