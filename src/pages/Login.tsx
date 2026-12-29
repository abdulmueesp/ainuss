import React, { useState } from 'react';
import { Button, Form, Input, message } from 'antd';
import { FiMail, FiLock } from 'react-icons/fi';
// import { LOGINENDPOINT, POST } from '../components/api';
import logo from '../assets/logoc.PNG';
import { supabase } from '../supabaseClient';
import { isAllowedAdmin } from '../utils/isAllowedAdmin';

import { useDispatch } from 'react-redux';
import { login } from '../store/features/authSlice';

const Login: React.FC = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values: { email?: string; password?: string }) => {
    setLoading(true);
    try {
      // const response = await POST(LOGINENDPOINT, values);
      // console.log(response, "response");
      // if (response && response.accessToken) {
      //   dispatch(login(response.accessToken));
      //   message.success("Login successful!");
      // } else {
      //   throw new Error("Access token missing in response");
      // }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: String(values.email || "").trim(),
        password: String(values.password || ""),
      });
      if (error) throw error;

      if (!isAllowedAdmin(data.user?.email)) {
        await supabase.auth.signOut();
        message.error("Access denied. Admin accounts only.");
        return;
      }

      if (data.session?.access_token) {
        dispatch(login(data.session.access_token));
        message.success("Login successful!");
      } else {
        throw new Error("Access token missing in response");
      }

    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Login failed";
      message.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-[#35D18B]/10 px-4 font-local2">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sm:p-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <img
            src={logo}
            alt="Ainus Admin Logo"
            className="h-14 object-contain mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-800 m-0">
            Welcome Back
          </h1>
          <p className="text-sm text-gray-500 mt-1 mb-0">
            Sign in to continue to Ainus Admin Panel
          </p>
        </div>

        {/* Form Container */}
        <Form
          name="login"
          onFinish={onFinish}
          layout="vertical"
          requiredMark={false}
        >
          {/* Email Field */}
          <Form.Item
            label={<span className="text-gray-700 font-medium text-sm">Email </span>}
            name="email"
            rules={[{ required: true, message: "Please enter your email" }]}
            className="mb-4"
          >
            <Input
              type="email"
              size="large"
              prefix={<FiMail className="text-gray-400 mr-1" />}
              placeholder="Enter your email"
              className="rounded-xl hover:!border-[#35D18B] focus:!border-[#35D18B]"
            />
          </Form.Item>

          {/* Password Field */}
          <Form.Item
            label={<span className="text-gray-700 font-medium text-sm">Password</span>}
            name="password"
            rules={[{ required: true, message: "Please enter your password" }]}
            className="mb-6"
          >
            <Input.Password
              size="large"
              prefix={<FiLock className="text-gray-400 mr-1" />}
              placeholder="Enter your password"
              className="rounded-xl hover:!border-[#35D18B] focus:!border-[#35D18B]"
            />
          </Form.Item>

          {/* Login Button */}
          <Form.Item className="mb-0">
            <Button
              type="primary"
              loading={loading}
              htmlType="submit"
              size="large"
              style={{
                backgroundColor: "#35D18B",
                borderColor: "#35D18B",
                color: "white",
              }}
              className="w-full h-11 rounded-xl font-semibold shadow-sm hover:opacity-90 transition-opacity"
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
};

export default Login;
