// File: src/server/api/trpc.ts
// =================================================================================
// CẤU HÌNH tRPC BACKEND CHO NEXT.JS APP ROUTER (DÙNG ĐƯỢC VỚI TANSTACK QUERY)
// =================================================================================
//
// File này chịu trách nhiệm:
// - Định nghĩa context cho mọi API call (có thể truyền db, session, ...)
// - Khởi tạo tRPC instance với transformer (superjson) và errorFormatter
// - Xuất ra các hàm tạo router, procedure để dùng ở các file router nhỏ (post, user, ...)
//
// Đây là "bộ não" giúp backend tRPC hoạt động typesafe và tương thích với client (TanStack Query)

import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson'; // Giúp truyền dữ liệu phức tạp (Date, Map, ...)
import { ZodError } from 'zod'; // Để validate input và custom error

/**
 * 1. ĐỊNH NGHĨA CONTEXT CHO MỖI API CALL
 * ---------------------------------------
 * Context là nơi bạn có thể truyền các thông tin bổ sung cho mọi procedure:
 * - db: Kết nối database (Prisma, MongoDB, ...)
 * - session: Thông tin người dùng đăng nhập
 * - headers: Header của request (dùng cho auth, ...)
 *
 * Ở đây giữ đơn giản, chỉ truyền headers. Có thể mở rộng khi cần.
 */
export const createContext = async (opts: { headers: Headers }) => {
  // Ví dụ thực tế: Lấy session từ cookie hoặc header
  // const session = await getAuthSession();

  return {
    // db: prisma, // Nếu dùng Prisma ORM
    // session,    // Nếu có xác thực người dùng
    ...opts,      // Truyền headers vào context
  };
};

/**
 * 2. KHỞI TẠO tRPC INSTANCE
 * --------------------------
 * - context: Định nghĩa kiểu context cho mọi procedure
 * - transformer: superjson giúp truyền dữ liệu phức tạp giữa client/server
 * - errorFormatter: Tùy chỉnh lỗi trả về (ví dụ: trả về lỗi validate chi tiết từ Zod)
 */
const t = initTRPC.context<typeof createContext>().create({
  transformer: superjson, // Đảm bảo truyền đúng kiểu dữ liệu (Date, Map, ...)
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        // Nếu lỗi là từ Zod (validate input), trả về chi tiết lỗi cho client
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

/**
 * 3. XUẤT RA CÁC HÀM TẠO ROUTER VÀ PROCEDURE
 * --------------------------------------------
 * - createTRPCRouter: Dùng để tạo router nhỏ (post, user, ...)
 * - publicProcedure: Procedure không cần đăng nhập (ai cũng gọi được)
 * - protectedProcedure: (Ví dụ) Procedure cần đăng nhập (có thể mở rộng bằng middleware)
 */
export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
// Ví dụ mở rộng:
// const enforceUserIsAuthed = t.middleware(({ ctx, next }) => {
//   if (!ctx.session || !ctx.session.user) {
//     throw new TRPCError({ code: 'UNAUTHORIZED' });
//   }
//   return next({
//     ctx: {
//       session: { ...ctx.session, user: ctx.session.user },
//     },
//   });
// });
// export const protectedProcedure = t.procedure.use(enforceUserIsAuthed);

// =================================================================================
// HƯỚNG DẪN:
// - File này KHÔNG định nghĩa endpoint, chỉ cung cấp "công cụ" để tạo router/procedure
// - Các file router nhỏ (post.ts, user.ts, ...) sẽ import các hàm này để định nghĩa API
// - appRouter (root.ts) sẽ tổng hợp các router nhỏ lại
// - API handler (route.ts) sẽ dùng appRouter để xử lý request
// =================================================================================