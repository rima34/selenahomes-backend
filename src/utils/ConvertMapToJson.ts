export const convertMapToJson = (map) => {
  const obj = {};
  // eslint-disable-next-line prefer-const
  for (let [key, value] of map.entries()) {
    if (value instanceof Map) {
      value = convertMapToJson(value);
    }
    obj[key] = value;
  }
  return obj;
};
