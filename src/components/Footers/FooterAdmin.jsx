import React from "react";

export default function FooterAdmin() {
  return (
    <footer className="py-4 px-6 md:px-8 mt-auto border-t border-gray-200 bg-white text-xs text-gray-500">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          Copyright © {new Date().getFullYear()}{" "}
          <span className="font-bold text-gray-800">IT Job Portal</span>. All rights reserved.
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-gray-400">
          <span>Hệ thống Quản trị & Vận hành</span>
          <span>•</span>
          <span>IT Job Careers</span>
        </div>
      </div>
    </footer>
  );
}
