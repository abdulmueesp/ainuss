// @ts-nocheck
import React, { useEffect, useState } from "react";

const WelcomeBanner = () => {
  const [greeting, setGreeting] = useState("");
  const [time, setTime] = useState("");

  // Function to update time
  const updateTime = () => {
    const now = new Date();
    let hrs = now.getHours();
    const mins = now.getMinutes().toString().padStart(2, "0");
    const secs = now.getSeconds().toString().padStart(2, "0");
    const ampm = hrs >= 12 ? "PM" : "AM";
    hrs = hrs % 12 || 12;
    setTime(`${hrs}:${mins}:${secs} ${ampm}`);
  };

  useEffect(() => {
    // Update greeting
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 17) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    // Set time immediately on mount
    updateTime();

    // Update time every second
    const timer = setInterval(() => {
      updateTime();
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full h-[55px] flex items-center justify-between border-b font-local2 px-8 lg:mb-5">
      {/* LEFT SIDE */}
      <div className="text-md text-gray-600">{greeting}</div>

      {/* RIGHT SIDE */}
      <div className="text-md text-[#007575] border px-3 py-1 rounded">
        {time}
      </div>
    </div>
  );
};

export default WelcomeBanner;