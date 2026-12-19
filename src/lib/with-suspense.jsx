import { Suspense } from "react";
export function withSuspense(Inner, fallback = null) {
  function WithSuspense(props) {
    return (
      <Suspense fallback={fallback}>
        <Inner {...props} />
      </Suspense>
    );
  }
  WithSuspense.displayName = `withSuspense(${Inner.displayName ?? Inner.name ?? "Component"})`;
  return WithSuspense;
}
