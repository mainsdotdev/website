import { cn } from "@/lib/utils";
import styles from "./prism-backdrop.module.css";

export function PrismBackdrop({ closing = false, className }: { closing?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn(styles.backdrop, closing && styles.closing, className)}>
      <div className={styles.field} />
    </div>
  );
}
