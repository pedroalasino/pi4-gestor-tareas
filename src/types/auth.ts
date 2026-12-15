export interface AppUser {
  uid: string
  email: string | null
  displayName: string | null
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthContextValue {
  user: AppUser | null
  /** True until Firebase tells us whether there is a session (avoids redirect flicker). */
  loading: boolean
  register: (c: Credentials) => Promise<void>
  login: (c: Credentials) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
  getIdToken: () => Promise<string | null>
}
