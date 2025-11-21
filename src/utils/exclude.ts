/**
 * Create an object composed of the original object excluding properties
 * @param {Record<string, any>} object
 * @param {string[]} keys
 * @returns {Object}
 */
const exclude = (object: Record<string, any>, keys: string[]) =>
  Object.keys(object).reduce((obj: any, key: string) => {
    if (!keys.includes(key)) {
      // eslint-disable-next-line no-param-reassign
      obj[key] = object[key];
    }
    return obj;
  }, {});

export default exclude;
