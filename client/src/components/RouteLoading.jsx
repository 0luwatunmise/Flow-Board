import { LoaderCircle } from "lucide-react";
import "./RouteLoading.css";

export default function RouteLoading() {
  return (
    <main className="route-loading" role="status">
      <LoaderCircle
        className="route-loading-spinner"
        size={32}
        strokeWidth={2}
      />
    </main>
  );
}
