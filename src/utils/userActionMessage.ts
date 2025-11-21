import i18next from 'i18next';
import type { Document } from 'mongoose';

const userActionMessage = (schema: any) => {
  const transform: Function = (_doc: Document, ret: any) => ret;
  // eslint-disable-next-line no-param-reassign
  schema.options.toJSON = Object.assign(schema.options.toJSON || {}, {
    transform(doc: Document, ret: any, options: Record<string, any>) {
      if (ret.group && ret.group.toUpperCase() === 'AUTH') {
        const message = i18next.t(
          `${ret.result.toUpperCase()}_${ret.actionType?.toUpperCase()}`
        );
        ret.message = message;
      } else if (
        ret.actionType &&
        (ret.actionType.toUpperCase() === 'testConnection'.toUpperCase() ||
          ret.actionType.toUpperCase() === 'updateCredentials'.toUpperCase())
      ) {
        const message = i18next.t(
          `${ret.result.toUpperCase()}_${ret.actionType.toUpperCase()}`
        );
        ret.message = message;
      } else {
        const message =
          ret.targets.length !== 0
            ? i18next.t(
                `${ret.result.toUpperCase()}_${ret.type.toUpperCase()}_${ret.targets[0].name.toUpperCase()}`
              )
            : 'Failed';
        ret.message = message;
      }
      if (transform) {
        return transform(doc, ret, options);
      }
    },
  });
};

export default userActionMessage;
