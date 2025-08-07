// File: src/app/_trpc/TRPCProvider.tsx
// =================================================================================
// PROVIDER KẾT NỐI tRPC VỚI TANSTACK QUERY CHO NEXT.JS APP ROUTER
// =================================================================================
//
// File này chịu trách nhiệm "bọc" toàn bộ ứng dụng của bạn trong các Provider cần thiết
// để tRPC và TanStack Query hoạt động trơn tru với nhau ở phía client.
//
// - TanStack Query: Quản lý cache, trạng thái fetch, tự động refetch, v.v.
// - tRPC: Giao tiếp API typesafe giữa client và server.
//
// Bạn chỉ cần bọc <TRPCProvider> ở cấp cao nhất (thường là trong layout.tsx hoặc root component).

"use client"; // Đánh dấu đây là một Client Component (bắt buộc với Next.js App Router)

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"; // Provider cho TanStack Query
import { httpBatchLink } from "@trpc/client"; // Link để gửi request tRPC qua HTTP (batch)
import React, { useState } from "react";
import superjson from "superjson"; // Transformer giúp truyền dữ liệu phức tạp (Date, Map, ...)

import { api } from "./client"; // Đối tượng api đã được định kiểu mạnh từ tRPC

/**
 * TRPCProvider: Bọc toàn bộ ứng dụng trong các Provider cần thiết để sử dụng tRPC + TanStack Query.
 *
 * - Tạo một QueryClient (TanStack Query) duy nhất cho toàn app.
 * - Tạo một tRPC client với cấu hình link và transformer.
 * - Bọc children trong <api.Provider> và <QueryClientProvider>.
 *
 * @param children ReactNode - Toàn bộ ứng dụng hoặc subtree cần dùng tRPC hooks.
 */
export default function TRPCProvider({ children }: { children: React.ReactNode }) {
  // Tạo một QueryClient của TanStack Query.
  // Dùng useState để đảm bảo chỉ tạo một instance duy nhất (tránh reset cache khi re-render).
  const [queryClient] = useState(() => new QueryClient({}));

  // Tạo một tRPC client với cấu hình:
  // - links: httpBatchLink giúp gửi nhiều request cùng lúc, tối ưu performance.
  // - transformer: superjson giúp truyền dữ liệu phức tạp giữa client/server.
  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        httpBatchLink({
          url: "/api/trpc", // Đường dẫn đến API endpoint tRPC (đã tạo ở /api/trpc/[trpc]/route.ts)
          transformer: superjson, // Đảm bảo dữ liệu (ví dụ Date) được truyền đúng định dạng
        }),
      ],
    })
  );

  // Bọc ứng dụng trong các Provider:
  // - <api.Provider>: Cung cấp tRPC client cho các hook như useQuery, useMutation
  // - <QueryClientProvider>: Cung cấp QueryClient cho TanStack Query
  return (
    <api.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </api.Provider>
  );
}

// =================================================================================
// CÁCH SỬ DỤNG TRONG APP ROUTER
// =================================================================================
/*
 *  // Trong layout.tsx hoặc root component:
 *  import TRPCProvider from "@/app/_trpc/TRPCProvider";
 *
 *  export default function RootLayout({ children }) {
 *    return (
 *      <TRPCProvider>
 *        {children}
 *      </TRPCProvider>
 *    );
 *  }
 *
 *  // Sau đó, trong bất kỳ Client Component nào:
 *  import { api } from "@/app/_trpc/client";
 *  // ... sử dụng api.post.getAll.useQuery(), api.post.create.useMutation(), ...
 */