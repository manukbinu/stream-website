import { Forbidden, getFieldsToSign, jwtSign } from 'payload'
import type { CollectionConfig } from 'payload'

/** How long a sign-in lasts, in seconds, counted from the moment of signing in. */
export const SESSION_SECONDS = 60 * 60 * 24

type RefreshHook = NonNullable<NonNullable<CollectionConfig['hooks']>['refresh']>[number]
type Session = { id: string; createdAt?: Date | string | null }

/**
 * Payload renews a sign-in for another full period whenever someone is active, so it could last for ever.
 * This keeps the original end time instead: a renewed token only gets what is left of the 24 hours.
 */
export const keepSessionEnd: RefreshHook = async ({ args, user }) => {
  const { req, collection } = args
  const sid = (req.user as { _sid?: string } | null)?._sid
  const session = (user.sessions as Session[] | undefined)?.find(({ id }) => id === sid)
  const startedAt = session?.createdAt ? new Date(session.createdAt).getTime() : NaN
  const secondsLeft = Math.floor((startedAt + SESSION_SECONDS * 1000 - Date.now()) / 1000)
  // Written this way round so an unknown start time is refused too.
  if (!req.user || !(secondsLeft > 0)) throw new Forbidden(req.t)

  const { exp, token } = await jwtSign({
    fieldsToSign: getFieldsToSign({ collectionConfig: collection.config, email: user.email, sid, user: req.user }),
    secret: req.payload.secret,
    tokenExpiration: secondsLeft,
  })
  return { exp, refreshedToken: token, setCookie: true, strategy: user._strategy, user }
}
