// Tambahkan email Gmail guru dalam huruf kecil ke daftar ini.
export const TEACHER_EMAILS: string[] = ['pecelboys3110@gmail.com', 'hudanismail525@gmail.com','shoriudin@gmail.com']

export function isTeacherEmail(email?: string | null): boolean {
  const normalizedEmail = email?.trim().toLowerCase()
  return normalizedEmail !== undefined && TEACHER_EMAILS.includes(normalizedEmail)
}
