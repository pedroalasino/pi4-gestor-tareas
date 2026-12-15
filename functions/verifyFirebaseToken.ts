/**
 * Verifies a Firebase ID token WITHOUT a service account: Firebase signs tokens
 * with Google's public keys, so we check the signature, issuer, audience and expiry.
 */
import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(
  new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'),
)

export interface VerifiedUser {
  uid: string
  email: string | null
}

export async function verifyFirebaseToken(token: string, projectId: string): Promise<VerifiedUser> {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    algorithms: ['RS256'],
  })
  if (!payload.sub) throw new Error('Token without subject')
  return { uid: payload.sub, email: typeof payload.email === 'string' ? payload.email : null }
}
