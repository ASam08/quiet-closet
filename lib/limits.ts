export const ITEM_NAME_MAX = 80
export const CATEGORY_NAME_MAX = 40
export const USER_NAME_MAX = 80
export const EMAIL_MAX = 254

export function userFieldProblem(data: { name?: unknown; email?: unknown }) {
  if (typeof data.name === "string" && data.name.length > USER_NAME_MAX) {
    return `Name must be ${USER_NAME_MAX} characters or less.`
  }
  if (typeof data.email === "string" && data.email.length > EMAIL_MAX) {
    return `Email must be ${EMAIL_MAX} characters or less.`
  }
  return null
}