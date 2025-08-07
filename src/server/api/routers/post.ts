// File: src/server/api/routers/post.ts
// =================================================================================
// ĐỊNH NGHĨA tRPC ROUTER CHO "POST" - DÙNG ĐƯỢC VỚI TANSTACK QUERY TRONG NEXT.JS APP ROUTER
// =================================================================================
//
// File này định nghĩa các endpoint (procedure) cho resource "post".
// Các procedure này sẽ tự động sinh ra các React hook typesafe ở phía client (useQuery, useMutation, ...)
//
// - Query: Lấy danh sách bài viết (getAll)
// - Mutation: Tạo bài viết mới (create)
//
// Bạn có thể mở rộng thêm các procedure khác (update, delete, ...)

import { z } from "zod"; // Thư viện xác thực dữ liệu đầu vào (input validation)

// Import các hàm tạo router và procedure từ tRPC config
import {
  createTRPCRouter,
  publicProcedure,
} from "../trpc";
import { Post } from '@/types/post';

// Giả lập một database đơn giản (mảng trong bộ nhớ)
// Trong thực tế, bạn sẽ thay bằng truy vấn CSDL (Prisma, MongoDB, ...)
const fakePosts: Post[] = [
  { id: 1, title: "Chào mừng đến với tRPC", content: "Đây là bài viết đầu tiên." },
];

// Định nghĩa router cho resource "post"
export const postRouter = createTRPCRouter({
  // 1. Procedure: LẤY TẤT CẢ BÀI VIẾT (Query)
  // ------------------------------------------------
  // - publicProcedure.query: Định nghĩa một endpoint GET không cần auth
  // - Trả về danh sách bài viết (array)
  // - Client sẽ dùng api.post.getAll.useQuery() để gọi endpoint này
  getAll: publicProcedure.query((): Post[] => {
    // Trong thực tế, hãy thay bằng truy vấn CSDL: return ctx.db.post.findMany();
    console.log("✅ Server: Ai đó đã gọi API 'post.getAll'");
    return fakePosts;
  }),

  // 2. Procedure: TẠO BÀI VIẾT MỚI (Mutation)
  // ------------------------------------------------
  // - publicProcedure.input(...).mutation: Định nghĩa endpoint POST với input validation
  // - Dùng Zod để validate dữ liệu đầu vào (title, content)
  // - Client sẽ dùng api.post.create.useMutation() để gọi endpoint này
  create: publicProcedure
    .input(z.object({
      title: z.string().min(1, "Tiêu đề không được để trống"),
      content: z.string().min(5, "Nội dung phải có ít nhất 5 ký tự"),
    }))
    .mutation(({ input }): Post => {
      // "input" đã được validate và an toàn về kiểu dữ liệu
      const newPost: Post = { id: fakePosts.length + 1, ...input };
      fakePosts.push(newPost);
      
      console.log(`✅ Server: Đã tạo bài viết mới với tiêu đề: "${input.title}"`);
      return newPost;
    }),
});

// =================================================================================
// HƯỚNG DẪN:
// - Định nghĩa router và procedure ở backend (như trên)
// - Import router này vào appRouter (src/server/api/root.ts)
// - Client sẽ tự động có các hook typesafe tương ứng (useQuery, useMutation, ...)
// - Có thể mở rộng thêm các procedure khác (update, delete, ...)
// =================================================================================