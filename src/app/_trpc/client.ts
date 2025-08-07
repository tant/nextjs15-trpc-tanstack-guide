// File: src/app/_trpc/client.ts
// =================================================================================
// CÀI ĐẶT tRPC CLIENT CHO NEXT.JS APP ROUTER VỚI TANSTACK QUERY
// =================================================================================
//
// Chào mừng bạn đến với "trái tim" của tRPC phía client!
// File này chịu trách nhiệm tạo ra một "client" đã được định kiểu mạnh (strongly-typed)
// để bạn có thể tương tác với API backend một cách an toàn và dễ dàng.
// Nó hoạt động như một SDK (Software Development Kit) được tự động tạo ra cho API của bạn.

// Bước 1: Import các công cụ cần thiết
// ------------------------------------
// `createTRPCReact` là một hàm đặc biệt từ package `@trpc/react-query`.
// Nó kết hợp sức mạnh của tRPC (để giao tiếp API) và TanStack Query (để quản lý state, caching, fetching...).
// Kết quả là chúng ta có được những React hooks (như useQuery, useMutation) tiện lợi.
import { createTRPCReact } from "@trpc/react-query";

// Bước 2: Import "Bản Thiết Kế" của API
// --------------------------------------
// Đây là bước quan trọng nhất để có được end-to-end type safety.
// `AppRouter` là một *kiểu* (type), không phải là một giá trị. Nó được export từ file `src/server/api/root.ts`.
// Nó chứa định nghĩa của tất cả các router, procedure (query, mutation) mà bạn đã tạo ở backend.
// Bằng cách import kiểu này, TypeScript có thể hiểu rõ cấu trúc API của bạn.
import { type AppRouter } from "@/server/api/root";

// Bước 3: Tạo ra đối tượng `api`
// --------------------------------
// `createTRPCReact<AppRouter>()` hoạt động như một "nhà máy".
// Nó nhận vào "bản thiết kế" `AppRouter` và "sản xuất" ra một đối tượng `api` hoàn chỉnh.
// Đối tượng `api` này chứa tất cả các hook đã được định kiểu mạnh tương ứng với API của bạn.
//
// Ví dụ:
// - Nếu backend có `postRouter` với procedure `getAll`, client sẽ có `api.post.getAll.useQuery()`.
// - Nếu backend có `postRouter` với procedure `create`, client sẽ có `api.post.create.useMutation()`.
//
// Bạn sẽ import đối tượng `api` này vào các Client Component để gọi API.
export const api = createTRPCReact<AppRouter>({});

// =================================================================================
// CÁCH SỬ DỤNG TRONG COMPONENT
// =================================================================================
/*
 *  // Trong một Client Component (ví dụ: `src/app/page.tsx`):
 *
 *  "use client";
 *
 *  import { api } from "@/app/_trpc/client"; // Import đối tượng api
 *
 *  export default function MyComponent() {
 *    // 1. GỌI QUERY
 *    // `useQuery` sẽ tự động fetch dữ liệu, quản lý loading, error, và caching.
 *    const { data: posts, isLoading } = api.post.getAll.useQuery();
 *
 *    // 2. GỌI MUTATION
 *    const createPost = api.post.create.useMutation({
 *      onSuccess: () => {
 *        // Tự động làm mới lại query `getAll` khi tạo bài viết thành công
 *        // bằng cách vô hiệu hóa cache của query đó.
 *        api.useContext().post.getAll.invalidate();
 *      }
 *    });
 *
 *    if (isLoading) return <p>Loading...</p>;
 *
 *    return (
 *      <div>
 *        {posts?.map(post => <div key={post.id}>{post.title}</div>)}
 *        <button onClick={() => createPost.mutate({ title: 'New Post', content: '...' })}>
 *          Add Post
 *        </button>
 *      </div>
 *    );
 *  }
 *
 */