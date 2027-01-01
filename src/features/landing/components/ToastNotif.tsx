import { Show } from 'solid-js'
import { Portal } from 'solid-js/web'

export interface ToastNotifProps {
  message: string
}

/**
 * Reusable Threads-style dark minimal toast notification (12px radius, bottom-center).
 */
export function ToastNotif(props: ToastNotifProps) {
  return (
    <Show when={props.message}>
      <Portal>
        <div
          role="status"
          aria-live="polite"
          class="pointer-events-none fixed inset-x-0 bottom-6 sm:bottom-8 z-[9999] flex justify-center px-4"
        >
          <div class="pointer-events-auto max-w-full rounded-[12px] bg-[#18181b] px-[18px] py-3 text-[14px] font-medium leading-none text-[#fafafa] shadow-[0_8px_24px_rgba(0,0,0,0.22)] whitespace-nowrap animate-[fadeIn_180ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none">
            {props.message}
          </div>
        </div>
      </Portal>
    </Show>
  )
}
