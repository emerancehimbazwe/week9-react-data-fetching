# Week 9 – Data Fetching in React

## Project: Mini-shop Data Layer

### Reflection: Limitations of useEffect Fetching

While building the Mini-shop application, I noticed the following limitations of fetching data using `useEffect`:

1. **Caching:** Previously fetched products are downloaded again instead of being reused.
2. **Deduplication:** Multiple components requesting the same data can create duplicate API requests.
3. **Background refresh:** Data does not automatically refresh when the user returns to the application.
4. **Retry with backoff:** Failed requests are not automatically retried when the network is unstable.
5. **Pagination helpers:** Pagination requires manually managing page numbers, loading states and API requests.
6. **Mutations and invalidation:** After adding or deleting products, we must manually update the UI or refetch the data.
7. **DevTools:** There is no built-in query cache DevTools to inspect requests and cached data.

### Conclusion

Using `useEffect` and Axios helped me understand how to fetch data, handle loading and errors, cancel requests, and update the UI after mutations.

However, managing caching, retries and shared data manually becomes difficult as an application grows. TanStack Query (React Query) can help solve these limitations.