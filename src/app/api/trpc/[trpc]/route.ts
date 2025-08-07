// File: src/app/api/trpc/[trpc]/route.ts
// =================================================================================
// API HANDLER CHO tRPC TRONG NEXT.JS APP ROUTER
// =================================================================================
//
// File này chịu trách nhiệm "bắt" các request từ client gửi tới endpoint `/api/trpc/*`
// và chuyển tiếp chúng cho tRPC server (appRouter) xử lý.
//
// Đây là "cầu nối" giữa client (React hooks dùng TanStack Query + tRPC) và backend (tRPC routers).
//
// Bạn KHÔNG cần chỉnh sửa file này trừ khi muốn custom thêm logic cho context, auth, ...

import { fetchRequestHandler } from "@trpc/server/adapters/fetch"; // Adapter giúp Next.js App Router hiểu tRPC
import { type NextRequest } from "next/server"; // Kiểu request đặc trưng của Next.js App Router

// Import appRouter (tổng hợp tất cả các router/procedure của bạn)
import { appRouter } from "@/server/api/root";
// Import hàm tạo context (có thể truyền thêm thông tin như headers, session, ...)
import { createContext } from "@/server/api/trpc";

/**
 * Handler cho mọi request tới /api/trpc/*
 *
 * - Sử dụng fetchRequestHandler để chuyển request cho tRPC xử lý.
 * - endpoint: Đường dẫn gốc của API (phải khớp với client)
 * - req: Request gốc từ Next.js
 * - router: appRouter đã tổng hợp các router nhỏ
 * - createContext: Hàm tạo context cho mỗi request (có thể lấy headers, session, ...)
 *
 * Lưu ý: Bạn có thể mở rộng context để truyền thêm thông tin xác thực, database, ...
 */
const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc", // Phải khớp với url client cấu hình trong httpBatchLink
    req,
    router: appRouter,
    createContext: () => createContext({ headers: req.headers }),
  });

// Next.js App Router yêu cầu export các method HTTP tương ứng
export { handler as GET, handler as POST };

// =================================================================================
// CÁCH HOẠT ĐỘNG VỚI CLIENT
// =================================================================================
/*
 *  // 1. Client (React) gọi api.post.getAll.useQuery() hoặc api.post.create.useMutation()
 *  // 2. Các hook này gửi request tới endpoint /api/trpc/post.getAll hoặc /api/trpc/post.create
 *  // 3. File này nhận request, chuyển cho appRouter xử lý, trả về kết quả đã được typesafe
 *  // 4. TanStack Query tự động quản lý cache, loading, error, ...
 */
