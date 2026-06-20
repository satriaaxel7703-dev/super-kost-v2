export type FormActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string }

export function isFormActionOk<T>(
  result: FormActionResult<T>
): result is { ok: true; data: T } {
  return result.ok === true
}

export function isFormActionError<T>(
  result: FormActionResult<T>
): result is { ok: false; error: string; code?: string } {
  return result.ok === false
}
