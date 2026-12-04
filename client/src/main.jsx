import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import {
  QueryClient,
  QueryCache,
  QueryClientProvider,
} from "@tanstack/react-query";

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // a background refetch failed but we still have data on screen: stay quiet
      if (query.state.data !== undefined) return;

      toast.error(
        query.meta?.errorMessage ||
          error.response?.data?.msg ||
          "Something went wrong. Please try again.",
      );
    },
  }),
});

createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <StrictMode>
        <App />
        <Toaster position="top-center" />
      </StrictMode>
    </BrowserRouter>
  </QueryClientProvider>,
);
