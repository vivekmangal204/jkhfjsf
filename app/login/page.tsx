'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

import { Mail, Lock, Eye, EyeOff, Boxes } from 'lucide-react';

export default function LoginPage() {

  const router = useRouter();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('admin@coreinventory.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();
    setError('');

    try {

      await login(email, password);
      router.push('/dashboard');

    } catch (err) {

      setError(err instanceof Error ? err.message : 'Login failed');

    }

  };

  return (

    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden">

      {/* Background Glow */}

      <div className="absolute w-[500px] h-[500px] bg-blue-600/20 blur-3xl rounded-full top-[-150px] left-[-100px]" />
      <div className="absolute w-[400px] h-[400px] bg-purple-600/20 blur-3xl rounded-full bottom-[-120px] right-[-100px]" />

      <Card className="w-full max-w-md backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl">

        <CardContent className="p-8">

          {/* Logo */}

          <div className="flex flex-col items-center mb-8">

            <div className="bg-white/10 p-4 rounded-xl mb-3">
              <Boxes size={30} className="text-white" />
            </div>

            <h1 className="text-2xl font-bold text-white">
              StockFlow
            </h1>

            <p className="text-gray-400 text-sm">
              Inventory Management System
            </p>

          </div>

          {error && (

            <Alert className="mb-4 border-red-800 bg-red-950">

              <AlertDescription className="text-red-300">
                {error}
              </AlertDescription>

            </Alert>

          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}

            <div>

              <label className="text-sm text-gray-300 mb-2 block">
                Email
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@coreinventory.com"
                  className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                  disabled={isLoading}
                />

              </div>

            </div>

            {/* Password */}

            <div>

              <label className="text-sm text-gray-300 mb-2 block">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={18}
                  className="absolute left-3 top-3.5 text-gray-400"
                />

                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="password123"
                  className="pl-10 pr-10 bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                  disabled={isLoading}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-white"
                >

                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}

                </button>

              </div>

            </div>

            {/* Animated Button */}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-white text-black hover:bg-gray-200 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >

              {isLoading ? (
                <span className="animate-pulse">
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}

            </Button>

          </form>

        </CardContent>

      </Card>

    </div>

  );

}