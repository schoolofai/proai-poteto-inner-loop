export function throttle<Args extends unknown[]>(fn: (...args: Args) => void, waitMs: number) {
  let last = 0
  let timer: ReturnType<typeof setTimeout> | undefined
  let pending: Args | undefined

  return (...args: Args) => {
    const now = Date.now()
    const remaining = waitMs - (now - last)
    pending = args
    if (remaining <= 0) {
      if (timer) {
        clearTimeout(timer)
        timer = undefined
      }
      last = now
      fn(...args)
      pending = undefined
    } else if (!timer) {
      timer = setTimeout(() => {
        last = Date.now()
        timer = undefined
        if (pending) fn(...pending)
        pending = undefined
      }, remaining)
    }
  }
}

export function debounce<Args extends unknown[]>(fn: (...args: Args) => void, waitMs: number) {
  let timer: ReturnType<typeof setTimeout> | undefined
  return (...args: Args) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn(...args), waitMs)
  }
}
