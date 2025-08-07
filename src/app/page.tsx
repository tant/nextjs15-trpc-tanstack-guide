// File: src/app/page.tsx
// =================================================================================
// HƯỚNG DẪN SỬ DỤNG tRPC HOOKS VỚI TANSTACK QUERY TRONG NEXT.JS APP ROUTER
// =================================================================================
//
// File này là một Client Component ("use client") và là nơi bạn sử dụng các hook
// được sinh ra tự động từ tRPC (dựa trên AppRouter backend) kết hợp với TanStack Query.
//
// - tRPC: Tạo ra các hook typesafe (useQuery, useMutation, ...) dựa trên API backend.
// - TanStack Query: Quản lý trạng thái fetch, caching, refetch, ...
//
// Đảm bảo bạn đã bọc toàn bộ app trong <TRPCProvider> ở layout.tsx!

"use client"; // BẮT BUỘC: Để sử dụng hook phía client trong Next.js App Router

import { useState } from "react";
// Import đối tượng api đã được định kiểu mạnh từ tRPC client
import { api } from "./_trpc/client";

export default function Home() {
  // 1. GỌI API ĐỂ LẤY DỮ LIỆU (QUERY)
  // -----------------------------------
  // Sử dụng hook được sinh ra tự động từ tRPC: api.post.getAll.useQuery()
  // - Tự động fetch dữ liệu từ backend
  // - TanStack Query sẽ quản lý loading, error, caching, refetch, ...
  // - Kết quả trả về luôn đúng kiểu dữ liệu (type-safe)
  const { data: posts, isLoading, isError, refetch } = api.post.getAll.useQuery();

  // 2. GỌI API ĐỂ THAY ĐỔI DỮ LIỆU (MUTATION)
  // ------------------------------------------
  // Sử dụng hook mutation để tạo bài viết mới: api.post.create.useMutation()
  // - Khi thành công, gọi refetch() để làm mới lại danh sách bài viết
  const createPost = api.post.create.useMutation({
    onSuccess: () => {
      // Sau khi tạo bài viết thành công, tự động refetch lại danh sách
      refetch();
    },
  });

  // State để quản lý form tạo bài viết mới
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  // Xử lý loading state
  if (isLoading) {
    return <div>Đang tải bài viết...</div>;
  }

  // Xử lý error state
  if (isError) {
    return <div>Đã có lỗi xảy ra.</div>;
  }

  // Hàm xử lý khi submit form
  // Gọi mutation để tạo bài viết mới, sau đó reset form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPost.mutate({ title, content });
    setTitle("");
    setContent("");
  };

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Danh sách bài viết</h1>

      {/* Hiển thị danh sách bài viết */}
      <div className="space-y-4 mb-8">
        {posts?.map((post) => (
          <div key={post.id} className="p-4 border rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold">{post.title}</h2>
            <p className="text-gray-700 mt-2">{post.content}</p>
          </div>
        ))}
      </div>
      
      <hr/>

      {/* Form tạo bài viết mới */}
      <form onSubmit={handleSubmit} className="mt-8 p-4 border rounded-lg bg-gray-50">
          <h2 className="text-2xl font-semibold mb-4">Tạo bài viết mới</h2>
          <div className="flex flex-col space-y-4">
              <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tiêu đề"
                  className="p-2 border rounded"
                  disabled={createPost.isPending}
              />
              <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Nội dung"
                  className="p-2 border rounded"
                  rows={4}
                  disabled={createPost.isPending}
              />
              <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                  disabled={createPost.isPending}
              >
                  {createPost.isPending ? "Đang tạo..." : "Tạo bài viết"}
              </button>
          </div>
      </form>
    </main>
  );
}