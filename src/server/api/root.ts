// File: src/server/api/root.ts
// =================================================================================
// TỔNG HỢP CÁC ROUTER tRPC - appRouter CHO NEXT.JS APP ROUTER
// =================================================================================
//
// File này là "trái tim" của backend tRPC:
// - Tổng hợp tất cả các router nhỏ (postRouter, userRouter, ...)
// - Xuất ra appRouter để dùng cho API handler (route.ts)
// - Xuất type AppRouter để client (tRPC + TanStack Query) có thể sinh ra các hook typesafe
//
// Khi muốn thêm resource mới (user, comment, ...), chỉ cần import và thêm vào object bên dưới.

import { postRouter } from "./routers/post"; // Import router cho resource "post"
import { createTRPCRouter } from "./trpc";   // Hàm tạo router tổng hợp

/**
 * Đây là router tổng hợp cho toàn bộ API tRPC của bạn.
 *
 * - Mỗi key (post, user, ...) sẽ tương ứng với một router nhỏ (postRouter, userRouter, ...)
 * - Khi thêm resource mới, chỉ cần thêm vào đây.
 */
export const appRouter = createTRPCRouter({
  post: postRouter, // Định nghĩa endpoint /post/*
  // user: userRouter, // Ví dụ mở rộng thêm resource khác
});

// Xuất type AppRouter để client có thể import và sinh ra các hook typesafe
export type AppRouter = typeof appRouter;

// =================================================================================
// HƯỚNG DẪN:
// - Định nghĩa các router nhỏ ở /routers/* (post, user, ...)
// - Import và thêm vào appRouter ở đây
// - API handler (route.ts) sẽ dùng appRouter để xử lý request
// - Client sẽ import type AppRouter để sinh ra các hook typesafe (useQuery, useMutation, ...)
// =================================================================================
