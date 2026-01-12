/**
 * Nitro auto-imports type declarations
 * These functions are auto-imported by Nitro and don't need explicit imports
 */

interface H3Event {
  node: {
    req: Request & {
      headers: Headers & {
        [key: string]: string | string[] | undefined
      }
      method?: string
    }
    res: Response
  }
}

declare function defineEventHandler(
  handler: (event: H3Event) => unknown | Promise<unknown>
): unknown

declare function createError(options: {
  statusCode: number
  statusMessage?: string
  data?: unknown
}): Error & { statusCode: number; statusMessage?: string; data?: unknown }

declare function readBody<T = unknown>(event: H3Event): Promise<T>
