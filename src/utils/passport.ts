import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt';

import config from '../config/config.js';
import User from '../modules/user/user.model.js';
import type { IPayload } from '../types/token.interfaces.js';
import tokenTypes from '../types/token.types.js';

const jwtStrategy = new JwtStrategy(
  {
    secretOrKey: config.jwt.secret,
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  },
  async (payload: IPayload, done) => {
    try {
      if (payload.type !== tokenTypes.ACCESS) {
        throw new Error('Invalid token type');
      }
      const user = await User.findById(payload.sub);
      if (user) {
        return done(null, user);
      }
      return done(null, false);
    } catch (error) {
      done(error, false);
    }
  }
);

export default jwtStrategy;
